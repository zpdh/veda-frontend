export interface ApiErrorEnvelope {
  errorCode?: string;
  message?: string;
  details?: Record<string, unknown> | null;
}

export interface ApiErrorInit {
  status: number;
  code: string;
  message: string;
  details?: Record<string, unknown> | null;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: Record<string, unknown> | null;

  constructor({ status, code, message, details = null }: ApiErrorInit) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }

  get isNotFound(): boolean {
    return this.status === 404;
  }

  get isClientError(): boolean {
    return this.status >= 400 && this.status < 500;
  }

  get isServerError(): boolean {
    return this.status >= 500;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export function normalizeApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (error instanceof DOMException && error.name === "AbortError") {
    return new ApiError({
      status: 0,
      code: "ERR_ABORTED",
      message: "The request was cancelled.",
    });
  }
  if (error instanceof TypeError) {
    return new ApiError({
      status: 0,
      code: "ERR_NETWORK",
      message: "Unable to reach the Veda API. Check your connection and try again.",
    });
  }
  if (error instanceof Error) {
    return new ApiError({
      status: 0,
      code: "ERR_UNKNOWN",
      message: error.message || "An unexpected error occurred.",
    });
  }
  return new ApiError({
    status: 0,
    code: "ERR_UNKNOWN",
    message: "An unexpected error occurred.",
  });
}

export function errorMessage(error: unknown): string {
  const normalized = normalizeApiError(error);
  if (normalized.code === "ERR_PLAYER_NOT_FOUND") {
    return "We could not find a player with that name.";
  }
  if (normalized.code === "ERR_SNAPSHOT_UNAVAILABLE") {
    return "The leaderboard snapshot is not available yet. Please try again shortly.";
  }
  if (normalized.code === "ERR_UPSTREAM_UNAVAILABLE" || normalized.code === "ERR_UPSTREAM_TIMEOUT") {
    return "The Monumenta API is temporarily unavailable. Please try again shortly.";
  }
  if (normalized.code === "ERR_RATE_LIMITED") {
    return "Too many requests were made. Please wait a moment and try again.";
  }
  return normalized.message;
}
