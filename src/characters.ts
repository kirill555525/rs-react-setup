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

export async function fetchCharacterPage(
  page: number,
  search: string = '',
): Promise<CharacterPage> {
  const url = new URL('https://rickandmortyapi.com/api/character');
  url.searchParams.set('page', String(page));
  search = search.trim();
  if (search !== '') {
    url.searchParams.set('name', search);
  }
  const response = await fetch(url);

  if (response.status === 404 && page === 1 && search.trim() !== '') {
    return { results: [], info: { pages: 0 } };
  }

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

export type CharacterDetails = Character & {
  status: string;
  species: string;
};

function isCharacterDetails(value: unknown): value is CharacterDetails {
  return (
    isCharacter(value) &&
    'status' in value &&
    typeof value.status === 'string' &&
    'species' in value &&
    typeof value.species === 'string'
  );
}

export async function fetchCharacterById(id: number): Promise<CharacterDetails> {
  const url = new URL(`https://rickandmortyapi.com/api/character/${id}`);
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Code: ${response.status}`);
  }

  const data: unknown = await response.json();
  if (!isCharacterDetails(data)) {
    throw new Error('Unexpected response');
  }

  return data;
}
