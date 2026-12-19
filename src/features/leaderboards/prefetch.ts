import type { QueryClient } from "@tanstack/react-query";
import { queryClient as defaultQueryClient } from "../../core/api/queryClient";
import { DEFAULT_PAGE_SIZE } from "../../core/lib/constants";
import {
  leaderboardObjectivesQueryOptions,
  leaderboardScoresQueryOptions,
  weightLeaderboardQueryOptions,
} from "./api/queries";

export function prefetchLeaderboards(
  client: QueryClient = defaultQueryClient,
): void {
  // The weight board lives on its own endpoint and is prefetched independently
  // from the generic objectives listing.
  void client.prefetchQuery(weightLeaderboardQueryOptions);
  void client.prefetchQuery(leaderboardObjectivesQueryOptions);
  void import("./pages/LeaderboardsPage");
}

export function prefetchLeaderboardScores(
  objective: string,
  page = 1,
  limit = DEFAULT_PAGE_SIZE,
  client: QueryClient = defaultQueryClient,
): Promise<void> {
  return client.prefetchQuery(
    leaderboardScoresQueryOptions(objective, page, limit),
  );
}
