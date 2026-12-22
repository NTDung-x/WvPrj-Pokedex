import { isRouteErrorResponse, useRouteError } from "react-router";
import type { Route } from "./+types/detail";
import { getPokemonById } from "~/mock/mock-pokemon";

export async function loader({ params }: Route.LoaderArgs) {
  const pokemon = await getPokemonById(params.id);

  if (!pokemon) {
    throw new Response("Không tìm thấy Pokemon này!", { status: 404 });
  }

  return { pokemon };
}

export function headers() {
  return {
    "Cache-Control": "public, max-age=300, s-maxage=3600",
  };
}

export function meta({ loaderData }: Route.MetaArgs) {
  if (!loaderData) {
    return [{ title: "Không tìm thấy Pokemon" }];
  }
  return [
    { title: `${loaderData.pokemon.name.toUpperCase()} | Pokedex` },
    { name: "description", content: `Thông số chi tiết của ${loaderData.pokemon.name}` },
  ];
}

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