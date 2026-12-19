import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { cn } from "../../core/lib/cn";
import { NAV_ITEMS, SITE_NAME } from "../../core/lib/constants";
import { prefetchLeaderboards } from "../../features/leaderboards/prefetch";
import { prefetchPlayers } from "../../features/players/prefetch";
import { CloseIcon, MenuIcon } from "../../core/components/icons";
import { MobileNav } from "./MobileNav";

function prefetchFor(to: string) {
  if (to === "/leaderboards") prefetchLeaderboards();
  if (to === "/players") prefetchPlayers();
}

function desktopNavClass({ isActive }: { isActive: boolean }): string {
  return cn(
    "rounded-control px-3 py-2 text-sm font-medium transition-colors duration-150 ease-standard",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
    isActive
      ? "bg-accent-surface text-accent"
      : "text-secondary hover:bg-surface-hover hover:text-primary",
  );
}

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const locationKey = `${location.pathname}${location.search}`;
  const [lastLocationKey, setLastLocationKey] = useState(locationKey);

  if (lastLocationKey !== locationKey) {
    setLastLocationKey(locationKey);
    if (mobileOpen) setMobileOpen(false);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-subtle bg-surface-glass backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          to="/"
          className="group inline-flex items-center gap-2.5 rounded-control focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          aria-label={`${SITE_NAME} home`}
        >
          <span className="flex size-8 items-center justify-center rounded-control border border-accent-border bg-accent-surface text-sm font-semibold text-accent transition-colors duration-150 ease-standard group-hover:border-accent">
            V
          </span>
          <span className="text-lg font-semibold tracking-tight text-primary">
            {SITE_NAME}
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={desktopNavClass}
              onMouseEnter={() => prefetchFor(item.to)}
              onFocus={() => prefetchFor(item.to)}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <button
          type="button"
          className="inline-flex size-10 items-center justify-center rounded-control border border-subtle bg-surface-raised text-secondary transition-colors duration-150 ease-standard hover:border-strong hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring md:hidden"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
          onClick={() => setMobileOpen((current) => !current)}
        >
          {mobileOpen ? <CloseIcon className="size-5" /> : <MenuIcon className="size-5" />}
        </button>
      </div>

      <MobileNav open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </header>
  );
}
