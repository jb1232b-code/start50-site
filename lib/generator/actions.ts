"use server";

import { generateSite, editSite, type GenerateInput } from "./generate";
import type { GeneratedSite } from "./site-schema";

export type GenerateResult =
  | { ok: true; site: GeneratedSite; ms: number }
  | { ok: false; error: string };

export async function runGenerate(input: GenerateInput): Promise<GenerateResult> {
  const started = Date.now();
  try {
    const site = await generateSite(input);
    return { ok: true, site, ms: Date.now() - started };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Generation failed" };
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
    return { ok: false, error: e instanceof Error ? e.message : "Edit failed" };
  }
}
