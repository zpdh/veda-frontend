export const playerKeys = {
  all: ["players"] as const,
  search: (q: string, limit: number) => ["players", "search", q, limit] as const,
  profile: (player: string) => ["players", "profile", player] as const,
  achievements: (player: string) => ["players", "achievements", player] as const,
};
