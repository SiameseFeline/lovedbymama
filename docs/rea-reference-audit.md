# REA Reference Audit: ToysUnder.com & Legacy LovedByMama.com

**Date:** 2026-12-01  
**Purpose:** Evidence-backed reverse engineering of the reference playbook (`toysunder.com`) and the existing Hostinger site (`lovedbymama.com`) prior to building the Cloudflare-native backend engine and frontend.

---

## 1. Observed Reference Architecture (`https://www.toysunder.com/`)

### Hosting & Delivery
- Observed via HTTP response headers: Next.js App Router on Vercel (`x-nextjs-prerender: 1`, `x-vercel-cache: HIT`, `vary: rsc, next-router-state-tree`).
- **Cloudflare adaptation for LovedByMama:** Astro 5 static pre-rendering + Cloudflare Pages Functions (`functions/api/*`) gives zero-JS default HTML on Cloudflare's global edge with lower overhead and no vendor lock-in.

### URL Topology (Observed from `sitemap.xml` — 1,191 URLs across 4 locales)
- `/` — Homepage (hero, budget aisles with counts, daily picks + countdown, search after 3 chars, master list CTA, most-loved strip, budget previews, age shortcuts, trust pillars, weekly email signup, Amazon disclosure)
- `/10`, `/25`, `/50`, `/100`, `/150` — Budget aisles (LovedByMama adapts to `/under-15`, `/under-30`, `/under-50`, `/under-100`, `/under-150` per business plan)
- `/guides` — Guide index grouped by pillar
- `/guides/{slug}` — Pillar editorial guides & programmatic long-tail guides
- `/toys/{slug}` — Individual product pages (LovedByMama uses `/products/{slug}`)
- `/gifts-for-kids` — Complete ranked master list hub (LovedByMama uses `/complete-list`)
- `/deals` — Optional spotlight

### Crawler & AI Discoverability (`robots.txt`)
- Explicitly allows `/` for `*`, `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `Claude-SearchBot`, `Claude-User`.
- Explicitly disallows `/admin`, `/api/admin`, `/api/t` (click tracking redirect endpoint).

### Structured Data (Observed JSON-LD)
- Home & sitewide: `@graph` containing `WebSite` and `Organization` (with full affiliate disclosure in `Organization.description`).
- Product pages: `Product` schema with `name`, `description`, `sku` (ASIN), `category`, `url`, `inLanguage`, and `audience` (`PeopleAudience` with `suggestedMinAge`/`suggestedMaxAge`) — **no scraped Amazon review text or star ratings in schema**, keeping Amazon Operating Agreement compliance clean.
- `BreadcrumbList` on product and aisle pages.

### Outbound Affiliate Link Pattern
- Observed pattern: `https://www.amazon.com/dp/{ASIN}?tag={ASSOCIATES_TAG}&linkCode=ll1`
- Prices on-site are framed as budget tiers ("Under $30") with explicit disclaimer: *"Prices and availability change often. Amazon shows the current price."*

---

## 2. Observed Legacy Site (`https://lovedbymama.com/` on Hostinger)

### Existing Routes (from `https://lovedbymama.com/sitemap.xml`)
1. `https://lovedbymama.com/`
2. `https://lovedbymama.com/product/momcozy-wearable-breast-pumps`
3. `https://lovedbymama.com/how-we-gather-feedback`

### Migration Plan (`public/_redirects`)
- `/product/momcozy-wearable-breast-pumps  /products/momcozy-wearable-breast-pump  301`
- `/how-we-gather-feedback  /about#how-we-choose  301`

### Brand Identity Preserved
- Existing favicon & palette extracted from live HTML:
  - Sage green: `#9bb893`
  - Warm espresso text/border: `#4a3d33`
  - Warm cream background: `#faf6ee`
- Contact email: `hello@lovedbymama.com`
- Signature editorial differentiator: **"What worked / What didn't" (Honest Trade-offs)** on product pages — carried forward into the new catalog schema (`whyMamasLoveIt` + `tradeoffs`) so the rebuild elevates rather than erases the brand's existing trust voice.
