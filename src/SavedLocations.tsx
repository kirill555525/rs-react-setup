import { useEffect, type Dispatch } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { getWeather, temperature, type SavedLocation } from './weather';
import { restore, savedReducer, type Action } from './savedReducer';

type RowProps = {
  city: SavedLocation;
  dispatch: Dispatch<Action>;
};

function SavedRow({ city, dispatch }: RowProps) {
  useEffect(() => {
    if (city.status !== 'loading') return;

    const controller = new AbortController();
    const { signal } = controller;
    const id = city.id;

    getWeather(city, city.units, signal).then(
      (weather) => {
        if (!signal.aborted) {
          dispatch({ type: 'success', id, weather });
        }
      },
      () => {
        if (!signal.aborted) {
          dispatch({ type: 'error', id });
        }
      },
    );

    return () => controller.abort();
  }, [city, dispatch]);

  const loading = city.status === 'loading';

  return (
    <li>
      {city.name}: {temperature(city)}
      <button
        type="button"
        disabled={loading}
        onClick={() => dispatch({ type: 'refresh', id: city.id })}
      >
        {loading ? 'Loading...' : 'Refresh'}
      </button>
      <button type="button" onClick={() => dispatch({ type: 'remove', id: city.id })}>
        Remove
      </button>
      {city.error && <span role="alert">{city.error}</span>}
    </li>
  );
}

export function SavedLocations({ result }: { result: SavedLocation | null }) {
  const [cities, dispatch] = useLocalStorage('cities', savedReducer, restore);

  return (
    <>
      {result && (
        <button
          type="button"
          disabled={cities.some((city) => city.id === result.id)}
          onClick={() => dispatch({ type: 'add', city: result })}
        >
          Save
        </button>
      )}

      <h2>Saved cities</h2>

      <ul>
        {cities.map((city) => (
          <SavedRow key={city.id} city={city} dispatch={dispatch} />
        ))}
      </ul>
    </>
  );
}
