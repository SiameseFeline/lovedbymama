import { z } from "zod";
import rawTaxonomy from "../../data/taxonomy.json";
import rawProducts from "../../data/products.json";
import rawGuides from "../../data/guides.json";
import {
  PillarGuideSchema,
  ProductSchema,
  TaxonomySchema,
  type PillarGuide,
  type Product,
  type Result,
  type Taxonomy,
} from "./schema";

export interface ValidatedCatalogBundle {
  taxonomy: Taxonomy;
  products: Product[];
  guides: PillarGuide[];
}

export function validateCatalogData(input: {
  taxonomy: unknown;
  products: unknown;
  guides: unknown;
}): Result<ValidatedCatalogBundle, string[]> {
  const errors: string[] = [];

  const taxResult = TaxonomySchema.safeParse(input.taxonomy);
  if (!taxResult.success) {
    errors.push(
      ...taxResult.error.issues.map((i) => `taxonomy.${i.path.join(".")}: ${i.message}`),
    );
  }

  const prodResult = z.array(ProductSchema).safeParse(input.products);
  if (!prodResult.success) {
    errors.push(
      ...prodResult.error.issues.map((i) => `products[${i.path.join(".")}]: ${i.message}`),
    );
  }

  const guideResult = z.array(PillarGuideSchema).safeParse(input.guides);
  if (!guideResult.success) {
    errors.push(
      ...guideResult.error.issues.map((i) => `guides[${i.path.join(".")}]: ${i.message}`),
    );
  }

  if (!taxResult.success || !prodResult.success || !guideResult.success) {
    return { ok: false, error: errors };
  }

  // Referential & uniqueness integrity checks
  const seenSlugs = new Set<string>();
  const seenIds = new Set<string>();
  const seenAsins = new Set<string>();

  for (const p of prodResult.data) {
    if (seenSlugs.has(p.slug)) errors.push(`Duplicate product slug: ${p.slug}`);
    seenSlugs.add(p.slug);

    if (seenIds.has(p.id)) errors.push(`Duplicate product id: ${p.id}`);
    seenIds.add(p.id);

    if (seenAsins.has(p.asin)) errors.push(`Duplicate product ASIN: ${p.asin}`);
    seenAsins.add(p.asin);

    if (p.audienceMinAgeMonths > p.audienceMaxAgeMonths) {
      errors.push(`Product ${p.slug}: audienceMinAgeMonths > audienceMaxAgeMonths`);
    }
  }

  const guideSlugs = new Set(guideResult.data.map((g) => g.slug));
  if (guideSlugs.size !== guideResult.data.length) {
    errors.push("Duplicate guide slug detected");
  }
  for (const g of guideResult.data) {
    for (const rel of g.relatedGuideSlugs) {
      if (!guideSlugs.has(rel)) {
        errors.push(`Guide ${g.slug} references unknown relatedGuideSlug: ${rel}`);
      }
    }
  }

  if (errors.length > 0) {
    return { ok: false, error: errors };
  }

  return {
    ok: true,
    value: {
      taxonomy: taxResult.data,
      products: prodResult.data,
      guides: guideResult.data,
    },
  };
}

let cachedBundle: ValidatedCatalogBundle | null = null;

export function loadCatalogBundle(): ValidatedCatalogBundle {
  if (cachedBundle) return cachedBundle;
  const result = validateCatalogData({
    taxonomy: rawTaxonomy,
    products: rawProducts,
    guides: rawGuides,
  });
  if (!result.ok) {
    throw new Error(`Catalog validation failed:\n- ${result.error.join("\n- ")}`);
  }
  cachedBundle = result.value;
  return cachedBundle;
}
