import "server-only";
import { config, higgsfield } from "@higgsfield/client/v2";

/**
 * Higgsfield dev-API image generation (server-side only).
 *
 * Credentials live in HIGGSFIELD_API_KEY (`key-id:key-secret`) — loaded at runtime,
 * never logged or exposed. If the key is absent the adapter is a no-op (returns null)
 * so the image router falls back to stock/gradient.
 *
 * Models (see docs.higgsfield.ai):
 *   - standard: meta/muse-image-2.0/text-to-image          ($0.020/image at 2k — fastest, 7-12s;
 *               used whenever a customer is waiting on a build)
 *   - premium:  bytedance/seedream/v5.0/pro/text-to-image  ($0.054/image at 1.5k, 16-23s — the
 *               most photographic in a 7-model side-by-side on 29 Dec 2026; used for chat
 *               image edits and premium requests)
 * (Soul 2, "higgsfield-ai/soul/v2/standard", was the old "premium": ~$0.003 but clearly the
 *  weakest of the seven and 720p by default — it was a downgrade, so it is no longer used.)
 */

const MODEL_BULK = "meta/muse-image-2.0/text-to-image";
const MODEL_PREMIUM = "bytedance/seedream/v5.0/pro/text-to-image";

/** Every model invents shop signs, labels and uniform logos — and a customer's site must
 *  never show somebody else's brand ("PowerHeat" on a plumber's shirt). Appended to all prompts. */
const NO_TEXT = " No readable text, lettering, signage, logos, watermarks or brand names anywhere in the image.";

let configured = false;
function ensureConfigured(): boolean {
  const credentials = process.env.HIGGSFIELD_API_KEY;
  if (!credentials) return false;
  if (!configured) {
    config({ credentials });
    configured = true;
  }
  return true;
}

export function higgsfieldEnabled(): boolean {
  return Boolean(process.env.HIGGSFIELD_API_KEY);
}

let lastLogged = 0;
/** One line in the server logs per failure reason, at most every 10s (bursts fail together). */
function logFailure(model: string, reason: string) {
  if (Date.now() - lastLogged < 10_000) return;
  lastLogged = Date.now();
  console.error(`[higgsfield] image generation FAILED (${model.split("/").pop()}): ${reason.slice(0, 160)}`);
  // Timeouts and single refusals are routine; an account-level refusal (empty wallet, bad key) is not.
  if (/credit|balance|payment|unauthor|forbidden|401|402|403/i.test(reason)) {
    void import("@/lib/ops/alert").then(({ sendAlert }) =>
      sendAlert("higgsfield", "Website alert: the image generator is refusing photos", reason.slice(0, 200)));
  }
}

export type HiggsfieldResult = { url: string; model: string; costUsd: number } | null;

/**
 * Generate one image. `aspectRatio` is a provider ratio string ("16:9" | "4:3" | "1:1"
 * | "3:4" | "9:16" …). Returns the image URL + which model + est cost, or null on any
 * non-completed status (failed / nsfw / canceled) or error — never throws.
 */
export async function higgsfieldImage(
  prompt: string,
  aspectRatio: string,
  premium = false,
  // HARD per-image ceiling. Generation polls with no timeout of its own, so without this
  // a slow/hung/queued image (likely under concurrent load) would block until Vercel kills
  // the whole function at 300s. On timeout we abandon this image and return null; the
  // caller falls back to the library/gradient. Several images share the 300s build budget,
  // so this bound is what keeps a build from ever timing out on imagery.
  timeoutMs = 35_000,
): Promise<HiggsfieldResult> {
  if (!ensureConfigured()) return null;
  const model = premium ? MODEL_PREMIUM : MODEL_BULK;
  const costUsd = premium ? 0.054 : 0.02;
  try {
    // Muse takes resolution + aspect_ratio; Soul's documented example is prompt-only,
    // but it accepts aspect_ratio too. Keep inputs minimal + valid per model.
    const input: Record<string, unknown> = premium
      ? { prompt: prompt + NO_TEXT, resolution: "1.5k", aspect_ratio: aspectRatio }
      : { prompt: prompt + NO_TEXT, resolution: "2k", aspect_ratio: aspectRatio };

    const gen = (higgsfield.subscribe(model, { input, withPolling: true }) as Promise<{
      status?: string;
      images?: { url?: string }[];
    }>).catch((e: unknown) => {
      // Never throw (callers fall back), but never fail SILENTLY either: an empty credit
      // wallet looked exactly like "no images needed" until a load test exposed it.
      logFailure(model, e instanceof Error ? e.message : String(e));
      return null;
    });

    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<null>((resolve) => { timer = setTimeout(() => resolve(null), timeoutMs); });
    const result = await Promise.race([gen, timeout]);
    if (timer) clearTimeout(timer);

    if (result?.status === "completed") {
      const url = result.images?.[0]?.url;
      if (url) return { url, model, costUsd };
    }
    if (result) logFailure(model, `status ${result.status ?? "unknown"}`);
    return null;
  } catch {
    return null;
  }
}
