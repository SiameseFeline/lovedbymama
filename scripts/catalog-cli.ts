import fs from "node:fs";
import path from "node:path";
import {
  buildSearchIndex,
  getActiveProducts,
  getAgeStageCounts,
  getBudgetTierCounts,
  getCategoryCounts,
} from "../src/engine/catalog";
import { loadCatalogBundle } from "../src/engine/data-loader";
import {
  generateProgrammaticPages,
  getIndexableProgrammaticPages,
} from "../src/engine/programmatic";
import { buildSitemapEntries } from "../src/engine/sitemap";
import { BUDGET_TIERS, CATEGORY_SLUGS } from "../src/engine/schema";

const command = process.argv[2] ?? "validate";

function runValidate(): void {
  const bundle = loadCatalogBundle();
  const active = getActiveProducts(bundle.products);
  const budgetCounts = getBudgetTierCounts(active);
  const categoryCounts = getCategoryCounts(active);
  const warnings: string[] = [];

  for (const tier of BUDGET_TIERS) {
    if (budgetCounts[tier] === 0) {
      throw new Error(`Budget tier Under $${tier} has 0 active products.`);
    }
  }

  for (const cat of CATEGORY_SLUGS) {
    if (categoryCounts[cat] === 0) {
      throw new Error(`Category ${cat} has 0 active products.`);
    }
  }

  const unverifiedAsins = active.filter((p) => !p.asinVerified).length;
  if (unverifiedAsins > 0) {
    warnings.push(
      `${unverifiedAsins}/${active.length} active products have asinVerified=false (verify ASINs in Amazon Associates SiteStripe before live launch).`,
    );
  }

  const indexableProg = getIndexableProgrammaticPages(active, bundle.taxonomy);
  console.log(
    `[catalog:validate] OK — ${active.length} active products, ${bundle.guides.length} pillar guides, ${indexableProg.length} indexable programmatic pages.`,
  );
  for (const warning of warnings) {
    console.warn(`[catalog:validate] WARN — ${warning}`);
  }
}

function runStats(): void {
  const bundle = loadCatalogBundle();
  const active = getActiveProducts(bundle.products);
  const budgetCounts = getBudgetTierCounts(active);
  const categoryCounts = getCategoryCounts(active);
  const stageCounts = getAgeStageCounts(active);
  const allProg = generateProgrammaticPages(active, bundle.taxonomy);
  const indexableProg = allProg.filter((p) => p.indexable);
  const sitemap = buildSitemapEntries(active, bundle.guides, bundle.taxonomy);

  console.log("=== LovedByMama Catalog Telemetry ===");
  console.log(`Active products: ${active.length} (total: ${bundle.products.length})`);
  console.log(`Featured: ${active.filter((p) => p.featured).length}`);
  console.log(`Most-loved: ${active.filter((p) => p.mostLoved).length}`);
  console.log(`Pillar guides: ${bundle.guides.length}`);
  console.log(
    `Programmatic pages: ${indexableProg.length} indexable / ${allProg.length} total`,
  );
  console.log(`Sitemap URLs: ${sitemap.length}`);
  console.log("\nBy Budget Tier:");
  for (const tier of BUDGET_TIERS) {
    console.log(`  Under $${tier}: ${budgetCounts[tier]}`);
  }
  console.log("\nBy Category:");
  for (const cat of bundle.taxonomy.categories) {
    console.log(`  ${cat.name} (${cat.slug}): ${categoryCounts[cat.slug]}`);
  }
  console.log("\nBy Age Stage:");
  for (const stage of bundle.taxonomy.ageStages) {
    console.log(`  ${stage.name} (${stage.ageRange}): ${stageCounts[stage.slug]}`);
  }
}

function runExportSearch(): void {
  const bundle = loadCatalogBundle();
  const index = buildSearchIndex(bundle.products);
  const outDir = path.resolve(process.cwd(), "public");
  fs.mkdirSync(outDir, { recursive: true });
  const outFile = path.join(outDir, "search-index.json");
  fs.writeFileSync(outFile, JSON.stringify(index), "utf8");
  console.log(
    `[catalog:export-search] Wrote ${index.length} records to ${path.relative(process.cwd(), outFile)}`,
  );
}

try {
  switch (command) {
    case "validate":
      runValidate();
      break;
    case "stats":
      runStats();
      break;
    case "export-search":
      runExportSearch();
      break;
    default:
      console.error(`Unknown command: ${command}. Use validate | stats | export-search.`);
      process.exit(1);
  }
} catch (err) {
  console.error(`[catalog:${command}] FAILED:`, err instanceof Error ? err.message : err);
  process.exit(1);
}
