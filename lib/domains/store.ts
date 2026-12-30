import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import type { RegistrantContact } from "./types";

/* Database access for domains and their provisioning jobs. Server only. */

export type DomainStatus = "pending" | "registering" | "configuring" | "active" | "action_needed" | "failed" | "expired" | "released";
export type JobStep = "register" | "records" | "attach" | "verify" | "refund";
export type JobStatus = "queued" | "running" | "done" | "failed" | "dead";

export interface DomainRow {
  id: string;
  name: string;
  site_id: string | null;
  user_id: string | null;
  order_id: string | null;
  source: "registered" | "connected";
  provider: string | null;
  status: DomainStatus;
  registrant: RegistrantContact | null;
  registered_at: string | null;
  expires_at: string | null;
  price_cents: number | null;
  renewal_price_cents: number | null;
  provider_ref: { quotedCost?: number; orderId?: string; cost?: number; refunded?: number };
  host_state: { connected?: boolean; secure?: boolean; detail?: string; checkedAt?: string };
  verification: { verified?: boolean; verificationId?: string | null; checkedAt?: string };
  created_at: string;
}

export interface JobRow {
  id: string;
  domain_id: string;
  step: JobStep;
  status: JobStatus;
  idempotency_key: string;
  attempts: number;
  run_after: string;
  last_error: string | null;
}

const db = () => createAdminClient();

export async function insertDomain(row: Partial<DomainRow> & { name: string }): Promise<DomainRow> {
  const { data, error } = await db().from("domains").insert(row).select("*").single();
  if (error) throw new Error(error.code === "23505" ? "That domain is already being set up." : error.message);
  return data as DomainRow;
}

export async function getDomain(id: string): Promise<DomainRow | null> {
  const { data } = await db().from("domains").select("*").eq("id", id).maybeSingle();
  return (data as DomainRow | null) ?? null;
}

export async function getDomainByName(name: string): Promise<DomainRow | null> {
  const { data } = await db().from("domains").select("*").eq("name", name).maybeSingle();
  return (data as DomainRow | null) ?? null;
}

export async function updateDomain(id: string, patch: Partial<DomainRow>): Promise<void> {
  const { error } = await db().from("domains").update({ ...patch, updated_at: new Date().toISOString() }).eq("id", id);
  if (error) throw new Error(error.message);
}

/**
 * Queue one step for a domain. The key is unique in the database, so queuing the same step
 * twice (a repeated webhook, a retry) is a harmless no-op.
 */
export async function enqueueJob(domainId: string, step: JobStep, delaySeconds = 0): Promise<void> {
  const { error } = await db().from("provisioning_jobs").insert({
    domain_id: domainId, step, idempotency_key: `${step}:${domainId}`,
    run_after: new Date(Date.now() + delaySeconds * 1000).toISOString(),
  });
  if (error && error.code !== "23505") throw new Error(error.message);
}

/**
 * Take the jobs that are due. Each is claimed with a conditional update, so two runners
 * (the webhook and the timer) can never both work on the same job. A job whose runner died
 * is picked up again once its lock runs out.
 */
export async function claimDueJobs(limit = 10, onlyDomainId?: string): Promise<JobRow[]> {
  const now = new Date().toISOString();
  let q = db().from("provisioning_jobs").select("*")
    .or(`and(status.eq.queued,run_after.lte.${now}),and(status.eq.running,locked_until.lt.${now})`)
    .order("run_after", { ascending: true }).limit(limit);
  if (onlyDomainId) q = q.eq("domain_id", onlyDomainId);
  const { data: due } = await q;
  const claimed: JobRow[] = [];
  for (const job of (due ?? []) as (JobRow & { locked_until: string | null })[]) {
    const { data } = await db().from("provisioning_jobs")
      .update({ status: "running", locked_until: new Date(Date.now() + 120_000).toISOString(), attempts: job.attempts + 1, updated_at: now })
      .eq("id", job.id).eq("status", job.status).eq("attempts", job.attempts).select("*");
    if (data?.length) claimed.push(data[0] as JobRow);
  }
  return claimed;
}

export async function finishJob(id: string, result: unknown = null): Promise<void> {
  await db().from("provisioning_jobs").update({ status: "done", locked_until: null, result, last_error: null, updated_at: new Date().toISOString() }).eq("id", id);
}

