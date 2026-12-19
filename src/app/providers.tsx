import { Component, type ErrorInfo, type ReactNode } from "react";
import { QueryClientProvider, type QueryClient } from "@tanstack/react-query";
import { queryClient } from "../core/api/queryClient";
import { ErrorState } from "../core/components/ErrorState";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Unhandled UI error", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-surface-base p-6">
          <ErrorState
            title="Something went wrong"
            message="The interface crashed unexpectedly. Reloading usually fixes this."
            onRetry={() => window.location.reload()}
            retryLabel="Reload"
            className="w-full max-w-lg"
          />
        </div>
      );
    }
    return this.props.children;
  }
}

export interface AppProvidersProps {
  children: ReactNode;
  client?: QueryClient;
}

export function AppProviders({ children, client }: AppProvidersProps) {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={client ?? queryClient}>
        {children}
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
