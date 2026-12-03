import { describe, expect, it } from "vitest";
import { buildAmazonProductUrl, isValidAsin } from "@engine/amazon";
import {
  buildSearchIndex,
  filterProducts,
  getBudgetTierCounts,
  getCategoryCounts,
  getRelatedProducts,
  searchCatalog,
} from "@engine/catalog";
import { getDailyPicks, getUtcDateSeed } from "@engine/daily-picks";
import { loadCatalogBundle, validateCatalogData } from "@engine/data-loader";
import {
  generateProgrammaticPages,
  getIndexableProgrammaticPages,
} from "@engine/programmatic";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildProductJsonLd,
  buildWebsiteOrganizationJsonLd,
} from "@engine/seo";
import {
  buildSitemapEntries,
  renderLlmsFullTxt,
  renderLlmsTxt,
  renderRobotsTxt,
  renderRssXml,
  renderSitemapXml,
} from "@engine/sitemap";
import { BUDGET_TIERS, CATEGORY_SLUGS } from "@engine/schema";

describe("LovedByMama Backend Engine", () => {
  const bundle = loadCatalogBundle();

  it("loads and validates 60 curated products, pillar guides, and full taxonomy", () => {
    expect(bundle.products.length).toBeGreaterThanOrEqual(60);
    expect(bundle.guides.length).toBeGreaterThanOrEqual(9);
    expect(bundle.taxonomy.budgetTiers.length).toBe(5);
    expect(bundle.taxonomy.categories.length).toBe(8);
    expect(bundle.taxonomy.ageStages.length).toBe(5);
  });

  it("ensures every budget tier and every core category has active products", () => {
    const budgetCounts = getBudgetTierCounts(bundle.products);
    for (const tier of BUDGET_TIERS) {
      expect(budgetCounts[tier], `tier Under $${tier}`).toBeGreaterThan(0);
    }

    const catCounts = getCategoryCounts(bundle.products);
    for (const cat of CATEGORY_SLUGS) {
      expect(catCounts[cat], `category ${cat}`).toBeGreaterThan(0);
    }
  });

  it("rejects duplicate slugs and invalid ASINs during validation", () => {
    const dup = [bundle.products[0], { ...bundle.products[0], id: "dup-id", asin: "B000000001" }];
    const result = validateCatalogData({
      taxonomy: bundle.taxonomy,
      products: dup,
      guides: bundle.guides,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.some((e) => e.includes("Duplicate product slug"))).toBe(true);
    }
  });

  it("builds compliant Amazon Associates URLs and rejects invalid ASINs", () => {
    expect(isValidAsin("B098Y7K9G2")).toBe(true);
    expect(isValidAsin("bad-asin")).toBe(false);

    const url = buildAmazonProductUrl("B098Y7K9G2", { tag: "test-tag-20" });
    expect(url).toBe("https://www.amazon.com/dp/B098Y7K9G2?tag=test-tag-20&linkCode=ll1");
    expect(() => buildAmazonProductUrl("invalid")).toThrow();
  });

  it("rotates daily picks deterministically by UTC date with category diversity", () => {
    const day1 = new Date("2026-12-01T12:00:00Z");
    const day1Later = new Date("2026-12-01T23:59:00Z");
    const day2 = new Date("2026-12-02T00:05:00Z");

    expect(getUtcDateSeed(day1)).toBe("2026-12-01");
    const picksA = getDailyPicks(bundle.products, day1, 8);
    const picksB = getDailyPicks(bundle.products, day1Later, 8);
    const picksNextDay = getDailyPicks(bundle.products, day2, 8);

    expect(picksA).toHaveLength(8);
    expect(picksA.map((p) => p.slug)).toEqual(picksB.map((p) => p.slug));
    expect(picksA.map((p) => p.slug)).not.toEqual(picksNextDay.map((p) => p.slug));

    const uniqueCategories = new Set(picksA.map((p) => p.categories[0]));
    expect(uniqueCategories.size).toBeGreaterThanOrEqual(5);
  });

  it("filters, searches, and finds related products accurately", () => {
    const under30Glass = filterProducts(bundle.products, {
      budgetMax: 30,
      crunchyAttributes: ["borosilicate-glass"],
    });
    expect(under30Glass.length).toBeGreaterThanOrEqual(2);
    expect(under30Glass.every((p) => p.budgetTier <= 30)).toBe(true);

    const results = searchCatalog(bundle.products, "glass bottle");
    expect(results.length).toBeGreaterThan(0);
    expect(results[0]?.categories).toContain("feeding-bottles");

    const index = buildSearchIndex(bundle.products);
    expect(index.length).toBe(bundle.products.filter((p) => p.active).length);

    const related = getRelatedProducts(bundle.products, bundle.products[0]!, 4);
    expect(related).toHaveLength(4);
    expect(related.some((p) => p.slug === bundle.products[0]!.slug)).toBe(false);
  });

  it("enforces programmatic SEO quality floor (>= 3 products) and unique metadata", () => {
    const allPages = generateProgrammaticPages(bundle.products, bundle.taxonomy, 3);
    const indexable = getIndexableProgrammaticPages(bundle.products, bundle.taxonomy, 3);

    expect(indexable.length).toBeGreaterThanOrEqual(15);
    expect(indexable.every((p) => p.products.length >= 3)).toBe(true);

    const nonIndexable = allPages.filter((p) => !p.indexable);
    expect(nonIndexable.every((p) => p.products.length < 3)).toBe(true);

    const uniquePaths = new Set(indexable.map((p) => p.path));
    const uniqueTitles = new Set(indexable.map((p) => p.title));
    expect(uniquePaths.size).toBe(indexable.length);
    expect(uniqueTitles.size).toBe(indexable.length);
  });

  it("generates Amazon-compliant Product JSON-LD with editorial pros/cons review and no ratings or static prices", () => {
    const product = bundle.products[0]!;
    const productLd = buildProductJsonLd(
      product,
      "Feeding & Bottles",
      "https://lovedbymama.com",
      "/images/archetypes/glass-bottle.webp",
    );
    expect(productLd["@type"]).toBe("Product");
    expect(productLd["sku"]).toBe(product.asin);
    expect(productLd["image"]).toBe("https://lovedbymama.com/images/archetypes/glass-bottle.webp");
    expect(productLd).not.toHaveProperty("aggregateRating");
    expect(productLd).not.toHaveProperty("offers");
    const review = productLd["review"] as Record<string, unknown>;
    expect(review["@type"]).toBe("Review");
    expect(review).not.toHaveProperty("reviewRating");
    expect(review).toHaveProperty("positiveNotes");
    expect(review).toHaveProperty("negativeNotes");

    const orgLd = buildWebsiteOrganizationJsonLd("https://lovedbymama.com");
    expect(orgLd["@graph"]).toHaveLength(2);

    const crumbs = buildBreadcrumbJsonLd(
      [
        { name: "Home", path: "/" },
        { name: "Under $30", path: "/under-30" },
      ],
      "https://lovedbymama.com",
    );
    expect(crumbs["@type"]).toBe("BreadcrumbList");

    const faqLd = buildFaqJsonLd(bundle.guides[0]!.faqs);
    expect(faqLd["@type"]).toBe("FAQPage");
  });

  it("generates valid sitemap.xml, robots.txt with AI bots, and llms.txt", () => {
    const entries = buildSitemapEntries(
      bundle.products,
      bundle.guides,
      bundle.taxonomy,
      "https://lovedbymama.com",
    );
    expect(entries.length).toBeGreaterThan(80);
    const xml = renderSitemapXml(entries);
    expect(xml).toContain("<urlset");
    expect(xml).toContain("https://lovedbymama.com/under-30");
    expect(xml).toContain("https://lovedbymama.com/products/momcozy-wearable-breast-pump");

    const robots = renderRobotsTxt("https://lovedbymama.com");
    expect(robots).toContain("User-agent: GPTBot");
    expect(robots).toContain("User-agent: ClaudeBot");
    expect(robots).toContain("Disallow: /api/t");
    expect(robots).toContain("Sitemap: https://lovedbymama.com/sitemap.xml");

    const llms = renderLlmsTxt(
      bundle.products,
      bundle.guides,
      bundle.taxonomy,
      "https://lovedbymama.com",
    );
    expect(llms).toContain("# LovedByMama");
    expect(llms).toContain("https://lovedbymama.com/llms-full.txt");

    const llmsFull = renderLlmsFullTxt(
      bundle.products,
      bundle.guides,
      bundle.taxonomy,
      "https://lovedbymama.com",
    );
    expect(llmsFull).toContain("Complete Curated Knowledge Base");
    expect(llmsFull).toContain("Honest Trade-offs:");
    expect(llmsFull).toContain("https://lovedbymama.com/products/momcozy-wearable-breast-pump");

    const rss = renderRssXml(bundle.guides, bundle.products, "https://lovedbymama.com");
    expect(rss).toContain("<rss version=\"2.0\">");
    expect(rss).toContain("https://lovedbymama.com/guides/best-natural-toys-by-age");
  });
});
