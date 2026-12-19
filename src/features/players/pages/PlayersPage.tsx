import { Link } from "react-router-dom";
import { EmptyState } from "../../../core/components/EmptyState";
import { ErrorState } from "../../../core/components/ErrorState";
import { Skeleton } from "../../../core/components/Skeleton";
import { UserIcon } from "../../../core/components/icons";
import { useDebouncedValue } from "../../../core/hooks/useDebouncedValue";
import { useQueryParamState } from "../../../core/hooks/useQueryParamState";
import { PLAYER_SEARCH_LIMIT } from "../../../core/lib/constants";
import { usePlayerSearch } from "../api/queries";
import { PlayerSearch } from "../components/PlayerSearch";

export function PlayersPage() {
  const [q, setQ] = useQueryParamState("q", { replace: true });
  const trimmedQ = q.trim();
  const debouncedQ = useDebouncedValue(trimmedQ, 250);
  const { data, isPending, isError, error, refetch } = usePlayerSearch(
    debouncedQ,
    PLAYER_SEARCH_LIMIT,
  );

  const players = data?.players ?? [];

  return (
    <div className="flex flex-1 flex-col gap-6 animate-fade-in">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-semibold tracking-tight text-primary sm:text-4xl">
          Players
        </h1>
        <p className="max-w-2xl text-sm text-secondary">
          Search for a Monumenta player to view their Veda weight, board placements and
          achievement progress.
        </p>
      </div>

      <div className="max-w-xl">
        <PlayerSearch value={q} onValueChange={setQ} />
      </div>

      {trimmedQ.length === 0 ? (
        <EmptyState
          title="Search for a player"
          description="Enter a player name above to find their profile."
          icon={<UserIcon className="size-5" />}
        />
      ) : isPending ? (
        <div
          role="status"
          aria-busy="true"
          aria-label="Loading players"
          className="flex flex-col gap-2"
        >
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-12 w-full rounded-card" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          title="Unable to search players"
          error={error}
          onRetry={() => {
            void refetch();
          }}
        />
      ) : players.length === 0 ? (
        <EmptyState
          title="No players found"
          description={`No players match "${trimmedQ}".`}
          icon={<UserIcon className="size-5" />}
        />
      ) : (
        <section aria-label="Player results" className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold tracking-tight text-secondary">
            {players.length} {players.length === 1 ? "result" : "results"}
          </h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {players.map((name) => (
              <li key={name}>
                <Link
                  to={`/players/${encodeURIComponent(name)}`}
                  className="flex items-center gap-3 rounded-card border border-subtle bg-surface-raised px-4 py-3 text-sm font-medium text-primary transition-colors duration-150 ease-standard hover:border-strong hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                >
                  <span className="flex size-8 items-center justify-center rounded-pill border border-accent-border bg-accent-surface text-accent">
                    <UserIcon className="size-4" />
                  </span>
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
