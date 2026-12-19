export const achievementKeys = {
  all: ["advancements"] as const,
  progress: (player: string) => ["advancements", "progress", player] as const,
};
