import { createRootRoute, createRoute, createRouter, Link } from '@tanstack/react-router';
import { App } from './App';
import { AboutPage } from './AboutPage';
import { RootLayout } from './RootLayout';
import { NotFoundPage } from './NotFoundPage';
import { fetchCharacterPage } from './characters';

function CatalogRoute() {
  const { results, info } = indexRoute.useLoaderData();
  const { page } = indexRoute.useSearch();

  return (
    <>
      <App characters={results} />
      <p>
        Page {page} of {info.pages}
      </p>
      <Link to="/" search={{ page: page + 1 }} disabled={page >= info.pages}>
        Next
      </Link>
      <Link to="/" search={{ page: page - 1 }} disabled={page === 1}>
        Prev
      </Link>
    </>
  );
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
