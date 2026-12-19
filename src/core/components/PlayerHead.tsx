import { useState } from "react";
import { apiUrl } from "../api/client";
import { cn } from "../lib/cn";

export interface PlayerHeadProps {
  player: string;
  size?: number;
  className?: string;
}

export function PlayerHead({ player, size = 28, className }: PlayerHeadProps) {
  return (
    <PlayerHeadImage
      key={player}
      player={player}
      size={size}
      className={className}
    />
  );
}

function PlayerHeadImage({
  player,
  size,
  className,
}: {
  player: string;
  size: number;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span
        aria-hidden="true"
        style={{ width: size, height: size }}
        className={cn(
          "flex shrink-0 items-center justify-center rounded-none border border-subtle bg-surface-subtle font-mono text-label font-bold text-muted uppercase",
          className,
        )}
      >
        {player.slice(0, 1)}
      </span>
    );
  }

  return (
    <img
      src={apiUrl(`/api/v1/players/${encodeURIComponent(player)}/head`)}
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      style={{ width: size, height: size }}
      className={cn(
        "shrink-0 rounded-none border border-subtle bg-surface-subtle [image-rendering:pixelated]",
        className,
      )}
    />
  );
}
