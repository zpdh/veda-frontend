import { describe, expect, it } from "vitest";
import { ApiError } from "./errors";
import { shouldRetry } from "./queryClient";

describe("shouldRetry", () => {
  it("never retries 4xx errors except transient ones", () => {
    expect(shouldRetry(0, new ApiError({ status: 404, code: "ERR_NOT_FOUND", message: "x" }))).toBe(false);
    expect(shouldRetry(0, new ApiError({ status: 422, code: "ERR_INVALID_REQUEST", message: "x" }))).toBe(false);
    expect(shouldRetry(0, new ApiError({ status: 429, code: "ERR_RATE_LIMITED", message: "x" }))).toBe(true);
  });

  it("retries 5xx and network failures once", () => {
    expect(shouldRetry(0, new ApiError({ status: 503, code: "ERR_SNAPSHOT_UNAVAILABLE", message: "x" }))).toBe(true);
    expect(shouldRetry(1, new ApiError({ status: 503, code: "ERR_SNAPSHOT_UNAVAILABLE", message: "x" }))).toBe(false);
    expect(shouldRetry(0, new ApiError({ status: 0, code: "ERR_NETWORK", message: "x" }))).toBe(true);
    expect(shouldRetry(1, new ApiError({ status: 0, code: "ERR_NETWORK", message: "x" }))).toBe(false);
    expect(shouldRetry(0, new Error("network"))).toBe(true);
    expect(shouldRetry(1, new Error("network"))).toBe(false);
  });
});
