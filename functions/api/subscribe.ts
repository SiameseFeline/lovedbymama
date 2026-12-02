import { z } from "zod";

export interface SubscribeEnv {
  SUBSCRIBERS?: KVNamespace;
  NEWSLETTER_WEBHOOK_URL?: string;
  RESEND_API_KEY?: string;
  RESEND_FROM_EMAIL?: string;
  SITE_URL?: string;
}

interface SubscriberRecord {
  email: string;
  source: string;
  subscribedAt: string;
  welcomeEmailSent: boolean;
}

const SubscribePayloadSchema = z.object({
  email: z.string().trim().toLowerCase().email("Please enter a valid email address."),
  source: z.string().trim().max(64).optional().default("homepage"),
  website: z.string().optional().default(""), // honeypot
});

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

function buildWelcomeEmail(siteUrl: string): { subject: string; html: string; text: string } {
  const base = siteUrl.replace(/\/+$/, "");
  const cheatSheetUrl = `${base}/cheat-sheet`;
  const holidayUrl = `${base}/guides/non-toxic-christmas-gifts-for-kids`;
  const stockingsUrl = `${base}/guides/crunchy-stocking-stuffers-under-15`;
  const under30Url = `${base}/under-30`;

  const subject = "Your Under $30 Clean Swap Cheat Sheet 🌿";
  const text = [
    "Welcome to LovedByMama!",
    "",
    "Here is your Under $30 Clean Swap Cheat Sheet (21 ditch-this-swap-that picks with honest parent trade-offs + a 1-tap Save/Print PDF button):",
    cheatSheetUrl,
    "",
    "A few other favorite shortcuts:",
    `- 2026 Non-Toxic Christmas Gifts: ${holidayUrl}`,
    `- Non-Toxic Stocking Stuffers Under $15: ${stockingsUrl}`,
    `- Everyday Non-Toxic Swaps Under $30: ${under30Url}`,
    "",
    "We send one short email a week with new mama-vetted finds — zero spam. Reply \"unsubscribe\" anytime to opt out.",
    "",
    "Disclosure: Links on LovedByMama.com earn an Amazon Associates commission at no extra cost to you.",
  ].join("\n");

  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px 12px;background:#fff8f4;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#2d2624;">
    <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #f0e1da;border-radius:20px;padding:28px 24px;">
      <p style="margin:0 0 8px;font-size:12px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#874f4c;">LovedByMama</p>
      <h1 style="margin:0 0 12px;font-size:24px;line-height:1.25;color:#2d2624;">Your Under $30 Clean Swap Cheat Sheet</h1>
      <p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:#5e524e;">
        Welcome! Skip the 2-hour Amazon label rabbit holes — here are 21 practical everyday swaps under $30 (glass, 18/8 stainless, GOTS cotton, solid wood &amp; fragrance-free bath), complete with honest parent trade-offs and a 1-tap Save/Print PDF button.
      </p>
      <p style="margin:0 0 24px;">
        <a href="${cheatSheetUrl}" style="display:inline-block;background:#874f4c;color:#ffffff;text-decoration:none;font-weight:700;font-size:15px;padding:14px 24px;border-radius:999px;">
          Open the Clean Swap Cheat Sheet &rarr;
        </a>
      </p>
      <div style="background:#fff1e6;border-radius:14px;padding:16px 18px;margin:0 0 20px;">
        <p style="margin:0 0 8px;font-size:13px;font-weight:700;color:#2d2624;">Quick shortcuts mamas love:</p>
        <ul style="margin:0;padding-left:18px;font-size:14px;line-height:1.7;color:#40627b;">
          <li><a href="${holidayUrl}" style="color:#40627b;">Best Non-Toxic Christmas Gifts for Kids (2026)</a></li>
          <li><a href="${stockingsUrl}" style="color:#40627b;">Non-Toxic Stocking Stuffers Under $15</a></li>
          <li><a href="${under30Url}" style="color:#40627b;">All Everyday Non-Toxic Picks Under $30</a></li>
        </ul>
      </div>
      <p style="margin:0;font-size:12px;line-height:1.5;color:#7a6c67;">
        One short email a week with new mama-vetted finds. Reply &ldquo;unsubscribe&rdquo; anytime.<br />
        Disclosure: Links on LovedByMama.com earn an Amazon Associates commission at no extra cost to you.
      </p>
    </div>
  </body>
</html>`;

  return { subject, html, text };
}

async function sendResendWelcomeEmail(
  to: string,
  env: SubscribeEnv,
): Promise<boolean> {
  if (!env.RESEND_API_KEY) return false;
  const from = env.RESEND_FROM_EMAIL?.trim() || "LovedByMama <hello@lovedbymama.com>";
  const siteUrl = env.SITE_URL?.trim() || "https://lovedbymama.com";
  const { subject, html, text } = buildWelcomeEmail(siteUrl);

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${env.RESEND_API_KEY}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject,
        html,
        text,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function handleSubscribe(
  request: Request,
  env: SubscribeEnv,
): Promise<Response> {
  let raw: unknown;
  const contentType = request.headers.get("content-type") ?? "";

  try {
    if (contentType.includes("application/json")) {
      raw = await request.json();
    } else {
      const form = await request.formData();
      raw = {
        email: form.get("email"),
        source: form.get("source") ?? "homepage",
        website: form.get("website") ?? "",
      };
    }
  } catch {
    return jsonResponse({ ok: false, error: "Invalid request payload." }, 400);
  }

  const parsed = SubscribePayloadSchema.safeParse(raw);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Please enter a valid email.";
    return jsonResponse({ ok: false, error: message }, 400);
  }

  // Silently accept honeypot submissions to avoid tipping off bots.
  if (parsed.data.website.trim().length > 0) {
    return jsonResponse({
      ok: true,
      cheatSheetUrl: "/cheat-sheet",
      message: "You're on the weekly Mama Picks list.",
    });
  }

  const kvKey = `sub:${parsed.data.email}`;
  let existingSent = false;
  if (env.SUBSCRIBERS) {
    try {
      const existingRaw = await env.SUBSCRIBERS.get(kvKey);
      if (existingRaw) {
        const existing = JSON.parse(existingRaw) as Partial<SubscriberRecord>;
        existingSent = Boolean(existing.welcomeEmailSent);
      }
    } catch {
      // Ignore malformed legacy KV entries or transient read failures.
    }
  }

  const emailSent = existingSent
    ? false
    : await sendResendWelcomeEmail(parsed.data.email, env);

  const record: SubscriberRecord = {
    email: parsed.data.email,
    source: parsed.data.source,
    subscribedAt: new Date().toISOString(),
    welcomeEmailSent: existingSent || emailSent,
  };

  let persisted = false;
  if (env.SUBSCRIBERS) {
    try {
      await env.SUBSCRIBERS.put(kvKey, JSON.stringify(record));
      persisted = true;
    } catch {
      // Non-fatal: still deliver instant Cheat Sheet CTA on screen.
    }
  }

  if (env.NEWSLETTER_WEBHOOK_URL) {
    try {
      await fetch(env.NEWSLETTER_WEBHOOK_URL, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(record),
      });
      persisted = true;
    } catch {
      // Non-fatal if webhook is temporarily unreachable.
    }
  }

  const message = emailSent
    ? "Sent! Check your inbox for the Under $30 Clean Swap Cheat Sheet — or open it right below."
    : "You're in! Open your Under $30 Clean Swap Cheat Sheet right below.";

  return jsonResponse({
    ok: true,
    persisted,
    emailSent,
    cheatSheetUrl: "/cheat-sheet",
    message,
  });
}

export const onRequestPost: PagesFunction<SubscribeEnv> = async (context) => {
  try {
    return await handleSubscribe(context.request, context.env);
  } catch (err) {
    console.error("[/api/subscribe] unhandled error:", err);
    return jsonResponse(
      { ok: false, error: "Could not process signup right now. Please try again." },
      500,
    );
  }
};
