import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function loadSharp(): any {
  try {
    return require("sharp");
  } catch {
    const pnpmDir = path.resolve(process.cwd(), "node_modules/.pnpm");
    const sharpPkg = fs.readdirSync(pnpmDir).find((d) => d.startsWith("sharp@"));
    if (!sharpPkg) throw new Error("Could not locate sharp package in node_modules");
    return require(path.resolve(pnpmDir, sharpPkg, "node_modules/sharp"));
  }
}

interface PinSpec {
  filename: string;
  eyebrow: string;
  eyebrowBg: string;
  eyebrowText: string;
  accentBg: string;
  headlineLines: [string, string, string];
  subtitle: string;
  bullets: [string, string, string];
  ctaText: string;
  canonicalPath: string;
  primaryArt: string;
  secondaryArt: string;
}

const PINS: PinSpec[] = [
  {
    filename: "pin-non-toxic-christmas-gifts.png",
    eyebrow: "2026 HOLIDAY GIFT GUIDE",
    eyebrowBg: "#ffb7b2",
    eyebrowText: "#5f2e2b",
    accentBg: "#fff1e6",
    headlineLines: ["Best Non-Toxic", "Christmas Gifts", "for Kids"],
    subtitle: "Sorted by budget ($15–$150) with honest parent trade-offs",
    bullets: ["FSC Solid Wood & Pure Beeswax", "Zero Greenwashing or Plastic Fluff", "Direct Vetted Amazon Links"],
    ctaText: "See the Full 2026 Gift Guide",
    canonicalPath: "lovedbymama.com/guides/non-toxic-christmas-gifts-for-kids",
    primaryArt: "wooden-rainbow.webp",
    secondaryArt: "balance-climber.webp",
  },
  {
    filename: "pin-stocking-stuffers-under-15.png",
    eyebrow: "UNDER $15 · ZERO PLASTIC JUNK",
    eyebrowBg: "#bdefc2",
    eyebrowText: "#234a2b",
    accentBg: "#eef9f0",
    headlineLines: ["Non-Toxic", "Stocking Stuffers", "Under $15"],
    subtitle: "Practical clean upgrades for babies, toddlers & big kids",
    bullets: ["German Beechwood & Natural Rubber", "EWG Mineral Balms & Clean Snacks", "Every Material Hand-Checked"],
    ctaText: "Browse All Under-$15 Picks",
    canonicalPath: "lovedbymama.com/guides/crunchy-stocking-stuffers-under-15",
    primaryArt: "wooden-rattle.webp",
    secondaryArt: "beeswax-crayons.webp",
  },
  {
    filename: "pin-non-toxic-under-30.png",
    eyebrow: "EVERYDAY BUDGET SWEET SPOT",
    eyebrowBg: "#bee1ff",
    eyebrowText: "#24435c",
    accentBg: "#eff6fc",
    headlineLines: ["25 Non-Toxic", "Amazon Swaps", "Under $30"],
    subtitle: "Stainless cups, wooden toys & clean bath picks that hold up",
    bullets: ["18/8 Stainless, Glass & Silicone", "Honest What Worked / What Didn't", "Updated for 2026 Availability"],
    ctaText: "Shop the Under-$30 Aisle",
    canonicalPath: "lovedbymama.com/under-30",
    primaryArt: "straw-cup.webp",
    secondaryArt: "bento-box.webp",
  },
  {
    filename: "pin-first-birthday-gifts.png",
    eyebrow: "SAFE FOR HEAVY MOUTHING",
    eyebrowBg: "#ffb7b2",
    eyebrowText: "#5f2e2b",
    accentBg: "#fff1e6",
    headlineLines: ["Best Non-Toxic", "1st Birthday", "Gifts (2026)"],
    subtitle: "Heirloom wooden toys & daily essentials that grow with them",
    bullets: ["Pure Beeswax & Unfinished Beechwood", "Montessori Picks Under $30–$100", "Grandparent-Friendly Wishlist"],
    ctaText: "Explore 1st Birthday Picks",
    canonicalPath: "lovedbymama.com/guides/best-non-toxic-first-birthday-gifts",
    primaryArt: "wooden-blocks.webp",
    secondaryArt: "wooden-game.webp",
  },
  {
    filename: "pin-non-toxic-baby-registry.png",
    eyebrow: "MINIMALIST CRUNCHY REGISTRY",
    eyebrowBg: "#bdefc2",
    eyebrowText: "#234a2b",
    accentBg: "#eef9f0",
    headlineLines: ["Non-Toxic Baby", "Essentials", "Registry"],
    subtitle: "Skip the 200-item clutter — start with what touches baby most",
    bullets: ["Borosilicate Glass & Platinum Silicone", "GOTS Organic Cotton & Merino Sleep", "Fragrance-Free EWG Bath Care"],
    ctaText: "View the Minimalist Registry",
    canonicalPath: "lovedbymama.com/guides/non-toxic-baby-essentials",
    primaryArt: "glass-bottle.webp",
    secondaryArt: "sleep-sack.webp",
  },
  {
    filename: "pin-clean-toddler-snacks.png",
    eyebrow: "DYE-FREE · SEED-OIL-FREE",
    eyebrowBg: "#bdefc2",
    eyebrowText: "#234a2b",
    accentBg: "#eef9f0",
    headlineLines: ["Best Clean &", "Non-Toxic", "Toddler Snacks"],
    subtitle: "Short-ingredient pantry staples for diaper bags & car rides",
    bullets: ["Grain-Free Avocado-Oil Puffs", "2-Ingredient Real Fruit Bars", "Zero Artificial Dyes or Fillers"],
    ctaText: "See Clean Snack Picks",
    canonicalPath: "lovedbymama.com/guides/best-non-toxic-toddler-snacks",
    primaryArt: "bento-box.webp",
    secondaryArt: "suction-plate.webp",
  },
  {
    filename: "pin-clean-baby-bath.png",
    eyebrow: "EWG VERIFIED · FRAGRANCE-FREE",
    eyebrowBg: "#bee1ff",
    eyebrowText: "#24435c",
    accentBg: "#eff6fc",
    headlineLines: ["Clean Baby Wash,", "Sunscreen &", "Bath Guide"],
    subtitle: "Gentle sensitive-skin staples + sealed mold-free bath toys",
    bullets: ["Zero Hidden Fragrance / Parfum", "Non-Nano Zinc Mineral SPF", "No-Hole Natural Rubber Ducks"],
    ctaText: "Browse Clean Bath Picks",
    canonicalPath: "lovedbymama.com/guides/clean-baby-bath-and-skincare",
    primaryArt: "clean-bath.webp",
    secondaryArt: "sleep-sack.webp",
  },
  {
    filename: "pin-plastic-free-kitchen-laundry.png",
    eyebrow: "EASY HOME SWAPS UNDER $30",
    eyebrowBg: "#ffb7b2",
    eyebrowText: "#5f2e2b",
    accentBg: "#fff1e6",
    headlineLines: ["Plastic-Free", "Kitchen &", "Laundry Swaps"],
    subtitle: "Cut synthetic fragrance & plastic food contact in one afternoon",
    bullets: ["Unscented Mineral Laundry Powder", "100% NZ Wool Dryer Balls", "Tempered Glass & Beeswax Wraps"],
    ctaText: "See Home Swap Guide",
    canonicalPath: "lovedbymama.com/guides/plastic-free-kitchen-laundry-swaps",
    primaryArt: "glass-bottle.webp",
    secondaryArt: "bento-box.webp",
  },
];

