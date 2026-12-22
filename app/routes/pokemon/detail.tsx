import { isRouteErrorResponse, useRouteError } from "react-router";
import type { Route } from "./+types/detail";

const MOCK_POKEMON: Record<string, { name: string; type: string; hp: number }> = {
  "1": { name: "bulbasaur", type: "Grass / Poison", hp: 45 },
  "4": { name: "charmander", type: "Fire", hp: 39 },
  "7": { name: "squirtle", type: "Water", hp: 44 },
  "25": { name: "pikachu", type: "Electric", hp: 35 },
};

async function getMockPokemon(id: string) {
  return MOCK_POKEMON[id] ?? null;
}

// 1. LOADER: Chạy trên Server
export async function loader({ params }: Route.LoaderArgs) {
  const pokemon = await getMockPokemon(params.id);

  if (!pokemon) {
    throw new Response("Không tìm thấy Pokemon này!", { status: 404 });
  }

  return { pokemon };
}

// 2. HEADERS: Thiết lập HTTP Response Headers
export function headers() {
  return {
    "Cache-Control": "public, max-age=300, s-maxage=3600",
  };
}

// 3. META: Quản lý thẻ <title> và <meta>
export function meta({ loaderData }: Route.MetaArgs) {
  if (!loaderData) {
    return [{ title: "Không tìm thấy Pokemon" }];
  }
  return [
    { title: `${loaderData.pokemon.name.toUpperCase()} | Pokedex` },
    { name: "description", content: `Thông số chi tiết của ${loaderData.pokemon.name}` },
  ];
}

// 4. DEFAULT COMPONENT
export default function PokemonDetail({ loaderData, params }: Route.ComponentProps) {
  const { pokemon } = loaderData;
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold capitalize">
        #{params.id} - {pokemon.name}
      </h1>
      <p>Hệ: {pokemon.type}</p>
      <p>HP: {pokemon.hp}</p>
    </div>
  );
}

// 5. ERROR BOUNDARY
export function ErrorBoundary() {
  const error = useRouteError();

  if (isRouteErrorResponse(error)) {
    return (
      <div className="p-6 text-red-600">
        <h2 className="text-xl font-bold">Lỗi {error.status}</h2>
        <p>{error.data}</p>
      </div>
    );
  }

  return (
    <div className="p-6 text-red-600">
      <h2 className="text-xl font-bold">Đã có sự cố bất ngờ xảy ra!</h2>
      <p>{error instanceof Error ? error.message : "Lỗi không xác định"}</p>
    </div>
  );
}