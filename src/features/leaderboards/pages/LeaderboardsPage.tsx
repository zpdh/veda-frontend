import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Badge } from "../../../core/components/Badge";
import { Button } from "../../../core/components/Button";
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
import { GLOBAL_BOARD_ID, GLOBAL_BOARD_LABEL } from "../../../core/lib/constants";
import { formatDateTime, formatNumber } from "../../../core/lib/format";
import {
  useLeaderboardObjectives,
  useLeaderboardScores,
  useWeightLeaderboard,
} from "../api/queries";
import { CategoryFilter } from "../components/CategoryFilter";
import { LeaderboardList } from "../components/LeaderboardList";
import { LeaderboardPicker } from "../components/LeaderboardPicker";
import { LoadMoreSentinel } from "../components/LoadMoreSentinel";
import { ScoreTable } from "../components/ScoreTable";
import { WeightTable } from "../components/WeightTable";

function TableSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div role="status" aria-label="Loading leaderboard" className="p-3">
      <div className="flex items-center gap-4 border-b border-subtle pb-2.5">
        <Skeleton className="h-3 w-12" />
        <Skeleton className="h-3 flex-1" />
        <Skeleton className="h-3 w-16" />
      </div>
      {Array.from({ length: rows }, (_, index) => (
        <div
          key={index}
          className="flex items-center gap-4 border-b border-subtle py-2.5 last:border-b-0"
        >
          <Skeleton className="h-4 w-10" />
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="h-4 w-16" />
        </div>
      ))}
    </div>
  );
}

function LoadingMore() {
  return (
    <div
      role="status"
      aria-label="Loading more entries"
      className="flex items-center justify-center gap-3 py-3"
    >
      <Skeleton className="h-3 w-20" />
      <Skeleton className="h-3 w-28" />
    </div>
  );
}

