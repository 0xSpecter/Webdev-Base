import { type RouteConfig, index, layout, prefix, route } from "@react-router/dev/routes";

type Routes = Record<string, string>;
export const ROUTES: Routes = {
    home: "/",
    notFound: "*",
}

export default [
    layout("layouts/layout.tsx", [
        index("routes/home/home.tsx"),
        route("*", "routes/not-found/not-found.tsx"),
    ]),
] satisfies RouteConfig;
