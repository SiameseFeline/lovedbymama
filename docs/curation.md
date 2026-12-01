# LovedByMama Curation Pipeline & Crunchy Checklist

Catalog quality is the moat. Every product in `data/products.json` must pass the Crunchy Checklist and editorial standards before `active: true`.

## The Crunchy Checklist (Observable Attributes Only)
We prefer verifiable materials, third-party certifications, and real parent feedback over vague marketing claims or medical assertions:

1. **Transparent materials or certifications:** e.g. GOTS-certified organic cotton, FSC-certified wood, borosilicate glass, food-grade platinum silicone, 18/8 stainless steel, EWG Verified, OEKO-TEX Standard 100, MADE SAFE, USDA Organic.
2. **Clean, minimal ingredients:** No synthetic fragrance, parabens, phthalates, or unnecessary dyes where applicable.
3. **Plastic-free or minimal-plastic contact:** Especially for heated food/milk contact (glass/stainless/silicone over polypropylene).
4. **Honest trade-offs documented:** Every product includes both `whyMamasLoveIt` and `tradeoffs` (e.g., glass bottles are heavier; wooden toys cost more; mineral sunscreen can leave a slight cast).
5. **Realistic budget tier:** Assigned to exactly one primary tier (`15`, `30`, `50`, `100`, `150`) representing its typical everyday Amazon price range.
6. **Amazon availability:** Stable brand listing, not ephemeral dropship knockoffs.

## Operational Workflow

```bash
# 1. Edit data/products.json or data/guides.json
# 2. Validate schemas, unique slugs/ASINs, and quality floors
pnpm run catalog:validate

# 3. Inspect tier/category/programmatic coverage
pnpm run catalog:stats

# 4. Run full verification (typecheck + validate + unit tests + static build)
pnpm run check
```

## Compliance Guardrails
- Never make medical, diagnostic, or absolute "100% toxin-free" claims. Describe observable materials, certifications, and parent trade-offs.
- Never display scraped Amazon star counts or review text.
- Mark new ASINs with `asinVerified: false` until manually verified on `amazon.com/dp/{ASIN}`, then flip to `true`.
