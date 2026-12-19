import { Link } from "react-router-dom";
import { buttonClassName } from "../../../core/lib/buttonStyles";
import { ArrowRightIcon } from "../../../core/components/icons";
import { SITE_TAGLINE } from "../../../core/lib/constants";
import { usePrefetchRoute } from "../../../core/hooks/usePrefetchRoute";

export function HomePage() {
  const prefetchRoute = usePrefetchRoute();

  return (
    <div className="flex flex-1 flex-col animate-fade-in">
      <section className="flex flex-1 flex-col justify-center gap-6 pb-12">
        <div className="flex flex-col gap-4">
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
    </div>
  );
}
