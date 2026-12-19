import { memo, useMemo } from "react";
import { Link } from "react-router-dom";
import { Badge } from "../../../core/components/Badge";
import { EmptyState } from "../../../core/components/EmptyState";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../core/components/Table";
import { categoryToken } from "../../../core/lib/categoryToken";
import { formatDecimal, formatNumber, formatRank } from "../../../core/lib/format";
import type { PlayerEntry } from "../api/types";

function formatScore(score: number): string {
  return Number.isInteger(score) ? formatNumber(score) : formatDecimal(score);
}

interface RankingRowProps {
  entry: PlayerEntry;
}

const RankingRow = memo(function RankingRow({ entry }: RankingRowProps) {
  const category = categoryToken(entry.category);
  return (
    <TableRow className="content-auto hover:bg-surface-hover">
      <TableCell className="font-mono text-xs font-medium text-secondary tabular-nums">
        {formatRank(entry.rank)}
      </TableCell>
      <TableCell>
        <Link
          to={`/leaderboards?objective=${encodeURIComponent(entry.objective)}`}
          className="font-medium text-primary transition-colors duration-150 ease-standard hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
        >
          {entry.displayName}
        </Link>
      </TableCell>
      <TableCell className="text-secondary">
        <span className="inline-flex items-center gap-2">
          <span
            aria-hidden="true"
            className="size-1.5 shrink-0 rounded-none"
            style={{ backgroundColor: `var(${category.varName})` }}
          />
          {category.label}
        </span>
      </TableCell>
      <TableCell className="text-right font-mono text-sm font-semibold text-primary tabular-nums">
        {formatScore(entry.score)}
      </TableCell>
      <TableCell>
        {entry.weighted ? <Badge variant="accent">Weighted</Badge> : null}
      </TableCell>
    </TableRow>
  );
});

export interface RankingListProps {
  entries: PlayerEntry[];
  className?: string;
}

export function RankingList({ entries, className }: RankingListProps) {
  const sorted = useMemo(
    () =>
      entries
        .slice()
        .sort((a, b) => a.rank - b.rank || a.displayName.localeCompare(b.displayName)),
    [entries],
  );

  if (sorted.length === 0) {
    return (
      <EmptyState
        title="No board placements"
        description="This player has no recorded entries on Veda leaderboards yet."
        className={className}
      />
    );
  }

  return (
    <div className={className}>
      <div className="overflow-hidden rounded-card border border-subtle bg-surface-raised">
        <div className="overflow-x-auto">
          <Table>
            <caption className="sr-only">Board rankings</caption>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="sticky top-0 z-10 bg-surface-subtle">Rank</TableHead>
                <TableHead className="sticky top-0 z-10 bg-surface-subtle">Objective</TableHead>
                <TableHead className="sticky top-0 z-10 bg-surface-subtle">Category</TableHead>
                <TableHead className="sticky top-0 z-10 bg-surface-subtle text-right">
                  Score
                </TableHead>
                <TableHead className="sticky top-0 z-10 bg-surface-subtle">Weighted</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sorted.map((entry) => (
                <RankingRow key={entry.objective} entry={entry} />
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
