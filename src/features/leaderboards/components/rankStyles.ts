import type { BadgeVariant } from "../../../core/components/Badge";

export function rankRowClassName(rank: number): string {
  switch (rank) {
    case 1:
      return "bg-rank-1-surface hover:bg-rank-1-surface";
    case 2:
      return "bg-rank-2-surface hover:bg-rank-2-surface";
    case 3:
      return "bg-rank-3-surface hover:bg-rank-3-surface";
    default:
      return "hover:bg-surface-hover";
  }
}

export function rankBadgeVariant(rank: number): BadgeVariant | null {
  switch (rank) {
    case 1:
      return "rank1";
    case 2:
      return "rank2";
    case 3:
      return "rank3";
    default:
      return null;
  }
}
