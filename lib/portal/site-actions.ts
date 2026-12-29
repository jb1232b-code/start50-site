"use server";

import { createClient } from "@/lib/supabase/server";
import { getOwnedSite, saveOwnedSite, takeEditAllowance } from "@/lib/db/records";
import { editSite, regenerateImagesPremium, BusyError } from "@/lib/generator/generate";
import { parseGeneratedSite, type GeneratedSite } from "@/lib/generator/site-schema";
import type { GenerateResult } from "@/lib/generator/actions";

/** AI edits an owner may run on one site per day (each costs roughly US$0.2–0.5). */
const EDITS_PER_DAY = 10;

async function ownerId(): Promise<string | null> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user?.id ?? null;
}

async function guard(siteId: string): Promise<{ ok: true; userId: string } | { ok: false; error: string }> {
  const userId = await ownerId();
  if (!userId) return { ok: false, error: "Please sign in again." };
  if (!(await getOwnedSite(siteId, userId))) return { ok: false, error: "Site not found." };
  if (!(await takeEditAllowance(siteId, userId, EDITS_PER_DAY))) {
    return { ok: false, error: `You've used today's ${EDITS_PER_DAY} AI edits for this site. They reset tomorrow.` };
  }
  return { ok: true, userId };
}

/** A chat edit on the owner's published site (not saved until they publish). */
export async function runOwnerEdit(siteId: string, current: GeneratedSite, instruction: string): Promise<GenerateResult> {
  const g = await guard(siteId);
  if (!g.ok) return g;
  const started = Date.now();
  try {
    return { ok: true, site: await editSite(current, instruction), ms: Date.now() - started };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Edit failed", busy: e instanceof BusyError };
  }
}

/** Premium image pass on the owner's site. */
export async function runOwnerPremium(siteId: string, current: GeneratedSite, guidance?: string): Promise<GenerateResult> {
  const g = await guard(siteId);
  if (!g.ok) return g;
  const started = Date.now();
  try {
    return { ok: true, site: await regenerateImagesPremium(current, guidance), ms: Date.now() - started };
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
    await saveOwnedSite(siteId, userId, { ...clean, design });
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Could not publish." };
  }
}
