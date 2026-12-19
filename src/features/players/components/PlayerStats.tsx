import { cn } from "../../../core/lib/cn";
import { formatNumber, formatRank, formatWeight } from "../../../core/lib/format";
import type { PlayerProfile } from "../api/types";

export interface PlayerStatsProps {
  profile: Pick<PlayerProfile, "weight" | "weightRank" | "totalEntries">;
}

export function PlayerStats({ profile }: PlayerStatsProps) {
  const rankLabel = profile.weightRank > 0 ? formatRank(profile.weightRank) : "Unranked";
  const stats = [
    { label: "Veda weight", value: formatWeight(profile.weight), accent: true },
    { label: "Global rank", value: rankLabel, accent: false },
    { label: "Board entries", value: formatNumber(profile.totalEntries), accent: false },
  ];

  return (
    <dl className="grid gap-3 sm:grid-cols-3" aria-label="Player statistics">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="rounded-card border border-subtle bg-surface-raised px-4 py-3"
        >
          <dt className="mono-label text-muted">{stat.label}</dt>
          <dd
            className={cn(
              "mt-1 font-mono text-3xl font-bold tracking-tight tabular-nums",
              stat.accent ? "text-accent" : "text-primary",
            )}
          >
            {stat.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
