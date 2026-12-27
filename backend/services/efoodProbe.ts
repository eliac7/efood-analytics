import axios from "axios";
import http2 from "node:http2";
import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { BROWSER_USER_AGENT, DEFAULT_HEADERS, LOGIN_HEADERS } from "./authService.js";

const API_ORIGIN = "https://api.e-food.gr";
const WEB_ORIGIN = "https://www.e-food.gr";
const LOGIN_URL = `${API_ORIGIN}/api/v1/user/login`;
const PROBE_TIMEOUT_MS = 8000;
const GAP_BETWEEN_CASES_MS = 300;
const BODY_SNIPPET_LENGTH = 300;

export type ProbeTransport = "http1" | "http2" | "curl";

export type ProbeVerdict =
  | "json"
  | "cloudflare-block"
  | "cloudflare-challenge"
  | "cloudflare-other"
  | "redirect"
  | "html"
  | "empty"
  | "other"
  | "network-error";

export interface ProbeCaseHeaders {
  server?: string;
  cfRay?: string;
  cfMitigated?: string;
  contentType?: string;
  location?: string;
}

export interface ProbeResult {
  id: string;
  note: string;
  verb: "GET" | "POST";
  url: string;
  transport: ProbeTransport;
  status?: number;
  verdict: ProbeVerdict;
  jsonStatus?: string;
  elapsedMs: number;
  headers: ProbeCaseHeaders;
  bodySnippet?: string;
  error?: string;
}

export interface ProbeReport {
  commit: string | null;
  node: string;
  startedAt: string;
  durationMs: number;
  egressIp?: string;
  cases: ProbeResult[];
}

export interface HttpTarget {
  verb: "GET" | "POST";
  url: string;
  headers: Record<string, string>;
  body?: string;
}

export interface HttpOutcome {
  status?: number;
  headers: Record<string, string>;
  body: string;
}

export interface ProbeOptions {
  /** Restrict the run to these case ids; unknown ids are ignored. */
  only?: string[];
  /** Injected for tests so a run does not wait between cases. */
  sleep?: (ms: number) => Promise<void>;
  /** Injected for tests so HTTP/2 cases do not open real connections. */
  http2Request?: (target: HttpTarget) => Promise<HttpOutcome>;
  /** Injected for tests so curl cases do not shell out. */
  curlRequest?: (target: HttpTarget) => Promise<HttpOutcome>;
}

interface ProbeCaseDef extends HttpTarget {
  id: string;
  note: string;
  transport?: ProbeTransport;
}

const HOME_HEADERS: Record<string, string> = {
  "User-Agent": BROWSER_USER_AGENT,
  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "el-GR,el;q=0.9,en;q=0.8",
  "Upgrade-Insecure-Requests": "1",
};

const FORM_HEADERS: Record<string, string> = {
  ...DEFAULT_HEADERS,
  "Content-Type": "application/x-www-form-urlencoded",
  Origin: WEB_ORIGIN,
  Referer: `${WEB_ORIGIN}/`,
};

/**
 * The probe matrix. Each case isolates one variable (path, method, headers,
 * body shape, HTTP version, host) so a blocked response can be attributed to a
 * specific Cloudflare rule instead of guessing.
 */
