import type { APIRoute } from "astro";
import { loadCatalogBundle } from "@engine/data-loader";
import { renderRssXml } from "@engine/sitemap";

export const GET: APIRoute = () => {
  const { products, guides } = loadCatalogBundle();
  return new Response(renderRssXml(guides, products), {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
    },
  });
};
