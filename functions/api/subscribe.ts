import { z } from "zod";

export interface SubscribeEnv {
  SUBSCRIBERS?: KVNamespace;
  NEWSLETTER_WEBHOOK_URL?: string;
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
      message: "You're on the weekly Mama Picks list.",
    });
  }

  const record = {
    email: parsed.data.email,
    source: parsed.data.source,
    subscribedAt: new Date().toISOString(),
  };

  let persisted = false;
  if (env.SUBSCRIBERS) {
    await env.SUBSCRIBERS.put(`sub:${record.email}`, JSON.stringify(record));
    persisted = true;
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

  return jsonResponse({
    ok: true,
    persisted,
    message: "You're on the weekly Mama Picks list — one short email a week, no spam.",
  });
}

export const onRequestPost: PagesFunction<SubscribeEnv> = async (context) => {
  return handleSubscribe(context.request, context.env);
};
