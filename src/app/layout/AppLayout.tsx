import { Outlet, useLocation } from "react-router-dom";
import { AtmosphereBackground } from "../../core/components/AtmosphereBackground";
import { Footer } from "./Footer";
import { Header } from "./Header";

export function AppLayout() {
  const location = useLocation();
  const isHome = location.pathname === "/";

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip">
      <AtmosphereBackground variant={isHome ? "alt" : "main"} priority={isHome} fullHeight={isHome} />

      <a
        href="#main-content"
        className="sr-only rounded-control bg-accent px-4 py-2 font-mono text-label font-semibold tracking-[0.12em] text-accent-foreground uppercase focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50"
      >
        <span className="block px-4 py-2">Skip to content</span>
      </a>

      <div className="relative z-10 flex min-h-screen flex-col">
        <Header />
        <main
          id="main-content"
          className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pt-8 pb-12 sm:px-6 lg:pt-10"
        >
          <Outlet />
        </main>
        <Footer />
      </div>
    </div>
  );
}
