import "server-only";
import { sendAlert } from "@/lib/ops/alert";
import type { HostingProvider } from "@/lib/hosting/types";
import { DomainProviderError, type DomainProvider } from "./types";
import {
  audit, claimDueJobs, enqueueJob, finishJob, getDomain, retryJob, stopJob, updateDomain,
  type DomainRow, type JobRow,
} from "./store";

/* =========================================================================
   Getting a paid-for domain working, one small step at a time:

     register ─► records ─► attach ─► verify ─► ACTIVE
         └─ cannot be registered ─► refund (the customer's money goes back)

   Every step is a row in provisioning_jobs. A step either finishes and queues
   the next one, is retried later (registrar or network trouble), or stops and
   raises an alarm. Nothing here is ever run twice for the same domain: the
   registrar gets the job's own key, and each job is claimed before it runs.
   ========================================================================= */

/** Seconds to wait before attempt 2, 3, 4 … of a step that failed for a temporary reason. */
const BACKOFF = [30, 120, 600, 1800, 3600, 7200];
/** How long DNS and the certificate may take before a person is told. */
const VERIFY_EVERY_SECONDS = 60;
const VERIFY_GIVE_UP_AFTER = 180; // attempts: about three hours

export interface ProvisionDeps {
  registrar: DomainProvider;
  hosting: HostingProvider;
  /** Give the customer's payment back for this domain. Returns a short reference. */
  refundPayment(domain: DomainRow): Promise<string>;
}

type Outcome = { next?: { step: JobRow["step"]; delay?: number }; note?: string };

async function register(d: DomainRow, job: JobRow, deps: ProvisionDeps): Promise<Outcome> {
  if (d.provider_ref.orderId) return { next: { step: "records" } }; // already registered on an earlier attempt
  if (!d.registrant) throw new DomainProviderError("No owner details were given.", "rejected");
  await updateDomain(d.id, { status: "registering" });
  // Check once more that the name is free and costs what was quoted, in the same moment we buy it.
  const [q] = await deps.registrar.quote([d.name]);
  if (!q?.available || q.premium || q.registerCost == null) throw new DomainProviderError("The name was taken before it could be registered.", "unavailable");
  const quoted = d.provider_ref.quotedCost ?? q.registerCost;
  if (q.registerCost > quoted + 0.005) throw new DomainProviderError(`The registrar's price rose from ${quoted} to ${q.registerCost}.`, "price_changed");
  const reg = await deps.registrar.register(d.name, d.registrant, { key: job.idempotency_key, expectedCost: q.registerCost });
  await updateDomain(d.id, {
    status: "configuring", registered_at: new Date().toISOString(), expires_at: reg.expiresAt,
    provider_ref: { ...d.provider_ref, orderId: reg.providerOrderId, cost: reg.providerCost },
  });
  await audit("system", "domain.registered", `domain:${d.name}`, { provider: deps.registrar.id, order: reg.providerOrderId, expires: reg.expiresAt });
  return { next: { step: "records" } };
}

async function records(d: DomainRow, _job: JobRow, deps: ProvisionDeps): Promise<Outcome> {
  await deps.registrar.setWebRecords(d.name, deps.hosting.target);
  return { next: { step: "attach" } };
}

async function attach(d: DomainRow, _job: JobRow, deps: ProvisionDeps): Promise<Outcome> {
  await deps.hosting.addDomain(d.name);
  return { next: { step: "verify", delay: 20 } };
}

