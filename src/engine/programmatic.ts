import { filterProducts, getAdjacentBudgetTiers, sortProducts } from "./catalog";
import { SITE_CONFIG } from "./config";
import {
  AGE_STAGE_SLUGS,
  BUDGET_TIERS,
  CATEGORY_SLUGS,
  type AgeStageMeta,
  type AgeStageSlug,
  type BudgetTier,
  type BudgetTierMeta,
  type CategoryMeta,
  type CategorySlug,
  type FaqItem,
  type Product,
  type Taxonomy,
} from "./schema";

export interface ProgrammaticPage {
  path: string;
  budgetTier: BudgetTier;
  category: CategorySlug;
  ageStage?: AgeStageSlug;
  title: string;
  h1: string;
  metaDescription: string;
  quickAnswer: string;
  intro: string;
  faqs: FaqItem[];
  products: Product[];
  indexable: boolean;
  adjacentLinks: { label: string; href: string }[];
}

function summarizeTopAttributes(
  products: readonly Product[],
  taxonomy: Taxonomy,
): string {
  const freq = new Map<string, number>();
  for (const product of products) {
    for (const attr of product.crunchyAttributes) {
      freq.set(attr, (freq.get(attr) ?? 0) + 1);
    }
  }
  const topSlugs = [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([slug]) => slug);

  const labels = topSlugs
    .map((slug) => taxonomy.crunchyAttributes.find((a) => a.slug === slug)?.label ?? slug)
    .filter(Boolean);

  if (labels.length === 0) return "transparent materials and clean ingredients";
  if (labels.length === 1) return labels[0]!;
  return `${labels.slice(0, -1).join(", ")} and ${labels[labels.length - 1]}`;
}

function buildCategoryBudgetFaqs(
  budgetMeta: BudgetTierMeta,
  catMeta: CategoryMeta,
  products: readonly Product[],
  topAttrs: string,
  stageMeta?: AgeStageMeta,
): FaqItem[] {
  const scopeLabel = stageMeta
    ? `${catMeta.name.toLowerCase()} for ${stageMeta.name.toLowerCase()} (${stageMeta.ageRange}) under $${budgetMeta.tier}`
    : `${catMeta.name.toLowerCase()} under $${budgetMeta.tier}`;
  const sampleTitles = products
    .slice(0, 3)
    .map((p) => p.title)
    .join(", ");

  return [
    {
      q: `What should crunchy parents look for in ${scopeLabel}?`,
      a: `Focus on ${catMeta.crunchyFocus} On this page, our vetted picks emphasize ${topAttrs}, and every listing notes real parent trade-offs alongside material specs.`,
    },
    {
      q: `Which ${catMeta.shortName.toLowerCase()} picks stand out under $${budgetMeta.tier}?`,
      a: `Top mama-vetted options in this aisle include ${sampleTitles}. We keep each tier focused on items that typically stay under $${budgetMeta.tier} on Amazon, though live prices fluctuate.`,
    },
    {
      q: `Are prices guaranteed to stay under $${budgetMeta.tier}?`,
      a: `Amazon prices move frequently. We assign each item to its everyday budget aisle for fast browsing, and every product button links straight to Amazon so you can verify today's live price before buying.`,
    },
  ];
}

