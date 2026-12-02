import { describe, expect, it } from "vitest";
import { handleClickRedirect } from "../../functions/api/t";
import { handleSubscribe } from "../../functions/api/subscribe";
import { handleSearchRequest } from "../../functions/api/search";
import { handleHealthRequest } from "../../functions/api/health";

describe("Cloudflare Pages Functions API", () => {
  it("redirects verified slugs to /dp/{ASIN}, unverified slugs to tagged search, and blocks unknown slugs", async () => {
    const verifiedReq = new Request(
      "https://lovedbymama.com/api/t?slug=sophie-la-girafe-natural-rubber-teether&src=product",
    );
    const verifiedRes = await handleClickRedirect(verifiedReq, {
      AMAZON_ASSOCIATES_TAG: "lbm-test-20",
    });
    expect(verifiedRes.status).toBe(302);
    expect(verifiedRes.headers.get("location")).toBe(
      "https://www.amazon.com/dp/B000IDSLOG?tag=lbm-test-20&linkCode=ll1",
    );
    expect(verifiedRes.headers.get("x-robots-tag")).toContain("noindex");

    const unverifiedReq = new Request(
      "https://lovedbymama.com/api/t?slug=ezpz-tiny-cup-silicone-open-cup&src=product",
    );
    const unverifiedRes = await handleClickRedirect(unverifiedReq, {
      AMAZON_ASSOCIATES_TAG: "lbm-test-20",
    });
    expect(unverifiedRes.status).toBe(302);
    const loc = unverifiedRes.headers.get("location") ?? "";
    expect(loc).toContain("https://www.amazon.com/");
    expect(loc).toContain("tag=lbm-test-20");
    expect(loc).toContain("linkCode=ll1");

    const fallbackReq = new Request(
      "https://lovedbymama.com/api/t?slug=sophie-la-girafe-natural-rubber-teether&fallback=search",
    );
    const fallbackRes = await handleClickRedirect(fallbackReq, {
      AMAZON_ASSOCIATES_TAG: "lbm-test-20",
    });
    expect(fallbackRes.status).toBe(302);
    expect(fallbackRes.headers.get("location")).toContain("https://www.amazon.com/s?");
    expect(fallbackRes.headers.get("location")).toContain("tag=lbm-test-20");

    const badReq = new Request("https://lovedbymama.com/api/t?slug=https://evil.com");
    const badRes = await handleClickRedirect(badReq, {});
    expect(badRes.status).toBe(404);
  });

  it("validates and accepts newsletter subscriptions via /api/subscribe", async () => {
    const saved = new Map<string, string>();
    const fakeKv = {
      put: async (key: string, value: string) => {
        saved.set(key, value);
      },
    } as unknown as KVNamespace;

    const validReq = new Request("https://lovedbymama.com/api/subscribe", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "Mama@Example.com", source: "homepage" }),
    });
    const okRes = await handleSubscribe(validReq, { SUBSCRIBERS: fakeKv });
    expect(okRes.status).toBe(200);
    const okBody = (await okRes.json()) as { ok: boolean; persisted: boolean };
    expect(okBody.ok).toBe(true);
    expect(okBody.persisted).toBe(true);
    expect(saved.has("sub:mama@example.com")).toBe(true);

    const invalidReq = new Request("https://lovedbymama.com/api/subscribe", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "not-an-email" }),
    });
    const errRes = await handleSubscribe(invalidReq, {});
    expect(errRes.status).toBe(400);
  });

  it("returns filtered JSON search results from /api/search", async () => {
    const req = new Request(
      "https://lovedbymama.com/api/search?q=beeswax&budget=30",
    );
    const res = handleSearchRequest(req);
    expect(res.status).toBe(200);
    const data = (await res.json()) as { ok: boolean; count: number; results: { slug: string }[] };
    expect(data.ok).toBe(true);
    expect(data.count).toBeGreaterThan(0);
    expect(data.results.some((r) => r.slug.includes("beeswax"))).toBe(true);
  });

  it("reports healthy catalog telemetry from /api/health", async () => {
    const res = handleHealthRequest();
    expect(res.status).toBe(200);
    const body = (await res.json()) as { ok: boolean; activeProducts: number; pillarGuides: number };
    expect(body.ok).toBe(true);
    expect(body.activeProducts).toBeGreaterThanOrEqual(60);
    expect(body.pillarGuides).toBeGreaterThanOrEqual(9);
  });
});
