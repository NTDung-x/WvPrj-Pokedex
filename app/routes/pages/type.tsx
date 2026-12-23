import { useState } from "react";
import { Link } from "react-router";
import { LayoutGrid, List } from "lucide-react";
import type { Route } from "./+types/type";
import { searchPokemonGraphQL } from "~/lib/api-pokemon";
import { getFavoriteIds } from "~/lib/favourite-pokemon-management"
import { PokemonCard, SearchBar } from "~/components/pokedex-ui";

const PAGE_SIZE = 25;

export async function loader({ params, request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const page = Math.max(1, Number(url.searchParams.get("page") || "1"));
  const offset = (page - 1) * PAGE_SIZE;

  const pokemonList = await searchPokemonGraphQL(
    "",
    params.name,
    PAGE_SIZE,
    offset
  );
  return {
    pokemonList,
    typeName: params.name,
    page,
    favIds: getFavoriteIds(),
  };
}

export default function TypePage({ loaderData }: Route.ComponentProps) {
  const { pokemonList, typeName, page, favIds } = loaderData;
  const favSet = new Set(favIds);
  const [list, setList] = useState(false);
  const contextIds = pokemonList.map((p) => p.id);

  return (
    <div className="p-8">
      <div className="flex flex-wrap items-center gap-4 mb-6">
        <h1 className="text-base font-bold flex-1 capitalize">
          {typeName} Type Pokémon (Page {page})
        </h1>
        <SearchBar className="w-80" />
        <div className="flex border border-[#E2E8F0] rounded-md bg-white overflow-hidden">
          <button
            type="button"
            aria-label="Grid view"
            onClick={() => setList(false)}
            className={`w-10 h-10 flex items-center justify-center cursor-pointer ${
              !list ? "bg-[#2B99B8]/10 text-[#1f7a94]" : "text-slate-500"
            }`}
          >
            <LayoutGrid size={18} />
          </button>
          <button
            type="button"
            aria-label="List view"
            onClick={() => setList(true)}
            className={`w-10 h-10 flex items-center justify-center border-l border-[#E2E8F0] cursor-pointer ${
              list ? "bg-[#2B99B8]/10 text-[#1f7a94]" : "text-slate-500"
            }`}
          >
            <List size={18} />
          </button>
        </div>
      </div>

      {pokemonList.length === 0 ? (
        <p className="text-slate-500 py-20 text-center text-[10px]">
          No Pokémon found.
        </p>
      ) : (
        <>
          <div
            className={
              list
                ? "space-y-2"
                : "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4"
            }
          >
            {pokemonList.map((p) => (
              <PokemonCard
                key={p.id}
                pokemon={p}
                isFav={favSet.has(p.id)}
                list={list}
                contextIds={contextIds}
              />
            ))}
          </div>

          <div className="flex items-center justify-center gap-4 mt-8 text-[10px]">
            {page > 1 && (
              <Link
                to={`/type/${typeName}?page=${page - 1}`}
                className="px-4 py-2 bg-white border border-[#E2E8F0] rounded-md hover:bg-slate-50"
              >
                ← Prev
              </Link>
            )}
            <span className="px-3 py-2 text-slate-600">Page {page}</span>
            {pokemonList.length === PAGE_SIZE && (
              <Link
                to={`/type/${typeName}?page=${page + 1}`}
                className="px-4 py-2 bg-white border border-[#E2E8F0] rounded-md hover:bg-slate-50"
              >
                Next →
              </Link>
            )}
          </div>
        </>
      )}
    </div>
  );
}