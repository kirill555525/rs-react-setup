import { createRootRoute, createRoute, createRouter, Link, Outlet } from '@tanstack/react-router';
import { App } from './App';
import { AboutPage } from './AboutPage';
import { RootLayout } from './RootLayout';
import { NotFoundPage } from './NotFoundPage';
import { fetchCharacterById, fetchCharacterPage } from './characters';
import { SearchForm } from './SearchForm';
import './catalog.css';

function CatalogRoute() {
  const { results, info } = catalogRoute.useLoaderData();
  const { page, search } = catalogRoute.useSearch();
  const navigate = catalogRoute.useNavigate();

  function handleSearch(value: string) {
    const term = value.trim();

    void navigate({
      to: '/',
      search: { page: 1, search: term || undefined },
    });
  }

  return (
    <div className="catalog-layout">
      <div className="catalog-list">
        <SearchForm
          initialSearch={search ?? ''}
          onSearch={handleSearch}
          key={search ?? ''}
        ></SearchForm>
        <App characters={results} page={page} search={search} />

        {info.pages > 0 ? (
          <div className="pagination">
            <Link to="/" search={{ page: page - 1, search }} disabled={page === 1}>
              Prev
            </Link>

            <p>
              Page {page} of {info.pages}
            </p>

            <Link to="/" search={{ page: page + 1, search }} disabled={page >= info.pages}>
              Next
            </Link>
          </div>
        ) : null}
      </div>
      <div className="catalog-details">
        <Outlet />
      </div>
    </div>
  );
}

const rootRoute = createRootRoute({ component: RootLayout, notFoundComponent: NotFoundPage });

type CatalogSearch = {
  page: number;
  search?: string;
};

const catalogRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'catalog',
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

const indexRoute = createRoute({
  getParentRoute: () => catalogRoute,
  path: '/',
});

function CharacterDetailsRoute() {
  const character = characterRoute.useLoaderData();
  const { page, search } = characterRoute.useSearch();
  return (
    <>
      <h2>Character {character.name}</h2>
      <img src={character.image} alt={character.name} />
      <p>Status {character.status}</p>
      <p>Species {character.species}</p>
      <Link to="/" search={{ page, search }}>
        Close details
      </Link>
    </>
  );
}

function CharacterDetailsError() {
  const { page, search } = catalogRoute.useSearch();
  return (
    <>
      <h2>Could not load character details</h2>
      <Link to="/" search={{ page, search }}>
        Close details
      </Link>
    </>
  );
}

const characterRoute = createRoute({
  getParentRoute: () => catalogRoute,
  path: 'character/$characterId',
  loader: ({ params }) => {
    const id = Number(params.characterId);

    if (!(Number.isSafeInteger(id) && id > 0 && String(id) === params.characterId)) {
      throw new Error('Invalid character ID');
    }

    return fetchCharacterById(id);
  },
  pendingComponent: () => <output>Loading character...</output>,
  errorComponent: CharacterDetailsError,
  pendingMs: 0,
  pendingMinMs: 0,
  component: CharacterDetailsRoute,
});

const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'about',
  component: AboutPage,
});

export const routeTree = rootRoute.addChildren([
  catalogRoute.addChildren([indexRoute, characterRoute]),
  aboutRoute,
]);

export const router = createRouter({ routeTree, basepath: import.meta.env.BASE_URL });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
