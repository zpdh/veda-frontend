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
        "flex flex-col items-center justify-center rounded-card border border-danger-border bg-danger-surface px-6 py-10 text-center",
        className,
      )}
    >
      <span className="mb-3 flex size-10 items-center justify-center rounded-none border border-danger-border bg-surface-raised text-danger">
        <AlertIcon className="size-5" />
      </span>
      <h2 className="text-sm font-bold tracking-[0.08em] text-primary uppercase">{title}</h2>
      <p className="mt-1.5 max-w-md text-sm text-secondary">{resolvedMessage}</p>
      {onRetry ? (
        <Button variant="secondary" size="sm" className="mt-4" onClick={onRetry}>
          <RefreshIcon className="size-3.5" />
          {retryLabel}
        </Button>
      ) : null}
    </div>
  );
}
