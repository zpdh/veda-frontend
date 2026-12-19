import type { ReactNode } from "react";
import { cn } from "../lib/cn";
import { InboxIcon } from "./icons";

export interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  icon,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      role="status"
      className={cn(
        "flex flex-col items-center justify-center rounded-panel border border-dashed border-subtle bg-surface-raised px-6 py-12 text-center",
        className,
      )}
    >
      <span className="mb-3 flex size-11 items-center justify-center rounded-pill border border-subtle bg-surface-subtle text-muted">
        {icon ?? <InboxIcon className="size-5" />}
      </span>
      <h3 className="text-base font-semibold text-primary">{title}</h3>
      {description ? (
        <p className="mt-1 max-w-md text-sm text-muted">{description}</p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
