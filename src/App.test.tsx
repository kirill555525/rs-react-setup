import { act, render, renderHook, screen } from '@testing-library/react';

import { userEvent } from '@testing-library/user-event';

import { App } from './App';
import { savedReducer, restore } from './savedReducer';
import { useLocalStorage } from './useLocalStorage';
import type { SavedLocation } from './weather';

const request = vi.fn<typeof fetch>();

const city: SavedLocation = {
  id: '1',
  name: 'Berlin',
  latitude: 52,
  longitude: 13,
  units: 'metric',
  status: 'idle',
};

function weather(temp: number) {
  return Response.json({
    current: {
      temperature_2m: temp,
      weather_code: 1,
    },
  });
}

function useCities() {
  return useLocalStorage('cities', savedReducer, restore);
}

beforeEach(() => {
  vi.stubGlobal('fetch', request);
});

afterEach(() => {
  request.mockReset();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  localStorage.clear();
});

it('adds once, updates the selected city and removes it', () => {
  const add = { type: 'add', city } as const;

  const list = savedReducer([], add);

  expect(savedReducer(list, add)).toEqual([city]);

  const pending = savedReducer(list, {
    type: 'refresh',
    id: '1',
  });

  expect(pending[0].status).toBe('loading');
  expect(city.status).toBe('idle');

  expect(
    savedReducer(pending, {
      type: 'error',
      id: '1',
    })[0].status,
  ).toBe('error');

  expect(
    savedReducer(list, {
      type: 'remove',
      id: '1',
    }),
  ).toEqual([]);
});

it('handles damaged JSON and restores the saved list', () => {
  localStorage.setItem('cities', '{');

  const first = renderHook(useCities);

  expect(first.result.current[0]).toEqual([]);

  act(() => first.result.current[1]({ type: 'add', city }));

  first.unmount();

  expect(renderHook(useCities).result.current[0]).toEqual([city]);
});

it('searches, saves, refreshes in the original units and removes', async () => {
  request
    .mockResolvedValueOnce(Response.json({ results: [city] }))
    .mockResolvedValueOnce(weather(68))
    .mockResolvedValueOnce(weather(77));

  const user = userEvent.setup();

  render(<App />);

  await user.selectOptions(screen.getByRole('combobox'), 'imperial');

  await user.type(screen.getByRole('textbox'), 'Berlin{Enter}');

  expect(await screen.findByText('Berlin: 68 °F')).toBeVisible();

  await user.click(screen.getByText('Save'));

  await user.selectOptions(screen.getByRole('combobox'), 'metric');

  await user.click(screen.getByText('Refresh'));

  expect(await screen.findByText(/77 °F/u)).toBeVisible();

  expect(String(request.mock.calls[2][0])).toContain('temperature_unit=fahrenheit');

  await user.click(screen.getByText('Remove'));

  expect(screen.queryByRole('listitem')).toBeNull();

  expect(request).toHaveBeenCalledTimes(3);
});

it('shows loading and cancels the previous search', async () => {
  request
    .mockReturnValueOnce(new Promise<Response>(() => {}))
    .mockResolvedValueOnce(Response.json({}));

  const user = userEvent.setup();

  render(<App />);

  const input = screen.getByRole('textbox');

  await user.type(input, 'Paris{Enter}');

  expect(screen.getByText('Loading...')).toBeVisible();

  await user.clear(input);

  await user.type(input, 'Xyz{Enter}');

  expect(await screen.findByRole('alert')).toHaveTextContent('City not found');

  expect(request.mock.calls[0][1]?.signal?.aborted).toBe(true);
});

it('shows a network error', async () => {
  request.mockRejectedValueOnce(new Error('Offline'));

  render(<App />);

  await userEvent.type(screen.getByRole('textbox'), 'Berlin{Enter}');

  expect(await screen.findByRole('alert')).toHaveTextContent('Could not load weather');
});

it('shows the fallback, logs the error and recovers', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});

  render(<App />);

  await userEvent.click(screen.getByText('Test error'));

  expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');

  expect(log).toHaveBeenCalled();

  await userEvent.click(screen.getByText('Try again'));

  expect(screen.getByRole('textbox')).toBeVisible();
});
