import type { Product } from "./schema";

/**
 * FNV-1a 32-bit hash for deterministic, collision-resistant daily ordering.
 */
function fnv1a32(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

export function getUtcDateSeed(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Returns a deterministic daily rotation of featured, active products
 * with category diversity so the homepage strip stays varied every day.
 */
export function getDailyPicks(
  products: readonly Product[],
  date: Date = new Date(),
  count = 8,
): Product[] {
  const pool = products.filter((p) => p.active && p.featured);
  if (pool.length <= count) {
    return [...pool];
  }

  const seed = getUtcDateSeed(date);
  const scored = pool.map((product) => ({
    product,
    score: fnv1a32(`${seed}:${product.slug}`),
  }));
  scored.sort((a, b) => a.score - b.score || a.product.slug.localeCompare(b.product.slug));

  // Prefer category diversity in the first pass, then fill any remaining slots.
  const picked: Product[] = [];
  const seenPrimaryCategory = new Set<string>();
  const overflow: Product[] = [];

  for (const { product } of scored) {
    const primaryCat = product.categories[0] ?? "other";
    if (!seenPrimaryCategory.has(primaryCat) && picked.length < count) {
      seenPrimaryCategory.add(primaryCat);
      picked.push(product);
    } else {
      overflow.push(product);
    }
  }

  for (const product of overflow) {
    if (picked.length >= count) break;
    picked.push(product);
  }

  return picked;
}

export function getSecondsUntilNextUtcMidnight(now: Date = new Date()): number {
  const nextMidnight = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1,
    0,
    0,
    0,
  );
  return Math.max(0, Math.floor((nextMidnight - now.getTime()) / 1000));
}
