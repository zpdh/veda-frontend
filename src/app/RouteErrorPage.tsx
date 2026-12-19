import { isRouteErrorResponse, useRouteError } from "react-router-dom";
import { ErrorState } from "../core/components/ErrorState";

export function RouteErrorPage() {
  const error = useRouteError();

  let message = "An unexpected error occurred while loading this page.";
  if (isRouteErrorResponse(error)) {
    message = `${error.status} ${error.statusText || "Route error"}`;
  } else if (error instanceof Error && error.message) {
    message = error.message;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-base p-6">
      <ErrorState
        title="This page hit a snag"
        message={message}
        onRetry={() => window.location.reload()}
        retryLabel="Reload page"
        className="w-full max-w-lg"
      />
    </div>
  );
}