function escapeXml(str: string): string {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function buildOverlaySvg(pin: PinSpec): string {
  const [h1, h2, h3] = pin.headlineLines.map(escapeXml);
  const eyebrow = escapeXml(pin.eyebrow);
  const subtitle = escapeXml(pin.subtitle);
  const cta = escapeXml(pin.ctaText);
  const canonicalPath = escapeXml(pin.canonicalPath);

  const bulletSvg = pin.bullets
    .map((b, i) => {
      const y = 1152 + i * 48;
      return `
        <circle cx="122" cy="${y - 9}" r="11" fill="#3c6845" opacity="0.16" />
        <path d="M116 ${y - 9} L120 ${y - 5} L128 ${y - 14}" fill="none" stroke="#3c6845" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <text x="148" y="${y}" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="25" font-weight="600" fill="#352f2d">${escapeXml(b)}</text>
      `;
    })
    .join("");

  return `
<svg width="1000" height="1500" viewBox="0 0 1000 1500" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fff8f4" />
      <stop offset="55%" stop-color="${pin.accentBg}" />
      <stop offset="100%" stop-color="#fff8f4" />
    </linearGradient>
    <filter id="softShadow" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="12" stdDeviation="18" flood-color="#874f4c" flood-opacity="0.10" />
    </filter>
  </defs>

  <!-- Base canvas -->
  <rect width="1000" height="1500" fill="url(#bgGrad)" />

  <!-- Subtle decorative organic circles -->
  <circle cx="920" cy="110" r="170" fill="#ffb7b2" opacity="0.16" />
  <circle cx="90" cy="1410" r="190" fill="#bee1ff" opacity="0.22" />

  <!-- Top brand bar -->
  <text x="500" y="76" text-anchor="middle" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="24" font-weight="700" letter-spacing="4" fill="#874f4c">LOVEDBYMAMA</text>

  <!-- Eyebrow pill -->
  <rect x="235" y="108" width="530" height="50" rx="25" fill="${pin.eyebrowBg}" />
  <text x="500" y="141" text-anchor="middle" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="21" font-weight="700" letter-spacing="2" fill="${pin.eyebrowText}">${eyebrow}</text>

  <!-- Main Headline -->
  <text x="500" y="246" text-anchor="middle" font-family="DejaVu Serif, Liberation Serif, serif" font-size="76" font-weight="700" fill="#2d2624">${h1}</text>
  <text x="500" y="330" text-anchor="middle" font-family="DejaVu Serif, Liberation Serif, serif" font-size="76" font-weight="700" fill="#874f4c">${h2}</text>
  <text x="500" y="414" text-anchor="middle" font-family="DejaVu Serif, Liberation Serif, serif" font-size="76" font-weight="700" fill="#2d2624">${h3}</text>

  <!-- Subtitle -->
  <text x="500" y="468" text-anchor="middle" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="26" font-weight="500" fill="#5e524e">${subtitle}</text>

  <!-- Center art showcase card frame -->
  <rect x="76" y="510" width="848" height="552" rx="44" fill="#ffffff" filter="url(#softShadow)" />
  <rect x="92" y="526" width="816" height="520" rx="34" fill="#fffaf7" stroke="#f2dfd6" stroke-width="2" />

  <!-- Checklist card -->
  <rect x="76" y="1096" width="848" height="202" rx="32" fill="#ffffff" stroke="#f0e1da" stroke-width="2" />
  ${bulletSvg}

  <!-- CTA pill -->
  <rect x="190" y="1328" width="620" height="78" rx="39" fill="#874f4c" />
  <text x="500" y="1377" text-anchor="middle" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="28" font-weight="700" fill="#ffffff">${cta}  →</text>

  <!-- Clean canonical domain footer -->
  <text x="500" y="1456" text-anchor="middle" font-family="Liberation Sans, DejaVu Sans, sans-serif" font-size="21" font-weight="600" fill="#40627b">${canonicalPath}</text>
</svg>`;
}

async function roundCorners(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  sharp: any,
  inputPath: string,
  width: number,
  height: number,
  radius: number,
): Promise<Buffer> {
  const mask = Buffer.from(
    `<svg width="${width}" height="${height}"><rect x="0" y="0" width="${width}" height="${height}" rx="${radius}" ry="${radius}" fill="#fff"/></svg>`,
  );
  return sharp(inputPath)
    .resize(width, height, { fit: "contain", background: { r: 252, g: 246, b: 237, alpha: 1 } })
    .composite([{ input: mask, blend: "dest-in" }])
    .png()
    .toBuffer();
}

async function main(): Promise<void> {
  const sharp = loadSharp();
  const artDir = path.resolve(process.cwd(), "public/images/archetypes");
  const outDir = path.resolve(process.cwd(), "public/images/pins");
  fs.mkdirSync(outDir, { recursive: true });

  for (const pin of PINS) {
    const primaryPath = path.join(artDir, pin.primaryArt);
    const secondaryPath = path.join(artDir, pin.secondaryArt);
    if (!fs.existsSync(primaryPath)) throw new Error(`Missing art: ${primaryPath}`);
    if (!fs.existsSync(secondaryPath)) throw new Error(`Missing art: ${secondaryPath}`);

    const baseSvg = Buffer.from(buildOverlaySvg(pin));
    const primaryBuf = await roundCorners(sharp, primaryPath, 386, 386, 28);
    const secondaryBuf = await roundCorners(sharp, secondaryPath, 386, 386, 28);

    const outPath = path.join(outDir, pin.filename);
    await sharp(baseSvg)
      .composite([
        { input: primaryBuf, left: 108, top: 593 },
        { input: secondaryBuf, left: 506, top: 593 },
      ])
      .png({ compressionLevel: 9, palette: false })
      .toFile(outPath);

    const stat = fs.statSync(outPath);
    console.log(`Generated ${pin.filename} (${Math.round(stat.size / 1024)} KB)`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