function buildCases(): ProbeCaseDef[] {
  const fakeEmail = `probe-${randomUUID()}@example.invalid`;
  const credentialBody = JSON.stringify({ email: fakeEmail, password: "probe-not-a-real-password" });

  return [
    {
      id: "egress-ip",
      note: "Confirms which egress IP this host is using",
      verb: "GET",
      url: "https://api.ipify.org?format=json",
      headers: {},
    },
    {
      id: "account-baseline",
      note: "GET that already works from this host (baseline)",
      verb: "GET",
      url: `${API_ORIGIN}/api/v1/user/account`,
      headers: { ...DEFAULT_HEADERS },
    },
    {
      id: "login-get",
      note: "The blocked path, but with GET (isolates path vs method)",
      verb: "GET",
      url: LOGIN_URL,
      headers: { ...LOGIN_HEADERS },
    },
    {
      id: "login-post-minimal",
      note: "POST login with only Content-Type and User-Agent",
      verb: "POST",
      url: LOGIN_URL,
      headers: {
        "Content-Type": "application/json",
        "User-Agent": BROWSER_USER_AGENT,
      },
      body: "{}",
    },
    {
      id: "login-post-browser",
      note: "POST login with the exact headers production sends (empty body, no credentials)",
      verb: "POST",
      url: LOGIN_URL,
      headers: { ...LOGIN_HEADERS },
      body: "{}",
    },
    {
      id: "login-post-fake-creds",
      note: "POST login with a non-existent account (one fake attempt per full run)",
      verb: "POST",
      url: LOGIN_URL,
      headers: { ...LOGIN_HEADERS },
      body: credentialBody,
    },
    {
      id: "login-post-form",
      note: "POST login as form-urlencoded with empty fields (tests content-type rules)",
      verb: "POST",
      url: LOGIN_URL,
      headers: FORM_HEADERS,
      body: "email=&password=",
    },
    {
      id: "login-post-repeat",
      note: "Repeat of login-post-browser (detects rate-triggered bans)",
      verb: "POST",
      url: LOGIN_URL,
      headers: { ...LOGIN_HEADERS },
      body: "{}",
    },
    ...([
      {
        id: "login-path-trailing-slash",
        path: "/api/v1/user/login/",
        note: "login path with a trailing slash (rule may match the literal path)",
      },
      {
        id: "login-path-double-slash",
        path: "/api/v1/user//login",
        note: "login path with a duplicated slash",
      },
      {
        id: "login-path-dot-segment",
        path: "/api/v1/user/./login",
        note: "login path with a dot segment",
      },
      {
        id: "login-path-encoded",
        path: "/api/v1/user/%6Cogin",
        note: "login path with a percent-encoded letter",
      },
      {
        id: "login-path-case",
        path: "/api/v1/user/Login",
        note: "login path with different casing",
      },
    ].map(({ id, path, note }) => ({
      id,
      note,
      verb: "POST" as const,
      url: `${API_ORIGIN}${path}`,
      headers: { ...LOGIN_HEADERS },
      body: "{}",
    }))),
    {
      id: "missing-path-post",
      note: "POST to a non-existent path (isolates path-specific rules)",
      verb: "POST",
      url: `${API_ORIGIN}/api/v1/__probe__`,
      headers: { ...LOGIN_HEADERS },
      body: "{}",
    },
    {
      id: "www-home-get",
      note: "GET the public website from this host",
      verb: "GET",
      url: `${WEB_ORIGIN}/`,
      headers: HOME_HEADERS,
    },
    {
      id: "www-login-post",
      note: "POST the older www login endpoint (used before commit d8489be)",
      verb: "POST",
      url: `${WEB_ORIGIN}/api/auth/email/login`,
      headers: { ...LOGIN_HEADERS },
      body: "{}",
    },
    {
      id: "login-post-http2",
      note: "POST login over HTTP/2, the way browsers send it",
      verb: "POST",
      url: LOGIN_URL,
      headers: { ...LOGIN_HEADERS },
      body: "{}",
      transport: "http2",
    },
    {
      id: "login-post-curl",
      note: "POST login via system curl (different TLS fingerprint than Node)",
      verb: "POST",
      url: LOGIN_URL,
      headers: { ...LOGIN_HEADERS },
      body: "{}",
      transport: "curl",
    },
  ];
}

export function listProbeCaseIds(): string[] {
  return buildCases().map((testCase) => testCase.id);
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function pickHeader(headers: unknown, name: string): string | undefined {
  if (!headers || typeof headers !== "object") return undefined;
  const record = headers as Record<string, unknown>;
  const value = record[name] ?? record[name.toLowerCase()];
  return typeof value === "string" ? value : undefined;
}

function pickHeaders(headers: unknown): ProbeCaseHeaders {
  return {
    server: pickHeader(headers, "server"),
    cfRay: pickHeader(headers, "cf-ray"),
    cfMitigated: pickHeader(headers, "cf-mitigated"),
    contentType: pickHeader(headers, "content-type"),
    location: pickHeader(headers, "location"),
  };
}

function toSnippet(body: string): string {
  return body
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, BODY_SNIPPET_LENGTH);
}

function parseJson(body: string): Record<string, unknown> | undefined {
  try {
    const parsed: unknown = JSON.parse(body);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : undefined;
  } catch {
    return undefined;
  }
}

function classify(
  status: number | undefined,
  body: string,
  headers: ProbeCaseHeaders
): ProbeVerdict {
  if (status === undefined) return "network-error";
  if (headers.cfMitigated === "block") return "cloudflare-block";
  if (headers.cfMitigated === "challenge") return "cloudflare-challenge";
  if (/sorry,\s*you\s*have\s*been\s*blocked/i.test(body)) return "cloudflare-block";
  if (/just a moment|verify you are human|checking your browser|performing security verification|enable javascript and cookies/i.test(body)) {
    return "cloudflare-challenge";
  }
  if (status >= 300 && status < 400) return "redirect";
  if (headers.contentType?.includes("application/json")) return "json";
  if (headers.contentType?.includes("text/html")) {
    const fromCloudflare = headers.server?.toLowerCase().includes("cloudflare") ?? false;
    return fromCloudflare && status >= 400 ? "cloudflare-other" : "html";
  }
  if (!body.trim()) return "empty";
  return "other";
}

