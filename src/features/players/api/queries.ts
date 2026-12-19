import { queryOptions, useQuery } from "@tanstack/react-query";
import { apiClient } from "../../../core/api/client";
import { FIVE_MINUTES, TEN_MINUTES } from "../../../core/api/queryClient";
import { API_PREFIX, PLAYER_SEARCH_LIMIT } from "../../../core/lib/constants";
import { playerKeys } from "./keys";
import type {
  PlayerAchievements,
  PlayerProfile,
  PlayerSearchResponse,
} from "./types";

export function playerSearchQueryOptions(q: string, limit = PLAYER_SEARCH_LIMIT) {
  const trimmed = q.trim();
  return queryOptions({
    queryKey: playerKeys.search(trimmed, limit),
    queryFn: ({ signal }) =>
      apiClient.get<PlayerSearchResponse>(`${API_PREFIX}/players`, {
        params: { q: trimmed, limit },
        signal,
      }),
    enabled: trimmed.length > 0,
    staleTime: FIVE_MINUTES,
  });
}

export function usePlayerSearch(q: string, limit = PLAYER_SEARCH_LIMIT) {
  return useQuery(playerSearchQueryOptions(q, limit));
}

export function playerProfileQueryOptions(player: string) {
  return queryOptions({
    queryKey: playerKeys.profile(player),
    queryFn: ({ signal }) =>
      apiClient.get<PlayerProfile>(
        `${API_PREFIX}/players/${encodeURIComponent(player)}`,
        { signal },
      ),
    staleTime: FIVE_MINUTES,
  });
}

export function usePlayerProfile(player: string) {
  return useQuery(playerProfileQueryOptions(player));
}

export function playerAchievementsQueryOptions(player: string) {
  return queryOptions({
    queryKey: playerKeys.achievements(player),
    queryFn: ({ signal }) =>
      apiClient.get<PlayerAchievements>(
        `${API_PREFIX}/players/${encodeURIComponent(player)}/achievements`,
        { signal },
      ),
    staleTime: TEN_MINUTES,
  });
}

export function useAchievements(player: string) {
  return useQuery(playerAchievementsQueryOptions(player));
}
