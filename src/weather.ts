export type Units = 'metric' | 'imperial';

export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: {
    tempC: number;
    code: number;
    fetchedAt: number;
  };
  status: Status;
  error?: string;
}

type City = Pick<SavedLocation, 'name' | 'latitude' | 'longitude'>;

export async function getWeather(city: City, units: Units, signal: AbortSignal) {
  const params = new URLSearchParams({
    latitude: String(city.latitude),
    longitude: String(city.longitude),
    current: 'temperature_2m,weather_code',
    temperature_unit: units === 'metric' ? 'celsius' : 'fahrenheit',
  });

  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, { signal });

  if (!res.ok) throw new Error('Weather unavailable');

  const data: {
    current: {
      temperature_2m: number;
      weather_code: number;
    };
  } = await res.json();

  const { temperature_2m: temp, weather_code: code } = data.current;

  if (!Number.isFinite(temp) || !Number.isFinite(code)) {
    throw new TypeError('Invalid weather');
  }

  const tempC = units === 'metric' ? temp : ((temp - 32) * 5) / 9;

  return {
    tempC,
    code,
    fetchedAt: Date.now(),
  };
}

export async function searchCity(
  name: string,
  units: Units,
  signal: AbortSignal,
): Promise<SavedLocation | null> {
  const params = new URLSearchParams({
    name,
    count: '1',
    language: 'en',
  });

  const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${params}`, { signal });

  if (!res.ok) throw new Error('Search unavailable');

  const data: { results?: City[] } = await res.json();

  const city = data.results?.[0];

  if (!city) return null;

  signal.throwIfAborted();

  const { latitude, longitude } = city;

  const weather = await getWeather(city, units, signal);

  return {
    id: `${latitude},${longitude},${units}`,
    name: city.name,
    latitude,
    longitude,
    units,
    weather,
    status: 'success',
  };
}

export function temperature(city: SavedLocation) {
  if (!city.weather) return '—';

  const c = city.weather.tempC;

  return city.units === 'metric' ? `${Math.round(c)} °C` : `${Math.round((c * 9) / 5 + 32)} °F`;
}