function buildResult(
  testCase: ProbeCaseDef,
  transport: ProbeTransport,
  status: number | undefined,
  headerValues: Record<string, string>,
  body: string,
  elapsedMs: number
): ProbeResult {
  const headers = pickHeaders(headerValues);
  const parsed = headers.contentType?.includes("application/json") ? parseJson(body) : undefined;
  const jsonStatus = parsed && typeof parsed.status === "string" ? parsed.status : undefined;

  return {
    id: testCase.id,
    note: testCase.note,
    verb: testCase.verb,
    url: testCase.url,
    transport,
    status,
    verdict: classify(status, body, headers),
    jsonStatus,
    elapsedMs,
    headers,
    bodySnippet: toSnippet(body),
  };
}

function errorResult(testCase: ProbeCaseDef, transport: ProbeTransport, err: unknown, elapsedMs: number): ProbeResult {
  const error = err as { code?: unknown; message?: unknown };
  const description =
    typeof error.code === "string" && error.code
      ? error.code
      : error instanceof Error
        ? error.message
        : String(err);

  return {
    id: testCase.id,
    note: testCase.note,
    verb: testCase.verb,
    url: testCase.url,
    transport,
    verdict: "network-error",
    elapsedMs,
    headers: {},
    error: description.slice(0, 200),
  };
}

interface CaseRun {
  result: ProbeResult;
  /** Full response body, used for meta-extraction (e.g. the egress IP). */
  body: string;
}

async function runHttp1Case(testCase: ProbeCaseDef): Promise<CaseRun> {
  const startedAt = Date.now();
  try {
    const response = await axios.request({
      method: testCase.verb,
      url: testCase.url,
      headers: testCase.headers,
      data: testCase.body,
      timeout: PROBE_TIMEOUT_MS,
      // Report the raw response instead of following it, so challenge
      // redirects stay visible in the result.
      maxRedirects: 0,
      validateStatus: () => true,
      responseType: "text",
      transformResponse: [(data: unknown) => data],
    });
    const raw: unknown = response.data;
    const body = typeof raw === "string" ? raw : JSON.stringify(raw ?? "");
    return {
      result: buildResult(
        testCase,
        "http1",
        response.status,
        (response.headers ?? {}) as Record<string, string>,
        body,
        Date.now() - startedAt
      ),
      body,
    };
  } catch (err) {
    return {
      result: errorResult(testCase, "http1", err, Date.now() - startedAt),
      body: "",
    };
  }
}

function requestHttp2(target: HttpTarget): Promise<HttpOutcome> {
  const url = new URL(target.url);

  return new Promise<HttpOutcome>((resolve, reject) => {
    const client = http2.connect(`${url.protocol}//${url.host}`);
    let settled = false;
    let timer: NodeJS.Timeout | undefined;

    const succeed = (outcome: HttpOutcome) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      client.close();
      resolve(outcome);
    };
    const fail = (err: unknown) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      client.destroy();
      reject(err);
    };

    timer = setTimeout(() => fail(new Error("HTTP/2 probe request timed out")), PROBE_TIMEOUT_MS);
    client.on("error", fail);

    try {
      const headers: http2.OutgoingHttpHeaders = {
        // Browsers send pseudo-headers in this order.
        ":method": target.verb,
        ":authority": url.host,
        ":scheme": url.protocol.replace(":", ""),
        ":path": `${url.pathname}${url.search}`,
        ...target.headers,
      };
      const stream = client.request(headers);
      let status: number | undefined;
      const responseHeaders: Record<string, string> = {};
      let body = "";

      stream.setEncoding("utf8");
      stream.on("response", (incoming) => {
        status = Number(incoming[":status"]);
        for (const [key, value] of Object.entries(incoming)) {
          if (key.startsWith(":") || value === undefined) continue;
          responseHeaders[key] = Array.isArray(value) ? value.join(", ") : String(value);
        }
      });
      stream.on("data", (chunk: string) => {
        body += chunk;
      });
      stream.on("end", () => succeed({ status, headers: responseHeaders, body }));
      stream.on("error", fail);
      stream.end(target.body);
    } catch (err) {
      fail(err);
    }
  });
}

const CURL_STATUS_MARKER = "__PROBE_STATUS__:";

