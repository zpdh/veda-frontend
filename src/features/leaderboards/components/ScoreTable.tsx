import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../core/components/Table";
import type { LeaderboardScoreEntry } from "../api/types";
import { ScoreRow } from "./ScoreRow";

export interface ScoreTableProps {
  scores: LeaderboardScoreEntry[];
  caption?: string;
}

export function ScoreTable({
  scores,
  caption = "Leaderboard scores",
}: ScoreTableProps) {
  return (
    <Table>
      <caption className="sr-only">{caption}</caption>
      <TableHeader className="sticky top-0 z-10 bg-surface-subtle">
        <TableRow className="hover:bg-transparent">
          <TableHead className="w-16">Rank</TableHead>
          <TableHead>Player</TableHead>
          <TableHead className="text-right">Score</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {scores.map((entry) => (
          <ScoreRow key={`${entry.rank}-${entry.name}`} entry={entry} />
        ))}
      </TableBody>
    </Table>
  );
}
