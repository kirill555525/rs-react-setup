import { useState } from 'react';
import type { Units } from './weather';

type Props = {
  onSearch: (city: string, units: Units) => void;
};

export function SearchBar({ onSearch }: Props) {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();

        if (city.trim()) {
          onSearch(city.trim(), units);
        }
      }}
    >
      <input
        aria-label="City"
        placeholder="City"
        value={city}
        onChange={(event) => setCity(event.target.value)}
      />

      <select
        aria-label="Units"
        value={units}
        onChange={(event) =>
          setUnits(event.target.value === 'metric' ? 'metric' : 'imperial')
        }
      >
        <option value="metric">Metric (°C)</option>
        <option value="imperial">Imperial (°F)</option>
      </select>

      <button type="submit" disabled={!city.trim()}>
        Search
      </button>
    </form>
  );
}