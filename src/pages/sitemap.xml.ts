import type { APIRoute } from "astro";
import { loadCatalogBundle } from "@engine/data-loader";
import { buildSitemapEntries, renderSitemapXml } from "@engine/sitemap";

export const GET: APIRoute = () => {
  const { products, guides, taxonomy } = loadCatalogBundle();
  const entries = buildSitemapEntries(products, guides, taxonomy);
  const xml = renderSitemapXml(entries);
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
};
