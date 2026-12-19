export const leaderboardKeys = {
  all: ["leaderboards"] as const,
  objectives: () => [...leaderboardKeys.all, "objectives"] as const,
  weight: () => [...leaderboardKeys.all, "weight"] as const,
  scores: (objective: string) =>
    [...leaderboardKeys.all, "scores", objective] as const,
};
