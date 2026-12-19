import { lazy, Suspense, type ReactNode } from "react";
import {
  createBrowserRouter,
  type RouteObject,
} from "react-router-dom";
import { PageSkeleton, PlayerPageSkeleton } from "../core/components/PageSkeleton";
import { AppLayout } from "./layout/AppLayout";
import { NotFoundPage } from "./NotFoundPage";
import { RouteErrorPage } from "./RouteErrorPage";

const HomePage = lazy(() =>
  import("../features/home/pages/HomePage").then((module) => ({
    default: module.HomePage,
  })),
);

const LeaderboardsPage = lazy(() =>
  import("../features/leaderboards/pages/LeaderboardsPage").then((module) => ({
    default: module.LeaderboardsPage,
  })),
);

const PlayersPage = lazy(() =>
  import("../features/players/pages/PlayersPage").then((module) => ({
    default: module.PlayersPage,
  })),
);

const PlayerPage = lazy(() =>
  import("../features/players/pages/PlayerPage").then((module) => ({
    default: module.PlayerPage,
  })),
);

function withSuspense(node: ReactNode, fallback: ReactNode = <PageSkeleton />) {
  return <Suspense fallback={fallback}>{node}</Suspense>;
}

export const appRoutes: RouteObject[] = [
  {
    element: <AppLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: withSuspense(<HomePage />) },
      { path: "leaderboards", element: withSuspense(<LeaderboardsPage />) },
      { path: "players", element: withSuspense(<PlayersPage />) },
      {
        path: "players/:playerName",
        element: withSuspense(<PlayerPage />, <PlayerPageSkeleton />),
      },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
];

export const router = createBrowserRouter(appRoutes);
