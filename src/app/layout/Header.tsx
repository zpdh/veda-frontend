import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { cn } from "../../core/lib/cn";
import { NAV_ITEMS, SITE_NAME } from "../../core/lib/constants";
import { usePrefetchRoute } from "../../core/hooks/usePrefetchRoute";
import { CloseIcon, MenuIcon } from "../../core/components/icons";
import { MobileNav } from "./MobileNav";

function desktopNavClass({ isActive }: { isActive: boolean }): string {
  return cn(
    "relative flex h-14 items-center px-3.5 font-mono text-label font-medium tracking-[0.14em] uppercase transition-colors duration-150 ease-standard",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
    isActive
      ? "text-accent after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-accent"
      : "text-secondary hover:text-primary",
  );
}

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const prefetchRoute = usePrefetchRoute();
  const locationKey = `${location.pathname}${location.search}`;
  const [lastLocationKey, setLastLocationKey] = useState(locationKey);

  if (lastLocationKey !== locationKey) {
    setLastLocationKey(locationKey);
    if (mobileOpen) setMobileOpen(false);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-subtle bg-surface-glass backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          to="/"
          className="group inline-flex items-center gap-2.5 rounded-control focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          aria-label={`${SITE_NAME} home`}
        >
          <span className="flex size-7 items-center justify-center rounded-none bg-accent font-mono text-xs font-bold text-accent-foreground transition-colors duration-150 ease-standard group-hover:bg-accent-hover">
            V
          </span>
          <span className="text-base font-extrabold tracking-[0.2em] text-primary uppercase">
            {SITE_NAME}
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden h-14 items-center md:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={desktopNavClass}
              onMouseEnter={() => prefetchRoute(item.to)}
              onFocus={() => prefetchRoute(item.to)}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <button
          type="button"
          className="inline-flex size-9 items-center justify-center rounded-control border border-strong text-secondary transition-colors duration-150 ease-standard hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring md:hidden"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
          onClick={() => setMobileOpen((current) => !current)}
        >
          {mobileOpen ? <CloseIcon className="size-4" /> : <MenuIcon className="size-4" />}
        </button>
      </div>

      <MobileNav open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </header>
  );
}
