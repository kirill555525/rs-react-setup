/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Character Catalog here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */

import type { Character } from './characters';

export function App({ characters }: { characters: Character[] }) {
  return (
    <main>
      <h1>Character Catalog</h1>
      {characters.length === 0 ? (
        <p>No characters found</p>
      ) : (
        <ul>
          {characters.map((character) => (
            <li key={character.id}>
              {character.name}
              <img src={character.image} alt={character.name} />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
