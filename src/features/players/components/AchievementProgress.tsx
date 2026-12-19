import { isApiError } from "../../../core/api/errors";
import { Card, CardContent, CardHeader, CardTitle } from "../../../core/components/Card";
import { ErrorState } from "../../../core/components/ErrorState";
import { clampPercent, formatNumber, formatPercent } from "../../../core/lib/format";

export interface AchievementProgressProps {
  player: string;
  completed?: number;
  total?: number;
  error?: unknown;
  onRetry?: () => void;
}

export function AchievementProgress({
  player,
  completed,
  total,
  error,
  onRetry,
}: AchievementProgressProps) {
  return (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle>Achievement progress</CardTitle>
      </CardHeader>
      <CardContent>
        {error !== undefined && error !== null ? (
          isApiError(error) && (error.isNotFound || error.code === "ERR_PLAYER_NOT_FOUND") ? (
            <p className="py-2 text-sm text-muted">
              No achievement data is available for this player.
            </p>
          ) : (
            <ErrorState
              title="Achievements unavailable"
              error={error}
              onRetry={onRetry}
              className="py-6"
            />
          )
        ) : completed === undefined || total === undefined ? null : (
          <AchievementProgressContent
            player={player}
            completed={completed}
            total={total}
          />
        )}
      </CardContent>
    </Card>
  );
}

interface AchievementProgressContentProps {
  player: string;
  completed: number;
  total: number;
}

function AchievementProgressContent({
  player,
  completed,
  total,
}: AchievementProgressContentProps) {
  const percent = total > 0 ? clampPercent((completed / total) * 100) : 0;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-2">
        <p className="font-mono text-3xl font-bold tracking-tight text-primary tabular-nums">
          {formatNumber(completed)}
          <span className="text-base font-normal text-muted"> / {formatNumber(total)}</span>
        </p>
        <p className="font-mono text-sm font-semibold text-accent tabular-nums">
          {formatPercent(percent, 1)}
        </p>
      </div>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(percent)}
        aria-label={`Achievement completion for ${player}`}
        className="h-1.5 w-full overflow-hidden rounded-none bg-surface-hover"
      >
        <div
          className="h-full rounded-none bg-accent transition-all duration-200 ease-standard"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="mono-label text-muted">
        {formatNumber(completed)} of {formatNumber(total)} achievements completed
      </p>
    </div>
  );
}