/** Try the job again later. */
export async function retryJob(id: string, error: string, delaySeconds: number): Promise<void> {
  await db().from("provisioning_jobs").update({
    status: "queued", locked_until: null, last_error: error.slice(0, 500),
    run_after: new Date(Date.now() + delaySeconds * 1000).toISOString(), updated_at: new Date().toISOString(),
  }).eq("id", id);
}

/** Stop trying. "failed" = ended as expected (for example the name was taken); "dead" = gave up and needs a person. */
export async function stopJob(id: string, status: "failed" | "dead", error: string): Promise<void> {
  await db().from("provisioning_jobs").update({ status, locked_until: null, last_error: error.slice(0, 500), updated_at: new Date().toISOString() }).eq("id", id);
}

export async function jobsFor(domainId: string): Promise<JobRow[]> {
  const { data } = await db().from("provisioning_jobs").select("*").eq("domain_id", domainId).order("created_at", { ascending: true });
  return (data ?? []) as JobRow[];
}

/** Record who did what. Never throws: an audit failure must not break the action it describes. */
export async function audit(actor: string, action: string, subject: string, detail: Record<string, unknown> = {}): Promise<void> {
  try { await db().from("audit_events").insert({ actor, action, subject, detail }); } catch { /* logged by the caller's own errors */ }
}

/** What the dashboard shows for one domain. No registrar details, costs or owner address. */
export interface DomainView {
  id: string;
  name: string;
  siteId: string | null;
  status: DomainStatus;
  expiresAt: string | null;
  renewalUsd: number | null;
  /** The owner still has to confirm their email (registry rule). */
  needsConfirmation: boolean;
  /** A practice registration made while the registrar is in its test system. */
  practice: boolean;
  detail: string | null;
}

export async function listDomainsForUser(userId: string): Promise<DomainView[]> {
  const { data } = await db().from("domains").select("*").eq("user_id", userId).neq("status", "pending").order("created_at", { ascending: false }).limit(50);
  return ((data ?? []) as DomainRow[]).map((d) => ({
    id: d.id, name: d.name, siteId: d.site_id, status: d.status, expiresAt: d.expires_at,
    renewalUsd: d.renewal_price_cents != null ? d.renewal_price_cents / 100 : null,
    needsConfirmation: d.verification.verified === false,
    practice: /practice registration/i.test(d.host_state.detail ?? ""),
    detail: d.host_state.detail ?? null,
  }));
}

/** The live domain (if any) that serves this site, and the site a host name belongs to. */
export async function siteIdForHost(host: string): Promise<string | null> {
  const { data } = await db().from("domains").select("site_id,status").eq("name", host).maybeSingle();
  const d = data as { site_id: string | null; status: DomainStatus } | null;
  return d && d.site_id && ["active", "action_needed", "configuring"].includes(d.status) ? d.site_id : null;
}

/* ---- Serving a website on its owner's domain ---- */

/** A host as a visitor's browser sends it, reduced to the stored form: lowercase, no port, no "www.". */
export function normalizeHost(raw: string): string | null {
  const host = decodeURIComponent(raw).trim().toLowerCase().replace(/:\d+$/, "").replace(/\.$/, "").replace(/^www\./, "");
  return /^(?=.{4,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(host) ? host : null;
}

/** The public slug of the website a domain serves, or null when the domain is not one of ours. */
export async function slugForHost(rawHost: string): Promise<string | null> {
  const host = normalizeHost(rawHost);
  if (!host) return null;
  const siteId = await siteIdForHost(host);
  if (!siteId) return null;
  const { data } = await db().from("sites").select("slug:data->>publicSlug").eq("id", siteId).maybeSingle();
  return (data as { slug: string | null } | null)?.slug ?? null;
}

/**
 * The domains a website is really being served on (connected at the host, not merely bought
 * or practised). The first one is the site's main address for search engines.
 */
export async function liveDomainsForSlug(slug: string): Promise<string[]> {
  const { data: site } = await db().from("sites").select("id").eq("data->>publicSlug", slug).limit(1).maybeSingle();
  if (!site) return [];
  const { data } = await db().from("domains").select("name,status,host_state,created_at")
    .eq("site_id", (site as { id: string }).id).in("status", ["active", "action_needed"]).order("created_at");
  return ((data ?? []) as Pick<DomainRow, "name" | "host_state">[]).filter((d) => d.host_state?.connected === true).map((d) => d.name);
}