export function generateProgrammaticPages(
  products: readonly Product[],
  taxonomy: Taxonomy,
  minProducts: number = SITE_CONFIG.minProductsForProgrammaticIndex,
): ProgrammaticPage[] {
  const pages: ProgrammaticPage[] = [];
  const budgetMap = new Map(taxonomy.budgetTiers.map((b) => [b.tier, b]));
  const catMap = new Map(taxonomy.categories.map((c) => [c.slug, c]));
  const stageMap = new Map(taxonomy.ageStages.map((s) => [s.slug, s]));

  // 1. Budget x Category pages: /under-{budget}/{category}
  for (const tier of BUDGET_TIERS) {
    const budgetMeta = budgetMap.get(tier)!;
    for (const catSlug of CATEGORY_SLUGS) {
      const catMeta = catMap.get(catSlug)!;
      const matched = sortProducts(
        filterProducts(products, {
          budgetMax: tier,
          categories: [catSlug],
        }),
        "featured",
      );

      if (matched.length === 0) continue;

      const indexable = matched.length >= minProducts;
      const topAttrs = summarizeTopAttributes(matched, taxonomy);
      const topExamples = matched
        .slice(0, 3)
        .map((p) => p.title)
        .join(", ");

      const adjacent = getAdjacentBudgetTiers(tier);
      const adjacentLinks: { label: string; href: string }[] = [
        { label: `All Under $${tier} Picks`, href: `/under-${tier}` },
        { label: `All ${catMeta.name}`, href: `/categories/${catSlug}` },
      ];
      if (adjacent.lower) {
        adjacentLinks.push({
          label: `${catMeta.shortName} Under $${adjacent.lower}`,
          href: `/under-${adjacent.lower}/${catSlug}`,
        });
      }
      if (adjacent.higher) {
        adjacentLinks.push({
          label: `${catMeta.shortName} Under $${adjacent.higher}`,
          href: `/under-${adjacent.higher}/${catSlug}`,
        });
      }

      pages.push({
        path: `/under-${tier}/${catSlug}`,
        budgetTier: tier,
        category: catSlug,
        title: `Best ${catMeta.name} Under $${tier} (Non-Toxic & Mama-Vetted) | LovedByMama`,
        h1: `Non-Toxic ${catMeta.name} Under $${tier}`,
        metaDescription: `${matched.length} mama-vetted ${catMeta.name.toLowerCase()} typically under $${tier}. Filtered for ${topAttrs}, with honest trade-offs.`,
        quickAnswer: `Our top ${catMeta.name.toLowerCase()} under $${tier} prioritize ${topAttrs}. Standout picks right now include ${topExamples}.`,
        intro: `Shopping for ${catMeta.name.toLowerCase()} under $${tier} without falling for greenwashing takes hours of label reading. We pre-checked ${matched.length} options that emphasize ${catMeta.crunchyFocus.toLowerCase()} and documented the real-life pros and trade-offs for each pick.`,
        faqs: buildCategoryBudgetFaqs(budgetMeta, catMeta, matched, topAttrs),
        products: matched,
        indexable,
        adjacentLinks,
      });

      // 2. Budget x Category x Stage pages: /under-{budget}/{category}/{stage}
      for (const stageSlug of AGE_STAGE_SLUGS) {
        const stageMeta = stageMap.get(stageSlug)!;
        const stageMatched = sortProducts(
          filterProducts(products, {
            budgetMax: tier,
            categories: [catSlug],
            ageStages: [stageSlug],
          }),
          "featured",
        );

        if (stageMatched.length < minProducts) continue;

        const stageAttrs = summarizeTopAttributes(stageMatched, taxonomy);
        const stageExamples = stageMatched
          .slice(0, 3)
          .map((p) => p.title)
          .join(", ");

        const stageLinks: { label: string; href: string }[] = [
          {
            label: `All ${catMeta.shortName} Under $${tier}`,
            href: `/under-${tier}/${catSlug}`,
          },
          { label: `All Under $${tier} Picks`, href: `/under-${tier}` },
        ];
        if (adjacent.higher) {
          stageLinks.push({
            label: `${catMeta.shortName} for ${stageMeta.name} Under $${adjacent.higher}`,
            href: `/under-${adjacent.higher}/${catSlug}`,
          });
        }

        pages.push({
          path: `/under-${tier}/${catSlug}/${stageSlug}`,
          budgetTier: tier,
          category: catSlug,
          ageStage: stageSlug,
          title: `Best ${catMeta.name} for ${stageMeta.name} Under $${tier} | LovedByMama`,
          h1: `${catMeta.name} for ${stageMeta.name} Under $${tier}`,
          metaDescription: `${stageMatched.length} non-toxic ${catMeta.name.toLowerCase()} for ${stageMeta.name.toLowerCase()} (${stageMeta.ageRange}) under $${tier}. Vetted for ${stageAttrs}.`,
          quickAnswer: `For ${stageMeta.name.toLowerCase()} (${stageMeta.ageRange}) under $${tier}, start with ${stageExamples} — all checked for ${stageAttrs}.`,
          intro: `Finding safe, durable ${catMeta.name.toLowerCase()} for ${stageMeta.name.toLowerCase()} (${stageMeta.ageRange}) under $${tier} means balancing clean materials with everyday practicality. Every pick below passes our Crunchy Checklist for ${stageAttrs}.`,
          faqs: buildCategoryBudgetFaqs(
            budgetMeta,
            catMeta,
            stageMatched,
            stageAttrs,
            stageMeta,
          ),
          products: stageMatched,
          indexable: true,
          adjacentLinks: stageLinks,
        });
      }
    }
  }

  return pages;
}

export function getIndexableProgrammaticPages(
  products: readonly Product[],
  taxonomy: Taxonomy,
  minProducts: number = SITE_CONFIG.minProductsForProgrammaticIndex,
): ProgrammaticPage[] {
  return generateProgrammaticPages(products, taxonomy, minProducts).filter(
    (page) => page.indexable,
  );
}
