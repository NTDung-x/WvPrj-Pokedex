// app/lib/mock-pokemon.ts

export interface Pokemon {
  id: string;
  name: string;
  type: string; // Ví dụ: "electric", "fire", "water", "grass"
  hp: number;
}

export const MOCK_POKEMON_LIST: Pokemon[] = [
  { id: "1", name: "bulbasaur", type: "grass", hp: 45 },
  { id: "4", name: "charmander", type: "fire", hp: 39 },
  { id: "7", name: "squirtle", type: "water", hp: 44 },
  { id: "25", name: "pikachu", type: "electric", hp: 35 },
  { id: "39", name: "jigglypuff", type: "normal", hp: 115 },
  { id: "94", name: "gengar", type: "ghost", hp: 60 },
];

// Giả lập bảng favorites trong Database (lưu tạm trên bộ nhớ server)
let mockFavoriteIds: string[] = ["25"];

export async function getPokemonById(id: string): Promise<Pokemon | null> {
  return MOCK_POKEMON_LIST.find((p) => p.id === id) ?? null;
}

export async function searchPokemon(query: string, type: string): Promise<Pokemon[]> {
  return MOCK_POKEMON_LIST.filter((p) => {
    const matchName = query ? p.name.toLowerCase().includes(query.toLowerCase()) : true;
    const matchType = type ? p.type.toLowerCase() === type.toLowerCase() : true;
    return matchName && matchType;
  });
}

export async function getFavoritePokemon(): Promise<Pokemon[]> {
  return MOCK_POKEMON_LIST.filter((p) => mockFavoriteIds.includes(p.id));
}

export async function addFavorite(pokemonId: string) {
  if (!mockFavoriteIds.includes(pokemonId)) {
    mockFavoriteIds.push(pokemonId);
  }
}

export async function removeFavorite(pokemonId: string) {
  mockFavoriteIds = mockFavoriteIds.filter((id) => id !== pokemonId);
}