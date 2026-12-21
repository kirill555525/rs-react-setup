import { test, expect } from '@playwright/test';

const firstPageResponse = {
  json: {
    info: { pages: 2 },
    results: [
      {
        id: 1,
        name: 'Rick Sanchez',
        image: 'rick.png',
      },
    ],
  },
};

const secondPageResponse = {
  json: {
    info: { pages: 2 },
    results: [
      {
        id: 2,
        name: 'Morty Smith',
        image: 'morty.png',
      },
    ],
  },
};

const mortyDetailsResponse = {
  json: {
    id: 2,
    name: 'Morty Smith',
    image: 'morty.png',
    status: 'Alive',
    species: 'Human',
  },
};

test('navigates to the next catalog page', async ({ page }) => {
  await page.route('https://rickandmortyapi.com/api/character?*', async (route) => {
    const requestUrl = new URL(route.request().url());
    const pageNumber = requestUrl.searchParams.get('page');

    if (pageNumber === '1') {
      await route.fulfill(firstPageResponse);
      return;
    }

    if (pageNumber === '2') {
      await route.fulfill(secondPageResponse);
      return;
    }

    await route.fulfill({ status: 404 });
  });

  await page.goto('/?page=1');

  await expect(page.getByText('Page 1 of 2')).toBeVisible();

  await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toBeVisible();

  await page.getByRole('link', { name: 'Next' }).click();

  await expect(page).toHaveURL((url) => url.searchParams.get('page') === '2');

  await expect(page.getByText('Page 2 of 2')).toBeVisible();

  await expect(page.getByRole('link', { name: 'Morty Smith' })).toBeVisible();
});

test('opens and closes character details', async ({ page }) => {
  await page.route('https://rickandmortyapi.com/api/character?page=2', async (route) => {
    await route.fulfill(secondPageResponse);
  });

  await page.route('https://rickandmortyapi.com/api/character/2', async (route) => {
    await route.fulfill(mortyDetailsResponse);
  });

  await page.goto('/?page=2');

  const characterLink = page.getByRole('link', {
    name: 'Morty Smith',
  });

  const detailsHeading = page.getByRole('heading', {
    name: 'Character Morty Smith',
  });

  await expect(characterLink).toBeVisible();
  await expect(page.getByText('Page 2 of 2')).toBeVisible();
  await expect(detailsHeading).not.toBeVisible();

  await characterLink.click();

  await expect(page).toHaveURL(
    (url) => url.pathname === '/character/2' && url.searchParams.get('page') === '2',
  );

  await expect(detailsHeading).toBeVisible();
  await expect(page.getByText('Status Alive')).toBeVisible();
  await expect(page.getByText('Page 2 of 2')).toBeVisible();

  await page.getByRole('link', { name: 'Close details' }).click();

  await expect(page).toHaveURL(
    (url) => url.pathname === '/' && url.searchParams.get('page') === '2',
  );

  await expect(detailsHeading).not.toBeVisible();
  await expect(characterLink).toBeVisible();
  await expect(page.getByText('Page 2 of 2')).toBeVisible();
});
