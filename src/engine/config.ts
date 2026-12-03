export const SITE_CONFIG = {
  name: "LovedByMama",
  domain: "lovedbymama.com",
  defaultUrl: "https://lovedbymama.com",
  tagline: "Non-toxic picks crunchy mamas actually trust. Sorted by budget.",
  subTagline:
    "Pre-vetted organic, glass, wood, and clean-ingredient essentials for babies and kids. No greenwashing, no endless Amazon scrolling — just honest picks and real trade-offs.",
  contactEmail: "hello@lovedbymama.com",
  /** Verified public profile & community URLs emitted in Organization.sameAs JSON-LD. */
  sameAs: ["https://www.facebook.com/groups/2550191405391215/"] as readonly string[],
  facebookGroupUrl: "https://www.facebook.com/groups/2550191405391215/",
  defaultAmazonTag: "lovedbymama-20",
  minProductsForProgrammaticIndex: 3,
  dailyPicksCount: 8,
  affiliateDisclosureShort:
    "As an Amazon Associate, LovedByMama earns from qualifying purchases at no extra cost to you.",
  affiliateDisclosureFull:
    "LovedByMama.com is a participant in the Amazon Services LLC Associates Program, an affiliate advertising program designed to provide a means for sites to earn advertising fees by advertising and linking to Amazon.com. As an Amazon Associate we earn from qualifying purchases. Affiliate partnerships never change which products make our list or which trade-offs we report. Amazon and the Amazon logo are trademarks of Amazon.com, Inc. or its affiliates.",
  priceDisclaimer:
    "Prices and availability change often on Amazon. Budget tiers reflect typical everyday pricing — always check Amazon for today's live price.",
  healthDisclaimer:
    "Product notes reflect observable materials, third-party certifications, and parent feedback, not medical advice.",
} as const;

export function getSiteUrl(envUrl?: string): string {
  const raw = (envUrl ?? process.env.PUBLIC_SITE_URL ?? SITE_CONFIG.defaultUrl).trim();
  return raw.replace(/\/+$/, "");
}
