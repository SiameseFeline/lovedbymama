import { describe, expect, it } from "vitest";
import {
  buildPaApiSignedHeaders,
  createRainforestProvider,
  createSerpApiProvider,
  extractAsinFromUrl,
  matchProductByKey,
  parseIngestLines,
  resolveAmazonShortUrl,
  scoreCandidateMatch,
  suggestBudgetTier,
} from "@engine/seeding";
import { loadCatalogBundle } from "@engine/data-loader";

describe("Catalog Seeding & ASIN Resolution Engine", () => {
  const { products } = loadCatalogBundle();

  it("extracts canonical 10-char ASINs from Amazon product URLs and raw ASINs", () => {
    expect(extractAsinFromUrl("B07BH4T5VP")).toBe("B07BH4T5VP");
    expect(
      extractAsinFromUrl(
        "https://www.amazon.com/Philips-SCF01337-Avent-Natural-Bottle/dp/B07BH4T5VP?tag=lovedbymama-20",
      ),
    ).toBe("B07BH4T5VP");
    expect(
      extractAsinFromUrl("https://www.amazon.com/gp/product/b08y99rbyn/ref=ox_sc_act"),
    ).toBe("B08Y99RBYN");
    expect(extractAsinFromUrl("https://example.com/not-amazon")).toBeNull();
  });

  it("follows multi-hop link.amazon -> amzlinks.in -> amazon.com redirects safely", async () => {
    const fakeFetch = (async (url: string) => {
      if (url === "https://link.amazon/B0anFEKWW") {
        return new Response(null, {
          status: 302,
          headers: { location: "https://amzlinks.in/B0anFEKWW" },
        });
      }
      if (url === "https://amzlinks.in/B0anFEKWW") {
        return new Response(null, {
          status: 302,
          headers: {
            location:
              "https://www.amazon.com/Philips-Avent/dp/B07BH4T5VP?tag=lovedbymama-20",
          },
        });
      }
      return new Response(null, { status: 404 });
    }) as typeof fetch;

    const ok = await resolveAmazonShortUrl("https://link.amazon/B0anFEKWW", fakeFetch);
    expect(ok.ok).toBe(true);
    if (ok.ok) expect(ok.value.asin).toBe("B07BH4T5VP");

    const blocked = await resolveAmazonShortUrl("https://evil.example.com/x", fakeFetch);
    expect(blocked.ok).toBe(false);
  });

  it("parses semicolon and newline-separated ingest lists and matches catalog products", () => {
    const raw = `
      #1 Philips Avent Natural Response Glass Baby Bottles (3-Pack): https://link.amazon/B0anFEKWW;
      woolino-4-season-ultimate-baby-sleep-bag, B0CDQ9JWV6
    `;
    const parsed = parseIngestLines(raw);
    expect(parsed).toHaveLength(2);
    expect(matchProductByKey(products, parsed[0]!.key)?.slug).toBe(
      "philips-avent-natural-glass-bottles",
    );
    expect(matchProductByKey(products, parsed[1]!.key)?.slug).toBe(
      "woolino-4-season-ultimate-baby-sleep-bag",
    );
  });

  it("scores candidate matches and maps prices to LovedByMama budget tiers", () => {
    const good = scoreCandidateMatch(
      { brand: "Badger", title: "Badger Baby Mineral Sunscreen Cream SPF 40" },
      "Badger Baby Mineral Sunscreen Cream, SPF 40, Non-Nano Zinc Oxide, 2.9 oz",
    );
    const bad = scoreCandidateMatch(
      { brand: "Badger", title: "Badger Baby Mineral Sunscreen Cream SPF 40" },
      "Generic Plastic Beach Sand Shovel Toy",
    );
    const accessory = scoreCandidateMatch(
      { brand: "MindWare", title: "MindWare Qwirkle Solid Wood Tile Strategy Game" },
      "Travel Case for Mindware Qwirkle Board Game (Not Including Board Game)",
    );
    expect(good).toBeGreaterThan(0.75);
    expect(bad).toBeLessThan(0.2);
    expect(accessory).toBe(0);

    expect(suggestBudgetTier(12.99)).toBe(15);
    expect(suggestBudgetTier(27.5)).toBe(30);
    expect(suggestBudgetTier(49.0)).toBe(50);
    expect(suggestBudgetTier(89.99)).toBe(100);
    expect(suggestBudgetTier(139.0)).toBe(150);
  });

  it("resolves products through SerpApi and Rainforest providers while skipping sponsored ads", async () => {
    const serpFetch = (async () =>
      new Response(
        JSON.stringify({
          organic_results: [
            {
              asin: "B00000SPON",
              title: "Badger Baby Mineral Sunscreen Cream SPF 40",
              sponsored: true,
              extracted_price: 14.99,
            },
            {
              asin: "B08Y99RBYN",
              title: "Badger Baby Mineral Sunscreen Cream SPF 40 Non-Nano Zinc",
              sponsored: false,
              extracted_price: 16.99,
            },
          ],
        }),
        { status: 200 },
      )) as unknown as typeof fetch;

    const serp = createSerpApiProvider("fake-key", serpFetch);
    const serpRes = await serp.resolveProduct({
      slug: "badger-baby-mineral-sunscreen-spf-40",
      brand: "Badger",
      title: "Badger Baby Mineral Sunscreen Cream SPF 40",
    });
    expect(serpRes.ok).toBe(true);
    if (serpRes.ok) {
      expect(serpRes.value?.asin).toBe("B08Y99RBYN");
      expect(serpRes.value?.priceUsd).toBe(16.99);
    }

    const rfFetch = (async () =>
      new Response(
        JSON.stringify({
          search_results: [
            {
              asin: "B0CDQ9JWV6",
              title: "Woolino 4 Season Ultimate Baby Sleep Bag Merino Wool",
              price: { value: 99.0 },
            },
          ],
        }),
        { status: 200 },
      )) as unknown as typeof fetch;

    const rf = createRainforestProvider("fake-key", rfFetch);
    const rfRes = await rf.resolveProduct({
      slug: "woolino-4-season-ultimate-baby-sleep-bag",
      brand: "Woolino",
      title: "Woolino 4-Season Ultimate Merino Wool Sleep Sack",
    });
    expect(rfRes.ok).toBe(true);
    if (rfRes.ok) {
      expect(rfRes.value?.asin).toBe("B0CDQ9JWV6");
    }
  });

  it("produces valid AWS SigV4 headers for official Amazon PA-API 5.0", () => {
    const headers = buildPaApiSignedHeaders({
      accessKey: "AKIAIOSFODNN7EXAMPLE",
      secretKey: "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY",
      target: "com.amazon.paapi5.v1.ProductAdvertisingAPIv1.SearchItems",
      path: "/paapi5/searchitems",
      payload: '{"Keywords":"glass baby bottle"}',
      now: new Date("2026-12-01T12:00:00Z"),
    });
    expect(headers["x-amz-date"]).toBe("20261201T120000Z");
    expect(headers.authorization).toContain(
      "AWS4-HMAC-SHA256 Credential=AKIAIOSFODNN7EXAMPLE/20261201/us-east-1/ProductAdvertisingAPI/aws4_request",
    );
    expect(headers.authorization).toContain("Signature=");
  });
});
