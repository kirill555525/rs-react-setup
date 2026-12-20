export type Character = {
  id: number;
  name: string;
  image: string;
};

export type CharacterPage = {
  results: Character[];
  info: {
    pages: number;
  };
};

export async function fetchCharacterPage(page: number): Promise<CharacterPage> {
  const uri: string = `https://rickandmortyapi.com/api/character?page=${page}`;
  const response = await fetch(uri);

  if (!response.ok) {
    throw new Error(`Code: ${response.status}`);
  }
  const data: unknown = await response.json();
  if (!isCharacterPage(data)) {
    throw new Error('Unexpected response');
  }
  return data;
}

function isCharacter(value: unknown): value is Character {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    typeof value.id === 'number' &&
    'name' in value &&
    typeof value.name === 'string' &&
    'image' in value &&
    typeof value.image === 'string'
  );
}

function isCharacterPage(value: unknown): value is CharacterPage {
  return (
    typeof value === 'object' &&
    value !== null &&
    'results' in value &&
    Array.isArray(value.results) &&
    value.results.every(isCharacter) &&
    'info' in value &&
    typeof value.info === 'object' &&
    value.info !== null &&
    'pages' in value.info &&
    typeof value.info.pages === 'number'
  );
}
