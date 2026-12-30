import "server-only";
import type { HostedDomainStatus, HostingProvider, HostTarget } from "./types";

/* =========================================================================
   Vercel as the host of customer domains (REST API, read from vercel.com/docs
   on 30 Dec 2026). Every customer domain is attached to the ONE Start50
   project; the app then decides which site to show from the host name.

   Needs: VERCEL_API_TOKEN (a token allowed to manage this project's domains),
   VERCEL_PLATFORM_PROJECT_ID and VERCEL_TEAM_ID.
   ========================================================================= */

const API = "https://api.vercel.com";
/** Vercel's long-standing general-purpose values, used when it gives no domain-specific ones. */
const FALLBACK: HostTarget = { apexA: "76.76.21.21", wwwCname: "cname.vercel-dns.com" };

export class HostingError extends Error {
  constructor(message: string, readonly status: number, readonly code?: string) { super(message); }
}

export function hostingConfigured(): boolean {
  return !!process.env.VERCEL_API_TOKEN && !!process.env.VERCEL_PLATFORM_PROJECT_ID && !!process.env.VERCEL_TEAM_ID;
}

async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  if (!hostingConfigured()) throw new HostingError("Hosting is not configured.", 0);
  const sep = path.includes("?") ? "&" : "?";
  const res = await fetch(`${API}${path}${sep}teamId=${encodeURIComponent(process.env.VERCEL_TEAM_ID!)}`, {
    method,
    headers: { Authorization: `Bearer ${process.env.VERCEL_API_TOKEN}`, ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(20_000),
    cache: "no-store",
  });
  const json = (await res.json().catch(() => ({}))) as { error?: { code?: string; message?: string } } & T;
  if (!res.ok) throw new HostingError(json.error?.message ?? `HTTP ${res.status}`, res.status, json.error?.code);
  return json;
}

const project = () => encodeURIComponent(process.env.VERCEL_PLATFORM_PROJECT_ID!);

type ProjectDomain = { name: string; verified: boolean; verification?: { type: string; domain: string; value: string; reason: string }[] };
type DomainConfig = {
  misconfigured: boolean;
  recommendedIPv4?: { rank: number; value: string[] }[];
  recommendedCNAME?: { rank: number; value: string }[];
};

async function add(name: string, redirectTo?: string): Promise<void> {
  try {
    await call<ProjectDomain>("POST", `/v10/projects/${project()}/domains`, redirectTo ? { name, redirect: redirectTo, redirectStatusCode: 308 } : { name });
  } catch (e) {
    // Already on this project: nothing to do. On someone else's: a real problem, surfaced as is.
    const err = e as HostingError;
    const existing = err.status === 409 || err.status === 400
      ? await call<ProjectDomain>("GET", `/v9/projects/${project()}/domains/${encodeURIComponent(name)}`).catch(() => null)
      : null;
    if (!existing) throw e;
  }
}

/** True when the name answers over a valid HTTPS connection and reaches this app. */
async function servesOurApp(name: string): Promise<boolean> {
  try {
    const res = await fetch(`https://${name}/api/health`, { signal: AbortSignal.timeout(8000), cache: "no-store", redirect: "manual" });
    return res.ok && ((await res.json().catch(() => ({}))) as { ok?: boolean }).ok === true;
  } catch {
    return false; // no DNS yet, no certificate yet, or not our app
  }
}

export const vercelHosting: HostingProvider = {
  id: "vercel",

  async target(name) {
    try {
      const cfg = await call<DomainConfig>("GET", `/v6/domains/${encodeURIComponent(name)}/config?projectIdOrName=${project()}`);
      const ip = [...(cfg.recommendedIPv4 ?? [])].sort((a, b) => a.rank - b.rank)[0]?.value?.[0];
      const cname = [...(cfg.recommendedCNAME ?? [])].sort((a, b) => a.rank - b.rank)[0]?.value;
      return { apexA: ip ?? FALLBACK.apexA, wwwCname: (cname ?? FALLBACK.wwwCname).replace(/\.$/, "") };
    } catch {
      return FALLBACK;
    }
  },

  async addDomain(name) {
    await add(name);
    await add(`www.${name}`, name); // www sends visitors to the bare domain
  },

  async domainStatus(name): Promise<HostedDomainStatus> {
    const d = await call<ProjectDomain>("GET", `/v9/projects/${project()}/domains/${encodeURIComponent(name)}`);
    if (!d.verified) {
      // Vercel asks for proof only when the name is already in use on another Vercel account.
      const v = await call<ProjectDomain>("POST", `/v9/projects/${project()}/domains/${encodeURIComponent(name)}/verify`).catch(() => d);
      if (!v.verified) return { connected: false, secure: false, detail: d.verification?.[0]?.reason ?? "The host is waiting for proof that the domain is yours." };
    }
    const cfg = await call<DomainConfig>("GET", `/v6/domains/${encodeURIComponent(name)}/config?projectIdOrName=${project()}`);
    if (cfg.misconfigured) return { connected: false, secure: false, detail: "DNS does not point at the website yet." };
    const secure = await servesOurApp(name);
    return { connected: true, secure, detail: secure ? undefined : "The secure certificate is still being issued." };
  },

  async removeDomain(name) {
    for (const n of [`www.${name}`, name]) {
      await call("DELETE", `/v9/projects/${project()}/domains/${encodeURIComponent(n)}`).catch((e: HostingError) => { if (e.status !== 404) throw e; });
    }
  },
};
