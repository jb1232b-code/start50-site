import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * A small private document store on Supabase Storage (bucket "site-private", never public).
 * Used for records that are written rarely and read by one owner: contact-form messages
 * and usage counters. Only the server touches it, with the service key.
 *
 * Why not a database table: this project has no way to run schema changes from code. The
 * callers (lib/db/messages.ts, lib/ops/limits.ts) hide this choice, so moving either to a
 * table later is a change to one file.
 */
const BUCKET = "site-private";
let ready: Promise<void> | null = null;

function ensureBucket(): Promise<void> {
  ready ??= (async () => {
    const admin = createAdminClient();
    const { error } = await admin.storage.createBucket(BUCKET, { public: false });
    if (error && !/exist/i.test(error.message)) { ready = null; throw new Error(error.message); }
  })();
  return ready;
}

/** A name that sorts by time: 20261230T071530123Z_ab12cd. */
export function stampName(at = new Date()): string {
  return `${at.toISOString().replace(/[-:.]/g, "")}_${Math.random().toString(36).slice(2, 8)}`;
}

/** The time encoded in a stampName (or null). */
export function stampTime(name: string): string | null {
  const m = name.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(\d{3})Z/);
  return m ? `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}.${m[7]}Z` : null;
}

export async function putJson(path: string, value: unknown): Promise<void> {
  await ensureBucket();
  const { error } = await createAdminClient().storage.from(BUCKET)
    .upload(path, JSON.stringify(value), { contentType: "application/json", upsert: false });
  if (error) throw new Error(error.message);
}

export async function getJson<T>(path: string): Promise<T | null> {
  await ensureBucket();
  const { data, error } = await createAdminClient().storage.from(BUCKET).download(path);
  if (error || !data) return null;
  try { return JSON.parse(await data.text()) as T; } catch { return null; }
}

/** File names directly under a folder, newest first (names are time-sortable). */
export async function listNames(folder: string, limit = 100): Promise<string[]> {
  await ensureBucket();
  const { data, error } = await createAdminClient().storage.from(BUCKET)
    .list(folder, { limit, sortBy: { column: "name", order: "desc" } });
  if (error) throw new Error(error.message);
  return (data ?? []).filter((f) => f.id).map((f) => f.name);
}

export async function removePaths(paths: string[]): Promise<void> {
  if (!paths.length) return;
  await ensureBucket();
  await createAdminClient().storage.from(BUCKET).remove(paths);
}
