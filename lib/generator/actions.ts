"use server";

import { generateSite, editSite, regenerateImagesPremium, BusyError, type GenerateInput } from "./generate";
import type { GeneratedSite } from "./site-schema";

export type GenerateResult =
  | { ok: true; site: GeneratedSite; ms: number }
  | { ok: false; error: string; /** High demand — nothing went wrong; the client retries. */ busy?: boolean };

export async function runGenerate(input: GenerateInput): Promise<GenerateResult> {
  const started = Date.now();
  try {
    const site = await generateSite(input);
    return { ok: true, site, ms: Date.now() - started };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Generation failed", busy: e instanceof BusyError };
  }
}

/**
 * Re-source the site's photos through the Higgsfield AI API (premium/custom imagery),
 * when the owner asks for it in chat. No content/layout change — just the images.
 */
export async function runPremiumImages(
  current: GeneratedSite,
  guidance?: string,
): Promise<GenerateResult> {
  const started = Date.now();
  try {
    const site = await regenerateImagesPremium(current, guidance);
    return { ok: true, site, ms: Date.now() - started };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Image upgrade failed" };
  }
}

/** Apply a plain-language edit to the current site and return the new version. */
export async function runEdit(
  current: GeneratedSite,
  instruction: string,
): Promise<GenerateResult> {
  const started = Date.now();
  try {
    const site = await editSite(current, instruction);
    return { ok: true, site, ms: Date.now() - started };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Edit failed", busy: e instanceof BusyError };
  }
}
