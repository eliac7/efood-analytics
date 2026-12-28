import axios from "axios";
import type {
  LoginResponse,
  MockUserData,
  SessionValidationResponse,
} from "../types.js";
import { isRecord } from "./orderValidation.js";
import { UPSTREAM_TIMEOUT_MS } from "./orderService.js";

const EFOOD_BASE_URL = "https://api.e-food.gr/api/v1";
const EFOOD_LOGIN_URL = `${EFOOD_BASE_URL}/user/login`;
const EFOOD_LOGIN_URL_ALT = `${EFOOD_BASE_URL}/user/Login`;
const EFOOD_SITE_VERSION = "3.71.1";
const BROWSER_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const DEFAULT_HEADERS = {
  "Content-Type": "application/json",
  "User-Agent": BROWSER_USER_AGENT,
};

const LOGIN_HEADERS = {
  ...DEFAULT_HEADERS,
  Accept: "application/json, text/plain, */*",
  "Accept-Language": "el-GR,el;q=0.9,en;q=0.8",
  Origin: "https://www.e-food.gr",
  Referer: "https://www.e-food.gr/",
  "X-core-platform": "web",
  "X-core-version": EFOOD_SITE_VERSION,
  "X-core-csrf-protection": "1",
};

/**
 * Authenticate user with email and password
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<Object>} - E-food API response
 */
export async function loginWithCredentials(
  email: string,
  password: string,
): Promise<LoginResponse> {
  let lastError: unknown;

  for (const url of [EFOOD_LOGIN_URL_ALT, EFOOD_LOGIN_URL]) {
    try {
      const response = await axios.post<unknown>(
        url,
        { email, password },
        { headers: LOGIN_HEADERS, timeout: UPSTREAM_TIMEOUT_MS },
      );
      return response.data as LoginResponse;
    } catch (err) {
      const errorData = axios.isAxiosError(err)
        ? err.response?.data
        : undefined;
      if (
        isRecord(errorData) &&
        errorData.status === "error" &&
        typeof errorData.message === "string"
      ) {
        return errorData as unknown as LoginResponse;
      }

      const status = axios.isAxiosError(err) ? err.response?.status : undefined;
      if (status !== 403 && status !== 404) throw err;
      lastError = err;
    }
  }

  throw lastError;
}

/**
 * Validate and get user info using session ID
 * @param {string} sessionId - E-food session ID
 * @returns {Promise<Object>} - E-food API response
 */
export async function validateSession(
  sessionId: string,
): Promise<SessionValidationResponse> {
  const response = await axios.get<SessionValidationResponse>(
    `${EFOOD_BASE_URL}/user/account`,
    {
      timeout: UPSTREAM_TIMEOUT_MS,
      headers: {
        ...DEFAULT_HEADERS,
        "x-core-session-id": sessionId,
      },
    },
  );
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