function LoadMoreError({ onRetry }: { onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-center gap-3 border-t border-subtle px-3 py-3 text-sm text-secondary"
    >
      <span>Couldn&apos;t load more entries.</span>
      <Button variant="secondary" size="sm" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}

export function LeaderboardsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [scrollNode, setScrollNode] = useState<HTMLDivElement | null>(null);
  const [category, setCategory] = useState<string | null>(null);
  const setScrollContainer = useCallback((node: HTMLDivElement | null) => {
    scrollRef.current = node;
    setScrollNode(node);
  }, []);

  const objectiveParam = searchParams.get("objective");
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
        next.delete("page");
        return next;
      });
    },
    [setSearchParams],
  );

  const handleObjectiveSelect = useCallback(
    (objectiveId: string) => {
      updateParams({
        objective: objectiveId === GLOBAL_BOARD_ID ? null : objectiveId,
      });
    },
    [updateParams],
  );

  const handleGlobalSelect = useCallback(() => {
    updateParams({ objective: null });
  }, [updateParams]);

  const objectivesQuery = useLeaderboardObjectives();
  const weightQuery = useWeightLeaderboard({ enabled: isGlobal });
  const scoresQuery = useLeaderboardScores(selectedObjective, {
    enabled: !isGlobal,
  });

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

  const activeCategory = useMemo(() => {
    if (!category) return null;
    const normalized = category.trim().toLowerCase();
    return (
      categories.find((item) => item.trim().toLowerCase() === normalized) ??
      null
    );
  }, [categories, category]);

  const filteredObjectives = useMemo(() => {
    if (!activeCategory) return objectives;
    const normalized = activeCategory.trim().toLowerCase();
    return objectives.filter(
      (objective) => objective.category.trim().toLowerCase() === normalized,
    );
  }, [objectives, activeCategory]);

  const selectedMeta = useMemo(
    () =>
      selectedObjective
        ? (objectives.find((item) => item.objective === selectedObjective) ??
          null)
        : null,
    [objectives, selectedObjective],
  );

  const weightPages = weightQuery.data?.pages;
  const weightEntries = useMemo(
    () => weightPages?.flatMap((page) => page.entries) ?? [],
    [weightPages],
  );
  const weightTotal = weightPages?.[0]?.total;
  const weightGeneratedAt = weightPages?.[0]?.generatedAt;

  const scorePages = scoresQuery.data?.pages;
  const scores = useMemo(
    () => scorePages?.flatMap((page) => page.scores) ?? [],
    [scorePages],
  );
  const scoresFirst = scorePages?.[0];

  const boardTitle = isGlobal
    ? GLOBAL_BOARD_LABEL
    : (scoresFirst?.displayName ??
      selectedMeta?.displayName ??
      selectedObjective ??
      "Leaderboard");
  const boardCategory = isGlobal
    ? null
    : (scoresFirst?.category ?? selectedMeta?.category ?? null);
  const total = isGlobal ? weightTotal : scoresFirst?.total;

  const busy = isGlobal
    ? weightQuery.isPending || weightQuery.isFetching
    : scoresQuery.isPending || scoresQuery.isFetching;

  const categoryTokenValue = boardCategory ? categoryToken(boardCategory) : null;

  const boardKey = isGlobal ? GLOBAL_BOARD_ID : selectedObjective;
  useEffect(() => {
    const node = scrollRef.current;
    if (node) node.scrollTop = 0;
  }, [boardKey]);

  return (
    <div className="flex flex-1 flex-col gap-6 animate-fade-in">
      <header className="flex flex-col gap-3 border-b border-subtle pb-5">
        <h1 className="display-caps text-4xl text-primary sm:text-6xl">
          Leaderboards
        </h1>
        <p className="max-w-2xl text-sm text-secondary sm:text-base">
          Browse objective rankings by category or switch to the Global Veda
          weight board. Every leaderboard has a shareable link.
        </p>
      </header>

      <section aria-label="Leaderboard controls" className="flex flex-col gap-3">
        <CategoryFilter
          categories={categories}
          value={activeCategory}
          onChange={setCategory}
          counts={counts}
          totalCount={objectivesQuery.data ? objectives.length : undefined}
        />

        <div className="rounded-card border border-subtle bg-surface-raised">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-subtle px-3 py-2">
            <span className="mono-label text-muted">
              {activeCategory
                ? `${activeCategory} leaderboards`
                : "All leaderboards"}
              {objectivesQuery.data ? ` · ${filteredObjectives.length}` : ""}
            </span>
            <LeaderboardPicker
              objectives={objectives}
              category={activeCategory}
              onSelect={handleObjectiveSelect}
              loading={objectivesQuery.isPending}
              hideLabel
              className="w-full max-w-xs"
            />
          </div>
          <LeaderboardList
            objectives={filteredObjectives}
            selected={selectedObjective}
            onSelect={handleObjectiveSelect}
            loading={objectivesQuery.isPending}
            isGlobal={isGlobal}
            onSelectGlobal={handleGlobalSelect}
          />
        </div>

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
                ? weightGeneratedAt
                  ? `${formatNumber(total ?? 0)} ranked players · Updated ${formatDateTime(weightGeneratedAt)}`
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
          <div
            ref={setScrollContainer}
            data-testid="leaderboard-scroll"
            aria-busy={busy}
            className="max-h-[60vh] min-h-[320px] overflow-y-auto"
          >
            {isGlobal ? (
              weightQuery.isError && weightEntries.length === 0 ? (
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
              ) : weightEntries.length === 0 ? (
                <div className="p-3">
                  <EmptyState
                    title="No weight standings yet"
                    description="The Global weight board has no ranked players yet."
                  />
                </div>
              ) : (
                <>
                  <WeightTable entries={weightEntries} />
                  {weightQuery.isFetchNextPageError ? (
                    <LoadMoreError
                      onRetry={() => {
                        void weightQuery.fetchNextPage();
                      }}
                    />
                  ) : (
                    <div className="flex flex-col items-center">
                      {weightQuery.isFetchingNextPage ? <LoadingMore /> : null}
                      <LoadMoreSentinel
                        root={scrollNode}
                        disabled={
                          !weightQuery.hasNextPage ||
                          weightQuery.isFetchingNextPage ||
                          weightQuery.isFetchNextPageError
                        }
                        onVisible={() => {
                          void weightQuery.fetchNextPage();
                        }}
                      />
                      {!weightQuery.hasNextPage ? (
                        <p className="mono-label py-3 text-muted">
                          End of board · {formatNumber(weightEntries.length)}{" "}
                          entries
                        </p>
                      ) : null}
                    </div>
                  )}
                </>
              )
            ) : scoresQuery.isError && scores.length === 0 ? (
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
            ) : scores.length === 0 ? (
              <div className="p-3">
                <EmptyState
                  title="No scores yet"
                  description="This leaderboard has no ranked players yet."
                />
              </div>
            ) : (
              <>
                <ScoreTable scores={scores} caption={`${boardTitle} scores`} />
                {scoresQuery.isFetchNextPageError ? (
                  <LoadMoreError
                    onRetry={() => {
                      void scoresQuery.fetchNextPage();
                    }}
                  />
                ) : (
                  <div className="flex flex-col items-center">
                    {scoresQuery.isFetchingNextPage ? <LoadingMore /> : null}
                    <LoadMoreSentinel
                      root={scrollNode}
                      disabled={
                        !scoresQuery.hasNextPage ||
                        scoresQuery.isFetchingNextPage ||
                        scoresQuery.isFetchNextPageError
                      }
                      onVisible={() => {
                        void scoresQuery.fetchNextPage();
                      }}
                    />
                    {!scoresQuery.hasNextPage ? (
                      <p className="mono-label py-3 text-muted">
                        End of board · {formatNumber(scores.length)} entries
                      </p>
                    ) : null}
                  </div>
                )}
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
