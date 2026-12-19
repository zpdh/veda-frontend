import { Card, CardContent } from "../../../core/components/Card";
import { formatNumber, formatRank, formatWeight } from "../../../core/lib/format";
import type { PlayerProfile } from "../api/types";

export interface PlayerStatsProps {
  profile: Pick<PlayerProfile, "weight" | "weightRank" | "totalEntries">;
}

export function PlayerStats({ profile }: PlayerStatsProps) {
  const rankLabel = profile.weightRank > 0 ? formatRank(profile.weightRank) : "Unranked";

  return (
    <dl className="grid gap-4 sm:grid-cols-3" aria-label="Player statistics">
      <Card>
        <CardContent>
          <dt className="text-xs font-medium tracking-wide text-muted uppercase">
            Veda weight
          </dt>
          <dd className="mt-1 text-2xl font-semibold tracking-tight text-primary tabular-nums">
            {formatWeight(profile.weight)}
          </dd>
        </CardContent>
      </Card>
      <Card>
        <CardContent>
          <dt className="text-xs font-medium tracking-wide text-muted uppercase">
            Global rank
          </dt>
          <dd className="mt-1 text-2xl font-semibold tracking-tight text-primary tabular-nums">
            {rankLabel}
          </dd>
        </CardContent>
      </Card>
      <Card>
        <CardContent>
          <dt className="text-xs font-medium tracking-wide text-muted uppercase">
            Board entries
          </dt>
          <dd className="mt-1 text-2xl font-semibold tracking-tight text-primary tabular-nums">
            {formatNumber(profile.totalEntries)}
          </dd>
        </CardContent>
      </Card>
    </dl>
  );
}
