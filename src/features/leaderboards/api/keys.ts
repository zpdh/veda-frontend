export const leaderboardKeys = {
  all: ["leaderboards"] as const,
  objectives: () => [...leaderboardKeys.all, "objectives"] as const,
  weight: () => [...leaderboardKeys.all, "weight"] as const,
  scoresRoot: (objective: string) =>
    [...leaderboardKeys.all, "scores", objective] as const,
  scores: (objective: string, page: number, limit: number) =>
    [...leaderboardKeys.all, "scores", objective, page, limit] as const,
};
