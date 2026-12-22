import { Form } from "react-router";
import type { Route } from "./+types/search";
import { searchPokemon } from "~/mock/mock-pokemon";

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const query = url.searchParams.get("q") || "";
  const type = url.searchParams.get("type") || "";

  const results = await searchPokemon(query, type);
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
          placeholder="Nhập tên Pokemon..."
          className="border px-3 py-2 rounded"
        />
        <select name="type" defaultValue={type} className="border px-3 py-2 rounded">
          <option value="">Tất cả hệ</option>
          <option value="electric">Hệ Điện</option>
          <option value="fire">Hệ Lửa</option>
          <option value="water">Hệ Nước</option>
          <option value="grass">Hệ Cỏ</option>
        </select>
        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">
          Tìm
        </button>
      </Form>

      <ul className="space-y-2">
        {results.map((p) => (
          <li key={p.id} className="capitalize">
            #{p.id} - {p.name} ({p.type})
          </li>
        ))}
      </ul>
    </div>
  );
}