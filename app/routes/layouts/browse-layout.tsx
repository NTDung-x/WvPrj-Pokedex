// app/routes/layouts/browse-layout.tsx
import { Link, NavLink, Outlet, useNavigation } from "react-router";

export default function BrowseLayout() {
  const navigation = useNavigation();
  const isNavigating = Boolean(navigation.location);

  const navLinkClass = ({ isActive, isPending }: { isActive: boolean; isPending: boolean }) =>
    [
      "px-3 py-1.5 rounded-md text-sm font-medium transition-colors",
      isActive ? "bg-blue-600 text-white" : "text-gray-700 hover:bg-gray-200",
      isPending ? "opacity-60" : "",
    ].join(" ");

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Thanh điều hướng chung */}
      <header className="bg-white border-b px-6 py-4 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-blue-600">
          Pokedex Explorer
        </Link>

        <nav className="flex gap-2">
          <NavLink to="/search" className={navLinkClass}>
            Tìm kiếm
          </NavLink>
          <NavLink to="/type/fire" className={navLinkClass}>
            Hệ Lửa
          </NavLink>
          <NavLink to="/type/electric" className={navLinkClass}>
            Hệ Điện
          </NavLink>
          <NavLink to="/favourites" className={navLinkClass}>
            Yêu thích
          </NavLink>
        </nav>
      </header>

      {/* Chỉ báo loading mảnh ở đầu trang khi đang chuyển route */}
      {isNavigating && (
        <div className="h-1 w-full bg-blue-500 animate-pulse" />
      )}

      {/* Làm mờ nhẹ nội dung cũ trong khi chờ loader mới */}
      <main className={`max-w-4xl mx-auto transition-opacity ${isNavigating ? "opacity-50" : "opacity-100"}`}>
        <Outlet />
      </main>
    </div>
  );
}
