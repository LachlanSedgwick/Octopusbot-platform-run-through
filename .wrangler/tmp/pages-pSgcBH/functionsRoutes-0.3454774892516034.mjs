import { onRequest as __videos___path___js_onRequest } from "C:\\Users\\lachi\\dev\\octopusbot-grower-guide\\functions\\videos\\[[path]].js"

export const routes = [
    {
      routePath: "/videos/:path*",
      mountPath: "/videos",
      method: "",
      middlewares: [],
      modules: [__videos___path___js_onRequest],
    },
  ]