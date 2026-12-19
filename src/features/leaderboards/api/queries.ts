import {
  infiniteQueryOptions,
  queryOptions,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";
import { apiClient } from "../../../core/api/client";
import { FIVE_MINUTES, TEN_MINUTES } from "../../../core/api/queryClient";
import {
  GLOBAL_BOARD_ID,
  LEADERBOARD_PAGE_SIZE,
} from "../../../core/lib/constants";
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

export function weightLeaderboardInfiniteOptions() {
  return infiniteQueryOptions({
    queryKey: leaderboardKeys.weight(),
    queryFn: ({ pageParam, signal }) =>
      apiClient.get<WeightLeaderboardResponse>("/api/v1/leaderboards/weight", {
        params: { page: pageParam, limit: LEADERBOARD_PAGE_SIZE },
        signal,
      }),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.page * last.limit < last.total ? last.page + 1 : undefined,
    staleTime: FIVE_MINUTES,
  });
}

export function leaderboardScoresInfiniteOptions(objective: string) {
  return infiniteQueryOptions({
    queryKey: leaderboardKeys.scores(objective),
    queryFn: ({ pageParam, signal }) =>
      apiClient.get<LeaderboardScoresResponse>(
        `/api/v1/leaderboards/${encodeURIComponent(objective)}`,
        {
          params: { page: pageParam, limit: LEADERBOARD_PAGE_SIZE },
          signal,
        },
      ),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.page * last.limit < last.total ? last.page + 1 : undefined,
    staleTime: FIVE_MINUTES,
  });
}

export function useLeaderboardObjectives() {
  return useQuery(leaderboardObjectivesQueryOptions);
}

export function useWeightLeaderboard(options?: { enabled?: boolean }) {
  return useInfiniteQuery({
    ...weightLeaderboardInfiniteOptions(),
    enabled: options?.enabled ?? true,
  });
}

export function useLeaderboardScores(
  objective: string | null | undefined,
  options?: { enabled?: boolean },
) {
  const isGlobal = !objective || objective === GLOBAL_BOARD_ID;
  return useInfiniteQuery({
    ...leaderboardScoresInfiniteOptions(objective ?? ""),
    enabled: Boolean(objective) && !isGlobal && (options?.enabled ?? true),
  });
}
