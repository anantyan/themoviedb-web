import { AppShell } from "@/presentation/components/AppShell";
import { HomePage } from "@/presentation/pages/HomePage";
import { TitleDetailPage } from "@/presentation/pages/TitleDetailPage";
import { WatchlistPage } from "@/presentation/pages/WatchlistPage";
import {
  Outlet,
  createHashHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";

const rootRoute = createRootRoute({
  component: () => (
    <AppShell>
      <Outlet />
    </AppShell>
  ),
});

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
});

const watchlistRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/watchlist",
  component: WatchlistPage,
});

const detailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/title/$mediaType/$id",
  component: TitleDetailPage,
});

const routeTree = rootRoute.addChildren([homeRoute, watchlistRoute, detailRoute]);

export const router = createRouter({
  routeTree,
  history: createHashHistory(),
  defaultPreload: "intent",
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
