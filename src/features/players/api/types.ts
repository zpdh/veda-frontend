export interface PlayerSearchResponse {
  players: string[];
}

export interface PlayerEntry {
  objective: string;
  displayName: string;
  category: string;
  score: number;
  rank: number;
  total: number;
  weighted: boolean;
}

export interface PlayerProfile {
  player: string;
  weight: number;
  weightRank: number;
  totalEntries: number;
  entries: PlayerEntry[];
}

export interface PlayerAchievements {
  player: string;
  completed: number;
  total: number;
}
