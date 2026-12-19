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
        "inline-flex items-center gap-1 rounded-none border px-1.5 py-0.5 font-mono text-2xs leading-4 font-medium tracking-[0.1em] whitespace-nowrap uppercase",
        variantClasses[variant],
        className,
      )}
      {...props}
    />
  );
}
