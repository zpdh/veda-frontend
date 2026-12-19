import { memo } from "react";
import { Link } from "react-router-dom";
import { cn } from "../../../core/lib/cn";
import { MAX_BOARD_BADGES, TOP_RANK_THRESHOLD } from "../../../core/lib/constants";
import { formatRank } from "../../../core/lib/format";
import type { PlayerEntry } from "../api/types";

const rankBadgeClasses: Record<number, string> = {
  1: "border-rank-1-border bg-rank-1-surface text-rank-1 hover:border-rank-1",
  2: "border-rank-2-border bg-rank-2-surface text-rank-2 hover:border-rank-2",
  3: "border-rank-3-border bg-rank-3-surface text-rank-3 hover:border-rank-3",
};

const neutralBadgeClasses =
  "border-subtle bg-surface-subtle text-secondary hover:border-strong hover:text-primary";

export interface BadgesProps {
  entries: PlayerEntry[];
  className?: string;
}

export const Badges = memo(function Badges({ entries, className }: BadgesProps) {
  const topEntries = entries
    .filter((entry) => entry.rank > 0 && entry.rank <= TOP_RANK_THRESHOLD)
    .sort((a, b) => a.rank - b.rank || a.displayName.localeCompare(b.displayName))
    .slice(0, MAX_BOARD_BADGES);

  if (topEntries.length === 0) {
    return (
      <p className={cn("text-sm text-muted", className)}>No top-10 placements yet</p>
    );
  }

  return (
    <ul
      aria-label="Top-10 board badges"
      className={cn("flex flex-wrap gap-1.5", className)}
    >
      {topEntries.map((entry) => {
        const rankClasses = rankBadgeClasses[entry.rank] ?? neutralBadgeClasses;
        return (
          <li key={entry.objective}>
            <Link
              to={`/leaderboards?objective=${encodeURIComponent(entry.objective)}`}
              aria-label={`${formatRank(entry.rank)} on ${entry.displayName}`}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-none border px-2 py-1 font-mono text-label font-medium tracking-[0.04em] transition-colors duration-150 ease-standard focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
                rankClasses,
              )}
            >
              <span className="font-semibold tabular-nums">{formatRank(entry.rank)}</span>
              <span>{entry.displayName}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
});
