import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { adminEmails } from "@/lib/admin/access";
import { listNames, putJson, removePaths, stampName } from "@/lib/db/private-store";

/**
 * Server-side daily limits on the free AI builder, per visitor network address. The browser's
 * own counter can be cleared; this cannot. Each AI call costs real money (a build about US$1),
 * so an open endpoint without a ceiling is a bill waiting to happen.
 */
export const DAILY_LIMITS = { build: 6, edit: 25, premium: 2, support: 40, domainsearch: 60 } as const;
export type UsageKind = keyof typeof DAILY_LIMITS;

const WORDS: Record<UsageKind, string> = {
  build: "free website builds",
  edit: "free AI edits",
  premium: "free premium photo upgrades",
  support: "help questions",
  domainsearch: "domain searches",
};

export type UsageTicket =
  | { ok: true; /** Give the allowance back when the call did not produce anything. */ release: () => Promise<void> }
  | { ok: false; error: string };

const NO_LIMIT: UsageTicket = { ok: true, release: async () => {} };

async function visitorKey(): Promise<string> {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "unknown";
  // Only a salted hash is stored, never the address itself.
  return createHash("sha256").update(`${ip}|${process.env.SUPABASE_SECRET_KEY ?? ""}`).digest("hex").slice(0, 24);
}

async function isAdmin(): Promise<boolean> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    return !!user?.email && adminEmails().includes(user.email.toLowerCase());
  } catch {
    return false;
  }
}

/**
 * Take one use of today's allowance. The use is recorded before the AI call starts (so a
 * burst of parallel requests cannot all slip through) and released if the call fails.
 * If the counter itself cannot be read, the call is allowed: a storage hiccup must not
 * stop real customers from building.
 */
export async function takeUsage(kind: UsageKind): Promise<UsageTicket> {
  if (await isAdmin()) return NO_LIMIT;
  try {
    const day = new Date().toISOString().slice(0, 10);
    const folder = `usage/${day}/${kind}/${await visitorKey()}`;
    const used = (await listNames(folder, DAILY_LIMITS[kind] + 1)).length;
    if (used >= DAILY_LIMITS[kind]) {
      const more = kind === "build" || kind === "support" || kind === "domainsearch" ? "" : " To keep going now, buy your website and edit it from your dashboard.";
      return { ok: false, error: `You've used today's ${DAILY_LIMITS[kind]} ${WORDS[kind]}. They reset tomorrow.${more}` };
    }
    const path = `${folder}/${stampName()}.json`;
    await putJson(path, { at: new Date().toISOString() });
    return { ok: true, release: () => removePaths([path]).catch(() => {}) };
  } catch (e) {
    console.error("[limits] counter unavailable:", e instanceof Error ? e.message : e);
    return NO_LIMIT;
  }
}
