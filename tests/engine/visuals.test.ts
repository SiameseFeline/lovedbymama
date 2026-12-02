import { describe, expect, it } from "vitest";
import { buildProductIllustrationPrompt, resolveProductVisual } from "@engine/visuals";
import { loadCatalogBundle } from "@engine/data-loader";

describe("Product Visuals Engine", () => {
  const { products } = loadCatalogBundle();

  it("builds trademark-free Coastal Breeze editorial prompts without brand names", () => {
    const product = products.find((p) => p.slug === "philips-avent-natural-glass-bottles")!;
    const prompt = buildProductIllustrationPrompt(product);

    expect(prompt.toLowerCase()).not.toContain("philips avent");
    expect(prompt).toContain("#fff8f4");
    expect(prompt).toContain("Strictly NO text");
    expect(prompt).toContain("borosilicate glass");
  });

  it("maps catalog products cleanly to bespoke WebP archetype visuals", () => {
    const bottle = products.find((p) => p.slug === "philips-avent-natural-glass-bottles")!;
    const crayons = products.find((p) => p.slug === "honeysticks-100-pure-beeswax-crayons")!;
    const pump = products.find((p) => p.slug === "momcozy-wearable-breast-pump")!;

    expect(resolveProductVisual(bottle, { checkDisk: false })?.src).toBe(
      "/images/archetypes/glass-bottle.webp",
    );
    expect(resolveProductVisual(crayons, { checkDisk: false })?.src).toBe(
      "/images/archetypes/beeswax-crayons.webp",
    );
    expect(resolveProductVisual(pump, { checkDisk: false })?.src).toBe(
      "/images/archetypes/breast-pump.webp",
    );
  });
});
