import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { Badge } from "../../../core/components/Badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../../core/components/Card";
import { EmptyState } from "../../../core/components/EmptyState";
import { ErrorState } from "../../../core/components/ErrorState";
import { Skeleton } from "../../../core/components/Skeleton";
import { categoryToken } from "../../../core/lib/categoryToken";
import {
  DEFAULT_PAGE_SIZE,
  GLOBAL_BOARD_ID,
  GLOBAL_BOARD_LABEL,
} from "../../../core/lib/constants";
import { formatDateTime, formatNumber } from "../../../core/lib/format";
import {
  useLeaderboardObjectives,
  useLeaderboardScores,
  useWeightLeaderboard,
} from "../api/queries";
import { CategoryFilter } from "../components/CategoryFilter";
import { LeaderboardPicker } from "../components/LeaderboardPicker";
import { Pagination } from "../components/Pagination";
import { ScoreTable } from "../components/ScoreTable";
import { WeightTable } from "../components/WeightTable";

function parsePageParam(value: string | null): number {
  if (!value) return 1;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) return 1;
  return parsed;
}

function TableSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div role="status" aria-label="Loading leaderboard" className="p-3">
      <div className="flex items-center gap-4 border-b border-subtle pb-2.5">
        <Skeleton className="h-3 w-12" />
        <Skeleton className="h-3 flex-1" />
        <Skeleton className="h-3 w-16" />
      </div>
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex items-center gap-4 border-b border-subtle py-2.5 last:border-b-0">
          <Skeleton className="h-4 w-10" />
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="h-4 w-16" />
        </div>
      ))}
    </div>
  );
}

