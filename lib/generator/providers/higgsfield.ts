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
 *   - bulk:    meta/muse-image-2.0/text-to-image  (~$0.01/image, our default)
 *   - premium: higgsfield-ai/soul/v2/standard     (~$0.094/image, chat-upgrade / hero)
 */

const MODEL_BULK = "meta/muse-image-2.0/text-to-image";
const MODEL_PREMIUM = "higgsfield-ai/soul/v2/standard";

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
  const costUsd = premium ? 0.094 : 0.01;
  try {
    // Muse takes resolution + aspect_ratio; Soul's documented example is prompt-only,
    // but it accepts aspect_ratio too. Keep inputs minimal + valid per model.
    const input: Record<string, unknown> = premium
      ? { prompt, aspect_ratio: aspectRatio }
      : { prompt, resolution: "2k", aspect_ratio: aspectRatio };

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
