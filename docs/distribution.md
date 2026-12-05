# LovedByMama Q4 & Evergreen Distribution Engine

**Goal:** Drive immediate high-intent clicks to Amazon in Days 1–14 ($0 ad spend) using clean canonical URLs, ready-to-upload Pinterest graphics, and high-trust hooks while SEO/AIEO compounds in the background.

> **URL Rule (SEO & AIEO Hygiene):** Always share clean canonical URLs with **no `?utm_*` query parameters**. Clean URLs look trustworthy on social feeds, avoid parameter duplication in AI/search crawlers, and Cloudflare Web Analytics tracks referrers (`pinterest.com`, `t.co`, `instagram.com`, `reddit.com`) automatically.

---

## 1. Highest-Converting Canonical URLs (All Verified HTTP 200)

| Priority | Goal | Clean Canonical URL | Why It Converts |
|---|---|---|---|
| 1 | Q4 Holiday Gifts | `https://lovedbymama.com/guides/non-toxic-christmas-gifts-for-kids` | Peak December forced spend + grandparent wishlists |
| 2 | Stocking Stuffers | `https://lovedbymama.com/guides/crunchy-stocking-stuffers-under-15` | High multi-item Amazon cart stacking |
| 3 | Clean Swap Cheat Sheet | `https://lovedbymama.com/cheat-sheet` | FB Group lead magnet & printable Ditch-This-Swap-That guide (21 swaps under $30) |
| 4 | Everyday Sweet Spot | `https://lovedbymama.com/under-30` | Highest-volume budget aisle (25 verified picks) |
| 5 | 1st Birthday Gifts | `https://lovedbymama.com/guides/best-non-toxic-first-birthday-gifts` | Evergreen forced-spend occasion |
| 6 | Crunchy Baby Registry | `https://lovedbymama.com/guides/non-toxic-baby-essentials` | High-AOV multi-item carts ($80–$150+) |

---

## 2. Pinterest Pins (Post 2–3/day — #1 Evergreen Channel for Crunchy Moms)

All 5 vertical `1000×1500` PNGs are generated locally via `pnpm run distribution:pins` into `public/images/pins/` and hosted live for one-click download on mobile or desktop.

### Pin 1 — Best Non-Toxic Christmas Gifts for Kids (2026)
- **Graphic:** `public/images/pins/pin-non-toxic-christmas-gifts.png` (`https://lovedbymama.com/images/pins/pin-non-toxic-christmas-gifts.png`)
- **Destination URL:** `https://lovedbymama.com/guides/non-toxic-christmas-gifts-for-kids`
- **Pin Title:** Best Non-Toxic Christmas Gifts for Kids (2026)
- **Pin Description:** Solid FSC wood toys, pure beeswax crayons, and screen-free heirloom gifts sorted by budget ($15, $30, $50, $100+). Hand-checked materials and honest parent trade-offs on every pick.
- **Suggested Board:** Non-Toxic Christmas Gifts for Kids

### Pin 2 — Non-Toxic Stocking Stuffers Under $15
- **Graphic:** `public/images/pins/pin-stocking-stuffers-under-15.png` (`https://lovedbymama.com/images/pins/pin-stocking-stuffers-under-15.png`)
- **Destination URL:** `https://lovedbymama.com/guides/crunchy-stocking-stuffers-under-15`
- **Pin Title:** Non-Toxic Stocking Stuffers Under $15 (Zero Plastic Junk)
- **Pin Description:** Skip dollar-bin plastic this Christmas. Practical non-toxic stocking stuffers under $15 on Amazon — German beechwood rattles, mold-free natural rubber bath ducks, mineral sunscreen sticks & clean snacks, with honest trade-offs.
- **Suggested Board:** Stocking Stuffers Under $15

### Pin 3 — 25 Non-Toxic Amazon Swaps Under $30
- **Graphic:** `public/images/pins/pin-non-toxic-under-30.png` (`https://lovedbymama.com/images/pins/pin-non-toxic-under-30.png`)
- **Destination URL:** `https://lovedbymama.com/under-30`
- **Pin Title:** 25 Non-Toxic Amazon Swaps Under $30 (Mama-Vetted)
- **Pin Description:** Stainless steel straw cups, platinum silicone suction plates, solid wood toys, and fragrance-free bath staples under $30 — with honest "what worked / what didn't" notes on every item.
- **Suggested Board:** Non-Toxic Baby & Toddler Finds

