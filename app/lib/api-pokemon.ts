const GRAPHQL_ENDPOINT = "https://graphql.pokeapi.co/v1beta2";

async function fetchGraphQL<T>(
  query: string,
  variables?: Record<string, unknown>
): Promise<T> {
  const response = await fetch(GRAPHQL_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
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

export interface PokemonSummary {
  id: number;
  name: string;
  types: string[];
  imageUrl: string;
}

export interface PokemonDetailData extends PokemonSummary {
  height: number;
  weight: number;
  abilities: string[];
  stats: { name: string; baseStat: number }[];
}

function extractSpriteUrl(spritesField: unknown, id: number): string {
  try {
    const parsed =
      typeof spritesField === "string" ? JSON.parse(spritesField) : spritesField;
    return (
      (parsed as any)?.other?.["official-artwork"]?.front_default ||
      (parsed as any)?.front_default ||
      `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`
    );
  } catch {
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
  }
}

const POKEMON_BASIC_FRAGMENT = `
  fragment PokemonBasicFields on pokemon {
    id
    name
    pokemontypes {
      type {
        name
      }
    }
    pokemonsprites {
      sprites
    }
  }
`;

function mapToSummary(p: any): PokemonSummary {
  return {
    id: p.id,
    name: p.name,
    types: p.pokemontypes.map((t: any) => t.type.name),
    imageUrl: extractSpriteUrl(p.pokemonsprites?.[0]?.sprites, p.id),
  };
}

// 1. Lấy danh sách Pokemon có phân trang (dùng cho Home)
export async function getPokemonList(
  limit = 20,
  offset = 0
): Promise<PokemonSummary[]> {
  const query = `
    ${POKEMON_BASIC_FRAGMENT}
    query GetPokemon($limit: Int, $offset: Int) {
      pokemon(limit: $limit, offset: $offset, order_by: { id: asc }) {
        ...PokemonBasicFields
      }
    }
  `;
  const data = await fetchGraphQL<{ pokemon: any[] }>(query, {
    limit,
    offset,
  });
  return data.pokemon.map(mapToSummary);
}

// 2. Lấy chi tiết 1 Pokemon (chỉ số, loại, khả năng)
export async function getPokemonDetail(
  id: number
): Promise<PokemonDetailData | null> {
  const query = `
    ${POKEMON_BASIC_FRAGMENT}
    query GetPokemonDetail($id: Int!) {
      pokemon(where: { id: { _eq: $id } }) {
        ...PokemonBasicFields
        height
        weight
        pokemonabilities {
          ability {
            name
          }
        }
        pokemonstats {
          base_stat
          stat {
            name
          }
        }
      }
    }
  `;
  const data = await fetchGraphQL<{ pokemon: any[] }>(query, { id });
  const p = data.pokemon[0];
  if (!p) return null;

  return {
    ...mapToSummary(p),
    height: p.height,
    weight: p.weight,
    abilities: p.pokemonabilities.map((a: any) => a.ability.name),
    stats: p.pokemonstats.map((s: any) => ({
      name: s.stat.name,
      baseStat: s.base_stat,
    })),
  };
}

// 3. Tìm kiếm Pokemon theo tên (có thể kết hợp lọc theo hệ)
// 3. Tìm kiếm Pokemon theo tên / hệ kèm phân trang (limit, offset)
export async function searchPokemonGraphQL(
  nameQuery: string,
  typeFilter = "",
  limit = 25,
  offset = 0
): Promise<PokemonSummary[]> {
  const where: Record<string, unknown> = {};
  if (nameQuery.trim()) {
    where.name = { _ilike: `%${nameQuery.trim().toLowerCase()}%` };
  }
  if (typeFilter.trim()) {
    where.pokemontypes = {
      type: { name: { _eq: typeFilter.trim().toLowerCase() } },
    };
  }

  const query = `
    ${POKEMON_BASIC_FRAGMENT}
    query SearchPokemon($where: pokemon_bool_exp, $limit: Int, $offset: Int) {
      pokemon(
        where: $where
        limit: $limit
        offset: $offset
        order_by: { id: asc }
      ) {
        ...PokemonBasicFields
      }
    }
  `;
  const data = await fetchGraphQL<{ pokemon: any[] }>(query, {
    where,
    limit,
    offset,
  });
  return data.pokemon.map(mapToSummary);
}

// 4. Lấy danh sách Pokemon theo mảng ID (dùng cho trang Yêu thích)
export async function getPokemonByIds(ids: number[]): Promise<PokemonSummary[]> {
  if (ids.length === 0) return [];
  const query = `
    ${POKEMON_BASIC_FRAGMENT}
    query GetPokemonByIds($ids: [Int!]) {
      pokemon(where: { id: { _in: $ids } }, order_by: { id: asc }) {
        ...PokemonBasicFields
      }
    }
  `;
  const data = await fetchGraphQL<{ pokemon: any[] }>(query, { ids });
  return data.pokemon.map(mapToSummary);
}

// 5. Hàm trả về toàn bộ các hệ đang có
export async function getAllTypes(): Promise<string[]> {
  const query = `
    query GetAllTypes {
      type(order_by: { name: asc }) {
        name
      }
    }
  `;
  const data = await fetchGraphQL<{ type: { name: string }[] }>(query);
  // Lọc bỏ các hệ đặc biệt rỗng nếu muốn, hoặc giữ nguyên để bạn xem hết 1 lượt
  return data.type.map((t) => t.name);
}