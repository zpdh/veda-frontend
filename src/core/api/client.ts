import { ApiError, type ApiErrorEnvelope } from "./errors";

const DEFAULT_TIMEOUT_MS = 15_000;

export type QueryValue = string | number | boolean | null | undefined;

export function buildQueryString(params?: Record<string, QueryValue>): string {
  if (!params) return "";
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    search.set(key, String(value));
  }
  const query = search.toString();
  return query ? `?${query}` : "";
}

function getBaseUrl(): string {
  const raw = import.meta.env.VITE_API_URL ?? "";
  if (raw) return raw.endsWith("/") ? raw.slice(0, -1) : raw;
  if (typeof window !== "undefined" && window.location?.origin) {
    return window.location.origin;
  }
  return "http://localhost";
}

export function apiUrl(path: string): string {
  return `${getBaseUrl()}${path}`;
}

function isAbortError(error: unknown): boolean {
  return (
    (error instanceof DOMException && error.name === "AbortError") ||
    (error instanceof Error && error.name === "AbortError")
  );
}

async function parseErrorEnvelope(response: Response): Promise<ApiErrorEnvelope | null> {
  try {
    const text = await response.text();
    if (!text) return null;
    const parsed: unknown = JSON.parse(text);
    if (parsed && typeof parsed === "object") {
      const candidate = parsed as Record<string, unknown>;
      return {
        errorCode: typeof candidate.errorCode === "string" ? candidate.errorCode : undefined,
        message: typeof candidate.message === "string" ? candidate.message : undefined,
        details:
          candidate.details && typeof candidate.details === "object"
            ? (candidate.details as Record<string, unknown>)
            : null,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export interface RequestOptions {
  params?: Record<string, QueryValue>;
  signal?: AbortSignal;
  timeoutMs?: number;
  headers?: HeadersInit;
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const {
    params,
    signal,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    headers,
    method = "GET",
    body,
  } = options;

  const url = `${getBaseUrl()}${path}${buildQueryString(params)}`;
  const controller = new AbortController();
  let timedOut = false;

  const timeoutId = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const onExternalAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      window.clearTimeout(timeoutId);
      throw signal.reason instanceof Error
        ? signal.reason
        : new DOMException("Aborted", "AbortError");
    }
    signal.addEventListener("abort", onExternalAbort, { once: true });
  }

  try {
    const response = await fetch(url, {
      method,
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      const envelope = await parseErrorEnvelope(response);
      throw new ApiError({
        status: response.status,
        code: envelope?.errorCode ?? `ERR_HTTP_${response.status}`,
        message: envelope?.message ?? `Request failed with status ${response.status}.`,
        details: envelope?.details ?? null,
      });
    }

    if (response.status === 204) return undefined as T;
    const text = await response.text();
    if (!text) return undefined as T;
    return JSON.parse(text) as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (isAbortError(error)) {
      if (timedOut) {
        throw new ApiError({
          status: 0,
          code: "ERR_TIMEOUT",
          message: "The request timed out. Please try again.",
        });
      }
      throw error;
    }
    if (error instanceof SyntaxError) {
      throw new ApiError({
        status: 0,
        code: "ERR_INVALID_RESPONSE",
        message: "The API returned an unreadable response.",
      });
    }
    throw new ApiError({
      status: 0,
      code: "ERR_NETWORK",
      message: "Unable to reach the Veda API. Check your connection and try again.",
    });
  } finally {
    window.clearTimeout(timeoutId);
    if (signal) signal.removeEventListener("abort", onExternalAbort);
  }
}

export const apiClient = {
  get<T>(path: string, options?: Omit<RequestOptions, "method" | "body">): Promise<T> {
    return request<T>(path, { ...options, method: "GET" });
  },
};
