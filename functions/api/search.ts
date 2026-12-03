import { searchCatalog } from "../../src/engine/catalog";
import { loadCatalogBundle } from "../../src/engine/data-loader";
import {
  AGE_STAGE_SLUGS,
  BUDGET_TIERS,
  CATEGORY_SLUGS,
  type AgeStageSlug,
  type BudgetTier,
  type CategorySlug,
} from "../../src/engine/schema";

export function handleSearchRequest(request: Request): Response {
  const url = new URL(request.url);
  const q = (url.searchParams.get("q") ?? "").trim().slice(0, 120);
  const budgetParam = Number(url.searchParams.get("budget"));
  const categoryParam = url.searchParams.get("category") ?? "";
  const stageParam = url.searchParams.get("stage") ?? "";
  const limitParam = Math.min(
    50,
    Math.max(1, Number(url.searchParams.get("limit") ?? 12) || 12),
  );

  const budgetMax = (BUDGET_TIERS as readonly number[]).includes(budgetParam)
    ? (budgetParam as BudgetTier)
    : undefined;
  const category = (CATEGORY_SLUGS as readonly string[]).includes(categoryParam)
    ? (categoryParam as CategorySlug)
    : undefined;
  const stage = (AGE_STAGE_SLUGS as readonly string[]).includes(stageParam)
    ? (stageParam as AgeStageSlug)
    : undefined;

  const { products } = loadCatalogBundle();
  const results = searchCatalog(products, q, {
    budgetMax,
    category,
    stage,
    limit: limitParam,
  });

  return new Response(
    JSON.stringify({
      ok: true,
      query: q,
      count: results.length,
      results: results.map((p) => ({
        slug: p.slug,
        title: p.title,
        brand: p.brand,
        budgetTier: p.budgetTier,
        audienceLabel: p.audienceLabel,
        categories: p.categories,
        crunchyAttributes: p.crunchyAttributes,
        blurb: p.blurb,
        url: `/products/${p.slug}`,
      })),
    }),
    {
      status: 200,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "public, max-age=300",
        "x-robots-tag": "noindex, nofollow",
      },
    },
  );
}

export const onRequestGet: PagesFunction = async (context) => {
  return handleSearchRequest(context.request);
};
