import {
  Link,
  isRouteErrorResponse,
  useLocation,
  useRouteError,
} from "react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Route } from "../pages/+types/detail";
import { getPokemonDetail } from "~/lib/api-pokemon";
import { getFavoriteIds } from "~/lib/favourite-pokemon-management";
import {
  FavouriteHeartBtn,
  StatBars,
  TypeChip,
} from "~/components/pokedex-ui";

export async function loader({ params }: Route.LoaderArgs) {
  const id = Number(params.id);
  if (Number.isNaN(id)) {
    throw new Response("Invalid ID", { status: 400 });
  }
  const pokemon = await getPokemonDetail(id);
  if (!pokemon) {
    throw new Response("Pokémon not found!", { status: 404 });
  }
  return { pokemon, isFav: getFavoriteIds().includes(pokemon.id) };
}

export function meta({ loaderData }: Route.MetaArgs) {
  if (!loaderData) return [{ title: "Pokémon Not Found" }];
  return [{ title: `${loaderData.pokemon.name.toUpperCase()} | Pokédex` }];
}

export default function PokemonDetail({ loaderData }: Route.ComponentProps) {
  const { pokemon, isFav } = loaderData;
  const location = useLocation();
  const state = location.state as { from?: string; ids?: number[] } | null;

  const backTo = state?.from || "/search";
  const ids = state?.ids;
  const currentIndex = ids ? ids.indexOf(pokemon.id) : -1;

  // Nếu có danh sách ngữ cảnh -> lấy phần tử liền kề trong danh sách
  // Nếu mở trực tiếp URL -> lấy phần tử có id - 1 / id + 1
  const prevId =
    currentIndex !== -1
      ? currentIndex > 0
        ? ids![currentIndex - 1]
        : null
      : pokemon.id > 1
        ? pokemon.id - 1
        : null;

  const nextId =
    currentIndex !== -1
      ? currentIndex < ids!.length - 1
        ? ids![currentIndex + 1]
        : null
      : pokemon.id + 1;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 relative">
      <Link
        to={backTo}
        className="self-start mb-6 text-[10px] text-slate-500 hover:text-slate-800"
      >
        ← Back to list
      </Link>

      <div className="relative w-full max-w-230">
        {prevId !== null && (
          <Link
            to={`/pokemon/${prevId}`}
            state={{ from: backTo, ids }}
            replace
            aria-label="Previous"
            className="absolute -left-14 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white border border-[#E2E8F0] flex items-center justify-center hover:bg-slate-50"
          >
            <ChevronLeft size={20} />
          </Link>
        )}

        {nextId !== null && (
          <Link
            to={`/pokemon/${nextId}`}
            state={{ from: backTo, ids }}
            replace
            aria-label="Next"
            className="absolute -right-14 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white border border-[#E2E8F0] flex items-center justify-center hover:bg-slate-50"
          >
            <ChevronRight size={20} />
          </Link>
        )}

        <div className="bg-white border border-[#E2E8F0] rounded-lg p-10 relative">
          <div className="absolute top-6 right-6">
            <FavouriteHeartBtn
              pokemonId={pokemon.id}
              isFav={isFav}
              size={22}
              box={44}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg h-80 flex items-center justify-center">
              <img
                src={pokemon.imageUrl}
                alt={pokemon.name}
                className="w-65 h-65 object-contain"
              />
            </div>

            <div>
              <span className="text-slate-400 text-xs">#{pokemon.id}</span>
              <h1 className="text-2xl font-bold mt-2 capitalize text-[#1E293B]">
                {pokemon.name}
              </h1>
              <div className="flex gap-2 mt-4">
                {pokemon.types.map((t) => (
                  <TypeChip key={t} type={t} />
                ))}
              </div>
              <p className="mt-5 text-[10px] text-slate-600 capitalize leading-relaxed">
                <span className="font-semibold text-slate-800">Abilities:</span>{" "}
                {pokemon.abilities.join(", ")}
              </p>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-[#E2E8F0]">
            <h2 className="mb-4 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Base stats
            </h2>
            <StatBars stats={pokemon.stats} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();
  if (isRouteErrorResponse(error)) {
    return (
      <div className="p-8 text-red-600">
        <h2 className="text-sm font-bold">Error {error.status}</h2>
        <p className="mt-2 text-[10px]">{error.data}</p>
      </div>
    );
  }
  return (
    <div className="p-8 text-red-600">
      <h2 className="text-sm font-bold">Unable to load Pokémon data</h2>
      <p className="mt-2 text-[10px]">
        {error instanceof Error ? error.message : "Unknown error"}
      </p>
    </div>
  );
}