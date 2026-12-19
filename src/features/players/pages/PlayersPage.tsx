import { Link } from "react-router-dom";
import { EmptyState } from "../../../core/components/EmptyState";
import { ErrorState } from "../../../core/components/ErrorState";
import { Skeleton } from "../../../core/components/Skeleton";
import { ArrowRightIcon, UserIcon } from "../../../core/components/icons";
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
      <header className="flex flex-col gap-3 border-b border-subtle pb-5">
        <p className="mono-label flex items-center gap-2.5 text-accent">
          <span aria-hidden="true" className="inline-block h-px w-6 bg-accent" />
          Player directory
        </p>
        <h1 className="display-caps text-4xl text-primary sm:text-6xl">Players</h1>
        <p className="max-w-2xl text-sm text-secondary sm:text-base">
          Search for a Monumenta player to view their Veda weight, board placements and
          achievement progress.
        </p>
      </header>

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
            <Skeleton key={index} className="h-11 w-full rounded-card" />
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
        <section aria-label="Player results" className="flex flex-col gap-2">
          <h2 className="mono-label text-muted">
            {players.length} {players.length === 1 ? "result" : "results"}
          </h2>
          <ul className="divide-y divide-subtle overflow-hidden rounded-card border border-subtle bg-surface-raised">
            {players.map((name) => (
              <li key={name}>
                <Link
                  to={`/players/${encodeURIComponent(name)}`}
                  className="group flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-primary transition-colors duration-150 ease-standard hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                >
                  <span
                    aria-hidden="true"
                    className="flex size-7 shrink-0 items-center justify-center rounded-none border border-accent-border bg-accent-surface font-mono text-label font-bold text-accent uppercase"
                  >
                    {name.slice(0, 1)}
                  </span>
                  <span className="flex-1 truncate">{name}</span>
                  <ArrowRightIcon className="size-3.5 text-muted transition-colors duration-150 ease-standard group-hover:text-accent" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
