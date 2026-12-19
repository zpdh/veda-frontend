import { Badge, type BadgeVariant } from "../../../core/components/Badge";
import { CrownIcon } from "../../../core/components/icons";
import { formatRank } from "../../../core/lib/format";
import type { PlayerProfile } from "../api/types";
import { Badges } from "./Badges";

function rankBadgeVariant(weightRank: number): BadgeVariant {
  if (weightRank === 1) return "rank1";
  if (weightRank === 2) return "rank2";
  if (weightRank === 3) return "rank3";
  if (weightRank > 0) return "accent";
  return "neutral";
}

export interface PlayerHeaderProps {
  profile: Pick<PlayerProfile, "player" | "weightRank" | "entries">;
}

export function PlayerHeader({ profile }: PlayerHeaderProps) {
  const ranked = profile.weightRank > 0;
  const rankLabel = ranked ? `Global ${formatRank(profile.weightRank)}` : "Unranked";

  return (
    <header className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-wide text-secondary uppercase">
            Player
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-primary sm:text-4xl">
            {profile.player}
          </h1>
        </div>
        <Badge
          variant={rankBadgeVariant(profile.weightRank)}
          className="w-fit gap-1.5 px-3 py-1 text-sm"
        >
          <CrownIcon className="size-4" />
          {rankLabel}
        </Badge>
      </div>
      <Badges entries={profile.entries} />
    </header>
  );
}
