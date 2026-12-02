import { buildAmazonSearchUrl, buildSafeAmazonOutboundUrl } from "../../src/engine/amazon";
import { getProductBySlug } from "../../src/engine/catalog";
import { loadCatalogBundle } from "../../src/engine/data-loader";

export interface ClickTrackEnv {
  AMAZON_ASSOCIATES_TAG?: string;
  CLICK_EVENTS?: KVNamespace;
}

/**
 * Outbound affiliate click tracker & safe redirect.
 * Prevents open redirects by only accepting slugs present in the vetted catalog.
 * Supports `?fallback=search` for graceful out-of-stock alternative discovery.
 */
export async function handleClickRedirect(
  request: Request,
  env: ClickTrackEnv,
): Promise<Response> {
  const url = new URL(request.url);
  const slug = (url.searchParams.get("slug") ?? "").trim();
  const source = (url.searchParams.get("src") ?? "site").slice(0, 48);
  const useSearchFallback = url.searchParams.get("fallback") === "search";

  if (!slug) {
    return new Response(JSON.stringify({ ok: false, error: "Missing slug" }), {
      status: 400,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store",
      },
    });
  }

  const { products } = loadCatalogBundle();
  const product = getProductBySlug(products, slug);
  if (!product) {
    return new Response(JSON.stringify({ ok: false, error: "Unknown product slug" }), {
      status: 404,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store",
      },
    });
  }

  const destination = useSearchFallback
    ? buildAmazonSearchUrl(`${product.brand} ${product.title}`, {
        tag: env.AMAZON_ASSOCIATES_TAG,
      })
    : buildSafeAmazonOutboundUrl(product, {
        tag: env.AMAZON_ASSOCIATES_TAG,
      });

  if (env.CLICK_EVENTS) {
    const dayKey = new Date().toISOString().slice(0, 10);
    const eventKey = `click:${dayKey}:${product.slug}:${Date.now()}`;
    const payload = JSON.stringify({
      slug: product.slug,
      asin: product.asin,
      budgetTier: product.budgetTier,
      src: source,
      ts: new Date().toISOString(),
    });
    // Best-effort non-blocking KV log; never break redirect if KV fails.
    try {
      await env.CLICK_EVENTS.put(eventKey, payload, { expirationTtl: 60 * 60 * 24 * 90 });
    } catch {
      // Intentionally ignore telemetry failure on redirect path.
    }
  }

  return new Response(null, {
    status: 302,
    headers: {
      location: destination,
      "cache-control": "no-store, private",
      "x-robots-tag": "noindex, nofollow",
      "referrer-policy": "no-referrer-when-downgrade",
    },
  });
}

export const onRequestGet: PagesFunction<ClickTrackEnv> = async (context) => {
  return handleClickRedirect(context.request, context.env);
};
