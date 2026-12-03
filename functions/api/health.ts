import { getActiveProducts } from "../../src/engine/catalog";
import { loadCatalogBundle } from "../../src/engine/data-loader";
import { getIndexableProgrammaticPages } from "../../src/engine/programmatic";

export function handleHealthRequest(): Response {
  const bundle = loadCatalogBundle();
  const active = getActiveProducts(bundle.products);
  const programmatic = getIndexableProgrammaticPages(active, bundle.taxonomy);

  return new Response(
    JSON.stringify({
      ok: true,
      service: "lovedbymama",
      activeProducts: active.length,
      pillarGuides: bundle.guides.length,
      indexableProgrammaticPages: programmatic.length,
    }),
    {
      status: 200,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "public, max-age=60",
        "x-robots-tag": "noindex, nofollow",
      },
    },
  );
}

export const onRequestGet: PagesFunction = async () => {
  return handleHealthRequest();
};
