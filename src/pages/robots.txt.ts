import type { APIRoute } from "astro";
import { renderRobotsTxt } from "@engine/sitemap";

export const GET: APIRoute = () => {
  return new Response(renderRobotsTxt(), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
};
