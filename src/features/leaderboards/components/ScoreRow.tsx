import { memo } from "react";
import { Link } from "react-router-dom";
import { PlayerHead } from "../../../core/components/PlayerHead";
import { TableCell, TableRow } from "../../../core/components/Table";
import { cn } from "../../../core/lib/cn";
import { formatNumber, formatRank } from "../../../core/lib/format";
import type { LeaderboardScoreEntry } from "../api/types";
import { rankRowClassName } from "./rankStyles";

export interface ScoreRowProps {
  entry: LeaderboardScoreEntry;
}

export const ScoreRow = memo(function ScoreRow({ entry }: ScoreRowProps) {
  return (
    <TableRow className={cn("content-auto", rankRowClassName(entry.rank))}>
      <TableCell className="w-16">
        <span className="rank-number font-mono text-xs tabular-nums text-muted">
          {formatRank(entry.rank)}
        </span>
      </TableCell>
      <TableCell>
        <div className="flex min-w-0 items-center gap-2.5">
          <PlayerHead player={entry.name} size={24} />
          <Link
            to={`/players/${encodeURIComponent(entry.name)}`}
            className="truncate rounded-control font-medium text-primary transition-colors duration-150 ease-standard hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            {entry.name}
          </Link>
        </div>
      </TableCell>
      <TableCell className="text-right font-mono text-sm font-semibold tabular-nums text-primary">
        {formatNumber(entry.score)}
      </TableCell>
    </TableRow>
  );
});