async function verify(d: DomainRow, job: JobRow, deps: ProvisionDeps): Promise<Outcome> {
  const host = await deps.hosting.domainStatus(d.name);
  const state = await deps.registrar.state(d.name).catch(() => null);
  const verification = state
    ? { verified: state.registrantVerified, verificationId: state.verificationId, checkedAt: new Date().toISOString() }
    : d.verification;
  const host_state = { ...host, checkedAt: new Date().toISOString() };
  if (host.connected && host.secure) {
    // Live. If the owner still has to confirm their email, the domain works but needs their action.
    await updateDomain(d.id, { status: verification.verified === false ? "action_needed" : "active", host_state, verification });
    await audit("system", "domain.live", `domain:${d.name}`, { attempts: job.attempts });
    return {};
  }
  await updateDomain(d.id, { host_state, verification });
  if (job.attempts >= VERIFY_GIVE_UP_AFTER) throw new DomainProviderError(`Still not connected after ${job.attempts} checks: ${host.detail ?? "unknown"}`, "rejected");
  throw new DomainProviderError(host.detail ?? "waiting for DNS and the certificate", "temporary");
}

async function refund(d: DomainRow, job: JobRow, deps: ProvisionDeps): Promise<Outcome> {
  let registrarRefund: number | undefined;
  if (d.provider_ref.orderId && d.provider_ref.refunded == null) {
    // The name was bought but could not be finished: hand it back to the registrar where its rules allow.
    registrarRefund = (await deps.registrar.refund(d.provider_ref.orderId, `${job.idempotency_key}:registrar`)).refunded;
    await updateDomain(d.id, { provider_ref: { ...d.provider_ref, refunded: registrarRefund } });
  }
  const ref = await deps.refundPayment(d);
  await updateDomain(d.id, { status: "failed" });
  await audit("system", "domain.refunded", `domain:${d.name}`, { payment: ref, registrarRefund });
  return {};
}

const STEPS = { register, records, attach, verify, refund } as const;

async function runJob(job: JobRow, deps: ProvisionDeps): Promise<void> {
  const d = await getDomain(job.domain_id);
  if (!d) return stopJob(job.id, "failed", "The domain record no longer exists.");
  try {
    const out = await STEPS[job.step](d, job, deps);
    await finishJob(job.id, out.note ?? null);
    if (out.next) await enqueueJob(d.id, out.next.step, out.next.delay ?? 0);
  } catch (e) {
    const err = e instanceof DomainProviderError ? e : new DomainProviderError(e instanceof Error ? e.message : String(e), "temporary");
    const waiting = job.step === "verify";
    if (err.retryable && job.attempts < (waiting ? VERIFY_GIVE_UP_AFTER : BACKOFF.length + 1)) {
      return retryJob(job.id, err.message, waiting ? VERIFY_EVERY_SECONDS : BACKOFF[Math.min(job.attempts - 1, BACKOFF.length - 1)]);
    }
    if (job.step === "register" && !err.retryable) {
      // The name cannot be had. This is an expected ending: give the money back.
      await stopJob(job.id, "failed", err.message);
      await audit("system", "domain.register_failed", `domain:${d.name}`, { reason: err.kind, message: err.message });
      await enqueueJob(d.id, "refund");
      return;
    }
    // Anything else that will not fix itself needs a person.
    await stopJob(job.id, "dead", err.message);
    await updateDomain(d.id, { status: job.step === "refund" ? "failed" : "action_needed" });
    await audit("system", "domain.step_stuck", `domain:${d.name}`, { step: job.step, message: err.message });
    await sendAlert(`domain:${job.step}`, `Website alert: a domain is stuck at "${job.step}"`, `${d.name}: ${err.message}`);
  }
}

/**
 * Work through the jobs that are due. Called right after a payment is confirmed (for that
 * one domain, so the customer is not kept waiting) and by the timer (for everything else).
 * Follows a domain through consecutive steps while they keep succeeding.
 */
export async function runDueJobs(deps: ProvisionDeps, opts: { domainId?: string; maxJobs?: number } = {}): Promise<number> {
  let ran = 0;
  const max = opts.maxJobs ?? 20;
  while (ran < max) {
    const jobs = await claimDueJobs(Math.min(5, max - ran), opts.domainId);
    if (!jobs.length) break;
    for (const job of jobs) { await runJob(job, deps); ran++; }
  }
  return ran;
}
