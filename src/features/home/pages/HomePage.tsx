import { Link } from "react-router-dom";
import { buttonClassName } from "../../../core/lib/buttonStyles";
import { Card, CardContent } from "../../../core/components/Card";
import { ArrowRightIcon, CrownIcon, MedalIcon, UserIcon } from "../../../core/components/icons";
import { SITE_TAGLINE } from "../../../core/lib/constants";
import { prefetchLeaderboards } from "../../leaderboards/prefetch";
import { prefetchPlayers } from "../../players/prefetch";

const FEATURES = [
  {
    title: "Leaderboards",
    description:
      "Browse every Monumenta objective by category, page through scores and inspect the Global Veda weight board.",
    to: "/leaderboards",
    linkLabel: "Open leaderboards",
    icon: CrownIcon,
    prefetch: prefetchLeaderboards,
  },
  {
    title: "Player profiles",
    description:
      "Look up a player to see their Veda weight, global rank, board placements and top-10 badges.",
    to: "/players",
    linkLabel: "Find a player",
    icon: UserIcon,
    prefetch: prefetchPlayers,
  },
  {
    title: "Achievement progress",
    description:
      "Track completed advancements against the current eligible total, right on each player profile.",
    to: "/players",
    linkLabel: "Search players",
    icon: MedalIcon,
    prefetch: prefetchPlayers,
  },
] as const;

export function HomePage() {
  return (
    <div className="flex flex-1 flex-col gap-16 animate-fade-in sm:gap-20">
      <section className="flex flex-col items-center pt-8 pb-2 text-center sm:pt-16">
        <p className="mb-4 inline-flex items-center gap-2 rounded-pill border border-accent-border bg-accent-surface px-3 py-1 text-xs font-medium tracking-wide text-accent uppercase">
          Monumenta data tracker
        </p>
        <h1 className="text-5xl font-semibold tracking-tight text-primary sm:text-7xl">
          Veda
        </h1>
        <p className="mt-4 max-w-2xl text-base text-secondary sm:text-lg">
          {SITE_TAGLINE}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/leaderboards"
            className={buttonClassName("primary", "lg")}
            onMouseEnter={prefetchLeaderboards}
            onFocus={prefetchLeaderboards}
          >
            Explore leaderboards
            <ArrowRightIcon className="size-4" />
          </Link>
          <Link
            to="/players"
            className={buttonClassName("secondary", "lg")}
            onMouseEnter={prefetchPlayers}
            onFocus={prefetchPlayers}
          >
            Search players
          </Link>
        </div>
      </section>

      <section aria-labelledby="home-features-heading" className="pb-6">
        <div className="mb-5 flex flex-col gap-1 text-center sm:text-left">
          <h2
            id="home-features-heading"
            className="text-xl font-semibold tracking-tight text-primary"
          >
            Everything in one place
          </h2>
          <p className="text-sm text-muted">
            Fast, shareable views backed by the Monumenta API and Veda snapshots.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card key={feature.title} className="flex flex-col">
                <CardContent className="flex flex-1 flex-col p-5">
                  <span className="mb-4 flex size-10 items-center justify-center rounded-control border border-accent-border bg-accent-surface text-accent">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="text-base font-semibold text-primary">
                    {feature.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-secondary">
                    {feature.description}
                  </p>
                  <Link
                    to={feature.to}
                    onMouseEnter={feature.prefetch}
                    onFocus={feature.prefetch}
                    className="mt-5 inline-flex w-fit items-center gap-1.5 rounded-control text-sm font-medium text-accent transition-colors duration-150 ease-standard hover:text-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                  >
                    {feature.linkLabel}
                    <ArrowRightIcon className="size-4" />
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
