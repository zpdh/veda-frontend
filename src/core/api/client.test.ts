import { describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { server } from "../../test/msw/server";
import { apiClient, buildQueryString } from "./client";
import { ApiError, errorMessage } from "./errors";

describe("buildQueryString", () => {
  it("skips empty values and encodes the rest", () => {
    expect(
      buildQueryString({ q: "a b", page: 2, limit: undefined, empty: "", flag: false }),
    ).toBe("?q=a+b&page=2&flag=false");
    expect(buildQueryString()).toBe("");
  });
});

describe("apiClient", () => {
  it("returns parsed JSON from a successful request", async () => {
    server.use(
      http.get("*/api/v1/test", ({ request }) => {
        const url = new URL(request.url);
        return HttpResponse.json({ ok: true, page: url.searchParams.get("page") });
      }),
    );

    const result = await apiClient.get<{ ok: boolean; page: string }>("/api/v1/test", {
      params: { page: 3 },
    });
    expect(result).toEqual({ ok: true, page: "3" });
  });

  it("normalizes the backend error envelope into ApiError", async () => {
    server.use(
      http.get("*/api/v1/missing", () =>
        HttpResponse.json(
          {
            errorCode: "ERR_PLAYER_NOT_FOUND",
            message: "Player not found",
            details: { player: "nobody" },
          },
          { status: 404 },
        ),
      ),
    );

    await expect(apiClient.get("/api/v1/missing")).rejects.toMatchObject({
      name: "ApiError",
      status: 404,
      code: "ERR_PLAYER_NOT_FOUND",
      details: { player: "nobody" },
    });

    try {
      await apiClient.get("/api/v1/missing");
    } catch (error) {
      expect(error).toBeInstanceOf(ApiError);
      expect(errorMessage(error)).toContain("could not find a player");
    }
  });

  it("normalizes network failures", async () => {
    server.use(http.get("*/api/v1/offline", () => HttpResponse.error()));
    await expect(apiClient.get("/api/v1/offline")).rejects.toMatchObject({
      status: 0,
      code: "ERR_NETWORK",
    });
  });
});
