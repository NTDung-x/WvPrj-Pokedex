// app/routes/home.tsx
import { useEffect, useState } from "react";
import { Link } from "react-router";
import type { Route } from "./+types/home";
import { getPokemonDetail } from "~/lib/api-pokemon";
import { SearchBar, StatBars, TypeChip } from "~/components/pokedex-ui";

const FEATURED_IDS = [1, 94, 6, 25, 143];

export async function loader() {
  const results = await Promise.all(
    FEATURED_IDS.map((id) => getPokemonDetail(id))
  );
  const featuredList = results.filter((p) => p !== null);
  return { featuredList };
}

export default function HomePage({ loaderData }: Route.ComponentProps) {
  const { featuredList } = loaderData;
  const [index, setIndex] = useState(0);

  // Tự động đổi Pokémon nổi bật mỗi 10 giây
  useEffect(() => {
    if (featuredList.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % featuredList.length);
    }, 10000);
    return () => clearInterval(timer);
  }, [featuredList.length]);

  const fm = featuredList[index];
  if (!fm) return <div className="p-8">No featured Pokémon found.</div>;

  return (
    <div className="p-8 flex flex-col min-h-screen">
      <div className="flex justify-end">
        <SearchBar className="w-[420px]" />
      </div>

      <section className="mt-6 flex-1 bg-white border border-[#E2E8F0] rounded-lg grid grid-cols-1 lg:grid-cols-2 relative pb-14">
        <div className="flex items-center justify-center border-b lg:border-b-0 lg:border-r border-[#E2E8F0] bg-[#FBFCFD] p-8">
          <img
            src={fm.imageUrl}
            alt={fm.name}
            className="w-[380px] h-[380px] object-contain"
          />
        </div>

        <div className="p-10 flex flex-col justify-center">
          <span className="text-slate-400 text-xs">#{fm.id}</span>
          <h1 className="text-2xl font-bold mt-2 capitalize text-[#1E293B]">
            {fm.name}
          </h1>

          <div className="flex gap-2 mt-4">
            {fm.types.map((t) => (
              <TypeChip key={t} type={t} />
            ))}
          </div>

          <p className="mt-5 text-[10px] text-slate-600 capitalize leading-relaxed">
            <span className="font-semibold text-slate-800">Abilities:</span>{" "}
            {fm.abilities.join(", ")}
          </p>

          <h2 className="mt-8 mb-4 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Base stats
          </h2>
          <StatBars stats={fm.stats} />

          <Link
            to={`/pokemon/${fm.id}`}
            className="mt-8 self-start h-10 px-5 rounded-md border border-[#E2E8F0] text-[10px] inline-flex items-center hover:bg-slate-50"
          >
            View details
          </Link>
        </div>

        <div className="absolute bottom-4 left-0 right-0 flex flex-col items-center gap-2">
          <div className="flex gap-2">
            {featuredList.map((p, i) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={p.name}
                className={`w-2.5 h-2.5 rounded-full cursor-pointer ${
                  i === index ? "bg-[#2B99B8]" : "bg-[#CBD5E1]"
                }`}
              />
            ))}
          </div>
          <span className="text-[9px] text-slate-400">
            Featured Pokémon — refreshes every 10s
          </span>
        </div>
      </section>
    </div>
  );
}