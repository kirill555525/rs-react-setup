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
