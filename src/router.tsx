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
  validateSearch: (params) => {
    const page = typeof params.page === 'number' ? params.page : Number.NaN;

    if (Number.isSafeInteger(page) && page > 0) {
      return { page };
    }

    return { page: 1 };
  },
  loaderDeps: ({ search }) => ({ page: search.page }),
  loader: ({ deps }) => fetchCharacterPage(deps.page),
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
