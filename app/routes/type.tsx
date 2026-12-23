import { Link } from "react-router";
import type { Route } from "./+types/type";
import { searchPokemonGraphQL } from "~/lib/api-pokemon";

export async function loader({ params }: Route.LoaderArgs) {
  const pokemonList = await searchPokemonGraphQL("", params.name, 24);
  return { pokemonList, typeName: params.name };
}

export default function TypePage({ loaderData }: Route.ComponentProps) {
  const { pokemonList, typeName } = loaderData;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold capitalize mb-4">Pokemon hệ {typeName}</h1>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {pokemonList.map((p) => (
          <Link
            key={p.id}
            to={`/pokemon/${p.id}`}
            className="border rounded p-3 bg-white hover:shadow flex items-center gap-3"
          >
            <img src={p.imageUrl} alt={p.name} className="w-14 h-14 object-contain" />
            <span className="font-semibold capitalize">#{p.id} {p.name}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}