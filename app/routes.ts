// app/routes.ts
import { type RouteConfig, index, route, layout } from "@react-router/dev/routes";

export default [
  layout("./routes/layouts/browse-layout.tsx", [
    index("routes/home.tsx"),
    route("search", "./routes/search.tsx"),
    route("type/:name", "./routes/type.tsx"),
    route("favourites", "./routes/favourites.tsx"),
    route("pokemon/:id", "./routes/pokemon/detail.tsx"),
  ]),
] satisfies RouteConfig;
