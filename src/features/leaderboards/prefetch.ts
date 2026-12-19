import type { QueryClient } from "@tanstack/react-query";
import { queryClient as defaultQueryClient } from "../../core/api/queryClient";
import {
  leaderboardObjectivesQueryOptions,
  weightLeaderboardInfiniteOptions,
} from "./api/queries";

export function prefetchLeaderboards(
  client: QueryClient = defaultQueryClient,
): void {
  // The weight board lives on its own endpoint and is prefetched independently
  // from the generic objectives listing.
  void client.prefetchInfiniteQuery(weightLeaderboardInfiniteOptions());
  void client.prefetchQuery(leaderboardObjectivesQueryOptions);
  void import("./pages/LeaderboardsPage");
}
