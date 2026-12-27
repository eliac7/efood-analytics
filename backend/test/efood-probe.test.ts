import express from "express";
import request from "supertest";
import axios from "axios";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { listProbeCaseIds, parseCurlOutput, runEfoodProbe } from "../services/efoodProbe.js";
import type { ProbeReport } from "../services/efoodProbe.js";
import { createDebugRouter } from "../routes/api/debug.js";

vi.mock("axios", () => ({
  default: { request: vi.fn(), isAxiosError: (err: unknown) => Boolean(err) },
}));

const httpRequest = vi.mocked(axios.request);

const BLOCK_PAGE =
  '<html><head><title>Sorry, you have been blocked</title></head><body><h1>Sorry, you have been blocked</h1></body></html>';
const CHALLENGE_PAGE =
  '<html><head><title>Just a moment...</title></head><body>Checking your browser before accessing</body></html>';

function jsonResponse(status: number, body: string, headers: Record<string, string> = {}) {
  return {
    status,
    headers: { "content-type": "application/json", server: "cloudflare", ...headers },
    data: body,
  };
}

function htmlResponse(status: number, body: string, headers: Record<string, string> = {}) {
  return {
    status,
    headers: { "content-type": "text/html; charset=utf-8", server: "cloudflare", ...headers },
    data: body,
  };
}

function mockEFoodResponses() {
  httpRequest.mockImplementation((async (config: { url?: string; method?: string; headers?: Record<string, string> }) => {
    const url = String(config.url);
    const headers = config.headers ?? {};
    const isGet = String(config.method).toUpperCase() === "GET";

    if (url.includes("ipify")) {
      return jsonResponse(200, '{"ip":"203.0.113.7"}');
    }
    if (url.includes("/user/account")) {
      return jsonResponse(401, JSON.stringify({ status: "error", message: "unauthorized" }));
    }
    if (url.includes("__probe__")) {
      return jsonResponse(404, '{"message":"not found"}');
    }
    if (url.includes("www.e-food.gr/api/auth")) {
      return htmlResponse(403, BLOCK_PAGE, { "cf-mitigated": "block" });
    }
    if (url.includes("www.e-food.gr")) {
      return htmlResponse(200, "<html><body>e-food home</body></html>");
    }
    if (isGet) {
      return jsonResponse(405, JSON.stringify({ status: "error", message: "method not allowed" }));
    }
    // Simulated bypass: some path variants reach e-food's own router.
    if (url.includes("%6Cogin") || url.includes("/user/Login")) {
      return jsonResponse(404, JSON.stringify({ message: "Route POST not found", statusCode: 404 }));
    }
    if (headers["Content-Type"]?.includes("x-www-form-urlencoded")) {
      return htmlResponse(403, CHALLENGE_PAGE, { "cf-mitigated": "challenge" });
    }
    if (!headers["X-core-platform"]) {
      return jsonResponse(400, JSON.stringify({ status: "error", message: "email required" }));
    }
    return htmlResponse(403, BLOCK_PAGE);
  }) as never);
}

const noSleep = async () => {};
const http2Json = async () => ({
  status: 200,
  headers: { "content-type": "application/json", server: "cloudflare" },
  body: JSON.stringify({ status: "error", message: "unauthorized" }),
});
const curlBlocked = async () => ({
  status: 403,
  headers: { "content-type": "text/html; charset=utf-8", server: "cloudflare" },
  body: BLOCK_PAGE,
});

