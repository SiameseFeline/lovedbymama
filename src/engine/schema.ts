import { z } from "zod";

export const BUDGET_TIERS = [15, 30, 50, 100, 150] as const;
export type BudgetTier = (typeof BUDGET_TIERS)[number];

export const BudgetTierSchema = z.union([
  z.literal(15),
  z.literal(30),
  z.literal(50),
  z.literal(100),
  z.literal(150),
]);

export const CATEGORY_SLUGS = [
  "feeding-bottles",
  "non-toxic-toys",
  "clean-skincare-bath",
  "natural-sleep-nursery",
  "eco-clothing-gear",
  "healthy-snacks-pantry",
  "sustainable-household",
  "gift-sets-bundles",
] as const;
export type CategorySlug = (typeof CATEGORY_SLUGS)[number];
export const CategorySlugSchema = z.enum(CATEGORY_SLUGS);

export const AGE_STAGE_SLUGS = [
  "newborn",
  "infants",
  "toddlers",
  "preschoolers",
  "big-kids",
] as const;
export type AgeStageSlug = (typeof AGE_STAGE_SLUGS)[number];
export const AgeStageSlugSchema = z.enum(AGE_STAGE_SLUGS);

export const CRUNCHY_ATTRIBUTES = [
  "gots-organic",
  "usda-organic",
  "fsc-wood",
  "borosilicate-glass",
  "platinum-silicone",
  "stainless-steel",
  "ewg-verified",
  "made-safe",
  "oeko-tex",
  "plastic-free",
  "fragrance-free",
  "water-based-finish",
  "greenguard-gold",
  "clean-ingredients",
] as const;
export type CrunchyAttribute = (typeof CRUNCHY_ATTRIBUTES)[number];
export const CrunchyAttributeSchema = z.enum(CRUNCHY_ATTRIBUTES);

export const SlugSchema = z
  .string()
  .min(2)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase kebab-case");

export const AsinSchema = z
  .string()
  .regex(/^[A-Z0-9]{10}$/, "ASIN must be 10 uppercase alphanumeric characters");

export const ProductSchema = z.object({
  id: z.string().min(1),
  slug: SlugSchema,
  title: z.string().min(3).max(160),
  brand: z.string().min(1).max(80),
  asin: AsinSchema,
  asinVerified: z.boolean().default(false),
  categories: z.array(CategorySlugSchema).min(1),
  budgetTier: BudgetTierSchema,
  ageStages: z.array(AgeStageSlugSchema).min(1),
  audienceMinAgeMonths: z.number().int().min(0).max(216),
  audienceMaxAgeMonths: z.number().int().min(0).max(216),
  audienceLabel: z.string().min(2).max(40),
  crunchyAttributes: z.array(CrunchyAttributeSchema).min(1),
  materialsSummary: z.string().min(5).max(220),
  tags: z.array(z.string().min(1)).min(1),
  blurb: z.string().min(20).max(320),
  whyMamasLoveIt: z.array(z.string().min(5)).min(2).max(4),
  tradeoffs: z.array(z.string().min(5)).min(1).max(3),
  bestFor: z.string().min(5).max(180),
  featured: z.boolean(),
  mostLoved: z.boolean().default(false),
  active: z.boolean(),
  addedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  updatedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export type Product = z.infer<typeof ProductSchema>;

export const ProductFilterSchema = z.object({
  budgetTier: BudgetTierSchema.optional(),
  budgetMax: BudgetTierSchema.optional(),
  categories: z.array(CategorySlugSchema).optional(),
  ageStages: z.array(AgeStageSlugSchema).optional(),
  crunchyAttributes: z.array(CrunchyAttributeSchema).optional(),
  tags: z.array(z.string()).optional(),
  featuredOnly: z.boolean().optional(),
  mostLovedOnly: z.boolean().optional(),
});

export type ProductFilter = z.infer<typeof ProductFilterSchema>;

export const FaqSchema = z.object({
  q: z.string().min(8),
  a: z.string().min(15),
});

export type FaqItem = z.infer<typeof FaqSchema>;

export const PillarGuideSectionSchema = z.object({
  heading: z.string().min(3),
  body: z.string().min(20),
  filter: ProductFilterSchema.optional(),
});

export const PillarGuideSchema = z.object({
  slug: SlugSchema,
  title: z.string().min(10).max(120),
  shortTitle: z.string().min(4).max(60),
  metaDescription: z.string().min(40).max(170),
  quickAnswer: z.string().min(40).max(450),
  intro: z.string().min(40),
  icon: z.string().min(1).max(8),
  sections: z.array(PillarGuideSectionSchema).min(2),
  filters: ProductFilterSchema,
  faqs: z.array(FaqSchema).min(2),
  relatedGuideSlugs: z.array(SlugSchema),
  updatedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export type PillarGuide = z.infer<typeof PillarGuideSchema>;

export const BudgetTierMetaSchema = z.object({
  tier: BudgetTierSchema,
  slug: z.string(),
  label: z.string(),
  shortSubtitle: z.string(),
  description: z.string(),
  aisleIntro: z.string(),
});

export const CategoryMetaSchema = z.object({
  slug: CategorySlugSchema,
  name: z.string(),
  shortName: z.string(),
  icon: z.string(),
  description: z.string(),
  crunchyFocus: z.string(),
});

export const AgeStageMetaSchema = z.object({
  slug: AgeStageSlugSchema,
  name: z.string(),
  ageRange: z.string(),
  minMonths: z.number().int().min(0),
  maxMonths: z.number().int().min(0),
  description: z.string(),
});

export const CrunchyAttributeMetaSchema = z.object({
  slug: CrunchyAttributeSchema,
  label: z.string(),
  shortLabel: z.string(),
  description: z.string(),
});

export const TaxonomySchema = z.object({
  budgetTiers: z.array(BudgetTierMetaSchema).length(5),
  categories: z.array(CategoryMetaSchema).length(8),
  ageStages: z.array(AgeStageMetaSchema).length(5),
  crunchyAttributes: z.array(CrunchyAttributeMetaSchema),
});

export type Taxonomy = z.infer<typeof TaxonomySchema>;
export type BudgetTierMeta = z.infer<typeof BudgetTierMetaSchema>;
export type CategoryMeta = z.infer<typeof CategoryMetaSchema>;
export type AgeStageMeta = z.infer<typeof AgeStageMetaSchema>;
export type CrunchyAttributeMeta = z.infer<typeof CrunchyAttributeMetaSchema>;

export type Result<T, E = string> =
  | { ok: true; value: T }
  | { ok: false; error: E };
