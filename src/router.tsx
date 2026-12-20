import { createRootRoute, createRoute, createRouter } from '@tanstack/react-router';
import { App } from './App';
import { AboutPage } from './AboutPage';
import { RootLayout } from './RootLayout';
import { NotFoundPage } from './NotFoundPage';
import { fetchCharacterPage } from './characters';

function CatalogRoute() {
  const { results } = indexRoute.useLoaderData();

  return <App characters={results}></App>;
}

const rootRoute = createRootRoute({ component: RootLayout, notFoundComponent: NotFoundPage });

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  loader: () => fetchCharacterPage(1),
  component: CatalogRoute,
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
