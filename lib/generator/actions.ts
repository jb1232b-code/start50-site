"use server";

import { generateSite, editSite, regenerateImagesPremium, BusyError, type GenerateInput } from "./generate";
import type { GeneratedSite } from "./site-schema";
import { takeUsage } from "@/lib/ops/limits";
import { sendAlert } from "@/lib/ops/alert";

/** A build or edit that failed for a reason other than "busy" is worth an alarm. */
function failed(kind: string, e: unknown): string {
  const message = e instanceof Error ? e.message : `${kind} failed`;
  if (!(e instanceof BusyError)) void sendAlert(`ai:${kind}`, `Website alert: an AI ${kind} failed`, message.slice(0, 200));
  return message;
}

export type GenerateResult =
  | { ok: true; site: GeneratedSite; ms: number }
  | { ok: false; error: string; /** High demand — nothing went wrong; the client retries. */ busy?: boolean };

export async function runGenerate(input: GenerateInput): Promise<GenerateResult> {
  const ticket = await takeUsage("build");
  if (!ticket.ok) return { ok: false, error: ticket.error };
  const started = Date.now();
  try {
    const site = await generateSite(input);
    return { ok: true, site, ms: Date.now() - started };
  } catch (e) {
    await ticket.release();
    return { ok: false, error: failed("build", e), busy: e instanceof BusyError };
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
  const ticket = await takeUsage("premium");
  if (!ticket.ok) return { ok: false, error: ticket.error };
  const started = Date.now();
  try {
    const site = await regenerateImagesPremium(current, guidance);
    return { ok: true, site, ms: Date.now() - started };
  } catch (e) {
    await ticket.release();
    return { ok: false, error: failed("photo upgrade", e) };
  }
}

/** Apply a plain-language edit to the current site and return the new version. */
export async function runEdit(
  current: GeneratedSite,
  instruction: string,
): Promise<GenerateResult> {
  const ticket = await takeUsage("edit");
  if (!ticket.ok) return { ok: false, error: ticket.error };
  const started = Date.now();
  try {
    const site = await editSite(current, instruction);
    return { ok: true, site, ms: Date.now() - started };
  } catch (e) {
    await ticket.release();
    return { ok: false, error: failed("edit", e), busy: e instanceof BusyError };
  }
}
