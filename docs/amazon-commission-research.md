# Amazon Associates Commission & Economics Reference

**Status:** Reference baseline from ToysUnder playbook + business plan. **Verify current US Amazon Associates Standard Commission Income Statement directly in your Associates Central dashboard before launch**, as Amazon updates category fee schedules periodically.

**Official schedule URL:** `https://affiliate-program.amazon.com/help/node/topic/GRXPHT8U84RAYDXZ`

## Relevant US Category Rates (Baseline Reference)

| LovedByMama Category | Typical Amazon Category | Reference Rate | Typical AOV | Notes |
|---|---|---|---|---|
| Feeding & Bottles | Baby / Kitchen | ~3% – 4.5% | $20–$45 | Multi-item registry & new-baby carts |
| Non-Toxic & Wooden Toys | Toys & Games | ~3% | $20–$75 | Strong birthday & Q4 holiday gift spend |
| Clean Skincare & Bath | Beauty / Personal Care | ~1% – 3% (Luxury Beauty up to 10%) | $15–$40 | High repeat & bundle behavior |
| Natural Sleep & Nursery | Baby / Home | ~3% | $35–$140 | Higher AOV hero items (crib sheets, sleep sacks, air purifiers) |
| Eco Clothing & Gear | Apparel / Baby | ~3% – 4% | $25–$85 | Organic cotton basics & carriers |
| Healthy Snacks & Pantry | Grocery | ~1% | $15–$35 | Use as trust/cart-builder, not primary revenue driver |
| Sustainable Household | Home / Kitchen | ~3% – 4.5% | $15–$55 | Glass storage, stainless gear, non-toxic cleaners |
| Gift Sets & Bundles | Baby / Toys / Home | ~3% – 4% | $30–$120 | Forced-spend baby showers, birthdays, holidays |

## Cookie & Cart Rules
- **24-hour click window:** Qualifying purchases made within 24 hours of clicking an affiliate link.
- **90-day cart window:** Items added to the shopper's Amazon cart within 24 hours remain eligible if purchased before the cart expires (~90 days).
- **Compliance guardrails:**
  - Never hardcode the Associates tag in multiple files; centralize in `src/engine/amazon.ts` via `AMAZON_ASSOCIATES_TAG`.
  - Never scrape or display Amazon customer review text or static prices as live prices.
  - Display clear Amazon Associates disclosure on every page with outbound affiliate links.
