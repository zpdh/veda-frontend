import { useEffect } from "react";
import { NavLink } from "react-router-dom";
import { cn } from "../../core/lib/cn";
import { NAV_ITEMS } from "../../core/lib/constants";
import { prefetchLeaderboards } from "../../features/leaderboards/prefetch";
import { prefetchPlayers } from "../../features/players/prefetch";

export interface MobileNavProps {
  open: boolean;
  onClose: () => void;
}

function prefetchFor(to: string) {
  if (to === "/leaderboards") prefetchLeaderboards();
  if (to === "/players") prefetchPlayers();
}

export function MobileNav({ open, onClose }: MobileNavProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      id="mobile-nav"
      className="border-t border-subtle bg-surface-overlay px-4 py-3 md:hidden"
    >
      <nav aria-label="Mobile" className="flex flex-col gap-1">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onClose}
            onMouseEnter={() => prefetchFor(item.to)}
            onFocus={() => prefetchFor(item.to)}
            className={({ isActive }) =>
              cn(
                "rounded-control px-3 py-2.5 text-sm font-medium transition-colors duration-150 ease-standard",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
                isActive
                  ? "bg-accent-surface text-accent"
                  : "text-secondary hover:bg-surface-hover hover:text-primary",
              )
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
