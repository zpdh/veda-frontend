export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "border border-accent bg-accent text-accent-foreground hover:border-accent-hover hover:bg-accent-hover",
  secondary:
    "border border-strong bg-transparent text-primary hover:border-accent hover:text-accent",
  ghost:
    "border border-transparent bg-transparent text-secondary hover:bg-surface-hover hover:text-primary",
  danger:
    "border border-danger-border bg-danger-surface text-danger hover:border-danger hover:bg-surface-hover",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-7 gap-1 px-2.5",
  md: "h-9 gap-1.5 px-3.5",
  lg: "h-10 gap-2 px-5",
};

export function buttonClassName(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string,
): string {
  const classes = [
    "inline-flex items-center justify-center rounded-control font-mono text-label font-semibold tracking-[0.12em] uppercase whitespace-nowrap transition-colors duration-150 ease-standard",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
    "disabled:cursor-not-allowed disabled:opacity-50",
    variantClasses[variant],
    sizeClasses[size],
    className,
  ];
  return classes.filter(Boolean).join(" ");
}
