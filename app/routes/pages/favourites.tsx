import { useState } from "react";
import { LayoutGrid, List } from "lucide-react";
import type { Route } from "../pages/+types/favourites";
import { getPokemonByIds } from "~/lib/api-pokemon";
import {
  addFavoriteId,
  getFavoriteIds,
  removeFavoriteId,
} from "~/lib/favourite-pokemon-management";
import { PokemonCard, SearchBar } from "~/components/pokedex-ui";

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const query = (url.searchParams.get("q") || "").trim().toLowerCase();
  const favIds = getFavoriteIds();
  const allFavs = await getPokemonByIds(favIds);
  const favorites = query
    ? allFavs.filter((p) => p.name.toLowerCase().includes(query))
    : allFavs;
  return { favorites, query, favIds };
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const intent = formData.get("intent");
  const pokemonId = Number(formData.get("pokemonId"));

  if (intent === "add") {
    addFavoriteId(pokemonId);
    return { success: true };
  }
  if (intent === "remove") {
    removeFavoriteId(pokemonId);
    return { success: true };
  }
  return { success: false };
}

export default function FavouritesPage({ loaderData }: Route.ComponentProps) {
  const { favorites, query, favIds } = loaderData;
  const favSet = new Set(favIds);
  const [list, setList] = useState(false);
  const contextIds = favorites.map((p) => p.id);

  return (
    <div className="p-8">
      <div className="flex flex-wrap items-center gap-4 mb-6">
        <h1 className="text-base font-bold flex-1">
          Favourite Pokémon ({favorites.length})
        </h1>
        <SearchBar defaultValue={query} className="w-80" />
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

      {favorites.length === 0 ? (
        <p className="text-slate-500 py-20 text-center text-[10px]">
          No favourite Pokémon yet.
        </p>
      ) : (
        <div className={list ? "space-y-2" : "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4"}>
          {favorites.map((p) => (
            <PokemonCard
              key={p.id}
              pokemon={p}
              isFav={favSet.has(p.id)}
              list={list}
              contextIds={contextIds}
            />
          ))}
        </div>
      )}
    </div>
  );
}