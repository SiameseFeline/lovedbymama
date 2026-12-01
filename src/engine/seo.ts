import { SITE_CONFIG, getSiteUrl } from "./config";
import type { FaqItem, Product } from "./schema";

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function buildCanonicalUrl(path: string, siteUrl?: string): string {
  const base = getSiteUrl(siteUrl);
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return normalized === "/" ? base : `${base}${normalized}`;
}

export function buildWebsiteOrganizationJsonLd(siteUrl?: string): Record<string, unknown> {
  const base = getSiteUrl(siteUrl);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${base}/#website`,
        url: base,
        name: SITE_CONFIG.name,
        description: SITE_CONFIG.tagline,
        inLanguage: "en-US",
        publisher: { "@id": `${base}/#organization` },
      },
      {
        "@type": "Organization",
        "@id": `${base}/#organization`,
        name: SITE_CONFIG.name,
        url: base,
        email: SITE_CONFIG.contactEmail,
        description: SITE_CONFIG.affiliateDisclosureFull,
      },
    ],
  };
}

/**
 * Amazon-compliant Product JSON-LD:
 * Includes product identity, category, materials note, and PeopleAudience age range.
 * Intentionally omits scraped Amazon review counts/text and static prices.
 */
export function buildProductJsonLd(
  product: Product,
  categoryName: string,
  siteUrl?: string,
): Record<string, unknown> {
  const minYears = Math.round((product.audienceMinAgeMonths / 12) * 10) / 10;
  const maxYears = Math.round((product.audienceMaxAgeMonths / 12) * 10) / 10;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    brand: {
      "@type": "Brand",
      name: product.brand,
    },
    description: product.blurb,
    sku: product.asin,
    category: categoryName,
    material: product.materialsSummary,
    url: buildCanonicalUrl(`/products/${product.slug}`, siteUrl),
    inLanguage: "en-US",
    audience: {
      "@type": "PeopleAudience",
      suggestedMinAge: minYears,
      suggestedMaxAge: maxYears,
    },
  };
}

export function buildBreadcrumbJsonLd(
  items: readonly BreadcrumbItem[],
  siteUrl?: string,
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: buildCanonicalUrl(item.path, siteUrl),
    })),
  };
}

export function buildFaqJsonLd(faqs: readonly FaqItem[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.a,
      },
    })),
  };
}

export function buildItemListJsonLd(
  name: string,
  products: readonly Product[],
  siteUrl?: string,
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: products.length,
    itemListElement: products.slice(0, 30).map((product, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: product.title,
      url: buildCanonicalUrl(`/products/${product.slug}`, siteUrl),
    })),
  };
}
