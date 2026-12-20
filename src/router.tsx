import { createRootRoute, createRoute, createRouter } from '@tanstack/react-router';
import { App } from './App';
import { AboutPage } from './AboutPage';
import { RootLayout } from './RootLayout';
import { NotFoundPage } from './NotFoundPage';

const rootRoute = createRootRoute({ component: RootLayout, notFoundComponent: NotFoundPage });

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: App,
});

const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'about',
  component: AboutPage,
});

const routeTree = rootRoute.addChildren([indexRoute, aboutRoute]);

export const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
