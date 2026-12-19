import { queryOptions, useQuery } from "@tanstack/react-query";
import { apiClient } from "../../../core/api/client";
import { TEN_MINUTES } from "../../../core/api/queryClient";
import { API_PREFIX } from "../../../core/lib/constants";
import { achievementKeys } from "./keys";
import type { AchievementProgressResponse } from "./types";

export function achievementProgressQueryOptions(player: string) {
  return queryOptions({
    queryKey: achievementKeys.progress(player),
    queryFn: ({ signal }) =>
      apiClient.get<AchievementProgressResponse>(
        `${API_PREFIX}/players/${encodeURIComponent(player)}/achievements`,
        { signal },
      ),
    staleTime: TEN_MINUTES,
  });
}

export function useAchievements(player: string) {
  return useQuery(achievementProgressQueryOptions(player));
}
