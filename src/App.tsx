/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */

import { useEffect, useState } from 'react';
import { ErrorBoundary, CrashButton } from './ErrorBoundary';
import { SavedLocations } from './SavedLocations';
import { SearchBar } from './SearchBar';
import { searchCity, temperature, type SavedLocation, type Units } from './weather';
import './style.css';

function Dashboard() {
  const [query, setQuery] = useState<{
    city: string;
    units: Units;
  } | null>(null);

  const [result, setResult] = useState<SavedLocation | null>(null);
  const [error, setError] = useState('');

  const loading = query && !result && !error;

  function search(city: string, units: Units) {
    if (loading && query.city === city && query.units === units) return;

    setResult(null);
    setError('');
    setQuery({ city, units });
  }

  useEffect(() => {
    if (!query) return;

    const controller = new AbortController();
    const { signal } = controller;

    searchCity(query.city, query.units, signal).then(
      (city) => {
        if (signal.aborted) return;

        if (city) setResult(city);
        else setError('City not found');
      },
      () => {
        if (!signal.aborted) {
          setError('Could not load weather. Try again.');
        }
      },
    );

    return () => controller.abort();
  }, [query]);

  return (
    <main>
      <h1>Weather Dashboard</h1>

      <SearchBar onSearch={search} />

      {loading && <p>Loading...</p>}

      {error && <p role="alert">{error}</p>}

      {result && <p>{`${result.name}: ${temperature(result)}`}</p>}

      <SavedLocations result={result} />

      <CrashButton />

      <p>
        Weather by <a href="https://open-meteo.com/">Open-Meteo</a>
      </p>
    </main>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <Dashboard />
    </ErrorBoundary>
  );
}
