import { type RouteConfig, index, route, layout } from "@react-router/dev/routes";

export default [
  layout("./routes/layouts/browse-layout.tsx", [
    index("./routes/pages/home.tsx"),
    route("search", "./routes/pages/search.tsx"),
    route("type/:name", "./routes/pages/type.tsx"),
    route("favourites", "./routes/pages/favourites.tsx"),
    route("pokemon/:id", "./routes/pages/detail.tsx"),
  ]),
] satisfies RouteConfig;