/** Splits curl's combined header-dump + body + status-marker output. */
export function parseCurlOutput(stdout: string): HttpOutcome {
  const markerIndex = stdout.lastIndexOf(CURL_STATUS_MARKER);
  const statusText = markerIndex >= 0 ? stdout.slice(markerIndex + CURL_STATUS_MARKER.length).trim() : "";
  const status = Number(statusText);
  const headAndBody = (markerIndex >= 0 ? stdout.slice(0, markerIndex) : stdout).replace(/\r?\n$/, "");

  const separator = headAndBody.indexOf("\r\n\r\n");
  const headerText = separator >= 0 ? headAndBody.slice(0, separator) : "";
  const body = separator >= 0 ? headAndBody.slice(separator + 4) : headAndBody;

  const headers: Record<string, string> = {};
  for (const line of headerText.split(/\r?\n/)) {
    const colon = line.indexOf(":");
    if (colon <= 0) continue;
    headers[line.slice(0, colon).trim().toLowerCase()] = line.slice(colon + 1).trim();
  }

  return { status: statusText && Number.isFinite(status) ? status : undefined, headers, body };
}

/**
 * Same request through the system `curl`, whose TLS handshake fingerprint
 * differs from Node's. If this passes where Node fails, the rule is weighing
 * the bot score / TLS fingerprint and an impersonating client is worth it.
 */
function requestCurl(target: HttpTarget): Promise<HttpOutcome> {
  const args: string[] = [
    "-sS",
    "--max-time",
    String(Math.max(1, Math.round(PROBE_TIMEOUT_MS / 1000))),
    "-X",
    target.verb,
    "-D",
    "-",
    target.url,
  ];
  for (const [name, value] of Object.entries(target.headers)) {
    args.push("-H", `${name}: ${value}`);
  }
  if (target.body !== undefined) {
    // --data-raw never treats a leading "@" as a filename.
    args.push("--data-raw", target.body);
  }
  args.push("-w", `\n${CURL_STATUS_MARKER}%{http_code}`);

  return new Promise<HttpOutcome>((resolve, reject) => {
    execFile(
      "curl",
      args,
      { encoding: "utf8", timeout: PROBE_TIMEOUT_MS + 3000, windowsHide: true },
      (err, stdout, stderr) => {
        if (typeof stdout !== "string" || !stdout.includes(CURL_STATUS_MARKER)) {
          reject(
            err ??
              new Error(stderr ? `curl failed: ${stderr}`.slice(0, 200) : "curl produced no output")
          );
          return;
        }
        resolve(parseCurlOutput(stdout));
      }
    );
  });
}

async function runInjectedCase(
  testCase: ProbeCaseDef,
  transport: "http2" | "curl",
  request: (target: HttpTarget) => Promise<HttpOutcome>
): Promise<CaseRun> {
  const startedAt = Date.now();
  try {
    const outcome = await request(testCase);
    return {
      result: buildResult(
        testCase,
        transport,
        outcome.status,
        outcome.headers,
        outcome.body,
        Date.now() - startedAt
      ),
      body: outcome.body,
    };
  } catch (err) {
    return { result: errorResult(testCase, transport, err, Date.now() - startedAt), body: "" };
  }
}

/**
 * Run the probe matrix sequentially so ordering (and therefore
 * rate-triggered behaviour) stays observable, and so a single run sends only
 * one fake credential attempt to e-food.
 */
export async function runEfoodProbe(options: ProbeOptions = {}): Promise<ProbeReport> {
  const sleep = options.sleep ?? delay;
  const http2Request = options.http2Request ?? requestHttp2;
  const curlRequest = options.curlRequest ?? requestCurl;
  const cases = buildCases().filter(
    (testCase) => !options.only || options.only.includes(testCase.id)
  );

  const startedAt = new Date();
  const startedMs = Date.now();
  const results: ProbeResult[] = [];
  let egressIp: string | undefined;

  for (const [index, testCase] of cases.entries()) {
    if (index > 0) await sleep(GAP_BETWEEN_CASES_MS);

    let run: CaseRun;
    if (testCase.transport === "http2") {
      run = await runInjectedCase(testCase, "http2", http2Request);
    } else if (testCase.transport === "curl") {
      run = await runInjectedCase(testCase, "curl", curlRequest);
    } else {
      run = await runHttp1Case(testCase);
    }

    if (testCase.id === "egress-ip") {
      const ip = parseJson(run.body)?.ip;
      if (typeof ip === "string") egressIp = ip;
    }
    results.push(run.result);
  }

  return {
    commit: process.env.RENDER_GIT_COMMIT ?? null,
    node: process.version,
    startedAt: startedAt.toISOString(),
    durationMs: Date.now() - startedMs,
    egressIp,
    cases: results,
  };
}
