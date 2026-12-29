"use server";

import { createClient } from "@/lib/supabase/server";
import { getOwnedSite, saveOwnedSite, takeEditAllowance, takePremiumRun } from "@/lib/db/records";
import { getSiteAccess } from "@/lib/portal/entitlements";
import { FREE_EDITS_PER_DAY, featureByKey, priceLabel } from "@/lib/portal/features";
import { editSite, regenerateImagesPremium, BusyError } from "@/lib/generator/generate";
import { parseGeneratedSite, type GeneratedSite } from "@/lib/generator/site-schema";
import type { GenerateResult } from "@/lib/generator/actions";

/** Free AI edits an owner may run on one site per day (each costs roughly US$0.2–0.5). */
const EDITS_PER_DAY = FREE_EDITS_PER_DAY;

const WHERE = "Open Add Features in your dashboard";
const offer = (key: string) => { const f = featureByKey(key)!; return `${f.name} (${priceLabel(f)})`; };

async function ownerId(): Promise<string | null> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user?.id ?? null;
}

type Guard = { ok: true; userId: string; maxPages: number; pages: number } | { ok: false; error: string };

/** Owner check plus one AI edit taken from the free daily allowance, then from paid credits. */
async function guard(siteId: string): Promise<Guard> {
  const userId = await ownerId();
  if (!userId) return { ok: false, error: "Please sign in again." };
  const row = await getOwnedSite(siteId, userId);
  if (!row) return { ok: false, error: "Site not found." };
  const access = await getSiteAccess(row);
  if (!(await takeEditAllowance(siteId, userId, EDITS_PER_DAY, access.editCredits.bought))) {
    return {
      ok: false,
      error: `You've used today's ${EDITS_PER_DAY} free AI edits for this site. They reset tomorrow. To keep going now, add ${offer("ai-edits")}: ${WHERE}.`,
    };
  }
  return { ok: true, userId, maxPages: access.maxPages, pages: row.data.pages?.length ?? 0 };
}

/** A chat edit on the owner's published site (not saved until they publish). */
export async function runOwnerEdit(siteId: string, current: GeneratedSite, instruction: string): Promise<GenerateResult> {
  const g = await guard(siteId);
  if (!g.ok) return g;
  const started = Date.now();
  try {
    const site = await editSite(current, instruction);
    if (site.pages.length > g.maxPages && site.pages.length > g.pages) {
      return { ok: false, error: `Your website includes up to ${g.maxPages} pages. To add another, unlock ${offer("extra-page")}: ${WHERE}.` };
    }
    return { ok: true, site, ms: Date.now() - started };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Edit failed", busy: e instanceof BusyError };
  }
}

/** Premium image pass on the owner's site: a paid upgrade, one run per purchase. */
export async function runOwnerPremium(siteId: string, current: GeneratedSite, guidance?: string): Promise<GenerateResult> {
  const userId = await ownerId();
  if (!userId) return { ok: false, error: "Please sign in again." };
  const row = await getOwnedSite(siteId, userId);
  if (!row) return { ok: false, error: "Site not found." };
  const access = await getSiteAccess(row);
  if (access.premiumRuns.left < 1) {
    return { ok: false, error: `Replacing every photo with premium images is a paid upgrade: ${offer("premium-photos")}. ${WHERE} to unlock it, then ask again here.` };
  }
  const started = Date.now();
  try {
    const site = await regenerateImagesPremium(current, guidance);
    await takePremiumRun(siteId, userId); // counted only once the new photos exist
    return { ok: true, site, ms: Date.now() - started };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Image upgrade failed" };
  }
}

/** Publish the owner's edited site in place — the live address does not change. */
export async function publishOwnerSite(siteId: string, site: GeneratedSite): Promise<{ ok: true } | { ok: false; error: string }> {
  const userId = await ownerId();
  if (!userId) return { ok: false, error: "Please sign in again." };
  try {
    // Never trust the browser's copy: it must still be a valid site.
    const { design, ...content } = site; // design is machine-derived; validate the content
    const clean = parseGeneratedSite(content);
    const row = await getOwnedSite(siteId, userId);
    if (!row) return { ok: false, error: "Site not found." };
    const access = await getSiteAccess(row);
    if (clean.pages.length > access.maxPages && clean.pages.length > (row.data.pages?.length ?? 0)) {
      return { ok: false, error: `Your website includes up to ${access.maxPages} pages. To publish another, unlock ${offer("extra-page")}: ${WHERE}.` };
    }
    await saveOwnedSite(siteId, userId, { ...clean, design });
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Could not publish." };
  }
}
