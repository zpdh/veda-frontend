export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "border border-transparent bg-accent text-accent-foreground hover:bg-accent-hover",
  secondary:
    "border border-subtle bg-surface-raised text-primary hover:border-strong hover:bg-surface-hover",
  ghost:
    "border border-transparent bg-transparent text-secondary hover:bg-surface-hover hover:text-primary",
  danger:
    "border border-danger-border bg-danger-surface text-danger hover:border-danger hover:bg-surface-hover",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-8 gap-1.5 px-3 text-xs",
  md: "h-10 gap-2 px-4 text-sm",
  lg: "h-11 gap-2 px-5 text-sm",
};

export function buttonClassName(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string,
): string {
  const classes = [
    "inline-flex items-center justify-center rounded-control font-medium whitespace-nowrap transition-colors duration-150 ease-standard",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
    "disabled:cursor-not-allowed disabled:opacity-50",
    variantClasses[variant],
    sizeClasses[size],
    className,
  ];
  return classes.filter(Boolean).join(" ");
}
