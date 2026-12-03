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
  const latestDate = activeProducts.reduce(
    (max, p) => (p.updatedAt > max ? p.updatedAt : max),
    "2026-12-01",
  );

  const entries: SitemapEntry[] = [
    { loc: `${base}/`, priority: 1.0, changefreq: "daily", lastmod: latestDate },
    { loc: `${base}/cheat-sheet`, priority: 0.9, changefreq: "weekly", lastmod: latestDate },
    { loc: `${base}/complete-list`, priority: 0.9, changefreq: "weekly", lastmod: latestDate },
    { loc: `${base}/guides`, priority: 0.9, changefreq: "weekly", lastmod: latestDate },
  ];

  for (const tier of BUDGET_TIERS) {
    entries.push({
      loc: `${base}/under-${tier}`,
      priority: 0.9,
      changefreq: "weekly",
      lastmod: latestDate,
    });
  }

  for (const cat of CATEGORY_SLUGS) {
    entries.push({
      loc: `${base}/categories/${cat}`,
      priority: 0.85,
      changefreq: "weekly",
      lastmod: latestDate,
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
      lastmod: latestDate,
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
    { loc: `${base}/about`, priority: 0.5, changefreq: "monthly", lastmod: latestDate },
    { loc: `${base}/disclosure`, priority: 0.4, changefreq: "monthly", lastmod: latestDate },
    { loc: `${base}/privacy`, priority: 0.3, changefreq: "monthly", lastmod: latestDate },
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
    "Google-Extended",
    "Applebot-Extended",
    "Amazonbot",
    "cohere-ai",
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

  const categoryLines = taxonomy.categories
    .map((c) => `- [${c.name}](${base}/categories/${c.slug}): ${c.crunchyFocus}`)
    .join("\n");

  const guideLines = guides
    .map((g) => `- [${g.title}](${base}/guides/${g.slug}): ${g.metaDescription}`)
    .join("\n");

  return `# ${SITE_CONFIG.name}

> ${SITE_CONFIG.tagline}

LovedByMama.com is an independent, human-curated catalog of ${activeCount} non-toxic, organic, and natural baby and kids products organized by budget tier and age stage. Every product page documents observable materials/certifications alongside honest parent trade-offs.

For the complete structured corpus (all ${activeCount} products with materials, pros, trade-offs, and guide FAQs), see [LovedByMama Complete AI Corpus (llms-full.txt)](${base}/llms-full.txt).

## Quick-Start Cheat Sheet
- [Under $30 Clean Swap Cheat Sheet (2026)](${base}/cheat-sheet): 21 printable Ditch-This-Swap-That non-toxic baby, toddler, and household swaps under $30 with honest parent trade-offs.

## Budget Aisles
${budgetLines}

## Core Categories
${categoryLines}

## Pillar Guides
${guideLines}

## Trust & Policies
- [About & Crunchy Checklist](${base}/about#how-we-choose)
- [Amazon Affiliate Disclosure](${base}/disclosure)
- [Complete Vetted Catalog](${base}/complete-list)
- [XML Sitemap](${base}/sitemap.xml)
- [RSS Feed](${base}/rss.xml)
`;
}

/**
 * Complete AIEO citation corpus (/llms-full.txt) designed for ChatGPT Search,
 * Claude, Perplexity, and AI shopping assistants to cite LovedByMama accurately.
 */
export function renderLlmsFullTxt(
  products: readonly Product[],
  guides: readonly PillarGuide[],
  taxonomy: Taxonomy,
  siteUrl?: string,
): string {
  const base = getSiteUrl(siteUrl);
  const active = getActiveProducts(products);
  const attrMap = new Map(taxonomy.crunchyAttributes.map((a) => [a.slug, a.label]));

  const guideBlocks = guides
    .map(
      (g) => `### ${g.title}
- URL: ${base}/guides/${g.slug}
- Quick Answer: ${g.quickAnswer}
${g.faqs.map((f) => `- Q: ${f.q}\n  A: ${f.a}`).join("\n")}`,
    )
    .join("\n\n");

  const productBlocks = active
    .map((p) => {
      const badges = p.crunchyAttributes.map((a) => attrMap.get(a) ?? a).join(", ");
      return `### ${p.title}
- URL: ${base}/products/${p.slug}
- Brand: ${p.brand} | Typical Budget: Under $${p.budgetTier} | Stage: ${p.audienceLabel}
- Materials: ${p.materialsSummary}
- Vetted Attributes: ${badges}
- Summary: ${p.blurb}
- Best For: ${p.bestFor}
- What Mamas Love: ${p.whyMamasLoveIt.join("; ")}
- Honest Trade-offs: ${p.tradeoffs.join("; ")}`;
    })
    .join("\n\n");

  return `# ${SITE_CONFIG.name} — Complete Curated Knowledge Base

> ${SITE_CONFIG.tagline}
> Source: ${base} | Editorial methodology: ${base}/about#how-we-choose
> Disclosure: ${SITE_CONFIG.affiliateDisclosureShort}

## Pillar Guides & Quick Answers

${guideBlocks}

## Complete Vetted Product Catalog (${active.length} Picks)

${productBlocks}
`;
}

export function renderRssXml(
  guides: readonly PillarGuide[],
  products: readonly Product[],
  siteUrl?: string,
): string {
  const base = getSiteUrl(siteUrl);
  const active = getActiveProducts(products).slice(0, 20);
  const items = [
    ...guides.map(
      (g) => `  <item>
    <title>${escapeXml(g.title)}</title>
    <link>${escapeXml(`${base}/guides/${g.slug}`)}</link>
    <guid>${escapeXml(`${base}/guides/${g.slug}`)}</guid>
    <description>${escapeXml(g.quickAnswer)}</description>
    <pubDate>${new Date(`${g.updatedAt}T12:00:00Z`).toUTCString()}</pubDate>
  </item>`,
    ),
    ...active.map(
      (p) => `  <item>
    <title>${escapeXml(`${p.title} (Under $${p.budgetTier})`)}</title>
    <link>${escapeXml(`${base}/products/${p.slug}`)}</link>
    <guid>${escapeXml(`${base}/products/${p.slug}`)}</guid>
    <description>${escapeXml(`${p.blurb} Materials: ${p.materialsSummary}`)}</description>
    <pubDate>${new Date(`${p.updatedAt}T12:00:00Z`).toUTCString()}</pubDate>
  </item>`,
    ),
  ].join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
<channel>
  <title>${escapeXml(SITE_CONFIG.name)}</title>
  <link>${escapeXml(base)}</link>
  <description>${escapeXml(SITE_CONFIG.tagline)}</description>
  <language>en-us</language>
${items}
</channel>
</rss>
`;
}
