import { cn } from "../../../core/lib/cn";
import { categoryToken } from "../../../core/lib/categoryToken";

export interface CategoryFilterProps {
  categories: string[];
  value: string | null;
  onChange: (category: string | null) => void;
  counts?: Record<string, number>;
  totalCount?: number;
  className?: string;
}

const chipBase =
  "inline-flex items-center gap-1.5 rounded-none border px-2.5 py-1.5 font-mono text-label font-medium tracking-[0.08em] uppercase transition-colors duration-150 ease-standard focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

export function CategoryFilter({
  categories,
  value,
  onChange,
  counts,
  totalCount,
  className,
}: CategoryFilterProps) {
  const activeValue = value?.trim().toLowerCase() ?? null;

  return (
    <div
      role="group"
      aria-label="Filter by category"
      className={cn("flex flex-wrap items-center gap-1.5", className)}
    >
      <button
        type="button"
        aria-pressed={activeValue === null}
        onClick={() => onChange(null)}
        className={cn(
          chipBase,
          activeValue === null
            ? "border-accent bg-accent-surface text-accent"
            : "border-subtle bg-surface-subtle text-secondary hover:border-strong hover:text-primary",
        )}
      >
        All
        {totalCount !== undefined ? (
          <span aria-hidden="true" className="tabular-nums opacity-70">
            {totalCount}
          </span>
        ) : null}
      </button>

      {categories.map((category) => {
        const active = activeValue === category.trim().toLowerCase();
        const token = categoryToken(category);
        const count = counts?.[category];
        return (
          <button
            key={category}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(category)}
            className={cn(
              chipBase,
              active
                ? "border-accent bg-accent-surface text-accent"
                : "border-subtle bg-surface-subtle text-secondary hover:border-strong hover:text-primary",
            )}
          >
            <span
              aria-hidden="true"
              className="size-1.5 rounded-none"
              style={{ backgroundColor: `var(${token.varName})` }}
            />
            {category}
            {count !== undefined ? (
              <span aria-hidden="true" className="tabular-nums opacity-70">
                {count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
