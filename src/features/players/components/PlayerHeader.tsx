import { CrownIcon } from "../../../core/components/icons";
import { formatRank } from "../../../core/lib/format";
import type { PlayerProfile } from "../api/types";
import { Badges } from "./Badges";

export interface PlayerHeaderProps {
  profile: Pick<PlayerProfile, "player" | "weightRank" | "entries">;
}

export function PlayerHeader({ profile }: PlayerHeaderProps) {
  const ranked = profile.weightRank > 0;
  const rankLabel = ranked ? `Global ${formatRank(profile.weightRank)}` : "Unranked";

  return (
    <header className="flex flex-col gap-4">
      <div className="flex flex-col gap-4 border-b border-subtle pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <span
            aria-hidden="true"
            className="flex size-14 shrink-0 items-center justify-center rounded-none border border-accent-border bg-accent-surface font-mono text-xl font-bold text-accent uppercase"
          >
            {profile.player.slice(0, 1)}
          </span>
          <div className="min-w-0">
            <p className="mono-label text-accent">Player</p>
            <h1 className="mt-1 truncate text-4xl font-extrabold tracking-tight text-primary sm:text-5xl">
              {profile.player}
            </h1>
          </div>
        </div>

        <div className="flex w-fit items-center gap-3 rounded-card border border-subtle bg-surface-raised px-4 py-2.5">
          <CrownIcon className="size-4 text-accent" />
          <div>
            <p className="mono-label text-muted">Veda rank</p>
            <p className="font-mono text-lg leading-tight font-bold text-accent tabular-nums">
              {rankLabel}
            </p>
          </div>
        </div>
      </div>
      <Badges entries={profile.entries} />
    </header>
  );
}
