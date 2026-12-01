import { getActiveProducts } from "./catalog";
import { getSiteUrl, SITE_CONFIG } from "./config";
import { getIndexableProgrammaticPages } from "./programmatic";
import {
  BUDGET_TIERS,
  CATEGORY_SLUGS,
  type PillarGuide,
  type Product,
  type Taxonomy,
} from "./schema";

export interface SitemapEntry {
  loc: string;
  priority: number;
  changefreq: "daily" | "weekly" | "monthly";
  lastmod?: string;
}

export function buildSitemapEntries(
  products: readonly Product[],
  guides: readonly PillarGuide[],
  taxonomy: Taxonomy,
  siteUrl?: string,
): SitemapEntry[] {
  const base = getSiteUrl(siteUrl);
  const activeProducts = getActiveProducts(products);
  const programmatic = getIndexableProgrammaticPages(activeProducts, taxonomy);

  const entries: SitemapEntry[] = [
    { loc: `${base}/`, priority: 1.0, changefreq: "daily" },
    { loc: `${base}/complete-list`, priority: 0.9, changefreq: "weekly" },
    { loc: `${base}/guides`, priority: 0.9, changefreq: "weekly" },
  ];

  for (const tier of BUDGET_TIERS) {
    entries.push({
      loc: `${base}/under-${tier}`,
      priority: 0.9,
      changefreq: "weekly",
    });
  }

  for (const cat of CATEGORY_SLUGS) {
    entries.push({
      loc: `${base}/categories/${cat}`,
      priority: 0.85,
      changefreq: "weekly",
    });
  }

  for (const guide of guides) {
    entries.push({
      loc: `${base}/guides/${guide.slug}`,
      priority: 0.85,
      changefreq: "weekly",
      lastmod: guide.updatedAt,
    });
  }

  for (const page of programmatic) {
    entries.push({
      loc: `${base}${page.path}`,
      priority: 0.75,
      changefreq: "weekly",
    });
  }

  for (const product of activeProducts) {
    entries.push({
      loc: `${base}/products/${product.slug}`,
      priority: 0.6,
      changefreq: "monthly",
      lastmod: product.updatedAt,
    });
  }

  entries.push(
    { loc: `${base}/about`, priority: 0.5, changefreq: "monthly" },
    { loc: `${base}/disclosure`, priority: 0.4, changefreq: "monthly" },
    { loc: `${base}/privacy`, priority: 0.3, changefreq: "monthly" },
  );

  return entries;
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function renderSitemapXml(entries: readonly SitemapEntry[]): string {
  const urls = entries
    .map((e) => {
      const lastmod = e.lastmod ? `\n    <lastmod>${escapeXml(e.lastmod)}</lastmod>` : "";
      return `  <url>
    <loc>${escapeXml(e.loc)}</loc>${lastmod}
    <changefreq>${e.changefreq}</changefreq>
    <priority>${e.priority.toFixed(1)}</priority>
  </url>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

export function renderRobotsTxt(siteUrl?: string): string {
  const base = getSiteUrl(siteUrl);
  const bots = [
    "*",
    "GPTBot",
    "OAI-SearchBot",
    "ChatGPT-User",
    "ClaudeBot",
    "Claude-SearchBot",
    "Claude-User",
    "PerplexityBot",
  ];

  const blocks = bots
    .map(
      (agent) => `User-agent: ${agent}
Allow: /
Disallow: /admin
Disallow: /api/admin
Disallow: /api/t`,
    )
    .join("\n\n");

  return `${blocks}\n\nSitemap: ${base}/sitemap.xml\n`;
}

export function renderLlmsTxt(
  products: readonly Product[],
  guides: readonly PillarGuide[],
  taxonomy: Taxonomy,
  siteUrl?: string,
): string {
  const base = getSiteUrl(siteUrl);
  const activeCount = getActiveProducts(products).length;

  const budgetLines = taxonomy.budgetTiers
    .map((b) => `- [${b.label}](${base}/${b.slug}): ${b.shortSubtitle}`)
    .join("\n");

  const guideLines = guides
    .map((g) => `- [${g.title}](${base}/guides/${g.slug}): ${g.metaDescription}`)
    .join("\n");

  return `# ${SITE_CONFIG.name}

> ${SITE_CONFIG.tagline}

LovedByMama.com is an independent, human-curated catalog of ${activeCount} non-toxic, organic, and natural baby and kids products organized by budget tier and age stage. Every product page documents observable materials/certifications alongside honest parent trade-offs.

## Budget Aisles
${budgetLines}

## Pillar Guides
${guideLines}

## Trust & Policies
- [About & Crunchy Checklist](${base}/about)
- [Amazon Affiliate Disclosure](${base}/disclosure)
- [Complete Vetted Catalog](${base}/complete-list)
`;
}
