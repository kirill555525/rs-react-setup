import type { SavedLocation } from './weather';

export type Action =
  | { type: 'add'; city: SavedLocation }
  | { type: 'remove'; id: string }
  | { type: 'refresh'; id: string }
  | {
      type: 'success';
      id: string;
      weather: NonNullable<SavedLocation['weather']>;
    }
  | { type: 'error'; id: string };

export function savedReducer(cities: SavedLocation[], action: Action): SavedLocation[] {
  if (action.type === 'add') {
    if (cities.some((city) => city.id === action.city.id)) {
      return cities;
    }

    return [...cities, action.city];
  }

  if (action.type === 'remove') {
    return cities.filter((city) => city.id !== action.id);
  }

  return cities.map((city) => {
    if (city.id !== action.id) return city;

    if (action.type === 'refresh') {
      return {
        ...city,
        status: 'loading',
        error: undefined,
      };
    }

    if (action.type === 'error') {
      return {
        ...city,
        status: 'error',
        error: 'Refresh failed',
      };
    }

    return {
      ...city,
      status: 'success',
      weather: action.weather,
      error: undefined,
    };
  });
}

export function restore(raw: unknown): SavedLocation[] {
  if (!Array.isArray(raw)) return [];

  return raw
    .filter(
      (city: SavedLocation | null) =>
        typeof city?.id === 'string' &&
        typeof city.name === 'string' &&
        Number.isFinite(city.latitude) &&
        Number.isFinite(city.longitude) &&
        (city.units === 'metric' || city.units === 'imperial'),
    )
    .map((city: SavedLocation) => ({
      ...city,
      status: city.weather ? 'success' : 'idle',
      error: undefined,
    }));
}
