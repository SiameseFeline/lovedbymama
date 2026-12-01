import crypto from "node:crypto";
import { isValidAsin } from "./amazon";
import type { BudgetTier, Product, Result } from "./schema";

export interface ResolvedCandidate {
  asin: string;
  title: string;
  priceUsd?: number;
  confidence: number;
  provider: "serpapi" | "rainforest" | "amazon-paapi";
}

export interface AsinResolverProvider {
  name: "serpapi" | "rainforest" | "amazon-paapi";
  resolveProduct(
    product: Pick<Product, "title" | "brand" | "slug">,
  ): Promise<Result<ResolvedCandidate | null, string>>;
}

export interface IngestLine {
  key: string;
  rawUrlOrAsin: string;
}

const ASIN_URL_PATTERNS = [
  /\/dp\/([A-Z0-9]{10})(?:[/?#]|$)/i,
  /\/gp\/product\/([A-Z0-9]{10})(?:[/?#]|$)/i,
  /\/gp\/aw\/d\/([A-Z0-9]{10})(?:[/?#]|$)/i,
  /\/product\/([A-Z0-9]{10})(?:[/?#]|$)/i,
];

const ALLOWED_REDIRECT_HOSTS = new Set([
  "link.amazon",
  "amzlinks.in",
  "amzn.to",
  "a.co",
  "amazon.com",
  "www.amazon.com",
  "smile.amazon.com",
]);

export function extractAsinFromUrl(input: string): string | null {
  const trimmed = input.trim();
  if (isValidAsin(trimmed.toUpperCase())) {
    return trimmed.toUpperCase();
  }
  for (const pattern of ASIN_URL_PATTERNS) {
    const match = trimmed.match(pattern);
    if (match?.[1]) {
      const candidate = match[1].toUpperCase();
      if (isValidAsin(candidate)) return candidate;
    }
  }
  return null;
}

/**
 * Safely follows redirect chains on Amazon shorteners (link.amazon, amzlinks.in, amzn.to, a.co)
 * without downloading full Amazon HTML pages, stopping as soon as a canonical ASIN is found.
 */
export async function resolveAmazonShortUrl(
  rawUrl: string,
  fetchImpl: typeof fetch = fetch,
  maxHops = 6,
): Promise<Result<{ finalUrl: string; asin: string }, string>> {
  const directAsin = extractAsinFromUrl(rawUrl);
  if (directAsin) {
    return { ok: true, value: { finalUrl: rawUrl, asin: directAsin } };
  }

  let currentUrl = rawUrl.trim();
  for (let hop = 0; hop < maxHops; hop += 1) {
    let parsed: URL;
    try {
      parsed = new URL(currentUrl);
    } catch {
      return { ok: false, error: `Invalid URL: ${currentUrl}` };
    }

    if (!ALLOWED_REDIRECT_HOSTS.has(parsed.hostname.toLowerCase())) {
      return {
        ok: false,
        error: `Refused to follow non-Amazon host: ${parsed.hostname}`,
      };
    }

    const res = await fetchImpl(currentUrl, {
      method: "GET",
      redirect: "manual",
      headers: {
        "user-agent": "Mozilla/5.0 (compatible; LovedByMamaCatalogBot/1.0)",
      },
    });

    const location = res.headers.get("location");
    if (!location) {
      return {
        ok: false,
        error: `No redirect Location header at ${currentUrl} (HTTP ${res.status})`,
      };
    }

    const nextUrl = new URL(location, currentUrl).toString();
    const asin = extractAsinFromUrl(nextUrl);
    if (asin) {
      return { ok: true, value: { finalUrl: nextUrl, asin } };
    }
    currentUrl = nextUrl;
  }

  return { ok: false, error: `Exceeded ${maxHops} redirect hops without finding an ASIN` };
}

/**
 * Parses flexible human input:
 * - "slug: https://link.amazon/..."
 * - "#1 Product Title: https://link.amazon/..."
 * - "slug, B0XXXXXXXX"
 * Entries may be separated by newlines or semicolons.
 */
export function parseIngestLines(text: string): IngestLine[] {
  const chunks = text
    .split(/[\n;]+/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith("# "));

  const entries: IngestLine[] = [];
  for (const chunk of chunks) {
    const urlMatch = chunk.match(/(https?:\/\/\S+)/i);
    if (urlMatch?.[1]) {
      const url = urlMatch[1].replace(/[),.;]+$/, "");
      const prefix = chunk
        .slice(0, urlMatch.index)
        .replace(/^#\d+\s*/, "")
        .replace(/[:,\-–—\s]+$/, "")
        .trim();
      if (prefix) {
        entries.push({ key: prefix, rawUrlOrAsin: url });
      }
      continue;
    }

    const parts = chunk.split(/[:,|\t]+/).map((p) => p.trim());
    if (parts.length >= 2) {
      const maybeAsin = parts[parts.length - 1]!;
      if (isValidAsin(maybeAsin.toUpperCase())) {
        const key = parts
          .slice(0, -1)
          .join(" ")
          .replace(/^#\d+\s*/, "")
          .trim();
        if (key) {
          entries.push({ key, rawUrlOrAsin: maybeAsin.toUpperCase() });
        }
      }
    }
  }
  return entries;
}

function cleanSearchQuery(title: string): string {
  return title
    .replace(/\([^)]*\)/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeTokens(text: string): string[] {
  return cleanSearchQuery(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(
      (t) =>
        t.length >= 2 &&
        !["the", "and", "for", "with", "pack", "set", "gots", "usda", "fsc"].includes(t),
    );
}

const ACCESSORY_PHRASES = [
  "compatible with",
  "fits all",
  "fits for",
  "pump bag",
  "replacement",
  "travel case",
  "carrying case",
  "not including",
  "case for",
  "spare parts",
];

/**
 * Scores how closely an Amazon search result matches our curated product.
 * Returns a 0..1 confidence score; brand match + keyword overlap are weighted heavily,
 * and third-party accessory/replacement listings are penalized to 0.
 */
export function scoreCandidateMatch(
  product: Pick<Product, "title" | "brand">,
  candidateTitle: string,
): number {
  const candLower = candidateTitle.toLowerCase();
  const prodLower = product.title.toLowerCase();

  for (const phrase of ACCESSORY_PHRASES) {
    if (candLower.includes(phrase) && !prodLower.includes(phrase)) {
      return 0;
    }
  }

  const brandTokens = normalizeTokens(product.brand);
  const titleTokens = normalizeTokens(product.title);

  const brandHits = brandTokens.filter((t) => candLower.includes(t)).length;
  const brandScore = brandTokens.length > 0 ? brandHits / brandTokens.length : 0.5;

  const titleHits = titleTokens.filter((t) => candLower.includes(t)).length;
  const titleScore = titleTokens.length > 0 ? titleHits / titleTokens.length : 0;

  return Math.round((brandScore * 0.45 + titleScore * 0.55) * 100) / 100;
}

export function suggestBudgetTier(priceUsd: number): BudgetTier {
  if (priceUsd <= 15) return 15;
  if (priceUsd <= 30) return 30;
  if (priceUsd <= 50) return 50;
  if (priceUsd <= 100) return 100;
  return 150;
}

export function matchProductByKey(
  products: readonly Product[],
  key: string,
): Product | undefined {
  const keyLower = key.trim().toLowerCase();
  const exactSlug = products.find((p) => p.slug.toLowerCase() === keyLower);
  if (exactSlug) return exactSlug;

  const exactTitle = products.find((p) => p.title.toLowerCase() === keyLower);
  if (exactTitle) return exactTitle;

  let best: { product: Product; score: number } | null = null;
  for (const p of products) {
    const score = scoreCandidateMatch(p, key);
    if (score >= 0.6 && (!best || score > best.score)) {
      best = { product: p, score };
    }
  }
  return best?.product;
}

function pickBestCandidate(
  product: Pick<Product, "title" | "brand">,
  candidates: { asin?: string; title?: string; priceUsd?: number; sponsored?: boolean }[],
  provider: ResolvedCandidate["provider"],
): ResolvedCandidate | null {
  let best: ResolvedCandidate | null = null;
  for (const item of candidates) {
    if (item.sponsored) continue;
    if (!item.asin || !isValidAsin(item.asin.toUpperCase()) || !item.title) continue;
    const confidence = scoreCandidateMatch(product, item.title);
    if (!best || confidence > best.confidence) {
      best = {
        asin: item.asin.toUpperCase(),
        title: item.title,
        priceUsd: item.priceUsd,
        confidence,
        provider,
      };
    }
  }
  return best;
}

/**
 * Provider 1: SerpApi Amazon Engine (free tier: 100 searches/month).
 */
export function createSerpApiProvider(
  apiKey: string,
  fetchImpl: typeof fetch = fetch,
): AsinResolverProvider {
  return {
    name: "serpapi",
    async resolveProduct(product) {
      const url = new URL("https://serpapi.com/search.json");
      url.searchParams.set("engine", "amazon");
      url.searchParams.set("amazon_domain", "amazon.com");
      url.searchParams.set("k", cleanSearchQuery(product.title));
      url.searchParams.set("api_key", apiKey);

      const res = await fetchImpl(url.toString());
      if (!res.ok) {
        return { ok: false, error: `SerpApi HTTP ${res.status}` };
      }
      const data = (await res.json()) as {
        organic_results?: {
          asin?: string;
          title?: string;
          sponsored?: boolean;
          extracted_price?: number;
        }[];
        error?: string;
      };
      if (data.error) return { ok: false, error: `SerpApi error: ${data.error}` };

      const candidates = (data.organic_results ?? []).map((r) => ({
        asin: r.asin,
        title: r.title,
        priceUsd: r.extracted_price,
        sponsored: r.sponsored,
      }));
      return { ok: true, value: pickBestCandidate(product, candidates, "serpapi") };
    },
  };
}

/**
 * Provider 2: Rainforest API (pay-as-you-go ~$0.002/call).
 */
export function createRainforestProvider(
  apiKey: string,
  fetchImpl: typeof fetch = fetch,
): AsinResolverProvider {
  return {
    name: "rainforest",
    async resolveProduct(product) {
      const url = new URL("https://api.rainforestapi.com/request");
      url.searchParams.set("api_key", apiKey);
      url.searchParams.set("type", "search");
      url.searchParams.set("amazon_domain", "amazon.com");
      url.searchParams.set("search_term", product.title);

      const res = await fetchImpl(url.toString());
      if (!res.ok) {
        return { ok: false, error: `Rainforest HTTP ${res.status}` };
      }
      const data = (await res.json()) as {
        search_results?: {
          asin?: string;
          title?: string;
          sponsored?: boolean;
          price?: { value?: number };
        }[];
      };

      const candidates = (data.search_results ?? []).map((r) => ({
        asin: r.asin,
        title: r.title,
        priceUsd: r.price?.value,
        sponsored: r.sponsored,
      }));
      return { ok: true, value: pickBestCandidate(product, candidates, "rainforest") };
    },
  };
}

function hmacSha256(key: string | Buffer, data: string): Buffer {
  return crypto.createHmac("sha256", key).update(data, "utf8").digest();
}

function sha256Hex(data: string): string {
  return crypto.createHash("sha256").update(data, "utf8").digest("hex");
}

export function buildPaApiSignedHeaders(params: {
  accessKey: string;
  secretKey: string;
  region?: string;
  host?: string;
  target: string;
  path: string;
  payload: string;
  now?: Date;
}): Record<string, string> {
  const region = params.region ?? "us-east-1";
  const host = params.host ?? "webservices.amazon.com";
  const service = "ProductAdvertisingAPI";
  const now = params.now ?? new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);

  const canonicalHeaders =
    `content-encoding:amz-1.0\n` +
    `content-type:application/json; charset=utf-8\n` +
    `host:${host}\n` +
    `x-amz-date:${amzDate}\n` +
    `x-amz-target:${params.target}\n`;
  const signedHeaders = "content-encoding;content-type;host;x-amz-date;x-amz-target";
  const payloadHash = sha256Hex(params.payload);

  const canonicalRequest = [
    "POST",
    params.path,
    "",
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join("\n");

  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const kDate = hmacSha256(`AWS4${params.secretKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, region);
  const kService = hmacSha256(kRegion, service);
  const kSigning = hmacSha256(kService, "aws4_request");
  const signature = crypto
    .createHmac("sha256", kSigning)
    .update(stringToSign, "utf8")
    .digest("hex");

  return {
    "content-encoding": "amz-1.0",
    "content-type": "application/json; charset=utf-8",
    host,
    "x-amz-date": amzDate,
    "x-amz-target": params.target,
    authorization: `AWS4-HMAC-SHA256 Credential=${params.accessKey}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
  };
}

/**
 * Provider 3: Official Amazon PA-API 5.0 (free once unlocked after qualifying sales).
 */
export function createAmazonPaApiProvider(
  config: {
    accessKey: string;
    secretKey: string;
    partnerTag: string;
    region?: string;
  },
  fetchImpl: typeof fetch = fetch,
): AsinResolverProvider {
  const host = "webservices.amazon.com";
  const path = "/paapi5/searchitems";
  const target = "com.amazon.paapi5.v1.ProductAdvertisingAPIv1.SearchItems";

  return {
    name: "amazon-paapi",
    async resolveProduct(product) {
      const payload = JSON.stringify({
        Keywords: product.title,
        ItemCount: 5,
        PartnerTag: config.partnerTag,
        PartnerType: "Associates",
        Marketplace: "www.amazon.com",
        Resources: ["ItemInfo.Title", "Offers.Listings.Price"],
      });

      const headers = buildPaApiSignedHeaders({
        accessKey: config.accessKey,
        secretKey: config.secretKey,
        region: config.region,
        host,
        target,
        path,
        payload,
      });

      const res = await fetchImpl(`https://${host}${path}`, {
        method: "POST",
        headers,
        body: payload,
      });

      if (!res.ok) {
        return { ok: false, error: `Amazon PA-API HTTP ${res.status}` };
      }

      const data = (await res.json()) as {
        SearchResult?: {
          Items?: {
            ASIN?: string;
            ItemInfo?: { Title?: { DisplayValue?: string } };
            Offers?: { Listings?: { Price?: { Amount?: number } }[] };
          }[];
        };
      };

      const candidates = (data.SearchResult?.Items ?? []).map((item) => ({
        asin: item.ASIN,
        title: item.ItemInfo?.Title?.DisplayValue,
        priceUsd: item.Offers?.Listings?.[0]?.Price?.Amount,
      }));
      return { ok: true, value: pickBestCandidate(product, candidates, "amazon-paapi") };
    },
  };
}
