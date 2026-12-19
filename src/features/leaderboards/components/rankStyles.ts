export function rankRowClassName(rank: number): string {
  switch (rank) {
    case 1:
      return "rank-row-1";
    case 2:
      return "rank-row-2";
    case 3:
      return "rank-row-3";
    default:
      return "hover:bg-surface-hover";
  }
}
