import {
  AGE_STAGE_SLUGS,
  BUDGET_TIERS,
  CATEGORY_SLUGS,
  type AgeStageSlug,
  type BudgetTier,
  type CategorySlug,
  type Product,
  type ProductFilter,
} from "./schema";

export type ProductSort = "featured" | "title" | "budget-asc" | "budget-desc";

export interface SearchIndexItem {
  slug: string;
  title: string;
  brand: string;
  budgetTier: BudgetTier;
  audienceLabel: string;
  categories: CategorySlug[];
  ageStages: AgeStageSlug[];
  crunchyAttributes: string[];
  blurb: string;
  searchText: string;
}

export function getActiveProducts(products: readonly Product[]): Product[] {
  return products.filter((p) => p.active);
}

export function getProductBySlug(
  products: readonly Product[],
  slug: string,
): Product | undefined {
  return products.find((p) => p.active && p.slug === slug);
}

export function filterProducts(
  products: readonly Product[],
  filter: ProductFilter,
): Product[] {
  return products.filter((p) => {
    if (!p.active) return false;
    if (filter.budgetTier !== undefined && p.budgetTier !== filter.budgetTier) {
      return false;
    }
    if (filter.budgetMax !== undefined && p.budgetTier > filter.budgetMax) {
      return false;
    }
    if (
      filter.categories &&
      filter.categories.length > 0 &&
      !filter.categories.some((cat) => p.categories.includes(cat))
    ) {
      return false;
    }
    if (
      filter.ageStages &&
      filter.ageStages.length > 0 &&
      !filter.ageStages.some((stage) => p.ageStages.includes(stage))
    ) {
      return false;
    }
    if (
      filter.crunchyAttributes &&
      filter.crunchyAttributes.length > 0 &&
      !filter.crunchyAttributes.some((attr) => p.crunchyAttributes.includes(attr))
    ) {
      return false;
    }
    if (
      filter.tags &&
      filter.tags.length > 0 &&
      !filter.tags.some((tag) => p.tags.includes(tag))
    ) {
      return false;
    }
    if (filter.featuredOnly && !p.featured) {
      return false;
    }
    if (filter.mostLovedOnly && !p.mostLoved) {
      return false;
    }
    return true;
  });
}

export function sortProducts(
  products: readonly Product[],
  sort: ProductSort = "featured",
): Product[] {
  const copy = [...products];
  switch (sort) {
    case "title":
      return copy.sort((a, b) => a.title.localeCompare(b.title));
    case "budget-asc":
      return copy.sort(
        (a, b) => a.budgetTier - b.budgetTier || a.title.localeCompare(b.title),
      );
    case "budget-desc":
      return copy.sort(
        (a, b) => b.budgetTier - a.budgetTier || a.title.localeCompare(b.title),
      );
    case "featured":
    default:
      return copy.sort((a, b) => {
        const scoreA = (a.mostLoved ? 2 : 0) + (a.featured ? 1 : 0);
        const scoreB = (b.mostLoved ? 2 : 0) + (b.featured ? 1 : 0);
        if (scoreB !== scoreA) return scoreB - scoreA;
        if (a.budgetTier !== b.budgetTier) return a.budgetTier - b.budgetTier;
        return a.title.localeCompare(b.title);
      });
  }
}

export function getRelatedProducts(
  products: readonly Product[],
  target: Product,
  limit = 4,
): Product[] {
  const candidates = products.filter((p) => p.active && p.slug !== target.slug);
  const scored = candidates.map((p) => {
    let score = 0;
    const sharedCats = p.categories.filter((c) => target.categories.includes(c)).length;
    const sharedStages = p.ageStages.filter((s) => target.ageStages.includes(s)).length;
    const sharedAttrs = p.crunchyAttributes.filter((a) =>
      target.crunchyAttributes.includes(a),
    ).length;
    score += sharedCats * 5;
    score += sharedStages * 2;
    score += sharedAttrs;
    if (p.budgetTier === target.budgetTier) score += 3;
    if (p.mostLoved) score += 1;
    return { product: p, score };
  });

  scored.sort(
    (a, b) => b.score - a.score || a.product.title.localeCompare(b.product.title),
  );
  return scored.slice(0, limit).map((item) => item.product);
}

