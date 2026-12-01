# LovedByMama.com

Curated Amazon affiliate site for health-conscious ("crunchy") mothers, sorted by budget. Rebuilt from Hostinger onto a lean, open-source **Astro 5 + TypeScript + Tailwind CSS v4 + Cloudflare Pages Functions** stack.

## Architecture

- **Backend Engine (`src/engine/`):** Framework-agnostic TypeScript modules with Zod schemas (`schema.ts`, `data-loader.ts`, `catalog.ts`, `daily-picks.ts`, `programmatic.ts`, `amazon.ts`, `seo.ts`, `sitemap.ts`).
- **Curated Data (`data/`):** `taxonomy.json` (5 budget tiers, 8 core categories, 5 age stages, 14 crunchy badges), `products.json` (60 vetted launch picks), `guides.json` (6 pillar guides).
- **Cloudflare Pages Functions (`functions/api/`):**
  - `GET /api/t?slug=...&src=...` — Safe catalog-validated affiliate click tracker & 302 redirect to Amazon (prevents open redirects; optional `CLICK_EVENTS` KV binding).
  - `POST /api/subscribe` — Weekly Mama Picks newsletter signup with Zod validation, honeypot spam protection, and optional `SUBSCRIBERS` KV or `NEWSLETTER_WEBHOOK_URL` forwarding.
  - `GET /api/search` — Edge search API supporting `q`, `budget`, `category`, and `stage`.
  - `GET /api/health` — Live catalog telemetry endpoint.
- **Static Edge Frontend (`src/pages/`, `src/components/`, `src/layouts/`):** Zero-JS default HTML for homepage, 5 budget aisles, 8 category hubs, 60 product pages, 6 pillar guides, 170+ programmatic pages (quality-floor gated at `>= 3` products), `sitemap.xml`, `robots.txt`, and `llms.txt`.
- **Hostinger Migration (`public/_redirects`):** 301 permanent redirects for legacy routes (`/product/momcozy-wearable-breast-pumps`, `/how-we-gather-feedback`).

## Commands

```bash
pnpm install
pnpm run dev                # Local dev server
pnpm run catalog:validate   # Validate schemas, unique slugs/ASINs, and quality floors
pnpm run catalog:stats      # Print inventory counts by tier, category, stage, and sitemap size
pnpm run test               # Run Vitest unit & Cloudflare Functions tests
pnpm run check              # Full gate: typecheck + validate + tests + production build
```

## Deploying to Cloudflare Pages

1. Connect this repository in **Cloudflare Dashboard → Workers & Pages → Create → Pages**.
2. Set build configuration:
   - **Build command:** `pnpm run build`
   - **Build output directory:** `dist`
   - **Node version:** `22`
3. Set environment variables in Cloudflare Pages settings:
   - `PUBLIC_SITE_URL=https://lovedbymama.com`
   - `AMAZON_ASSOCIATES_TAG=your-real-tag-20`
   - *(Optional)* `NEWSLETTER_WEBHOOK_URL=https://...`
4. *(Optional)* Bind KV namespaces `SUBSCRIBERS` and `CLICK_EVENTS` (see `wrangler.toml`).
5. Add `lovedbymama.com` and `www.lovedbymama.com` as Custom Domains in Cloudflare Pages and switch DNS from Hostinger to Cloudflare.

## Pre-Launch Checklist

- [ ] Replace `AMAZON_ASSOCIATES_TAG` in Cloudflare Pages env vars with your active Associates tag.
- [ ] Verify each ASIN in `data/products.json` via Amazon Associates SiteStripe and flip `asinVerified: true`.
- [ ] Submit `https://lovedbymama.com/sitemap.xml` in Google Search Console and Bing Webmaster Tools.
