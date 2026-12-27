import { beforeEach, describe, expect, it, vi } from "vitest";
import axios from "axios";
import { loginWithCredentials } from "../services/authService.js";
import { UPSTREAM_TIMEOUT_MS } from "../services/orderService.js";

vi.mock("axios", () => ({
  default: { post: vi.fn(), get: vi.fn(), isAxiosError: (error: unknown) => Boolean(error) },
}));
const post = vi.mocked(axios.post);
const get = vi.mocked(axios.get);

describe("auth service login", () => {
  beforeEach(() => {
    post.mockReset();
    get.mockReset();
  });

  it("posts credentials to the e-food API login endpoint", async () => {
    const sessionId = "00000000-0000-0000-0000-000000000001";
    post.mockResolvedValueOnce({
      data: {
        status: "ok",
        message: "ok",
        data: {
          session_id: sessionId,
          user: { first_name_in_vocative: "Ilias", first_name: "Ilias" },
        },
      },
    } as never);

    const result = await loginWithCredentials("user@example.com", "secret");

    expect(result).toMatchObject({
      status: "ok",
      data: { session_id: sessionId, user: { first_name_in_vocative: "Ilias" } },
    });
    expect(get).not.toHaveBeenCalled();
    expect(post).toHaveBeenCalledWith(
      "https://api.e-food.gr/api/v1/user/login",
      { email: "user@example.com", password: "secret" },
      expect.objectContaining({
        timeout: UPSTREAM_TIMEOUT_MS,
        headers: expect.objectContaining({
          "Content-Type": "application/json",
          "X-core-platform": "web",
          "X-core-version": "3.71.1",
          "X-core-csrf-protection": "1",
          Origin: "https://www.e-food.gr",
          Referer: "https://www.e-food.gr/",
          "Accept-Language": "el-GR,el;q=0.9,en;q=0.8",
        }),
      }),
    );
  });

  it("returns upstream error envelopes as login responses", async () => {
    post.mockResolvedValueOnce({
      data: {
        status: "error",
        message: "Invalid email or password",
        error_code: "invalid_email",
      },
    } as never);

    await expect(loginWithCredentials("user@example.com", "wrong")).resolves.toEqual({
      status: "error",
      message: "Invalid email or password",
      error_code: "invalid_email",
    });
  });

  it("returns JSON error envelopes from thrown upstream errors as failed login responses", async () => {
    post.mockRejectedValueOnce({
      isAxiosError: true,
      response: {
        status: 500,
        data: {
          status: "error",
          message: "Invalid email or password",
          error_code: "invalid_email",
        },
      },
    });

    await expect(loginWithCredentials("user@example.com", "wrong")).resolves.toEqual({
      status: "error",
      message: "Invalid email or password",
      error_code: "invalid_email",
    });
  });

  it("rethrows non-JSON upstream failures such as rate limits", async () => {
    const failure = {
      isAxiosError: true,
      response: { status: 429, data: { status: 429, title: "rate limited" } },
    };
    post.mockRejectedValueOnce(failure);

    await expect(loginWithCredentials("user@example.com", "secret")).rejects.toBe(failure);
  });
});
