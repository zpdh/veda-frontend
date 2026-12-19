import { cn } from "../lib/cn";
import { formatNumber } from "../lib/format";
import { getPaginationItems } from "../lib/pagination";
import { Button } from "./Button";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";

export interface PaginationProps {
  page: number;
  total: number;
  limit: number;
  onPageChange: (page: number) => void;
  isFetching?: boolean;
  className?: string;
}

export function Pagination({
  page,
  total,
  limit,
  onPageChange,
  isFetching = false,
  className,
}: PaginationProps) {
  if (total <= 0) return null;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const firstItem = (safePage - 1) * limit + 1;
  const lastItem = Math.min(safePage * limit, total);
  const items = getPaginationItems(safePage, totalPages);

  return (
    <nav
      aria-label="Pagination"
      className={cn(
        "flex flex-col gap-3 border-t border-subtle px-4 py-3 sm:flex-row sm:items-center sm:justify-between",
        className,
      )}
    >
      <p className="text-xs text-muted" aria-live="polite">
        Showing{" "}
        <span className="font-medium text-secondary tabular-nums">
          {formatNumber(firstItem)}–{formatNumber(lastItem)}
        </span>{" "}
        of{" "}
        <span className="font-medium text-secondary tabular-nums">
          {formatNumber(total)}
        </span>
        {isFetching ? <span className="ml-2 text-muted">Updating…</span> : null}
      </p>

      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onPageChange(safePage - 1)}
          disabled={safePage <= 1}
          aria-label="Previous page"
        >
          <ChevronLeftIcon className="size-4" />
          <span className="hidden sm:inline">Previous</span>
        </Button>

        {items.map((item) =>
          typeof item === "number" ? (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              aria-label={`Page ${item}`}
              aria-current={item === safePage ? "page" : undefined}
              className={cn(
                "h-8 min-w-8 rounded-control border px-2 text-xs font-medium tabular-nums transition-colors duration-150 ease-standard",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
                item === safePage
                  ? "border-accent-border bg-accent-surface text-accent"
                  : "border-transparent text-secondary hover:bg-surface-hover hover:text-primary",
              )}
            >
              {item}
            </button>
          ) : (
            <span
              key={item}
              aria-hidden="true"
              className="px-1 text-xs text-muted"
            >
              …
            </span>
          ),
        )}

        <Button
          variant="ghost"
          size="sm"
          onClick={() => onPageChange(safePage + 1)}
          disabled={safePage >= totalPages}
          aria-label="Next page"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRightIcon className="size-4" />
        </Button>
      </div>
    </nav>
  );
}
