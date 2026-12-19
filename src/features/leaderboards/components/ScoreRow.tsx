import { memo } from "react";
import { Link } from "react-router-dom";
import { Badge } from "../../../core/components/Badge";
import { TableCell, TableRow } from "../../../core/components/Table";
import { cn } from "../../../core/lib/cn";
import { formatNumber, formatRank } from "../../../core/lib/format";
import type { LeaderboardScoreEntry } from "../api/types";
import { rankBadgeVariant, rankRowClassName } from "./rankStyles";

export interface ScoreRowProps {
  entry: LeaderboardScoreEntry;
}

export const ScoreRow = memo(function ScoreRow({ entry }: ScoreRowProps) {
  const badgeVariant = rankBadgeVariant(entry.rank);
  return (
    <TableRow className={cn("content-auto", rankRowClassName(entry.rank))}>
      <TableCell className="w-20">
        {badgeVariant ? (
          <Badge variant={badgeVariant} className="tabular-nums">
            {formatRank(entry.rank)}
          </Badge>
        ) : (
          <span className="text-sm tabular-nums text-muted">
            {formatRank(entry.rank)}
          </span>
        )}
      </TableCell>
      <TableCell>
        <Link
          to={`/players/${encodeURIComponent(entry.name)}`}
          className="rounded-control font-medium text-primary transition-colors duration-150 ease-standard hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
        >
          {entry.name}
        </Link>
      </TableCell>
      <TableCell className="text-right font-medium tabular-nums text-primary">
        {formatNumber(entry.score)}
      </TableCell>
    </TableRow>
  );
});
