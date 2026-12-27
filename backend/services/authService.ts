import axios from "axios";
import { randomUUID } from "node:crypto";
import type { LoginResponse, MockUserData, SessionValidationResponse } from "../types.js";
import { isRecord } from "./orderValidation.js";
import { UPSTREAM_TIMEOUT_MS } from "./orderService.js";

const EFOOD_BASE_URL = "https://api.e-food.gr/api/v1";
const EFOOD_HOME_URL = "https://www.e-food.gr/";
const EFOOD_LOGIN_URL = "https://www.e-food.gr/api/auth/email/login";
const EFOOD_SITE_VERSION = "3.71.1";
const BROWSER_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const DEFAULT_ACCEPT_LANGUAGE = "el-GR,el;q=0.9,en;q=0.8";

const DEFAULT_HEADERS = {
  "Content-Type": "application/json",
  "User-Agent": BROWSER_USER_AGENT,
};

const HOME_HEADERS = {
  "User-Agent": BROWSER_USER_AGENT,
  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
  "Accept-Language": DEFAULT_ACCEPT_LANGUAGE,
  "Upgrade-Insecure-Requests": "1",
  "Sec-Fetch-Dest": "document",
  "Sec-Fetch-Mode": "navigate",
  "Sec-Fetch-Site": "none",
  "Sec-Fetch-User": "?1",
  "Cache-Control": "no-cache",
  Pragma: "no-cache",
};

function getSetCookieHeaders(headers: unknown): string[] {
  if (!headers || typeof headers !== "object") return [];
  const source = headers as { getSetCookie?: () => string[]; "set-cookie"?: unknown };
  if (typeof source.getSetCookie === "function") return source.getSetCookie();
  const raw = source["set-cookie"];
  if (Array.isArray(raw)) return raw.filter((value): value is string => typeof value === "string");
  return typeof raw === "string" ? [raw] : [];
}

function storeCookies(cookies: Map<string, string>, headers: unknown): void {
  for (const header of getSetCookieHeaders(headers)) {
    const pair = header.split(";", 1)[0];
    const separator = pair.indexOf("=");
    if (separator <= 0) continue;
    const name = pair.slice(0, separator).trim();
    const value = pair.slice(separator + 1).trim();
    if (name) cookies.set(name, value);
  }
}

function extractCookie(cookies: Map<string, string>, name: string): string | undefined {
  for (const [key, value] of cookies) {
    if (key === name && value) return value;
  }
  return undefined;
}

function extractSessionIdFromCookies(setCookie: unknown): string | undefined {
  const cookies = Array.isArray(setCookie)
    ? setCookie
    : typeof setCookie === "string"
      ? [setCookie]
      : [];

  for (const cookie of cookies) {
    if (typeof cookie !== "string") continue;
    const match = cookie.match(/(?:^|[;,]\s*)sparks-sid=([^;,\s]+)/);
    if (!match) continue;
    try {
      return decodeURIComponent(match[1]);
    } catch {
      return match[1];
    }
  }

  return undefined;
}

async function createBrowserSessionHeaders(): Promise<Record<string, string>> {
  const cookies = new Map<string, string>();

  try {
    const home = await axios.get<string>(EFOOD_HOME_URL, {
      headers: HOME_HEADERS,
      timeout: UPSTREAM_TIMEOUT_MS,
    });
    storeCookies(cookies, home.headers);
  } catch (err) {
    // A challenge on the bootstrap page is surfaced through the login request error.
    const responseHeaders = axios.isAxiosError(err) ? err.response?.headers : undefined;
    storeCookies(cookies, responseHeaders);
  }

  const headers: Record<string, string> = {
    ...DEFAULT_HEADERS,
    Accept: "application/json, text/plain, */*",
    "Accept-Language": DEFAULT_ACCEPT_LANGUAGE,
    Origin: "https://www.e-food.gr",
    Referer: EFOOD_HOME_URL,
    "X-core-platform": "web",
    "X-core-version": EFOOD_SITE_VERSION,
    "X-core-csrf-protection": "1",
    "X-core-installation-id": randomUUID(),
    "X-core-perseus-client-id": extractCookie(cookies, "dhhPerseusGuestId") ?? "",
    "X-core-perseus-session-id": extractCookie(cookies, "dhhPerseusSessionId") ?? "",
    "sec-ch-ua": '"Google Chrome";v="131", "Chromium";v="131", "Not_A Brand";v="24"',
    "sec-ch-ua-mobile": "?0",
    "sec-ch-ua-platform": '"Windows"',
    "Sec-Fetch-Dest": "empty",
    "Sec-Fetch-Mode": "cors",
    "Sec-Fetch-Site": "same-origin",
  };

  const provisioningId = extractCookie(cookies, "provisioning_id");
  if (provisioningId) headers["X-core-provisioning-id"] = provisioningId;

  if (cookies.size > 0) {
    headers.Cookie = [...cookies.entries()].map(([name, value]) => `${name}=${value}`).join("; ");
  }

  return headers;
}

/**
 * Authenticate user with email and password
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<Object>} - E-food API response
 */
export async function loginWithCredentials(
  email: string,
  password: string
): Promise<LoginResponse> {
  const headers = await createBrowserSessionHeaders();
  let response;
  try {
    response = await axios.post<unknown>(
      EFOOD_LOGIN_URL,
      { email, password },
      { headers, timeout: UPSTREAM_TIMEOUT_MS }
    );
  } catch (err) {
    const errorData = axios.isAxiosError(err) ? err.response?.data : undefined;
    if (isRecord(errorData) && errorData.status === "error" && typeof errorData.message === "string") {
      return errorData as unknown as LoginResponse;
    }
    throw err;
  }

  const body = response.data;
  if (!isRecord(body) || !isRecord(body.data)) {
    return body as LoginResponse;
  }

  if (body.data.session_id !== undefined) {
    return body as LoginResponse;
  }

  const sessionId = extractSessionIdFromCookies(getSetCookieHeaders(response.headers));

  if (!sessionId) {
    return body as LoginResponse;
  }

  return {
    ...body,
    data: { ...body.data, session_id: sessionId },
  } as LoginResponse;
}

/**
 * Validate and get user info using session ID
 * @param {string} sessionId - E-food session ID
 * @returns {Promise<Object>} - E-food API response
 */
export async function validateSession(sessionId: string): Promise<SessionValidationResponse> {
  const response = await axios.get<SessionValidationResponse>(`${EFOOD_BASE_URL}/user/account`, {
      timeout: UPSTREAM_TIMEOUT_MS,
    headers: {
      ...DEFAULT_HEADERS,
      "x-core-session-id": sessionId,
    },
  });
  return response.data;
}

/**
 * Get mock user data for development
 * @returns {Object} - Mock user data
 */
export function getMockUserData(): MockUserData {
  return {
    session_id: "00000000-0000-0000-0000-000000000000",
    name: "Test User",
    message: "Logged in successfully (dev mode)",
  };
}
