import { useEffect, useRef } from "react";
import { cn } from "../../../core/lib/cn";
import { categoryToken } from "../../../core/lib/categoryToken";
import type { LeaderboardObjective } from "../api/types";

const chipBase =
  "inline-flex items-center gap-1.5 rounded-none border px-2.5 py-1.5 font-mono text-label font-medium tracking-[0.08em] uppercase transition-colors duration-150 ease-standard focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

export interface LeaderboardListProps {
  objectives: LeaderboardObjective[];
  selected: string | null;
  onSelect: (objectiveId: string) => void;
  loading?: boolean;
  isGlobal?: boolean;
  onSelectGlobal?: () => void;
  className?: string;
}

export function LeaderboardList({
  objectives,
  selected,
  onSelect,
  loading = false,
  isGlobal = false,
  onSelectGlobal,
  className,
}: LeaderboardListProps) {
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = listRef.current;
    if (!container) return;
    const active = container.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!active) return;
    const containerRect = container.getBoundingClientRect();
    const activeRect = active.getBoundingClientRect();
    if (activeRect.top < containerRect.top) {
      container.scrollTop -= containerRect.top - activeRect.top;
    } else if (activeRect.bottom > containerRect.bottom) {
      container.scrollTop += activeRect.bottom - containerRect.bottom;
    }
  }, [isGlobal, objectives, selected]);

  return (
    <div
      ref={listRef}
      role="group"
      aria-label="Available leaderboards"
      className={cn(
        "flex max-h-40 flex-wrap content-start gap-1.5 overflow-y-auto p-2.5",
        className,
      )}
    >
      {onSelectGlobal ? (
        <button
          type="button"
          aria-pressed={isGlobal}
          onClick={onSelectGlobal}
          className={cn(
            chipBase,
            isGlobal
              ? "border-accent bg-accent-surface text-accent"
              : "border-subtle bg-surface-subtle text-secondary hover:border-strong hover:text-primary",
          )}
        >
          <span aria-hidden="true" className="size-1.5 rounded-none bg-accent" />
          Veda Weight
        </button>
      ) : null}
      {loading ? (
        <p className="mono-label self-center px-1 text-muted">
          Loading leaderboards…
        </p>
      ) : objectives.length === 0 ? (
        <p className="mono-label self-center px-1 text-muted">
          No leaderboards in this category.
        </p>
      ) : (
        objectives.map((objective) => {
          const active = selected === objective.objective;
          const token = categoryToken(objective.category);
          return (
            <button
              key={objective.objective}
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(objective.objective)}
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
              {objective.displayName}
            </button>
          );
        })
      )}
    </div>
  );
}
