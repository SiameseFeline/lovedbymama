import type { Product } from "./schema";

export type VisualArchetype =
  | "glass-bottle"
  | "straw-cup"
  | "suction-plate"
  | "bento-box"
  | "breast-pump"
  | "wooden-rainbow"
  | "beeswax-crayons"
  | "wooden-blocks"
  | "wooden-rattle"
  | "balance-climber"
  | "wooden-game"
  | "clean-bath"
  | "sleep-sack";

export const AVAILABLE_ARCHETYPES: Record<VisualArchetype, { src: string; label: string }> = {
  "glass-bottle": { src: "/images/archetypes/glass-bottle.webp", label: "Borosilicate Glass" },
  "straw-cup": { src: "/images/archetypes/straw-cup.webp", label: "Stainless Drinkware" },
  "suction-plate": { src: "/images/archetypes/suction-plate.webp", label: "Clean Tableware" },
  "bento-box": { src: "/images/archetypes/bento-box.webp", label: "Plastic-Free Lunch" },
  "breast-pump": { src: "/images/archetypes/breast-pump.webp", label: "Nursing & Pumping" },
  "wooden-rainbow": { src: "/images/archetypes/wooden-rainbow.webp", label: "Open-Ended Wood" },
  "beeswax-crayons": { src: "/images/archetypes/beeswax-crayons.webp", label: "Pure Beeswax Art" },
  "wooden-blocks": { src: "/images/archetypes/wooden-blocks.webp", label: "Solid Hardwood" },
  "wooden-rattle": { src: "/images/archetypes/wooden-rattle.webp", label: "Mouth-Safe Baby Toy" },
  "balance-climber": { src: "/images/archetypes/balance-climber.webp", label: "Montessori Movement" },
  "wooden-game": { src: "/images/archetypes/wooden-game.webp", label: "Screen-Free Game" },
  "clean-bath": { src: "/images/archetypes/clean-bath.webp", label: "Clean Bath & Skin" },
  "sleep-sack": { src: "/images/archetypes/sleep-sack.webp", label: "Organic Textiles" },
};

/**
 * Maps each product to its most accurate bespoke editorial WebP illustration.
 * Returns null only when the SVG category visual is a better match (e.g., air purifiers or pantry snacks).
 */
export function resolveProductVisual(
  product: Pick<Product, "slug" | "title" | "categories" | "tags">,
): { src: string; label: string } | null {
  const s = `${product.slug} ${product.title} ${product.tags.join(" ")}`.toLowerCase();

  if (s.includes("breast-pump") || s.includes("breast pump")) return AVAILABLE_ARCHETYPES["breast-pump"];
  if (s.includes("bento") || s.includes("lunchbox")) return AVAILABLE_ARCHETYPES["bento-box"];
  if (s.includes("suction-plate") || s.includes("suction plate")) return AVAILABLE_ARCHETYPES["suction-plate"];
  if (s.includes("glass") && (s.includes("bottle") || s.includes("jar"))) return AVAILABLE_ARCHETYPES["glass-bottle"];
  if (s.includes("straw") || s.includes("cup") || s.includes("water-bottle")) return AVAILABLE_ARCHETYPES["straw-cup"];

  if (s.includes("beeswax") && s.includes("crayon")) return AVAILABLE_ARCHETYPES["beeswax-crayons"];
  if (s.includes("rainbow")) return AVAILABLE_ARCHETYPES["wooden-rainbow"];
  if (s.includes("mancala") || s.includes("qwirkle") || s.includes("board-game")) return AVAILABLE_ARCHETYPES["wooden-game"];
  if (s.includes("balance") || s.includes("pikler") || s.includes("climber") || s.includes("play-gym") || s.includes("play-mat")) {
    return AVAILABLE_ARCHETYPES["balance-climber"];
  }
  if (s.includes("block") || s.includes("train") || s.includes("montessori-infant")) return AVAILABLE_ARCHETYPES["wooden-blocks"];
  if (s.includes("teether") || s.includes("girafe") || s.includes("rattle")) return AVAILABLE_ARCHETYPES["wooden-rattle"];

  if (product.categories.includes("clean-skincare-bath") || s.includes("dish-liquid") || s.includes("castile")) {
    return AVAILABLE_ARCHETYPES["clean-bath"];
  }

  if (
    s.includes("sleep") ||
    s.includes("crib") ||
    s.includes("mattress") ||
    s.includes("swaddle") ||
    s.includes("bodysuit") ||
    s.includes("pajama") ||
    s.includes("wrap") ||
    s.includes("carrier") ||
    s.includes("socks") ||
    s.includes("merino") ||
    s.includes("welcome-gift") ||
    s.includes("hooded")
  ) {
    return AVAILABLE_ARCHETYPES["sleep-sack"];
  }

  return null;
}
