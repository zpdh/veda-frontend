import { cn } from "../lib/cn";
import { errorMessage } from "../api/errors";
import { Button } from "./Button";
import { AlertIcon, RefreshIcon } from "./icons";

export interface ErrorStateProps {
  title?: string;
  error?: unknown;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}

export function ErrorState({
  title = "Something went wrong",
  error,
  message,
  onRetry,
  retryLabel = "Try again",
  className,
}: ErrorStateProps) {
  const resolvedMessage =
    message ?? (error !== undefined ? errorMessage(error) : "An unexpected error occurred.");

  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center rounded-panel border border-danger-border bg-danger-surface px-6 py-10 text-center",
        className,
      )}
    >
      <span className="mb-3 flex size-11 items-center justify-center rounded-pill border border-danger-border bg-surface-raised text-danger">
        <AlertIcon className="size-5" />
      </span>
      <h3 className="text-base font-semibold text-primary">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-secondary">{resolvedMessage}</p>
      {onRetry ? (
        <Button variant="secondary" size="sm" className="mt-5" onClick={onRetry}>
          <RefreshIcon className="size-4" />
          {retryLabel}
        </Button>
      ) : null}
    </div>
  );
}
