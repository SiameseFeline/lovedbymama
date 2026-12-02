import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { loadCatalogBundle } from "../src/engine/data-loader";
import { getActiveProducts } from "../src/engine/catalog";
import { buildProductIllustrationPrompt } from "../src/engine/visuals";

const require = createRequire(import.meta.url);

function loadSharp(): (input: Buffer) => {
  resize: (w: number, h: number, opts: { fit: string }) => {
    webp: (opts: { quality: number }) => { toFile: (out: string) => Promise<unknown> };
  };
} {
  try {
    return require("sharp");
  } catch {
    const pnpmDir = path.resolve(process.cwd(), "node_modules/.pnpm");
    const sharpPkg = fs.readdirSync(pnpmDir).find((d) => d.startsWith("sharp@"));
    if (!sharpPkg) throw new Error("Could not locate sharp package in node_modules");
    return require(path.resolve(pnpmDir, sharpPkg, "node_modules/sharp"));
  }
}

function getArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  if (idx === -1) return undefined;
  return process.argv[idx + 1];
}

function hasFlag(flag: string): boolean {
  return process.argv.includes(flag);
}

interface GeminiImagePart {
  inlineData?: { mimeType?: string; data?: string };
}

interface GeminiResponse {
  candidates?: { content?: { parts?: GeminiImagePart[] } }[];
  error?: { message?: string; code?: number };
}

async function generateImageWithGemini(params: {
  apiKey: string;
  model: string;
  prompt: string;
}): Promise<Buffer> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(params.model)}:generateContent?key=${encodeURIComponent(params.apiKey)}`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: params.prompt }] }],
      generationConfig: {
        responseModalities: ["IMAGE"],
        imageConfig: {
          aspectRatio: "16:9",
        },
      },
    }),
  });

  const data = (await res.json()) as GeminiResponse;
  if (!res.ok || data.error) {
    throw new Error(
      `Gemini API HTTP ${res.status}: ${data.error?.message ?? "Unknown error"}`,
    );
  }

  const parts = data.candidates?.[0]?.content?.parts ?? [];
  const imgPart = parts.find((p) => p.inlineData?.data);
  if (!imgPart?.inlineData?.data) {
    throw new Error("Gemini response did not include an image payload.");
  }

  return Buffer.from(imgPart.inlineData.data, "base64");
}

async function main(): Promise<void> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model =
    getArg("--model") ?? process.env.GEMINI_IMAGE_MODEL ?? "gemini-2.5-flash-image";
  const slugFilter = getArg("--slug");
  const limit = Number(getArg("--limit") ?? 100);
  const force = hasFlag("--force");
  const dryRun = hasFlag("--dry-run");
  const delayMs = Number(getArg("--delay-ms") ?? 1500);

  if (!dryRun && !apiKey) {
    throw new Error(
      "Missing GEMINI_API_KEY in environment. Get a free/pay-as-you-go key from https://aistudio.google.com/apikey",
    );
  }

  const outDir = path.resolve(process.cwd(), "public/images/products");
  fs.mkdirSync(outDir, { recursive: true });

  const { products } = loadCatalogBundle();
  let targets = getActiveProducts(products);
  if (slugFilter) {
    targets = targets.filter((p) => p.slug === slugFilter);
  }
  if (!force) {
    targets = targets.filter((p) => !fs.existsSync(path.join(outDir, `${p.slug}.webp`)));
  }
  targets = targets.slice(0, limit);

  if (targets.length === 0) {
    console.log("[catalog:generate-visuals] All selected products already have WebP artwork.");
    return;
  }

  console.log(
    `[catalog:generate-visuals] Processing ${targets.length} products (model=${model}, dryRun=${dryRun})...`,
  );

  const sharp = dryRun ? null : loadSharp();
  let generated = 0;
  let failed = 0;

  for (const product of targets) {
    const prompt = buildProductIllustrationPrompt(product);
    const outPath = path.join(outDir, `${product.slug}.webp`);

    if (dryRun) {
      console.log(`[dry-run] ${product.slug}\n  Prompt: ${prompt}\n`);
      generated += 1;
      continue;
    }

    try {
      const rawBuffer = await generateImageWithGemini({
        apiKey: apiKey!,
        model,
        prompt,
      });
      await sharp!(rawBuffer)
        .resize(720, 405, { fit: "cover" })
        .webp({ quality: 82 })
        .toFile(outPath);

      const kb = Math.round(fs.statSync(outPath).size / 1024);
      console.log(`[visuals] OK ${product.slug}.webp (${kb} KB)`);
      generated += 1;
    } catch (err) {
      failed += 1;
      console.error(
        `[visuals] FAIL ${product.slug}:`,
        err instanceof Error ? err.message : err,
      );
    }

    if (delayMs > 0) {
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }

  console.log(
    `[catalog:generate-visuals] Done — ${generated} succeeded, ${failed} failed.`,
  );
  if (failed > 0) process.exitCode = 1;
}

main().catch((err) => {
  console.error(
    "[catalog:generate-visuals] FAILED:",
    err instanceof Error ? err.message : err,
  );
  process.exit(1);
});
