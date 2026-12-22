import { Form } from "react-router";
import type { Route } from "./+types/favourites";
import { addFavorite, getFavoritePokemon, removeFavorite } from "~/mock/mock-pokemon";

export async function loader() {
  const favorites = await getFavoritePokemon();
  return { favorites };
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const intent = formData.get("intent");
  const pokemonId = String(formData.get("pokemonId"));

  if (intent === "remove") {
    await removeFavorite(pokemonId);
    return { success: true, message: `Đã xóa Pokemon #${pokemonId}` };
  }

  if (intent === "add") {
    await addFavorite(pokemonId);
    return { success: true, message: `Đã thêm Pokemon #${pokemonId}` };
  }

  return { success: false, message: "Hành động không hợp lệ" };
}

export default function FavoritesPage({ loaderData, actionData }: Route.ComponentProps) {
  const { favorites } = loaderData;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Pokemon yêu thích</h1>

      {actionData?.message && (
        <p className="mb-4 text-green-600">{actionData.message}</p>
      )}

      <ul className="space-y-2">
        {favorites.map((p) => (
          <li key={p.id} className="flex items-center gap-4 capitalize">
            <span>#{p.id} - {p.name}</span>
            <Form method="post">
              <input type="hidden" name="pokemonId" value={p.id} />
              <button
                type="submit"
                name="intent"
                value="remove"
                className="text-red-600 underline"
              >
                Xóa
              </button>
            </Form>
          </li>
        ))}
      </ul>
    </div>
  );
}