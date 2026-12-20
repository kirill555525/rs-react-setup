import { createRootRoute, createRoute, createRouter, Link } from '@tanstack/react-router';
import { App } from './App';
import { AboutPage } from './AboutPage';
import { RootLayout } from './RootLayout';
import { NotFoundPage } from './NotFoundPage';
import { fetchCharacterPage } from './characters';
import { SearchForm } from './SearchForm';

function CatalogRoute() {
  const { results, info } = indexRoute.useLoaderData();
  const { page, search } = indexRoute.useSearch();
  const navigate = indexRoute.useNavigate();

  function handleSearch(value: string) {
    const term = value.trim();

    void navigate({
      to: '/',
      search: { page: 1, search: term || undefined },
    });
  }

  return (
    <>
      <SearchForm
        initialSearch={search ?? ''}
        onSearch={handleSearch}
        key={search ?? ''}
      ></SearchForm>
      <App characters={results} />

      {info.pages > 0 ? (
        <>
          <p>
            Page {page} of {info.pages}
          </p>
          <Link to="/" search={{ page: page + 1, search }} disabled={page >= info.pages}>
            Next
          </Link>
          <Link to="/" search={{ page: page - 1, search }} disabled={page === 1}>
            Prev
          </Link>
        </>
      ) : null}
    </>
  );
}

const rootRoute = createRootRoute({ component: RootLayout, notFoundComponent: NotFoundPage });

type CatalogSearch = {
  page: number;
  search?: string;
};

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  validateSearch: (params): CatalogSearch => {
    let page = typeof params.page === 'number' ? params.page : Number.NaN;

    const search = typeof params.search === 'string' ? params.search.trim() : '';

    if (!(Number.isSafeInteger(page) && page > 0)) {
      page = 1;
    }

    return { page, search: search === '' ? undefined : search };
  },
  loaderDeps: ({ search }) => ({ page: search.page, search: search.search }),
  loader: ({ deps }) => fetchCharacterPage(deps.page, deps.search),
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
