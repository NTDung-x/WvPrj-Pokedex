import { type RouteConfig, index, route, layout, prefix } from "@react-router/dev/routes";

export default [
    index("routes/home.tsx"),

    // route("pokemon", "./routes/pokemon/index.tsx"),
    // route("pokemon/:id", "./routes/pokemon/detail.tsx"),
    // có thể viết: 
    ...prefix("pokemon", [index("./routes/pokemon/index.tsx"), 
        route(":id", "./routes/pokemon/detail.tsx")]),

    layout("./routes/layouts/browse-layout.tsx", [
        route("type/:name", "./routes/type.tsx"),  // Lọc theo hệ
        route("search", "./routes/search.tsx"),    // Tìm kiếm
        route("favourites", "./routes/favourites.tsx"),
    ]),


] satisfies RouteConfig;
