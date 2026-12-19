import {
  keepPreviousData,
  queryOptions,
  useQuery,
} from "@tanstack/react-query";
import { apiClient } from "../../../core/api/client";
import { FIVE_MINUTES, TEN_MINUTES } from "../../../core/api/queryClient";
import { GLOBAL_BOARD_ID } from "../../../core/lib/constants";
import { leaderboardKeys } from "./keys";
import type {
  LeaderboardObjectivesResponse,
  LeaderboardScoresResponse,
  WeightLeaderboardResponse,
} from "./types";

export const leaderboardObjectivesQueryOptions = queryOptions({
  queryKey: leaderboardKeys.objectives(),
  queryFn: ({ signal }) =>
    apiClient.get<LeaderboardObjectivesResponse>("/api/v1/leaderboards", {
      signal,
    }),
  staleTime: TEN_MINUTES,
});

export const weightLeaderboardQueryOptions = queryOptions({
  queryKey: leaderboardKeys.weight(),
  queryFn: ({ signal }) =>
    apiClient.get<WeightLeaderboardResponse>("/api/v1/leaderboards/weight", {
      signal,
    }),
  staleTime: FIVE_MINUTES,
});

export function leaderboardScoresQueryOptions(
  objective: string,
  page: number,
  limit: number,
) {
  return queryOptions({
    queryKey: leaderboardKeys.scores(objective, page, limit),
    queryFn: ({ signal }) =>
      apiClient.get<LeaderboardScoresResponse>(
        `/api/v1/leaderboards/${encodeURIComponent(objective)}`,
        { params: { page, limit }, signal },
      ),
    staleTime: FIVE_MINUTES,
  });
}

export function useLeaderboardObjectives() {
  return useQuery(leaderboardObjectivesQueryOptions);
}

export function useWeightLeaderboard(options?: { enabled?: boolean }) {
  return useQuery({
    ...weightLeaderboardQueryOptions,
    enabled: options?.enabled ?? true,
  });
}

export function useLeaderboardScores(
  objective: string | null | undefined,
  page: number,
  limit: number,
) {
  const isGlobal = !objective || objective === GLOBAL_BOARD_ID;
  return useQuery({
    ...leaderboardScoresQueryOptions(objective ?? "", page, limit),
    enabled: Boolean(objective) && !isGlobal,
    placeholderData: keepPreviousData,
  });
}
