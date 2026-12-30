import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { getJson, putJson } from "@/lib/db/private-store";
import type { GeneratedSite } from "./site-schema";

/**
 * Finished builds, kept for a day under the id the browser chose when it started the build.
 *
 * A build is one request that answers only at the very end (one to three minutes). If the
 * browser lets go of that request in the meantime (a reload, a phone that goes to sleep, a
 * switch to another app, a change of network), the server still finishes the website but the
 * answer has nowhere to go: the customer is back at an empty form and builds again. Saving
 * the outcome here lets the page ask for it by id and carry on.
 *
 * The id is a random UUID made in the browser and never shown: knowing it is the only way to
 * read a build, and a build holds nothing but the generated preview.
 */
export type StoredBuild =
  | { ok: true; site: GeneratedSite; ms: number }
  | { ok: false; error: string };

const FOLDER = "builds";
const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

export function validBuildId(id: unknown): id is string {
  return typeof id === "string" && ID.test(id);
}

/** Best-effort: a storage hiccup must never turn a finished build into a failed one. */
export async function saveBuild(id: string, outcome: StoredBuild): Promise<void> {
  if (!validBuildId(id)) return;
  try {
    await putJson(`${FOLDER}/${id}.json`, outcome);
  } catch (e) {
    console.error("[build-store] could not save:", e instanceof Error ? e.message : e);
  }
}

export async function loadBuild(id: string): Promise<StoredBuild | null> {
  if (!validBuildId(id)) return null;
  return getJson<StoredBuild>(`${FOLDER}/${id}.json`);
}

/** Remove builds older than a day (called from the health cron). Returns how many went. */
export async function pruneBuilds(maxAgeMs = 24 * 3600_000): Promise<number> {
  try {
    const storage = createAdminClient().storage.from("site-private");
    const { data } = await storage.list(FOLDER, { limit: 200, sortBy: { column: "created_at", order: "asc" } });
    const cutoff = Date.now() - maxAgeMs;
    const old = (data ?? [])
      .filter((f) => f.id && f.created_at && new Date(f.created_at).getTime() < cutoff)
      .map((f) => `${FOLDER}/${f.name}`);
    if (old.length) await storage.remove(old);
    return old.length;
  } catch {
    return 0;
  }
}
