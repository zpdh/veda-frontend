export interface LeaderboardObjective {
  objective: string;
  displayName: string;
  category: string;
  weighted: boolean;
}

export interface LeaderboardObjectivesResponse {
  objectives: LeaderboardObjective[];
}

export interface WeightEntry {
  rank: number;
  player: string;
  weight: number;
}

export interface WeightLeaderboardResponse {
  generatedAt: string;
  page: number;
  limit: number;
  total: number;
  entries: WeightEntry[];
}

export interface LeaderboardScoreEntry {
  name: string;
  score: number;
  rank: number;
}

export interface LeaderboardScoresResponse {
  objective: string;
  displayName: string;
  category: string;
  page: number;
  limit: number;
  total: number;
  scores: LeaderboardScoreEntry[];
}