### Pin 4 — Best Non-Toxic 1st Birthday Gifts (2026)
- **Graphic:** `public/images/pins/pin-first-birthday-gifts.png` (`https://lovedbymama.com/images/pins/pin-first-birthday-gifts.png`)
- **Destination URL:** `https://lovedbymama.com/guides/best-non-toxic-first-birthday-gifts`
- **Pin Title:** Best Non-Toxic 1st Birthday Gifts (Mouthing-Safe Picks)
- **Pin Description:** Heirloom wooden toys, pure beeswax crayons, stainless straw cups, and Montessori picks for 1-year-olds — vetted for heavy mouthing safety and sorted by budget.
- **Suggested Board:** Non-Toxic 1st Birthday Gift Ideas

### Pin 5 — Non-Toxic Baby Essentials Registry (2026)
- **Graphic:** `public/images/pins/pin-non-toxic-baby-registry.png` (`https://lovedbymama.com/images/pins/pin-non-toxic-baby-registry.png`)
- **Destination URL:** `https://lovedbymama.com/guides/non-toxic-baby-essentials`
- **Pin Title:** Minimalist Non-Toxic Baby Registry (Glass, GOTS & Clean Bath)
- **Pin Description:** You don't need 200 registry items. Start with what touches baby longest: borosilicate glass bottles, GOTS organic cotton sleep essentials, and fragrance-free EWG bath care — sorted by budget.
- **Suggested Board:** Minimalist Non-Toxic Baby Registry

### Pin 6 — Best Clean & Non-Toxic Toddler Snacks (2026)
- **Graphic:** `public/images/pins/pin-clean-toddler-snacks.png` (`https://lovedbymama.com/images/pins/pin-clean-toddler-snacks.png`)
- **Destination URL:** `https://lovedbymama.com/guides/best-non-toxic-toddler-snacks`
- **Pin Title:** Best Clean & Non-Toxic Toddler Snacks (Dye-Free & Seed-Oil-Free)
- **Pin Description:** Real-ingredient toddler snacks on Amazon without refined seed oils or artificial dyes — grain-free avocado-oil puffs, 2-ingredient fruit bars, almond flour crackers & grass-fed meat sticks.
- **Suggested Board:** Healthy Non-Toxic Toddler Snacks

### Pin 7 — Clean Baby Wash, Sunscreen & Bath Guide (2026)
- **Graphic:** `public/images/pins/pin-clean-baby-bath.png` (`https://lovedbymama.com/images/pins/pin-clean-baby-bath.png`)
- **Destination URL:** `https://lovedbymama.com/guides/clean-baby-bath-and-skincare`
- **Pin Title:** Clean Baby Wash, Mineral Sunscreen & Mold-Free Bath Guide (2026)
- **Pin Description:** EWG-verified fragrance-free baby wash, non-nano zinc mineral sunscreen sticks, organic calendula balm, and sealed no-hole natural rubber bath ducks — vetted by mamas.
- **Suggested Board:** Non-Toxic Baby Bath & Skincare

### Pin 8 — Plastic-Free Kitchen & Laundry Swaps (2026)
- **Graphic:** `public/images/pins/pin-plastic-free-kitchen-laundry.png` (`https://lovedbymama.com/images/pins/pin-plastic-free-kitchen-laundry.png`)
- **Destination URL:** `https://lovedbymama.com/guides/plastic-free-kitchen-laundry-swaps`
- **Pin Title:** Easy Plastic-Free Kitchen & Laundry Swaps Under $30 (2026)
- **Pin Description:** Ditch synthetic dryer sheets, scented detergents, and plastic wrap in one afternoon — unscented mineral laundry powder, 100% NZ wool dryer balls, beeswax wraps & tempered glass jars.
- **Suggested Board:** Non-Toxic Home & Kitchen Swaps

---

## 3. Instagram Stories & Reels Hooks

- **Hook 1 (Story Link Sticker — Holiday):**
  > "I spent hours filtering Amazon for non-toxic stocking stuffers under $15 so you don't have to — zero plastic junk, plus the honest trade-offs on every item."
  > Link sticker: `https://lovedbymama.com/guides/crunchy-stocking-stuffers-under-15`

