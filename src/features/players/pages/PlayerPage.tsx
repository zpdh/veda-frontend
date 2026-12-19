import { useState } from "react";
import { useParams } from "react-router-dom";
import { EmptyState } from "../../../core/components/EmptyState";
import { ErrorState } from "../../../core/components/ErrorState";
import { PlayerPageSkeleton } from "../../../core/components/PageSkeleton";
import { UserIcon } from "../../../core/components/icons";
import { isApiError } from "../../../core/api/errors";
import { useAchievements, usePlayerProfile } from "../api/queries";
import { AchievementProgress } from "../components/AchievementProgress";
import { PlayerHeader } from "../components/PlayerHeader";
import { PlayerSearch } from "../components/PlayerSearch";
import { PlayerStats } from "../components/PlayerStats";
import { RankingList } from "../components/RankingList";

function isPlayerNotFound(error: unknown): boolean {
  if (!isApiError(error)) return false;
  return error.isNotFound || error.code === "ERR_PLAYER_NOT_FOUND";
}

function PlayerPageSearch() {
  const [searchValue, setSearchValue] = useState("");
  return <PlayerSearch value={searchValue} onValueChange={setSearchValue} />;
}

export function PlayerPage() {
  const { playerName = "" } = useParams<{ playerName: string }>();
  const profileQuery = usePlayerProfile(playerName);
  const achievementsQuery = useAchievements(playerName);

  const showSkeleton =
    profileQuery.isPending ||
    (profileQuery.isSuccess && achievementsQuery.isPending);
  const profileError = profileQuery.isError ? profileQuery.error : null;

  return (
    <div className="flex flex-1 flex-col gap-6 animate-fade-in">
      <div className="max-w-xl">
        <PlayerPageSearch key={playerName} />
      </div>

      {showSkeleton ? (
        <PlayerPageSkeleton />
      ) : profileQuery.isError ? (
        isPlayerNotFound(profileError) ? (
          <EmptyState
            title="Player not found"
            titleAs="h1"
            description={`We could not find a player named "${playerName}". Check the spelling or search for another player.`}
            icon={<UserIcon className="size-5" />}
          />
        ) : (
          <ErrorState
            title="Unable to load player"
            error={profileError}
            onRetry={() => {
              void profileQuery.refetch();
            }}
          />
        )
      ) : (
        <div className="flex flex-col gap-5">
          <PlayerHeader profile={profileQuery.data} />
          <PlayerStats profile={profileQuery.data} />
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
            <RankingList entries={profileQuery.data.entries} className="min-w-0" />
            <AchievementProgress
              player={profileQuery.data.player}
              completed={achievementsQuery.data?.completed}
              total={achievementsQuery.data?.total}
              error={
                achievementsQuery.isError ? achievementsQuery.error : undefined
              }
              onRetry={() => {
                void achievementsQuery.refetch();
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