export function LeaderboardsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const objectiveParam = searchParams.get("objective");
  const categoryParam = searchParams.get("category");
  const category = categoryParam?.trim() ? categoryParam : null;
  const page = parsePageParam(searchParams.get("page"));
  const isGlobal = !objectiveParam || objectiveParam === GLOBAL_BOARD_ID;
  const selectedObjective = isGlobal ? null : objectiveParam;

  const updateParams = useCallback(
    (updates: Record<string, string | null>) => {
      setSearchParams((previous) => {
        const next = new URLSearchParams(previous);
        for (const [key, value] of Object.entries(updates)) {
          if (value === null) next.delete(key);
          else next.set(key, value);
        }
        return next;
      });
    },
    [setSearchParams],
  );

  const handleObjectiveSelect = useCallback(
    (objectiveId: string) => {
      updateParams({ objective: objectiveId, page: null });
    },
    [updateParams],
  );

  const handleCategoryChange = useCallback(
    (nextCategory: string | null) => {
      updateParams({ category: nextCategory, page: null });
    },
    [updateParams],
  );

  const handlePageChange = useCallback(
    (nextPage: number) => {
      updateParams({ page: nextPage <= 1 ? null : String(nextPage) });
    },
    [updateParams],
  );

  const objectivesQuery = useLeaderboardObjectives();
  const weightQuery = useWeightLeaderboard({ enabled: isGlobal });
  const scoresQuery = useLeaderboardScores(
    selectedObjective,
    page,
    DEFAULT_PAGE_SIZE,
  );

  const objectives = useMemo(
    () => objectivesQuery.data?.objectives ?? [],
    [objectivesQuery.data],
  );

  const categories = useMemo(() => {
    const seen = new Set<string>();
    const result: string[] = [];
    for (const objective of objectives) {
      if (!seen.has(objective.category)) {
        seen.add(objective.category);
        result.push(objective.category);
      }
    }
    return result;
  }, [objectives]);

  const counts = useMemo(() => {
    const result: Record<string, number> = {};
    for (const objective of objectives) {
      result[objective.category] = (result[objective.category] ?? 0) + 1;
    }
    return result;
  }, [objectives]);

  const selectedMeta = useMemo(
    () =>
      selectedObjective
        ? (objectives.find((item) => item.objective === selectedObjective) ??
          null)
        : null,
    [objectives, selectedObjective],
  );

  const scoresData = scoresQuery.data;
  const boardTitle = isGlobal
    ? GLOBAL_BOARD_LABEL
    : (scoresData?.displayName ??
      selectedMeta?.displayName ??
      selectedObjective ??
      "Leaderboard");
  const boardCategory = isGlobal
    ? null
    : (scoresData?.category ?? selectedMeta?.category ?? null);
  const total = scoresData?.total;
  const limit = scoresData?.limit ?? DEFAULT_PAGE_SIZE;

  const busy = isGlobal
    ? weightQuery.isPending || weightQuery.isFetching
    : scoresQuery.isPending || scoresQuery.isFetching;

  const categoryTokenValue = boardCategory ? categoryToken(boardCategory) : null;

  return (
    <div className="flex flex-1 flex-col gap-6 animate-fade-in">
      <header className="flex flex-col gap-3 border-b border-subtle pb-5">
        <p className="mono-label flex items-center gap-2.5 text-accent">
          <span aria-hidden="true" className="inline-block h-px w-6 bg-accent" />
          Monumenta rankings
        </p>
        <h1 className="display-caps text-4xl text-primary sm:text-6xl">Leaderboards</h1>
        <p className="max-w-2xl text-sm text-secondary sm:text-base">
          Browse objective rankings by category or switch to the Global Veda
          weight board. Every view has a shareable URL.
        </p>
      </header>

      <section aria-label="Leaderboard controls" className="flex flex-col gap-3">
        <LeaderboardPicker
          objectives={objectives}
          category={category}
          onSelect={handleObjectiveSelect}
          loading={objectivesQuery.isPending}
          className="max-w-sm"
        />
        <CategoryFilter
          categories={categories}
          value={category}
          onChange={handleCategoryChange}
          counts={counts}
          totalCount={objectivesQuery.data ? objectives.length : undefined}
        />
        {objectivesQuery.isError ? (
          <ErrorState
            title="Could not load leaderboards"
            error={objectivesQuery.error}
            onRetry={() => {
              void objectivesQuery.refetch();
            }}
          />
        ) : null}
      </section>

      <Card>
        <CardHeader className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle>{boardTitle}</CardTitle>
            <CardDescription>
              {isGlobal
                ? weightQuery.data
                  ? `Updated ${formatDateTime(weightQuery.data.generatedAt)}`
                  : "Overall Veda weight standings"
                : total !== undefined
                  ? `${formatNumber(total)} ranked players`
                  : "Objective leaderboard"}
            </CardDescription>
          </div>
          {!isGlobal && boardCategory && categoryTokenValue ? (
            <Badge variant="neutral" className="gap-1.5">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-none"
                style={{ backgroundColor: `var(${categoryTokenValue.varName})` }}
              />
              {boardCategory}
            </Badge>
          ) : null}
        </CardHeader>

        <CardContent className="p-0">
          <div aria-busy={busy}>
            {isGlobal ? (
              weightQuery.isError ? (
                <div className="p-3">
                  <ErrorState
                    title="Could not load Global weight"
                    error={weightQuery.error}
                    onRetry={() => {
                      void weightQuery.refetch();
                    }}
                  />
                </div>
              ) : weightQuery.isPending ? (
                <TableSkeleton />
              ) : weightQuery.data.entries.length === 0 ? (
                <div className="p-3">
                  <EmptyState
                    title="No weight standings yet"
                    description="The Global weight board has no ranked players yet."
                  />
                </div>
              ) : (
                <WeightTable entries={weightQuery.data.entries} />
              )
            ) : scoresQuery.isError ? (
              <div className="p-3">
                <ErrorState
                  title="Could not load leaderboard scores"
                  error={scoresQuery.error}
                  onRetry={() => {
                    void scoresQuery.refetch();
                  }}
                />
              </div>
            ) : scoresQuery.isPending ? (
              <TableSkeleton />
            ) : scoresData && scoresData.scores.length === 0 ? (
              <div className="p-3">
                <EmptyState
                  title="No scores yet"
                  description="This leaderboard has no ranked players yet."
                />
              </div>
            ) : scoresData ? (
              <>
                <ScoreTable
                  scores={scoresData.scores}
                  caption={`${boardTitle} scores`}
                />
                <Pagination
                  page={page}
                  total={scoresData.total}
                  limit={limit}
                  onPageChange={handlePageChange}
                  isFetching={scoresQuery.isFetching}
                />
              </>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
