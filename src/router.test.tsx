import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router';
import { routeTree } from './router';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

afterEach(() => {
  vi.unstubAllGlobals();
});

it('shows characters from page 2 when opening the catalog URL', async () => {
  vi.stubGlobal('fetch', (url: URL) => {
    const page = url.searchParams.get('page');
    if (page !== '2') {
      return Promise.resolve(new Response(null, { status: 404 }));
    }

    return Promise.resolve(
      Response.json({
        info: {
          pages: 3,
        },
        results: [
          {
            id: 1,
            name: 'Second page character',
            image: 'test',
          },
        ],
      }),
    );
  });

  const history = createMemoryHistory({ initialEntries: ['/?page=2'] });

  const testRouter = createRouter({
    routeTree,
    history,
  });

  render(<RouterProvider router={testRouter}></RouterProvider>);

  const characterLink = await screen.findByRole('link', {
    name: 'Second page character',
  });

  expect(characterLink).toBeInTheDocument();

  const numberPage = screen.getByText('Page 2 of 3');

  expect(numberPage).toBeInTheDocument();
});

function mockCharacterDetailsFetch(url: URL) {
  if (url.pathname === '/api/character' && url.searchParams.get('page') === '2') {
    return Promise.resolve(
      Response.json({
        info: { pages: 3 },
        results: [
          {
            id: 1,
            name: 'Rick Sanchez',
            image: 'rick.png',
          },
        ],
      }),
    );
  }

  if (url.pathname === '/api/character/1') {
    return Promise.resolve(
      Response.json({
        id: 1,
        name: 'Rick Sanchez',
        image: 'rick.png',
        status: 'Alive',
        species: 'Human',
      }),
    );
  }

  return Promise.resolve(new Response(null, { status: 404 }));
}

it('opens character details when clicking a character link', async () => {
  vi.stubGlobal('fetch', mockCharacterDetailsFetch);

  const history = createMemoryHistory({
    initialEntries: ['/?page=2'],
  });

  const testRouter = createRouter({
    routeTree,
    history,
  });

  render(<RouterProvider router={testRouter} />);

  const characterLink = await screen.findByRole('link', {
    name: 'Rick Sanchez',
  });

  const user = userEvent.setup();
  await user.click(characterLink);

  expect(
    await screen.findByRole('heading', {
      name: 'Character Rick Sanchez',
    }),
  ).toBeInTheDocument();

  expect(screen.getByText('Status Alive')).toBeInTheDocument();

  expect(screen.getByText('Page 2 of 3')).toBeInTheDocument();
});
