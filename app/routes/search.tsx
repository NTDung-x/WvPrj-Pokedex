import { Form, Link } from "react-router";
import type { Route } from "./+types/search";
import { searchPokemonGraphQL } from "~/lib/api-pokemon";

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const query = url.searchParams.get("q") || "";
  const type = url.searchParams.get("type") || "";

  const results = await searchPokemonGraphQL(query, type, 24);
  return { results, query, type };
}

export default function SearchPage({ loaderData }: Route.ComponentProps) {
  const { results, query, type } = loaderData;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Tìm kiếm Pokemon</h1>

      <Form method="get" className="flex gap-2 mb-6">
        <input
          type="text"
          name="q"
          defaultValue={query}
          placeholder="Nhập tên Pokemon (vd: pika, char)..."
          className="border px-3 py-2 rounded flex-1"
        />
        <select name="type" defaultValue={type} className="border px-3 py-2 rounded">
          <option value="">Tất cả hệ</option>
          <option value="fire">Hệ Lửa</option>
          <option value="water">Hệ Nước</option>
          <option value="grass">Hệ Cỏ</option>
          <option value="electric">Hệ Điện</option>
          <option value="ghost">Hệ Ma</option>
        </select>
        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">
          Tìm
        </button>
      </Form>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {results.map((p) => (
          <Link
            key={p.id}
            to={`/pokemon/${p.id}`}
            className="border rounded p-3 bg-white hover:shadow flex items-center gap-3"
          >
            <img src={p.imageUrl} alt={p.name} className="w-14 h-14 object-contain" />
            <div>
              <p className="font-semibold capitalize">#{p.id} {p.name}</p>
              <p className="text-xs text-gray-500 capitalize">{p.types.join(", ")}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}