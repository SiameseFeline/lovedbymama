import fs from "node:fs";
import path from "node:path";
import { getAmazonAssociatesTag } from "../src/engine/amazon";
import {
  createAmazonPaApiProvider,
  createRainforestProvider,
  createSerpApiProvider,
  matchProductByKey,
  parseIngestLines,
  resolveAmazonShortUrl,
  suggestBudgetTier,
  type AsinResolverProvider,
} from "../src/engine/seeding";
import type { Product } from "../src/engine/schema";

const PRODUCTS_PATH = path.resolve(process.cwd(), "data/products.json");

function readProducts(): Product[] {
  return JSON.parse(fs.readFileSync(PRODUCTS_PATH, "utf8")) as Product[];
}

function writeProducts(products: Product[]): void {
  fs.writeFileSync(PRODUCTS_PATH, JSON.stringify(products, null, 2) + "\n", "utf8");
}

function getArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  if (idx === -1) return undefined;
  return process.argv[idx + 1];
}

function hasFlag(flag: string): boolean {
  return process.argv.includes(flag);
}

async function runIngest(): Promise<void> {
  const fileArg = getArg("--file");
  const inputArg = getArg("--input");
  const dryRun = hasFlag("--dry-run");

  let rawText = "";
  if (fileArg) {
    rawText = fs.readFileSync(path.resolve(process.cwd(), fileArg), "utf8");
  } else if (inputArg) {
    rawText = inputArg;
  } else {
    throw new Error("Provide --file <path> or --input \"slug: https://link.amazon/...\"");
  }

  const lines = parseIngestLines(rawText);
  if (lines.length === 0) {
    throw new Error("No valid product link entries found in input.");
  }

  const products = readProducts();
  let updated = 0;

  for (const line of lines) {
    const product = matchProductByKey(products, line.key);
    if (!product) {
      console.warn(`[ingest] SKIP — no catalog match for "${line.key}"`);
      continue;
    }

    const resolved = await resolveAmazonShortUrl(line.rawUrlOrAsin);
    if (!resolved.ok) {
      console.warn(`[ingest] FAIL — ${product.slug}: ${resolved.error}`);
      continue;
    }

    console.log(
      `[ingest] ${dryRun ? "WOULD UPDATE" : "UPDATED"} ${product.slug}: ${product.asin} -> ${resolved.value.asin}`,
    );
    product.asin = resolved.value.asin;
    product.asinVerified = true;
    product.updatedAt = new Date().toISOString().slice(0, 10);
    updated += 1;
  }

  if (!dryRun && updated > 0) {
    writeProducts(products);
  }
  console.log(
    `[catalog:ingest] Done — ${updated}/${lines.length} products ${dryRun ? "previewed (dry-run)" : "updated"}.`,
  );
}

function buildProvider(name: string): AsinResolverProvider {
  switch (name) {
    case "serpapi": {
      const key = process.env.SERPAPI_API_KEY;
      if (!key) throw new Error("Missing SERPAPI_API_KEY in environment.");
      return createSerpApiProvider(key);
    }
    case "rainforest": {
      const key = process.env.RAINFOREST_API_KEY;
      if (!key) throw new Error("Missing RAINFOREST_API_KEY in environment.");
      return createRainforestProvider(key);
    }
    case "amazon":
    case "amazon-paapi": {
      const accessKey = process.env.AMAZON_PAAPI_ACCESS_KEY;
      const secretKey = process.env.AMAZON_PAAPI_SECRET_KEY;
      if (!accessKey || !secretKey) {
        throw new Error(
          "Missing AMAZON_PAAPI_ACCESS_KEY or AMAZON_PAAPI_SECRET_KEY in environment.",
        );
      }
      return createAmazonPaApiProvider({
        accessKey,
        secretKey,
        partnerTag: getAmazonAssociatesTag(),
      });
    }
    default:
      throw new Error(`Unknown provider "${name}". Use: serpapi | rainforest | amazon`);
  }
}

async function runResolve(): Promise<void> {
  const providerName = getArg("--provider") ?? "serpapi";
  const limit = Number(getArg("--limit") ?? 50);
  const minConfidence = Number(getArg("--min-confidence") ?? 0.55);
  const dryRun = hasFlag("--dry-run");
  const updateTier = hasFlag("--update-tier");

  const provider = buildProvider(providerName);
  const products = readProducts();
  const pending = products.filter((p) => p.active && !p.asinVerified).slice(0, limit);

  if (pending.length === 0) {
    console.log("[catalog:resolve] All active products already have asinVerified=true.");
    return;
  }

  console.log(
    `[catalog:resolve] Resolving ${pending.length} unverified products via ${provider.name} (dryRun=${dryRun})...`,
  );

  let updated = 0;
  const today = new Date().toISOString().slice(0, 10);

  for (const product of pending) {
    const res = await provider.resolveProduct(product);
    if (!res.ok) {
      console.warn(`[resolve] ERROR ${product.slug}: ${res.error}`);
      continue;
    }
    if (!res.value || res.value.confidence < minConfidence) {
      console.warn(
        `[resolve] LOW-CONFIDENCE ${product.slug}: best=${res.value?.asin ?? "none"} (${res.value?.confidence ?? 0})`,
      );
      continue;
    }

    const tierNote =
      updateTier && res.value.priceUsd
        ? ` | tier $${product.budgetTier} -> $${suggestBudgetTier(res.value.priceUsd)}`
        : "";
    console.log(
      `[resolve] MATCH ${product.slug}: ${res.value.asin} (conf=${res.value.confidence}${tierNote}) — "${res.value.title.slice(0, 70)}"`,
    );

    product.asin = res.value.asin;
    product.asinVerified = true;
    product.updatedAt = today;
    if (updateTier && res.value.priceUsd) {
      product.budgetTier = suggestBudgetTier(res.value.priceUsd);
    }
    updated += 1;

    // Gentle pacing to respect API rate limits (especially Amazon PA-API 1 req/sec).
    await new Promise((r) => setTimeout(r, 1100));
  }

  if (!dryRun && updated > 0) {
    writeProducts(products);
  }

  const totalVerified = products.filter((p) => p.asinVerified).length;
  console.log(
    `[catalog:resolve] Done — ${updated}/${pending.length} matched (${totalVerified}/${products.length} total verified${dryRun ? ", dry-run" : ""}).`,
  );
}

const mode = process.argv[2];
(async () => {
  try {
    if (mode === "ingest") {
      await runIngest();
    } else if (mode === "resolve") {
      await runResolve();
    } else {
      console.error("Usage: tsx scripts/catalog-seed.ts <ingest|resolve> [options]");
      process.exit(1);
    }
  } catch (err) {
    console.error("[catalog-seed] FAILED:", err instanceof Error ? err.message : err);
    process.exit(1);
  }
})();
