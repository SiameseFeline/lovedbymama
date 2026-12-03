import { SITE_CONFIG, getSiteUrl } from "./config";
import type { FaqItem, PillarGuide, Product } from "./schema";

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function buildCanonicalUrl(path: string, siteUrl?: string): string {
  const base = getSiteUrl(siteUrl);
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return normalized === "/" ? base : `${base}${normalized}`;
}

export function buildWebsiteOrganizationJsonLd(
  siteUrl?: string,
  sameAs: readonly string[] = SITE_CONFIG.sameAs,
): Record<string, unknown> {
  const base = getSiteUrl(siteUrl);
  const organization: Record<string, unknown> = {
    "@type": "Organization",
    "@id": `${base}/#organization`,
    name: SITE_CONFIG.name,
    url: base,
    logo: `${base}/og-default.png`,
    email: SITE_CONFIG.contactEmail,
    publishingPrinciples: `${base}/about#how-we-choose`,
    description: SITE_CONFIG.affiliateDisclosureFull,
  };
  if (sameAs.length > 0) {
    organization.sameAs = [...sameAs];
  }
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
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${base}/complete-list?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
      organization,
    ],
  };
}

/**
 * Amazon-compliant Product JSON-LD:
 * Includes product identity, image, category, materials, PeopleAudience age range,
 * and LovedByMama's own original editorial review (pros & cons via positiveNotes/negativeNotes)
 * to satisfy Google Search Console's Product Snippet requirement without static Amazon prices
 * or scraped/fabricated star ratings.
 */
export function buildProductJsonLd(
  product: Product,
  categoryName: string,
  siteUrl?: string,
  imagePath?: string,
): Record<string, unknown> {
  const base = getSiteUrl(siteUrl);
  const minYears = Math.round((product.audienceMinAgeMonths / 12) * 10) / 10;
  const maxYears = Math.round((product.audienceMaxAgeMonths / 12) * 10) / 10;
  const resolvedImage = imagePath
    ? imagePath.startsWith("http")
      ? imagePath
      : `${base}${imagePath.startsWith("/") ? imagePath : `/${imagePath}`}`
    : `${base}/og-default.png`;

  const editorialReview: Record<string, unknown> = {
    "@type": "Review",
    name: `${product.title} — Materials & Parent Trade-Offs Review`,
    author: {
      "@type": "Organization",
      name: SITE_CONFIG.name,
      url: base,
    },
    datePublished: product.updatedAt,
    reviewBody: product.blurb,
  };

  if (product.whyMamasLoveIt.length > 0) {
    editorialReview.positiveNotes = {
      "@type": "ItemList",
      itemListElement: product.whyMamasLoveIt.map((note, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: note,
      })),
    };
  }

  if (product.tradeoffs.length > 0) {
    editorialReview.negativeNotes = {
      "@type": "ItemList",
      itemListElement: product.tradeoffs.map((note, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: note,
      })),
    };
  }

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    image: resolvedImage,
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
    review: editorialReview,
  };
}

export function buildArticleJsonLd(
  guide: PillarGuide,
  siteUrl?: string,
): Record<string, unknown> {
  const base = getSiteUrl(siteUrl);
  const url = buildCanonicalUrl(`/guides/${guide.slug}`, siteUrl);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.metaDescription,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    image: `${base}/og-default.png`,
    datePublished: guide.updatedAt,
    dateModified: guide.updatedAt,
    inLanguage: "en-US",
    author: { "@id": `${base}/#organization` },
    publisher: { "@id": `${base}/#organization` },
  };
}

export function buildCollectionPageJsonLd(
  name: string,
  description: string,
  path: string,
  itemCount: number,
  siteUrl?: string,
): Record<string, unknown> {
  const base = getSiteUrl(siteUrl);
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    description,
    url: buildCanonicalUrl(path, siteUrl),
    inLanguage: "en-US",
    isPartOf: { "@id": `${base}/#website` },
    numberOfItems: itemCount,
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
