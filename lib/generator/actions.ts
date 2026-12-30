"use server";

import { generateSite, editSite, regenerateImagesPremium, BusyError, type GenerateInput } from "./generate";
import type { GeneratedSite } from "./site-schema";
import { takeUsage } from "@/lib/ops/limits";
import { sendAlert } from "@/lib/ops/alert";
import { saveBuild, validBuildId } from "./build-store";

/** A build or edit that failed for a reason other than "busy" is worth an alarm. */
function failed(kind: string, e: unknown): string {
  const message = e instanceof Error ? e.message : `${kind} failed`;
  if (!(e instanceof BusyError)) void sendAlert(`ai:${kind}`, `Website alert: an AI ${kind} failed`, message.slice(0, 200));
  return message;
}

export type GenerateResult =
  | { ok: true; site: GeneratedSite; ms: number }
  | { ok: false; error: string; /** High demand — nothing went wrong; the client retries. */ busy?: boolean };

/**
 * `buildId` is a random id the browser made for this build. The outcome is saved under it
 * (lib/generator/build-store.ts) so the page can pick the website up if it lost this request
 * on the way: a reload, a sleeping phone, a dropped connection. "Busy" is not saved, because
 * the page retries that with the same id.
 */
export async function runGenerate(input: GenerateInput, buildId?: string): Promise<GenerateResult> {
  const keep = validBuildId(buildId) ? buildId : null;
  const ticket = await takeUsage("build");
  if (!ticket.ok) {
    if (keep) await saveBuild(keep, { ok: false, error: ticket.error });
    return { ok: false, error: ticket.error };
  }
  const started = Date.now();
  try {
    const site = await generateSite(input);
    const ms = Date.now() - started;
    console.log(`[gen] build done in ${Math.round(ms / 1000)}s`);
    if (keep) await saveBuild(keep, { ok: true, site, ms });
    return { ok: true, site, ms };
  } catch (e) {
    await ticket.release();
    const busy = e instanceof BusyError;
    const error = failed("build", e);
    console.log(`[gen] build FAILED after ${Math.round((Date.now() - started) / 1000)}s: ${error.slice(0, 160)}`);
    if (keep && !busy) await saveBuild(keep, { ok: false, error });
    return { ok: false, error, busy };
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
