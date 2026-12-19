import type { HTMLAttributes } from "react";
import { cn } from "../lib/cn";

export type BadgeVariant =
  | "neutral"
  | "accent"
  | "rank1"
  | "rank2"
  | "rank3"
  | "danger"
  | "success";

const variantClasses: Record<BadgeVariant, string> = {
  neutral: "border-subtle bg-surface-subtle text-secondary",
  accent: "border-accent-border bg-accent-surface text-accent",
  rank1: "border-rank-1-border bg-rank-1-surface text-rank-1",
  rank2: "border-rank-2-border bg-rank-2-surface text-rank-2",
  rank3: "border-rank-3-border bg-rank-3-surface text-rank-3",
  danger: "border-danger-border bg-danger-surface text-danger",
  success: "border-subtle bg-surface-subtle text-success",
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({
  variant = "neutral",
  className,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-pill border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        variantClasses[variant],
        className,
      )}
      {...props}
    />
  );
}
