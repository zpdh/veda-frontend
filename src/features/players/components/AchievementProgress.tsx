import { Card, CardContent, CardHeader, CardTitle } from "../../../core/components/Card";
import { ErrorState } from "../../../core/components/ErrorState";
import { Skeleton } from "../../../core/components/Skeleton";
import { clampPercent, formatNumber, formatPercent } from "../../../core/lib/format";
import { useAchievements } from "../api/queries";

export interface AchievementProgressProps {
  player: string;
}

export function AchievementProgress({ player }: AchievementProgressProps) {
  const { data, isPending, isError, error, refetch } = useAchievements(player);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Achievement progress</CardTitle>
      </CardHeader>
      <CardContent>
        {isPending ? (
          <div className="space-y-3" aria-hidden="true">
            <Skeleton className="h-7 w-28" />
            <Skeleton className="h-1.5 w-full" />
            <Skeleton className="h-3 w-36" />
          </div>
        ) : isError ? (
          <ErrorState
            title="Achievements unavailable"
            error={error}
            onRetry={() => {
              void refetch();
            }}
            className="py-6"
          />
        ) : (
          <AchievementProgressContent
            player={player}
            completed={data.completed}
            total={data.total}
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
