import { Form, Link } from "react-router";
import type { Route } from "./+types/favourites";
import { getPokemonByIds } from "~/lib/api-pokemon";

// Lưu tạm danh sách ID yêu thích trên bộ nhớ server
let favoriteIds: number[] = [25];

export async function loader() {
  const favorites = await getPokemonByIds(favoriteIds);
  return { favorites };
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const intent = formData.get("intent");
  const pokemonId = Number(formData.get("pokemonId"));

  if (intent === "add" && !Number.isNaN(pokemonId)) {
    if (!favoriteIds.includes(pokemonId)) {
      favoriteIds.push(pokemonId);
    }
    return { success: true, message: `Đã thêm Pokemon #${pokemonId} vào yêu thích` };
  }

  if (intent === "remove" && !Number.isNaN(pokemonId)) {
    favoriteIds = favoriteIds.filter((id) => id !== pokemonId);
    return { success: true, message: `Đã xóa Pokemon #${pokemonId} khỏi yêu thích` };
  }

  return { success: false, message: "Hành động không hợp lệ" };
}

export default function FavoritesPage({ loaderData, actionData }: Route.ComponentProps) {
  const { favorites } = loaderData;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Pokemon yêu thích</h1>

      {actionData?.message && (
        <p className="mb-4 text-green-600 text-sm">{actionData.message}</p>
      )}

      {favorites.length === 0 ? (
        <p className="text-gray-500">Chưa có Pokemon yêu thích nào.</p>
      ) : (
        <div className="space-y-3">
          {favorites.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between border rounded p-3 bg-white"
            >
              <Link to={`/pokemon/${p.id}`} className="flex items-center gap-3">
                <img src={p.imageUrl} alt={p.name} className="w-12 h-12 object-contain" />
                <span className="font-semibold capitalize">#{p.id} {p.name}</span>
              </Link>
              <Form method="post">
                <input type="hidden" name="pokemonId" value={p.id} />
                <button
                  type="submit"
                  name="intent"
                  value="remove"
                  className="text-red-600 text-sm hover:underline"
                >
                  Xóa
                </button>
              </Form>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}