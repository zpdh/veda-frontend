import { useState } from "react";
import { useParams } from "react-router-dom";
import { EmptyState } from "../../../core/components/EmptyState";
import { ErrorState } from "../../../core/components/ErrorState";
import { Skeleton } from "../../../core/components/Skeleton";
import { UserIcon } from "../../../core/components/icons";
import { isApiError } from "../../../core/api/errors";
import { usePlayerProfile } from "../api/queries";
import { AchievementProgress } from "../components/AchievementProgress";
import { PlayerHeader } from "../components/PlayerHeader";
import { PlayerSearch } from "../components/PlayerSearch";
import { PlayerStats } from "../components/PlayerStats";
import { RankingList } from "../components/RankingList";

function isPlayerNotFound(error: unknown): boolean {
  if (!isApiError(error)) return false;
  return error.isNotFound || error.code === "ERR_PLAYER_NOT_FOUND";
}

function PlayerPageSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading player profile"
      className="flex flex-col gap-6"
    >
      <div className="flex flex-col gap-3">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-9 w-56" />
        <div className="flex gap-2">
          <Skeleton className="h-6 w-24 rounded-pill" />
          <Skeleton className="h-6 w-28 rounded-pill" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Skeleton className="h-24 w-full rounded-card" />
        <Skeleton className="h-24 w-full rounded-card" />
        <Skeleton className="h-24 w-full rounded-card" />
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Skeleton className="h-64 w-full rounded-card" />
        <Skeleton className="h-48 w-full rounded-card" />
      </div>
    </div>
  );
}

export function PlayerPage() {
  const { playerName = "" } = useParams<{ playerName: string }>();
  const [searchValue, setSearchValue] = useState("");
  const { data: profile, isPending, isError, error, refetch } =
    usePlayerProfile(playerName);

  return (
    <div className="flex flex-1 flex-col gap-6 animate-fade-in">
      <div className="max-w-xl">
        <PlayerSearch value={searchValue} onValueChange={setSearchValue} />
      </div>

      {isPending ? (
        <PlayerPageSkeleton />
      ) : isError ? (
        isPlayerNotFound(error) ? (
          <EmptyState
            title="Player not found"
            description={`We could not find a player named "${playerName}". Check the spelling or search for another player.`}
            icon={<UserIcon className="size-5" />}
          />
        ) : (
          <ErrorState
            title="Unable to load player"
            error={error}
            onRetry={() => {
              void refetch();
            }}
          />
        )
      ) : (
        <div className="flex flex-col gap-6">
          <PlayerHeader profile={profile} />
          <PlayerStats profile={profile} />
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
            <RankingList entries={profile.entries} />
            <AchievementProgress player={profile.player} />
          </div>
        </div>
      )}
    </div>
  );
}
