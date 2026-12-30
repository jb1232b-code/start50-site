import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { createAdminClient } from "@/lib/supabase/admin";
import { pingStripe, stripeEnabled, webhookEnabled } from "@/lib/payments/stripe";
import { SITE_ORIGIN } from "@/lib/site-origin";
import { alertsConfigured } from "./alert";

export interface Check { name: string; ok: boolean; ms: number; detail: string }

async function timed(name: string, run: () => Promise<string>): Promise<Check> {
  const start = Date.now();
  try {
    const detail = await run();
    return { name, ok: true, ms: Date.now() - start, detail };
  } catch (e) {
    return { name, ok: false, ms: Date.now() - start, detail: (e instanceof Error ? e.message : String(e)).slice(0, 200) };
  }
}

/** The one cheap check a public uptime monitor may call: can the app reach its database? */
export async function databaseUp(): Promise<boolean> {
  const { error } = await createAdminClient().from("sites").select("id").limit(1);
  return !error;
}

/** Every dependency a customer-facing failure could come from. Never returns secrets. */
export async function runChecks(): Promise<Check[]> {
  const admin = createAdminClient();
  return Promise.all([
    timed("Database", async () => {
      const { count, error } = await admin.from("sites").select("id", { count: "exact", head: true }).eq("status", "live");
      if (error) throw new Error(error.message);
      return `${count ?? 0} live websites`;
    }),
    timed("Photo storage", async () => {
      const { data, error } = await admin.storage.from("site-images").list("", { limit: 1 });
      if (error) throw new Error(error.message);
      return data?.length ? "reachable" : "reachable (empty)";
    }),
    timed("A customer website loads", async () => {
      const { data } = await admin.from("sites").select("slug:data->>publicSlug").eq("status", "live")
        .order("created_at", { ascending: false }).limit(1).maybeSingle();
      const slug = (data as { slug?: string } | null)?.slug;
      if (!slug) return "no live website to test yet";
      const res = await fetch(`${SITE_ORIGIN}/s/${slug}`, { signal: AbortSignal.timeout(15_000) });
      if (!res.ok) throw new Error(`HTTP ${res.status} for /s/${slug}`);
      return `HTTP 200, cache ${res.headers.get("x-vercel-cache") ?? "n/a"}`;
    }),
    timed("AI writer (Claude)", async () => {
      if (!process.env.ANTHROPIC_API_KEY) throw new Error("key not set");
      await new Anthropic().models.list({ limit: 1 });
      return "key accepted";
    }),
    timed("Payments (Stripe)", async () => {
      if (!stripeEnabled()) throw new Error("key not set");
      const mode = await pingStripe();
      return `${mode} mode, webhook ${webhookEnabled() ? "on" : "off"}`;
    }),
    timed("Image generator key", async () => {
      if (!process.env.HIGGSFIELD_API_KEY) throw new Error("key not set");
      return "set (the wallet balance is only known when a build asks for a photo)";
    }),
    timed("Phone alarms", async () => {
      if (!alertsConfigured()) throw new Error("ALERT_PUSH_URL is not set");
      return "configured";
    }),
  ]);
}
