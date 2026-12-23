// app/routes/layouts/browse-layout.tsx
import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigation } from "react-router";
import { Home, Search, Layers, Star, ChevronDown } from "lucide-react";
import type { Route } from "./+types/browse-layout";
import { getAllTypes } from "~/lib/api-pokemon";
import { TYPE_COLORS } from "~/components/pokedex-ui";

export async function loader() {
  const allTypes = await getAllTypes();
  return { allTypes };
}

export default function BrowseLayout({ loaderData }: Route.ComponentProps) {
  const { allTypes } = loaderData;
  const location = useLocation();
  const navigation = useNavigation();
  const isNavigating = Boolean(navigation.location);
  const typeActive = location.pathname.startsWith("/type/");
  const [typeOpen, setTypeOpen] = useState(typeActive);

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `w-full flex items-center gap-3 px-3 h-10 rounded-md text-[10px] font-medium transition-colors ${
      isActive
        ? "bg-[#2B99B8]/10 text-[#1f7a94]"
        : "text-slate-600 hover:bg-slate-100"
    }`;

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      <aside className="fixed top-0 left-0 bottom-0 w-64 bg-white border-r border-[#E2E8F0] flex flex-col px-4 py-5 overflow-y-auto z-20">
        <div className="flex items-center gap-3 px-1 mb-8">
          <div className="w-8 h-8 rounded-full border-2 border-slate-800 overflow-hidden relative bg-white shrink-0">
            <div className="absolute inset-x-0 top-0 h-1/2 bg-[#F43F5E]" />
            <div className="absolute inset-x-0 top-1/2 h-0.5 -mt-px bg-slate-800" />
            <div className="absolute left-1/2 top-1/2 w-2.5 h-2.5 ml-[-5px] mt-[-5px] rounded-full bg-white border-2 border-slate-800" />
          </div>
          <span className="text-sm font-bold tracking-tight text-[#1E293B]">
            Pokédex
          </span>
        </div>

        <nav className="space-y-1">
          <NavLink to="/" end className={navClass}>
            <Home size={16} />
            <span className="flex-1 text-left">Home</span>
          </NavLink>

          <NavLink to="/search" className={navClass}>
            <Search size={16} />
            <span className="flex-1 text-left">Search</span>
          </NavLink>

          <button
            type="button"
            onClick={() => setTypeOpen((o) => !o)}
            className={`w-full flex items-center gap-3 px-3 h-10 rounded-md text-[10px] font-medium cursor-pointer ${
              typeActive
                ? "bg-[#2B99B8]/10 text-[#1f7a94]"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Layers size={16} />
            <span className="flex-1 text-left">Type ({allTypes.length})</span>
            <ChevronDown
              size={14}
              className={`transition-transform ${
                typeOpen || typeActive ? "rotate-180" : ""
              }`}
            />
          </button>

          {(typeOpen || typeActive) && (
            <div className="ml-4 pl-3 border-l border-[#E2E8F0] space-y-0.5 py-1 max-h-72 overflow-y-auto">
              {allTypes.map((t) => (
                <NavLink
                  key={t}
                  to={`/type/${t}`}
                  className={({ isActive }) =>
                    `w-full flex items-center gap-2 h-8 px-2 rounded text-[9px] capitalize ${
                      isActive
                        ? "bg-[#2B99B8]/10 text-[#1f7a94] font-semibold"
                        : "text-slate-600 hover:bg-slate-100"
                    }`
                  }
                >
                  <span
                    className="w-2.5 h-2.5 rounded-[2px] shrink-0"
                    style={{ background: TYPE_COLORS[t] || "#64748B" }}
                  />
                  {t}
                </NavLink>
              ))}
            </div>
          )}

          <NavLink to="/favourites" className={navClass}>
            <Star size={16} />
            <span className="flex-1 text-left">Favourite</span>
          </NavLink>
        </nav>
      </aside>

      <main className="ml-64 flex-1 min-h-screen relative">
        {isNavigating && (
          <div className="fixed top-0 left-64 right-0 h-1 bg-[#2B99B8] animate-pulse z-30" />
        )}
        <div
          className={
            isNavigating ? "opacity-60 transition-opacity" : "transition-opacity"
          }
        >
          <Outlet />
        </div>
      </main>
    </div>
  );
}