export function getBudgetTierCounts(
  products: readonly Product[],
): Record<BudgetTier, number> {
  const counts = { 15: 0, 30: 0, 50: 0, 100: 0, 150: 0 } as Record<BudgetTier, number>;
  for (const product of products) {
    if (!product.active) continue;
    counts[product.budgetTier] = (counts[product.budgetTier] ?? 0) + 1;
  }
  return counts;
}

export function getCategoryCounts(
  products: readonly Product[],
): Record<CategorySlug, number> {
  const counts = Object.fromEntries(
    CATEGORY_SLUGS.map((slug) => [slug, 0]),
  ) as Record<CategorySlug, number>;
  for (const product of products) {
    if (!product.active) continue;
    for (const cat of product.categories) {
      counts[cat] = (counts[cat] ?? 0) + 1;
    }
  }
  return counts;
}

export function getAgeStageCounts(
  products: readonly Product[],
): Record<AgeStageSlug, number> {
  const counts = Object.fromEntries(
    AGE_STAGE_SLUGS.map((slug) => [slug, 0]),
  ) as Record<AgeStageSlug, number>;
  for (const product of products) {
    if (!product.active) continue;
    for (const stage of product.ageStages) {
      counts[stage] = (counts[stage] ?? 0) + 1;
    }
  }
  return counts;
}

export function buildSearchIndex(products: readonly Product[]): SearchIndexItem[] {
  return getActiveProducts(products).map((p) => ({
    slug: p.slug,
    title: p.title,
    brand: p.brand,
    budgetTier: p.budgetTier,
    audienceLabel: p.audienceLabel,
    categories: p.categories,
    ageStages: p.ageStages,
    crunchyAttributes: p.crunchyAttributes,
    blurb: p.blurb,
    searchText: [
      p.title,
      p.brand,
      p.blurb,
      p.materialsSummary,
      p.audienceLabel,
      ...p.tags,
      ...p.categories,
      ...p.ageStages,
      ...p.crunchyAttributes,
    ]
      .join(" ")
      .toLowerCase(),
  }));
}

export function searchCatalog(
  products: readonly Product[],
  rawQuery: string,
  options?: {
    budgetMax?: BudgetTier;
    category?: CategorySlug;
    stage?: AgeStageSlug;
    limit?: number;
  },
): Product[] {
  const query = rawQuery.trim().toLowerCase();
  const limit = options?.limit ?? 20;

  let pool = filterProducts(products, {
    budgetMax: options?.budgetMax,
    categories: options?.category ? [options.category] : undefined,
    ageStages: options?.stage ? [options.stage] : undefined,
  });

  if (!query) {
    return sortProducts(pool, "featured").slice(0, limit);
  }

  const tokens = query.split(/\s+/).filter(Boolean);
  const scored: { product: Product; score: number }[] = [];

  for (const p of pool) {
    const titleLower = p.title.toLowerCase();
    const brandLower = p.brand.toLowerCase();
    const haystack = [
      titleLower,
      brandLower,
      p.blurb.toLowerCase(),
      p.materialsSummary.toLowerCase(),
      ...p.tags.map((t) => t.toLowerCase()),
      ...p.crunchyAttributes,
      ...p.categories,
      ...p.ageStages,
    ].join(" ");

    let score = 0;
    let allTokensMatch = true;

    for (const token of tokens) {
      if (!haystack.includes(token)) {
        allTokensMatch = false;
        break;
      }
      if (titleLower.includes(token)) score += 10;
      if (titleLower.startsWith(token)) score += 5;
      if (brandLower.includes(token)) score += 8;
      if (p.tags.some((t) => t.toLowerCase().includes(token))) score += 4;
      if (p.materialsSummary.toLowerCase().includes(token)) score += 3;
      score += 1;
    }

    if (allTokensMatch && score > 0) {
      if (p.mostLoved) score += 2;
      if (p.featured) score += 1;
      scored.push({ product: p, score });
    }
  }

  scored.sort(
    (a, b) => b.score - a.score || a.product.title.localeCompare(b.product.title),
  );
  return scored.slice(0, limit).map((s) => s.product);
}

export function getAdjacentBudgetTiers(tier: BudgetTier): {
  lower?: BudgetTier;
  higher?: BudgetTier;
} {
  const idx = BUDGET_TIERS.indexOf(tier);
  return {
    lower: idx > 0 ? BUDGET_TIERS[idx - 1] : undefined,
    higher: idx >= 0 && idx < BUDGET_TIERS.length - 1 ? BUDGET_TIERS[idx + 1] : undefined,
  };
}
