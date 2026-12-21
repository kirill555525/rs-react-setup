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
