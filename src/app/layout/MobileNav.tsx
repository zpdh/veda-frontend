import { useEffect } from "react";
import { NavLink } from "react-router-dom";
import { cn } from "../../core/lib/cn";
import { NAV_ITEMS } from "../../core/lib/constants";
import { usePrefetchRoute } from "../../core/hooks/usePrefetchRoute";

export interface MobileNavProps {
  open: boolean;
  onClose: () => void;
}

export function MobileNav({ open, onClose }: MobileNavProps) {
  const prefetchRoute = usePrefetchRoute();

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
      <nav aria-label="Mobile" className="flex flex-col">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onClose}
            onMouseEnter={() => prefetchRoute(item.to)}
            onFocus={() => prefetchRoute(item.to)}
            className={({ isActive }) =>
              cn(
                "border-l-2 py-2.5 pl-3 font-mono text-label font-medium tracking-[0.14em] uppercase transition-colors duration-150 ease-standard",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
                isActive
                  ? "border-accent text-accent"
                  : "border-transparent text-secondary hover:text-primary",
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
