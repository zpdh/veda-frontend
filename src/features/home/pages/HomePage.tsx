import { Link } from "react-router-dom";
import { buttonClassName } from "../../../core/lib/buttonStyles";
import { ArrowRightIcon, CrownIcon, MedalIcon, UserIcon } from "../../../core/components/icons";
import { SITE_TAGLINE } from "../../../core/lib/constants";
import { usePrefetchRoute } from "../../../core/hooks/usePrefetchRoute";

const FEATURES = [
  {
    title: "Leaderboards",
    description:
      "Browse every Monumenta objective by category, page through scores and inspect the Global Veda weight board.",
    to: "/leaderboards",
    linkLabel: "Open leaderboards",
    icon: CrownIcon,
  },
  {
    title: "Player profiles",
    description:
      "Look up a player to see their Veda weight, global rank, board placements and top-10 badges.",
    to: "/players",
    linkLabel: "Find a player",
    icon: UserIcon,
  },
  {
    title: "Achievement progress",
    description:
      "Track completed advancements against the current eligible total, right on each player profile.",
    to: "/players",
    linkLabel: "Search players",
    icon: MedalIcon,
  },
] as const;

export function HomePage() {
  const prefetchRoute = usePrefetchRoute();

  return (
    <div className="flex flex-1 flex-col animate-fade-in">
      <section className="flex flex-col gap-6 pt-6 pb-16 sm:pt-14 sm:pb-24">
        <div className="flex flex-col gap-4">
          <p className="mono-label flex items-center gap-2.5 text-accent">
            <span aria-hidden="true" className="inline-block h-px w-6 bg-accent" />
            Monumenta data tracker
          </p>
          <h1 className="display-caps text-6xl text-primary sm:text-8xl">Veda</h1>
          <p className="max-w-2xl text-base text-secondary sm:text-lg">
            {SITE_TAGLINE}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/leaderboards"
            className={buttonClassName("primary", "lg")}
            onMouseEnter={() => prefetchRoute("/leaderboards")}
            onFocus={() => prefetchRoute("/leaderboards")}
          >
            Explore leaderboards
            <ArrowRightIcon className="size-3.5" />
          </Link>
          <Link
            to="/players"
            className={buttonClassName("secondary", "lg")}
            onMouseEnter={() => prefetchRoute("/players")}
            onFocus={() => prefetchRoute("/players")}
          >
            Search players
          </Link>
        </div>
      </section>

      <section aria-labelledby="home-features-heading" className="pb-6">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2 border-b border-subtle pb-3">
          <h2
            id="home-features-heading"
            className="text-xl font-extrabold tracking-[0.02em] text-primary uppercase"
          >
            Everything in one place
          </h2>
          <p className="mono-label text-muted">Monumenta API + Veda snapshots</p>
        </div>
        <div className="grid divide-y divide-subtle rounded-card border border-subtle bg-surface-raised md:grid-cols-3 md:divide-x md:divide-y-0">
          {FEATURES.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div key={feature.title} className="flex flex-col gap-3 p-5">
                <div className="flex items-center justify-between">
                  <span className="mono-label text-muted">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <Icon className="size-4 text-accent" />
                </div>
                <h3 className="text-sm font-bold tracking-[0.08em] text-primary uppercase">
                  {feature.title}
                </h3>
                <p className="flex-1 text-sm leading-relaxed text-secondary">
                  {feature.description}
                </p>
                <Link
                  to={feature.to}
                  onMouseEnter={() => prefetchRoute(feature.to)}
                  onFocus={() => prefetchRoute(feature.to)}
                  className="mono-label inline-flex w-fit items-center gap-1.5 rounded-control text-accent transition-colors duration-150 ease-standard hover:text-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                >
                  {feature.linkLabel}
                  <ArrowRightIcon className="size-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
