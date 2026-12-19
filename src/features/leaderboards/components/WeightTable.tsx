import { memo } from "react";
import { Link } from "react-router-dom";
import { Badge } from "../../../core/components/Badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../core/components/Table";
import { cn } from "../../../core/lib/cn";
import { formatRank, formatWeight } from "../../../core/lib/format";
import type { WeightEntry } from "../api/types";
import { rankBadgeVariant, rankRowClassName } from "./rankStyles";

const WeightRow = memo(function WeightRow({ entry }: { entry: WeightEntry }) {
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
          to={`/players/${encodeURIComponent(entry.player)}`}
          className="rounded-control font-medium text-primary transition-colors duration-150 ease-standard hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
        >
          {entry.player}
        </Link>
      </TableCell>
      <TableCell className="text-right font-medium tabular-nums text-primary">
        {formatWeight(entry.weight)}
      </TableCell>
    </TableRow>
  );
});

export interface WeightTableProps {
  entries: WeightEntry[];
  caption?: string;
}

export function WeightTable({
  entries,
  caption = "Global weight leaderboard",
}: WeightTableProps) {
  return (
    <Table>
      <caption className="sr-only">{caption}</caption>
      <TableHeader className="sticky top-0 z-10 bg-surface-raised">
        <TableRow>
          <TableHead className="w-20">Rank</TableHead>
          <TableHead>Player</TableHead>
          <TableHead className="text-right">Weight</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {entries.map((entry) => (
          <WeightRow key={`${entry.rank}-${entry.player}`} entry={entry} />
        ))}
      </TableBody>
    </Table>
  );
}
