import { SITE_CONFIG } from "./config";
import type { Product } from "./schema";

const ASIN_PATTERN = /^[A-Z0-9]{10}$/;

export function isValidAsin(asin: string): boolean {
  return ASIN_PATTERN.test(asin);
}

export function getAmazonAssociatesTag(explicitTag?: string): string {
  const raw = (
    explicitTag ??
    process.env.AMAZON_ASSOCIATES_TAG ??
    SITE_CONFIG.defaultAmazonTag
  ).trim();
  return raw || SITE_CONFIG.defaultAmazonTag;
}

export function buildAmazonProductUrl(
  asin: string,
  options?: { tag?: string; linkCode?: string },
): string {
  if (!isValidAsin(asin)) {
    throw new Error(`Invalid Amazon ASIN: ${asin}`);
  }
  const tag = getAmazonAssociatesTag(options?.tag);
  const linkCode = options?.linkCode ?? "ll1";
  const url = new URL(`https://www.amazon.com/dp/${asin}`);
  url.searchParams.set("tag", tag);
  url.searchParams.set("linkCode", linkCode);
  return url.toString();
}

export function buildAmazonSearchUrl(
  query: string,
  options?: { tag?: string; linkCode?: string },
): string {
  const tag = getAmazonAssociatesTag(options?.tag);
  const linkCode = options?.linkCode ?? "ll1";
  const url = new URL("https://www.amazon.com/s");
  url.searchParams.set("k", query.trim());
  url.searchParams.set("tag", tag);
  url.searchParams.set("linkCode", linkCode);
  return url.toString();
}

/**
 * Routes verified products directly to /dp/{ASIN}, and routes unverified
 * catalog entries to a tagged Amazon search URL so visitors never hit a 404.
 */
export function buildSafeAmazonOutboundUrl(
  product: Pick<Product, "asin" | "asinVerified" | "title">,
  options?: { tag?: string; linkCode?: string },
): string {
  if (product.asinVerified && isValidAsin(product.asin)) {
    return buildAmazonProductUrl(product.asin, options);
  }
  return buildAmazonSearchUrl(product.title, options);
}

export function buildTrackedOutboundPath(
  slug: string,
  source = "site",
): string {
  const params = new URLSearchParams({
    slug,
    src: source,
  });
  return `/api/t?${params.toString()}`;
}
