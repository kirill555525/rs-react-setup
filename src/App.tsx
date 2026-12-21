/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Character Catalog here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */

import { Link } from '@tanstack/react-router';
import type { Character } from './characters';

export function App({
  characters,
  page,
  search,
}: {
  characters: Character[];
  page: number;
  search?: string;
}) {
  return (
    <main>
      <h1>Character Catalog</h1>
      {characters.length === 0 ? (
        <p>No characters found</p>
      ) : (
        <ul>
          {characters.map((character) => (
            <li key={character.id}>
              <Link
                to="/character/$characterId"
                params={{ characterId: String(character.id) }}
                search={{ page, search }}
              >
                {character.name}
              </Link>
              <img src={character.image} alt={character.name} />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
