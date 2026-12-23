import { Form, Link, useFetcher, useLocation } from "react-router";
import { Heart, Search } from "lucide-react";
import type { PokemonSummary } from "~/lib/api-pokemon";

export const TYPE_COLORS: Record<string, string> = {
  normal: "#A8A77A",
  fire: "#EE8130",
  water: "#6390F0",
  electric: "#F7D02C",
  grass: "#7AC74C",
  ice: "#96D9D6",
  fighting: "#C22E28",
  poison: "#A33EA1",
  ground: "#E2BF65",
  flying: "#A98FF3",
  psychic: "#F95587",
  bug: "#A6B91A",
  rock: "#B6A136",
  ghost: "#735797",
  dragon: "#6F35FC",
  dark: "#705746",
  steel: "#B7B7CE",
  fairy: "#D685AD",
  stellar: "#40B5A5",
  shadow: "#493963",
  unknown: "#68A090",
};

export const STAT_LABELS: Record<string, string> = {
  hp: "HP",
  attack: "Attack",
  defense: "Defense",
  "special-attack": "Sp. Atk",
  "special-defense": "Sp. Def",
  speed: "Speed",
};

export function TypeChip({ type }: { type: string }) {
  const key = type.toLowerCase();
  const c = TYPE_COLORS[key] || "#94A3B8";
  return (
    <span
      className="pixel inline-flex items-center justify-center text-white shrink-0 uppercase"
      style={{
        width: 72,
        height: 24,
        fontSize: 7,
        background: c,
        textShadow: "1px 1px 0 rgba(0,0,0,.3)",
        boxShadow:
          "inset 0 1px 0 rgba(255,255,255,.4), inset 0 -2px 0 rgba(0,0,0,.25)",
        clipPath:
          "polygon(0 3px,2px 3px,2px 2px,3px 2px,3px 0,calc(100% - 3px) 0,calc(100% - 3px) 2px,calc(100% - 2px) 2px,calc(100% - 2px) 3px,100% 3px,100% calc(100% - 3px),calc(100% - 2px) calc(100% - 3px),calc(100% - 2px) calc(100% - 2px),calc(100% - 3px) calc(100% - 2px),calc(100% - 3px) 100%,3px 100%,3px calc(100% - 2px),2px calc(100% - 2px),2px calc(100% - 3px),0 calc(100% - 3px))",
      }}
    >
      {key}
    </span>
  );
}

export function FavouriteHeartBtn({
  pokemonId,
  isFav,
  size = 18,
  box = 32,
}: {
  pokemonId: number;
  isFav: boolean;
  size?: number;
  box?: number;
}) {
  const fetcher = useFetcher();
  // Optimistic UI: đổi màu tim ngay lập tức khi đang gửi request
  const optimisticFav = fetcher.formData
    ? fetcher.formData.get("intent") === "add"
    : isFav;

  return (
    <fetcher.Form
      method="post"
      action="/favourites"
      onClick={(e) => e.stopPropagation()}
    >
      <input type="hidden" name="pokemonId" value={pokemonId} />
      <input
        type="hidden"
        name="intent"
        value={optimisticFav ? "remove" : "add"}
      />
      <button
        type="submit"
        aria-label="Toggle favourite"
        className="flex items-center justify-center rounded-full bg-white border border-[#E2E8F0] hover:border-[#CBD5E1] cursor-pointer"
        style={{ width: box, height: box }}
      >
        <Heart
          size={size}
          color={optimisticFav ? "#F43F5E" : "#94A3B8"}
          fill={optimisticFav ? "#F43F5E" : "#fff"}
          strokeWidth={2}
        />
      </button>
    </fetcher.Form>
  );
}

export function StatBars({
  stats,
}: {
  stats: { name: string; baseStat: number }[];
}) {
  return (
    <div className="space-y-3">
      {stats.map((s) => (
        <div key={s.name} className="flex items-center gap-3 text-[10px]">
            <span className="w-24 text-slate-500 shrink-0">
                {STAT_LABELS[s.name] || s.name}
            </span>
            <span className="w-8 font-semibold tabular-nums text-[#1E293B]">
                {s.baseStat}
            </span>
            <div className="flex-1 h-2 bg-[#E2E8F0] rounded-sm overflow-hidden">
                <div
                className="h-full bg-[#2563EB]"
                style={{ width: `${Math.min(100, (s.baseStat / 160) * 100)}%` }}
                />
            </div>
        </div>
      ))}
    </div>
  );
}

export function PokemonCard({
  pokemon,
  isFav,
  list = false,
  contextIds,
}: {
  pokemon: PokemonSummary;
  isFav: boolean;
  list?: boolean;
  contextIds?: number[];
}) {
  const location = useLocation();
  const from = `${location.pathname}${location.search}`;
  const linkState = { from, ids: contextIds };

  if (list) {
    return (
      <div className="flex items-center gap-4 bg-white border border-[#E2E8F0] rounded-lg px-4 py-2 hover:bg-slate-50">
        <Link
          to={`/pokemon/${pokemon.id}`}
          state={linkState}
          className="flex items-center gap-4 flex-1 min-w-0"
        >
          <img
            src={pokemon.imageUrl}
            alt={pokemon.name}
            className="w-14 h-14 object-contain"
            loading="lazy"
          />
          <span className="w-12 text-sm text-slate-400">#{pokemon.id}</span>
          <span className="w-48 font-semibold capitalize text-[#1E293B] truncate">
            {pokemon.name}
          </span>
          <div className="flex gap-1.5 flex-1">
            {pokemon.types.map((t) => (
              <TypeChip key={t} type={t} />
            ))}
          </div>
        </Link>
        <FavouriteHeartBtn pokemonId={pokemon.id} isFav={isFav} />
      </div>
    );
  }

  return (
    <div
      className="relative bg-white border border-[#E2E8F0] rounded-lg p-4 flex flex-col items-center hover:bg-slate-50 hover:border-[#CBD5E1] transition-colors"
      style={{ height: 252 }}
    >
      <div className="absolute top-3 right-3 z-10">
        <FavouriteHeartBtn pokemonId={pokemon.id} isFav={isFav} />
      </div>
      <Link
        to={`/pokemon/${pokemon.id}`}
        state={linkState}
        className="flex flex-col items-center w-full h-full"
      >
        <span className="self-start text-xs text-slate-400">#{pokemon.id}</span>
        <img
          src={pokemon.imageUrl}
          alt={pokemon.name}
          loading="lazy"
          className="w-28 h-28 object-contain mt-1"
        />
        <h3 className="mt-2 font-bold text-[15px] capitalize text-[#1E293B] truncate max-w-full">
          {pokemon.name}
        </h3>
        <div className="mt-auto flex gap-1.5 justify-center">
          {pokemon.types.map((t) => (
            <TypeChip key={t} type={t} />
          ))}
        </div>
      </Link>
    </div>
  );
}

export function SearchBar({
  defaultValue = "",
  className = "w-96",
}: {
  defaultValue?: string;
  className?: string;
}) {
  return (
    <Form method="get" action="/search" className={`flex ${className} h-10`}>
      <input
        name="q"
        defaultValue={defaultValue}
        placeholder="Search Pokémon by name..."
        className="flex-1 min-w-0 bg-white border border-[#E2E8F0] border-r-0 rounded-l-md px-3 text-sm outline-none focus:border-[#2B99B8]"
      />
      <button
        type="submit"
        aria-label="Search"
        className="w-11 bg-[#2B99B8] hover:bg-[#2488a5] text-white rounded-r-md flex items-center justify-center cursor-pointer"
      >
        <Search size={18} />
      </button>
    </Form>
  );
}