- **Hook 2 (Story Link Sticker — Grandparent Wishlist):**
  > "Grandparents keep asking what the kids want for Christmas? Send them this non-toxic gift list sorted by budget ($15–$150) so you don't end up with flashing plastic toys."
  > Link sticker: `https://lovedbymama.com/guides/non-toxic-christmas-gifts-for-kids`

- **Hook 3 (Carousel / Reel — Evergreen Under $30):**
  > "5 non-toxic Amazon swaps under $30 that actually hold up (and the 1 annoying trade-off nobody tells you about each)."
  > Link in bio: `https://lovedbymama.com/under-30`

---

## 4. X / Twitter Posts

**Post 1 — Holiday Gift Guide Launch:**
```text
Just rebuilt LovedByMama.com from scratch.

The problem: health-conscious moms waste hours filtering Amazon for non-toxic baby & kids gifts without greenwashing.

The fix: 60 hand-checked essentials sorted by budget ($15–$150), with honest "what worked / what didn't" trade-offs on every item.

2026 Holiday Guide:
https://lovedbymama.com/guides/non-toxic-christmas-gifts-for-kids
```

**Post 2 — Stocking Stuffers Under $15:**
```text
Dollar-bin plastic stocking stuffers break by Dec 26.

Put together a quick list of non-toxic stocking stuffers under $15 on Amazon — beechwood rattles, sealed no-hole rubber bath toys, pure beeswax crayons & clean snacks:

https://lovedbymama.com/guides/crunchy-stocking-stuffers-under-15
```

---

## 5. Reddit (Value-First Only — Respect Subreddit Rules)

- Target intent threads in parenting, baby-led weaning, Montessori, and gift-idea subreddits when someone asks for *"non-toxic toddler gifts under $30"*, *"glass baby bottles"*, or *"non-toxic stocking stuffers"*.
- Write the full helpful answer in the comment itself (naming 3–4 specific products AND their honest trade-offs — e.g. *"glass is heavier, silicone plates can hold soap taste unless you use fragrance-free detergent"*).
- Only include a clean canonical guide link if the subreddit rules allow helpful personal resources.

---

## 6. Facebook Groups (Highest-Intent Mom Communities — Zero Ad Spend)

**Owned Community:** `https://www.facebook.com/groups/2550191405391215/` *(linked in site footer and `Organization.sameAs` JSON-LD).*

Facebook Groups convert fast because moms actively ask for product recommendations every hour. Follow two non-negotiable rules so you stay compliant and never get flagged by admins:

