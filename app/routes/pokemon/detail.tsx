import { Form, isRouteErrorResponse, useNavigate, useRouteError } from "react-router";
import type { Route } from "./+types/detail";
import { getPokemonDetail } from "~/lib/api-pokemon";

export async function loader({ params }: Route.LoaderArgs) {
  const id = Number(params.id);
  if (Number.isNaN(id)) {
    throw new Response("ID không hợp lệ", { status: 400 });
  }
  const pokemon = await getPokemonDetail(id);
  if (!pokemon) {
    throw new Response("Không tìm thấy Pokemon này!", { status: 404 });
  }
  return { pokemon };
}

export function meta({ loaderData }: Route.MetaArgs) {
  if (!loaderData) return [{ title: "Không tìm thấy Pokemon" }];
  return [{ title: `${loaderData.pokemon.name.toUpperCase()} | Pokedex` }];
}

export default function PokemonDetail({ loaderData }: Route.ComponentProps) {
  const { pokemon } = loaderData;
  const navigate = useNavigate();

  return (
    <div className="max-w-2xl mx-auto p-6">
      <button
        onClick={() => navigate(-1)}
        className="mb-4 text-sm text-blue-600 hover:underline"
      >
        ← Quay lại
      </button>

      <div className="border rounded-xl p-6 bg-white shadow-sm">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <img src={pokemon.imageUrl} alt={pokemon.name} className="w-40 h-40 object-contain" />
          <div>
            <span className="text-gray-500">#{pokemon.id}</span>
            <h1 className="text-3xl font-bold capitalize">{pokemon.name}</h1>
            <div className="flex gap-2 mt-2">
              {pokemon.types.map((t) => (
                <span key={t} className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded capitalize">
                  {t}
                </span>
              ))}
            </div>
            <p className="text-sm text-gray-600 mt-3 capitalize">
              Khả năng: {pokemon.abilities.join(", ")}
            </p>
            <Form method="post" action="/favourites" className="mt-4">
              <input type="hidden" name="pokemonId" value={pokemon.id} />
              <button
                type="submit"
                name="intent"
                value="add"
                className="bg-red-500 text-white px-4 py-2 rounded text-sm hover:bg-red-600"
              >
                Thêm vào yêu thích
              </button>
            </Form>
          </div>
        </div>

        <div className="mt-6">
          <h2 className="font-semibold mb-2">Chỉ số cơ bản</h2>
          <div className="space-y-2">
            {pokemon.stats.map((s) => (
              <div key={s.name} className="flex items-center gap-3 text-sm">
                <span className="w-32 capitalize text-gray-600">{s.name}</span>
                <span className="w-8 font-medium">{s.baseStat}</span>
                <div className="flex-1 h-2 bg-gray-200 rounded overflow-hidden">
                  <div
                    className="h-full bg-blue-500"
                    style={{ width: `${Math.min(100, (s.baseStat / 150) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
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
      <div className="p-6 text-red-600">
        <h2 className="text-xl font-bold">Lỗi {error.status}</h2>
        <p>{error.data}</p>
      </div>
    );
  }
  return (
    <div className="p-6 text-red-600">
      <h2 className="text-xl font-bold">Không thể tải dữ liệu Pokemon</h2>
      <p>{error instanceof Error ? error.message : "Lỗi không xác định"}</p>
    </div>
  );
}