describe("efood probe", () => {
  beforeEach(() => {
    mockEFoodResponses();
  });

  it("classifies blocked, challenged and origin responses", async () => {
    const report = await runEfoodProbe({ sleep: noSleep, http2Request: http2Json, curlRequest: curlBlocked });
    const byId = new Map(report.cases.map((testCase) => [testCase.id, testCase]));

    expect(report.cases).toHaveLength(listProbeCaseIds().length);
    expect(report.egressIp).toBe("203.0.113.7");
    expect(report.commit).toBe(process.env.RENDER_GIT_COMMIT ?? null);

    expect(byId.get("account-baseline")?.verdict).toBe("json");
    expect(byId.get("account-baseline")?.jsonStatus).toBe("error");

    expect(byId.get("login-post-minimal")?.verdict).toBe("json");
    expect(byId.get("missing-path-post")?.verdict).toBe("json");
    expect(byId.get("login-post-fake-creds")?.verdict).toBe("cloudflare-block");
    expect(byId.get("login-post-browser")?.verdict).toBe("cloudflare-block");
    expect(byId.get("login-post-browser")?.status).toBe(403);
    expect(byId.get("login-post-browser")?.bodySnippet).toContain("Sorry, you have been blocked");
    expect(byId.get("www-login-post")?.verdict).toBe("cloudflare-block");
    expect(byId.get("login-post-form")?.verdict).toBe("cloudflare-challenge");
    expect(byId.get("www-home-get")?.verdict).toBe("html");
    expect(byId.get("login-post-http2")?.transport).toBe("http2");
    expect(byId.get("login-post-http2")?.verdict).toBe("json");

    expect(byId.get("login-path-trailing-slash")?.verdict).toBe("cloudflare-block");
    expect(byId.get("login-path-double-slash")?.verdict).toBe("cloudflare-block");
    expect(byId.get("login-path-dot-segment")?.verdict).toBe("cloudflare-block");
    expect(byId.get("login-path-encoded")?.verdict).toBe("json");
    expect(byId.get("login-path-case")?.verdict).toBe("json");
    expect(byId.get("login-post-curl")?.transport).toBe("curl");
    expect(byId.get("login-post-curl")?.verdict).toBe("cloudflare-block");
  });

  it("parses curl header-dump, body and status marker output", () => {
    const stdout =
      "HTTP/2 403\r\n" +
      "server: cloudflare\r\n" +
      "content-type: text/html; charset=utf-8\r\n" +
      "\r\n" +
      "<html><body>Sorry, you have been blocked</body></html>" +
      "\n__PROBE_STATUS__:403";

    const outcome = parseCurlOutput(stdout);

    expect(outcome.status).toBe(403);
    expect(outcome.headers.server).toBe("cloudflare");
    expect(outcome.headers["content-type"]).toBe("text/html; charset=utf-8");
    expect(outcome.body).toBe("<html><body>Sorry, you have been blocked</body></html>");
  });

  it("leaves the status undefined when curl output has no marker", () => {
    const outcome = parseCurlOutput("HTTP/1.1 200 OK\r\n\r\n{}");

    expect(outcome.status).toBeUndefined();
    expect(outcome.body).toBe("{}");
  });

  it("records transport failures as network errors", async () => {
    httpRequest.mockRejectedValueOnce(Object.assign(new Error("connect ETIMEDOUT"), { code: "ETIMEDOUT" }));

    const report = await runEfoodProbe({ only: ["egress-ip"], sleep: noSleep });

    expect(report.cases).toHaveLength(1);
    expect(report.cases[0].verdict).toBe("network-error");
    expect(report.cases[0].error).toBe("ETIMEDOUT");
    expect(report.egressIp).toBeUndefined();
  });

  it("runs only the requested cases", async () => {
    const report = await runEfoodProbe({ only: ["account-baseline", "unknown-case"], sleep: noSleep });

    expect(report.cases.map((testCase) => testCase.id)).toEqual(["account-baseline"]);
    expect(httpRequest).toHaveBeenCalledTimes(1);
  });
});

describe("debug routes", () => {
  const token = "probe-secret";
  const originalToken = process.env.PROBE_TOKEN;

  const report: ProbeReport = {
    commit: "abc123",
    node: "v20.0.0",
    startedAt: "2026-12-28T00:00:00.000Z",
    durationMs: 5,
    egressIp: "203.0.113.7",
    cases: [],
  };

  function appWith(runProbe?: (options?: { only?: string[] }) => Promise<ProbeReport>) {
    const app = express();
    app.use("/api/debug", createDebugRouter(runProbe ? { runProbe } : {}));
    return app;
  }

  beforeEach(() => {
    process.env.PROBE_TOKEN = token;
  });

  afterEach(() => {
    if (originalToken === undefined) delete process.env.PROBE_TOKEN;
    else process.env.PROBE_TOKEN = originalToken;
  });

  it("is a 404 when no probe token is configured", async () => {
    delete process.env.PROBE_TOKEN;

    await request(appWith()).get("/api/debug/efood-probe").expect(404, { message: "Endpoint not found" });
  });

  it("is a 404 for missing or incorrect tokens", async () => {
    const app = appWith();

    await request(app).get("/api/debug/efood-probe").expect(404);
    await request(app).get("/api/debug/efood-probe").set("x-probe-token", "wrong").expect(404);
    await request(app).get("/api/debug/efood-probe").query({ token: "wrong" }).expect(404);
  });

  it("runs the probe with a valid token", async () => {
    const runProbe = vi.fn().mockResolvedValue(report);

    const response = await request(appWith(runProbe))
      .get("/api/debug/efood-probe")
      .set("x-probe-token", token)
      .expect(200);

    expect(response.body.egressIp).toBe("203.0.113.7");
    expect(response.headers["cache-control"]).toBe("no-store");
    expect(runProbe).toHaveBeenCalledWith({ only: undefined });
  });

  it("passes a case filter through to the probe", async () => {
    const runProbe = vi.fn().mockResolvedValue(report);

    await request(appWith(runProbe))
      .get("/api/debug/efood-probe")
      .query({ cases: "login-post-browser,missing-path-post" })
      .set("x-probe-token", token)
      .expect(200);

    expect(runProbe).toHaveBeenCalledWith({ only: ["login-post-browser", "missing-path-post"] });
  });

  it("rejects unknown case ids before running anything", async () => {
    const runProbe = vi.fn().mockResolvedValue(report);

    const response = await request(appWith(runProbe))
      .get("/api/debug/efood-probe")
      .query({ cases: "not-a-case" })
      .set("x-probe-token", token)
      .expect(400);

    expect(runProbe).not.toHaveBeenCalled();
    expect(response.body.valid).toEqual(listProbeCaseIds());
  });

  it("maps probe failures to a 500", async () => {
    const runProbe = vi.fn().mockRejectedValue(new Error("boom"));

    await request(appWith(runProbe))
      .get("/api/debug/efood-probe")
      .set("x-probe-token", token)
      .expect(500, { message: "Probe run failed" });
  });
});