1. **Amazon Associates Rule:** **Never** paste raw `amazon.com` or `amzn.to` affiliate links inside private/closed Facebook Groups (Amazon's Operating Agreement prohibits affiliate links behind logins/private groups). Always link to your **public `lovedbymama.com` page**, which carries your visible affiliate disclosure and sends visitors cleanly to Amazon.
2. **Group Moderation Rule:** Never cold-drop a link. Give the full, genuinely helpful answer in the post or comment first (including real trade-offs), and either:
   - Drop your clean `lovedbymama.com` link only when the group allows helpful links (or on **Self-Promo / Small Business Friday** threads), **or**
   - End with *"Happy to share the full budget-sorted list I put together if anyone wants it!"* and reply with the link when moms ask.

### Best Group Niches to Target
- **Due-Date Month ("Bumper") Groups** (e.g., *Spring/Summer 2027 Babies*) — huge demand for clean registries & glass bottles
- **Low-Tox / Crunchy / Holistic Moms** — highest trust & click-through on material-vetted picks
- **Montessori at Home / Wooden Toys** — peak Q4 spend on heirloom gifts & 1st birthdays
- **Baby-Led Weaning (BLW) & Clean Feeding** — daily questions about silicone soap taste, glass bottles & stainless cups

### Copy-Paste Templates (Clean Canonical Links)

**Template A — Comment Reply: "What non-toxic Christmas gifts are you getting?"**
```text
We skipped battery plastic this year and stuck to solid wood + beeswax. A few favorites that actually hold up:
• Pure beeswax crayons (Honeysticks) — safe for mouthing, though they're shorter/chubbier so older kids sometimes want regular pencils too.
• Wooden rainbow stacker or unit blocks — gets used for years, just heavier if a toddler throws them.
• Foldable Pikler climber (if grandparents want a big-morning gift).

I actually put all our vetted non-toxic picks sorted by budget ($15 to $150) with the honest pros/cons on one page if it's helpful:
https://lovedbymama.com/guides/non-toxic-christmas-gifts-for-kids
```

**Template B — Comment Reply: "Need non-toxic stocking stuffer ideas!"**
```text
We do useful clean upgrades instead of dollar-bin plastic that breaks by Dec 26:
• Sealed no-hole natural rubber bath ducks (no mold inside)
• Unfinished German beechwood rattle or roller
• EWG-verified mineral sunscreen stick or calendula balm
• Real-ingredient snacks (Simple Mills crackers, etc.)

Here's the quick under-$15 list I put together with material notes on each:
https://lovedbymama.com/guides/crunchy-stocking-stuffers-under-15
```

**Template C — Comment Reply (Expecting / Registry Groups): "Minimalist non-toxic baby registry?"**
```text
You honestly don't need 200 items — focus on the 3 things that touch baby longest every day:
1. Feeding: borosilicate glass bottles (heavier than plastic, so grab silicone sleeves, but zero microplastics when warming).
2. Sleep: GOTS organic cotton crib sheets + a 4-season merino wool or organic cotton sleep sack.
3. Bath: fragrance-free EWG-verified wash + a sealed no-hole bath toy.

If you want a short, budget-sorted checklist without the registry fluff:
https://lovedbymama.com/guides/non-toxic-baby-essentials
```

**Template D — Self-Promo / Small-Business Friday Post (Evergreen Under $30)**
```text
Hi mamas! For Small Business Friday, I recently rebuilt LovedByMama.com — a free, ad-free guide to non-toxic baby & kids essentials sorted by budget ($15, $30, $50, $100, $150).

Every pick lists the actual materials (borosilicate glass, 18/8 stainless, GOTS cotton, FSC wood) plus honest "what worked / what didn't" trade-offs so you don't waste hours reading labels on Amazon.

Our most popular section is the Under $30 aisle (25 everyday swaps):
https://lovedbymama.com/under-30

(Note: links to Amazon are affiliate links at no extra cost to you — thank you for supporting a mama-run project!)
```

---

## 7. Regenerating Pin Graphics

Whenever you update copy or add new guides, re-render all `1000×1500` Pinterest Pin PNGs in one command:

```bash
pnpm run distribution:pins
```

---

## 8. 2–4 Week Measurement & GSC Re-Check Plan

Track all off-site posts in `docs/distribution-tracker.csv` and run this review every 14 days:

1. **Google Search Console (`sc-domain:lovedbymama.com`):**
   - **Shopping → Product Snippets:** Confirm `Either "offers", "review", or "aggregateRating" should be specified` moves from *Validation Started* → **Passed** (0 invalid items) and Pros & Cons rich snippets appear.
   - **Indexing → Pages & Sitemaps:** Confirm `https://lovedbymama.com/cheat-sheet` and all 9 pillar guides are indexed (`Submitted and indexed`).
   - **Performance (28d):** Sort pages by Impressions with low CTR (`< 2%`) and high-impression queries at positions 8–20 — use those exact queries to expand the catalog (60 → 100+ products) or add targeted FAQ entries.
2. **Cloudflare Web Analytics & KV (`SUBSCRIBERS` / `CLICK_EVENTS`):**
   - Identify top referring domains (`pinterest.com`, `l.facebook.com`, `t.co`, `google.com`) and top outbound product slugs.
3. **Resend & Amazon Associates Central:**
   - Monitor Resend delivery/bounce rate (`< 1%` bounce) and track qualifying Amazon orders toward the **3–10 sales milestone** that unlocks official Amazon PA-API 5.0 / Creators API product imagery.
4. **Entity Graph (`Organization.sameAs`):**
   - Once your public Facebook Group, Pinterest, Instagram, and X URLs are finalized, add them to `SITE_CONFIG.sameAs` in `src/engine/config.ts` so `Organization` JSON-LD links your verified brand entities site-wide.
