import { Link } from "react-router";
import type { Route } from "./+types/home";
import { getPokemonList } from "~/lib/api-pokemon";

const PAGE_SIZE = 20;

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const page = Math.max(1, Number(url.searchParams.get("page") || "1"));
  const offset = (page - 1) * PAGE_SIZE;

  const pokemonList = await getPokemonList(PAGE_SIZE, offset);
  return { pokemonList, page };
}

export default function HomePage({ loaderData }: Route.ComponentProps) {
  const { pokemonList, page } = loaderData;

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Pokedex Explorer</h1>
        <div className="flex gap-3">
          <Link to="/search" className="text-blue-600 hover:underline">
            Tìm kiếm
          </Link>
          <Link to="/favourites" className="text-blue-600 hover:underline">
            Yêu thích
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {pokemonList.map((p) => (
          <Link
            key={p.id}
            to={`/pokemon/${p.id}`}
            className="border rounded-lg p-4 bg-white hover:shadow-md transition-shadow flex flex-col items-center"
          >
            <img src={p.imageUrl} alt={p.name} className="w-24 h-24 object-contain" />
            <span className="text-xs text-gray-500">#{p.id}</span>
            <h2 className="font-semibold capitalize">{p.name}</h2>
            <div className="flex gap-1 mt-2">
              {p.types.map((t) => (
                <span key={t} className="text-xs px-2 py-0.5 bg-gray-100 rounded capitalize">
                  {t}
                </span>
              ))}
            </div>
          </Link>
        ))}
      </div>

      <div className="flex justify-center gap-4 mt-8">
        {page > 1 && (
          <Link to={`/?page=${page - 1}`} className="px-4 py-2 border rounded hover:bg-gray-100">
            ← Trang trước
          </Link>
        )}
        <span className="px-4 py-2 font-medium">Trang {page}</span>
        {pokemonList.length === PAGE_SIZE && (
          <Link to={`/?page=${page + 1}`} className="px-4 py-2 border rounded hover:bg-gray-100">
            Trang sau →
          </Link>
        )}
      </div>
    </div>
  );
}