const GRAPHQL_ENDPOINT = "https://beta.pokeapi.co/graphql/v1beta";

// Hàm helper gửi request GraphQL dùng chung
async function fetchGraphQL<T>(query: string, variables?: Record<string, unknown>): Promise<T> {
  const response = await fetch(GRAPHQL_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!response.ok) {
    throw new Error(`PokeAPI HTTP error: ${response.status}`);
  }

  const json = await response.json();
  if (json.errors) {
    throw new Error(json.errors[0]?.message || "GraphQL query error");
  }

  return json.data as T;
}

// Kiểu dữ liệu khớp với cấu trúc PokeAPI GraphQL
export interface PokemonSummary {
  id: number;
  name: string;
  types: string[];
  imageUrl: string;
}

export interface PokemonDetailData extends PokemonSummary {
  stats: { name: string; baseStat: number }[];
}

// Helper lấy ảnh an toàn từ trường sprites (dạng JSON string hoặc object)
function extractSpriteUrl(spritesField: unknown, id: number): string {
  try {
    const parsed = typeof spritesField === "string" ? JSON.parse(spritesField) : spritesField;
    return (
      parsed?.other?.["official-artwork"]?.front_default ||
      parsed?.front_default ||
      `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`
    );
  } catch {
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
  }
}

// Fragment tái sử dụng cho các trường cơ bản
const POKEMON_BASIC_FRAGMENT = `
  fragment PokemonBasicFields on pokemon_v2_pokemon {
    id
    name
    pokemon_v2_pokemontypes {
      pokemon_v2_type {
        name
      }
    }
    pokemon_v2_pokemonsprites {
      sprites
    }
  }
`;

// 1. Lấy danh sách Pokemon có phân trang (limit, offset)
export async function getPokemonList(limit = 20, offset = 0): Promise<PokemonSummary[]> {
  const query = `
    ${POKEMON_BASIC_FRAGMENT}
    query GetPokemon($limit: Int, $offset: Int) {
      pokemon_v2_pokemon(limit: $limit, offset: $offset, order_by: { id: asc }) {
        ...PokemonBasicFields
      }
    }
  `;

  const data = await fetchGraphQL<{ pokemon_v2_pokemon: any[] }>(query, { limit, offset });

  return data.pokemon_v2_pokemon.map((p) => ({
    id: p.id,
    name: p.name,
    types: p.pokemon_v2_pokemontypes.map((t: any) => t.pokemon_v2_type.name),
    imageUrl: extractSpriteUrl(p.pokemon_v2_pokemonsprites?.[0]?.sprites, p.id),
  }));
}

// 2. Lấy chi tiết 1 Pokemon theo ID (kèm chỉ số stats)
export async function getPokemonDetail(id: number): Promise<PokemonDetailData | null> {
  const query = `
    ${POKEMON_BASIC_FRAGMENT}
    query GetPokemonDetail($id: Int!) {
      pokemon_v2_pokemon(where: { id: { _eq: $id } }) {
        ...PokemonBasicFields
        pokemon_v2_pokemonstats {
          base_stat
          pokemon_v2_stat {
            name
          }
        }
      }
    }
  `;

  const data = await fetchGraphQL<{ pokemon_v2_pokemon: any[] }>(query, { id });
  const p = data.pokemon_v2_pokemon[0];
  if (!p) return null;

  return {
    id: p.id,
    name: p.name,
    types: p.pokemon_v2_pokemontypes.map((t: any) => t.pokemon_v2_type.name),
    imageUrl: extractSpriteUrl(p.pokemon_v2_pokemonsprites?.[0]?.sprites, p.id),
    stats: p.pokemon_v2_pokemonstats.map((s: any) => ({
      name: s.pokemon_v2_stat.name,
      baseStat: s.base_stat,
    })),
  };
}
