import type { ReactNode } from "react";
import { cn } from "../lib/cn";
import { InboxIcon } from "./icons";

export interface EmptyStateProps {
  title: string;
  titleAs?: "h1" | "h2" | "h3";
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  titleAs = "h2",
  description,
  icon,
  action,
  className,
}: EmptyStateProps) {
  const Title = titleAs;
  return (
    <div
      role="status"
      className={cn(
        "flex flex-col items-center justify-center rounded-card border border-dashed border-strong bg-surface-raised px-6 py-12 text-center",
        className,
      )}
    >
      <span className="mb-3 flex size-10 items-center justify-center rounded-none border border-subtle bg-surface-subtle text-muted">
        {icon ?? <InboxIcon className="size-5" />}
      </span>
      <Title className="text-sm font-bold tracking-[0.08em] text-primary uppercase">
        {title}
      </Title>
      {description ? (
        <p className="mt-1.5 max-w-md text-sm text-muted">{description}</p>
      ) : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
