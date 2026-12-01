import type { APIRoute } from "astro";
import { loadCatalogBundle } from "@engine/data-loader";
import { renderLlmsFullTxt } from "@engine/sitemap";

export const GET: APIRoute = () => {
  const { products, guides, taxonomy } = loadCatalogBundle();
  return new Response(renderLlmsFullTxt(products, guides, taxonomy), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
};
