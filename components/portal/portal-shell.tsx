"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard, Globe, Pencil, Server, Plus,
  Receipt, RefreshCw, LifeBuoy, Settings, LogOut, ArrowUpRight,
  Lock, CheckCircle2, Clock, AlertTriangle, Mail, Trash2,
} from "lucide-react";
import { openInbox, removeMessage } from "@/lib/portal/message-actions";
import { DomainsPanel } from "@/components/portal/domains-panel";
import type { DomainView } from "@/lib/domains/store";
import type { SiteMessage } from "@/lib/db/messages";
import { startFeatureCheckout } from "@/lib/portal/feature-actions";
import {
  FEATURES, HOSTING_GRACE_DAYS, HOSTING_YEARLY_USD, CONTENT_KEPT_DAYS, EDIT_PACK_SIZE, FREE_EDITS_PER_DAY,
  priceLabel, type Feature, type FeatureGroup, type SiteAccess,
} from "@/lib/portal/features";
import { createClient } from "@/lib/supabase/client";
import type { Order } from "@/lib/checkout/types";
import type { GeneratedSite } from "@/lib/generator/site-schema";

type SiteSummary = {
  id: string;
  business_name: string | null;
  status: string;
  order_id: string | null;
  data?: { publicSlug?: string };
};

type TabKey =
  | "overview" | "websites" | "edit" | "messages" | "domains"
  | "features" | "orders" | "hosting" | "support" | "account";

const TABS: { key: TabKey; label: string; icon: typeof Globe }[] = [
  { key: "overview", label: "My Business", icon: LayoutDashboard },
  { key: "websites", label: "My Websites", icon: Globe },
  { key: "edit", label: "Edit Website", icon: Pencil },
  { key: "messages", label: "Messages", icon: Mail },
  { key: "domains", label: "My Domains", icon: Server },
  { key: "features", label: "Add Features", icon: Plus },
  { key: "orders", label: "Orders & Payments", icon: Receipt },
  { key: "hosting", label: "Hosting & Renewals", icon: RefreshCw },
  { key: "support", label: "Support", icon: LifeBuoy },
  { key: "account", label: "Account Settings", icon: Settings },
];

const SOON: Partial<Record<TabKey, string>> = {
  domains: "Domain search is not available right now. Please try again a little later.",
  support: "Press the Help button at the bottom right for instant answers about your website, hosting and account. For a person, email support@start50.co.",
};

// Fixed locale and time zone so the server and the browser print the same text.
const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

type Props = {
  email: string;
  orders: Order[];
  sites: SiteSummary[];
  /** What each live site has paid for (decided on the server). */
  access: SiteAccess[];
  /** The customer's domains, and whether domain buying is switched on. */
  domains: DomainView[];
  domainsOn: boolean;
  domainsSandbox: boolean;
  /** Contact-form messages per live site. */
  inbox: Record<string, { total: number; unread: number }>;
  /** Features unlocked by a payment confirmed on this page load. */
  unlocked: string[];
  returnedFromCheckout: boolean;
  initialTab?: string;
};

export function PortalShell({ email, orders, sites, access, inbox, domains, domainsOn, domainsSandbox, unlocked, returnedFromCheckout, initialTab }: Props) {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>(
    TABS.some((t) => t.key === initialTab) ? (initialTab as TabKey) : returnedFromCheckout ? "features" : "overview",
  );
  const liveSites = sites.filter((s) => access.some((a) => a.siteId === s.id));
  const [siteId, setSiteId] = useState<string | null>(liveSites[0]?.id ?? null);
  const current = access.find((a) => a.siteId === siteId) ?? null;
  const [buying, setBuying] = useState<string | null>(null);
  const [buyError, setBuyError] = useState<string | null>(null);
  // Messages are opened only when the owner looks at them.
  const [messages, setMessages] = useState<{ siteId: string; list: SiteMessage[] } | null>(null);
  const [inboxError, setInboxError] = useState<string | null>(null);
  const [seen, setSeen] = useState<Set<string>>(new Set());
  const unreadOf = (id: string) => (seen.has(id) ? 0 : inbox[id]?.unread ?? 0);
  const unreadTotal = Object.keys(inbox).reduce((n, id) => n + unreadOf(id), 0);
  useEffect(() => {
    if (tab !== "messages" || !siteId || messages?.siteId === siteId) return;
    let stale = false;
    setInboxError(null);
    openInbox(siteId).then((res) => {
      if (stale) return;
      if (!res.ok) return setInboxError(res.error);
      setMessages({ siteId, list: res.messages });
      setSeen((s) => new Set(s).add(siteId));
    }).catch(() => { if (!stale) setInboxError("Could not load your messages. Please refresh the page."); });
    return () => { stale = true; };
  }, [tab, siteId, messages?.siteId]);
  async function dropMessage(id: string) {
    if (!messages) return;
    setMessages({ siteId: messages.siteId, list: messages.list.filter((m) => m.id !== id) });
    await removeMessage(messages.siteId, id);
  }

  const needsRenewal = access.filter((a) => a.hosting.state === "grace" || a.hosting.state === "offline");

  // The address carries the checkout reference only for the return trip.
  useEffect(() => {
    if (returnedFromCheckout) window.history.replaceState({}, "", "/portal");
  }, [returnedFromCheckout]);

  async function buy(featureKey: string, forSite: string) {
    setBuyError(null);
    setBuying(`${forSite}:${featureKey}`);
    const res = await startFeatureCheckout(featureKey, forSite);
    if (res.ok) { window.location.href = res.url; return; }
    setBuying(null);
    setBuyError(res.error);
  }
  const [draft, setDraft] = useState<{ site: GeneratedSite } | null>(null);
  // Arriving from the account-claim link: greet the new owner and, if they came in through
  // the emailed link (no password yet), let them set one.
  const [claimed, setClaimed] = useState(false);
  const [needPw, setNeedPw] = useState(false);
  const [pw, setPw] = useState("");
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if (p.get("claimed") === "1") {
      setClaimed(true);
      setNeedPw(p.get("setpw") === "1");
      setTab("websites");
      window.history.replaceState({}, "", "/portal");
    }
  }, []);

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    if (pw.length < 10) return setPwMsg({ ok: false, text: "Use at least 10 characters." });
    const { error } = await createClient().auth.updateUser({ password: pw });
    if (error) return setPwMsg({ ok: false, text: error.message });
    setPw("");
    setNeedPw(false);
    setPwMsg({ ok: true, text: "Password saved. You can now sign in with your email and password." });
  }

  useEffect(() => {
    try {
      const raw = localStorage.getItem("start50:build");
      if (raw) setDraft(JSON.parse(raw));
    } catch { /* ignore */ }
  }, []);

  async function signOut() {
    await createClient().auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Top bar */}
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link href="/" className="flex items-center gap-2">
            <img src="/img/logo.png" alt="Start50" className="h-7 w-auto" />
            <span className="font-bold text-navy">Start50</span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-neutral-500 sm:inline">{email}</span>
            <button onClick={signOut} className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 px-3 py-1.5 text-sm font-semibold text-navy hover:bg-neutral-50">
              <LogOut className="size-4" /> Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 md:grid-cols-[220px_1fr]">
        {/* Sidebar */}
        <nav className="h-max rounded-2xl border bg-white p-2">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium transition ${
                  active ? "bg-navy text-white" : "text-neutral-700 hover:bg-neutral-100"
                }`}
              >
                <Icon className="size-4 shrink-0" /> {t.label}
                {t.key === "messages" && unreadTotal > 0 && (
                  <span className="ml-auto rounded-full bg-gold px-1.5 text-[11px] font-bold text-navy">{unreadTotal}</span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Content */}
        <main className="min-w-0">
          {claimed && (
            <div className="mb-4 rounded-2xl border border-emerald-300 bg-emerald-50 p-5">
              <p className="font-semibold text-emerald-900">Welcome — your website is now in your account.</p>
              <p className="mt-1 text-sm text-emerald-800">Open it, edit it or add features from here any time.</p>
              {needPw && (
                <form onSubmit={savePassword} className="mt-3 flex flex-wrap items-center gap-2">
                  <input
                    type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)}
                    placeholder="Set a password (10+ characters)"
                    className="min-w-0 flex-1 rounded-lg border border-emerald-300 bg-white px-3 py-2 text-sm"
                  />
                  <button type="submit" className="rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-white">Save password</button>
                </form>
              )}
              {pwMsg && <p className={`mt-2 text-sm ${pwMsg.ok ? "text-emerald-800" : "text-red-600"}`}>{pwMsg.text}</p>}
            </div>
          )}
          {unlocked.length > 0 && (
            <div className="mb-4 rounded-2xl border border-emerald-300 bg-emerald-50 p-5">
              <p className="font-semibold text-emerald-900">Payment received. Unlocked: {unlocked.join(", ")}.</p>
              <p className="mt-1 text-sm text-emerald-800">It is ready to use now.</p>
            </div>
          )}
          {returnedFromCheckout && unlocked.length === 0 && (
            <div className="mb-4 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-900">
              We have not received confirmation of your payment yet. If you paid, refresh this page in a minute; nothing is charged twice.
            </div>
          )}
          {needsRenewal.length > 0 && (
            <div className="mb-4 rounded-2xl border border-red-300 bg-red-50 p-5">
              <p className="font-semibold text-red-900">Hosting renewal needed</p>
              <p className="mt-1 text-sm text-red-800">
                {needsRenewal.length === 1 ? "One of your websites is" : "Some of your websites are"} past the hosting renewal date.
              </p>
              <button onClick={() => setTab("hosting")} className="mt-3 rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-white">See hosting</button>
            </div>
          )}
          {tab === "overview" && (
            <Panel title="My Business">
              <p className="text-sm text-neutral-600">Welcome back. Here&apos;s a snapshot of your Start50 account.</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <Stat label="Websites" value={String(sites.length + (draft ? 1 : 0))} />
                <Stat label="Orders" value={String(orders.length)} />
                <Stat label="Open tickets" value="0" />
              </div>
              <div className="mt-5 rounded-xl border border-dashed border-neutral-300 p-4">
                <p className="text-sm font-semibold text-navy">Start a new website</p>
                <p className="mt-0.5 text-xs text-neutral-500">Describe your idea and we&apos;ll build it in minutes.</p>
                <Link href="/build" className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-gold px-4 py-2 text-sm font-bold text-navy">
                  Build a website <ArrowUpRight className="size-4" />
                </Link>
              </div>
            </Panel>
          )}

          {tab === "websites" && (
            <Panel title="My Websites">
              <div className="space-y-2">
                {draft && (
                  <Card>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-navy">{draft.site.businessName}</p>
                        <p className="text-xs text-amber-600">Draft on this device — not purchased yet</p>
                      </div>
                      <Link href="/build" className="rounded-lg bg-navy px-3 py-1.5 text-xs font-semibold text-white">Open in builder</Link>
                    </div>
                  </Card>
                )}
                {sites.map((s) => (
                  <Card key={s.id}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-navy">{s.business_name ?? "Website"}</p>
                        <p className="text-xs text-neutral-500">{s.status}{s.order_id ? ` · order ${s.order_id}` : ""}</p>
                      </div>
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        {s.data?.publicSlug && (
                          <a href={`/s/${s.data.publicSlug}`} target="_blank" rel="noopener" className="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-semibold text-navy hover:bg-neutral-50">Open site ↗</a>
                        )}
                        <Link href={`/portal/edit/${s.id}`} className="rounded-lg bg-navy px-3 py-1.5 text-xs font-semibold text-white">Edit</Link>
                        {s.order_id && (
                          <Link href={`/orders/${s.order_id}`} className="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-semibold text-navy hover:bg-neutral-50">Order</Link>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
                {!draft && sites.length === 0 && <Empty label="No websites yet." cta />}
              </div>
            </Panel>
          )}

          {tab === "edit" && (
            <Panel title="Edit Website">
              <p className="text-sm text-neutral-600">Refine your site by chatting with the builder — change copy, add pages, switch the look. Changes go live when you publish.</p>
              {sites.length > 0 ? (
                <div className="mt-4 space-y-2">
                  {sites.map((s) => (
                    <Link key={s.id} href={`/portal/edit/${s.id}`} className="flex items-center justify-between rounded-lg border border-neutral-200 bg-white px-4 py-3 text-sm font-semibold text-navy hover:bg-neutral-50">
                      {s.business_name ?? "Website"} <ArrowUpRight className="size-4" />
                    </Link>
                  ))}
                </div>
              ) : (
                <Link href="/build" className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-gold px-4 py-2 text-sm font-bold text-navy">Open the builder <ArrowUpRight className="size-4" /></Link>
              )}
            </Panel>
          )}

          {tab === "features" && (
            <Panel title="Add Features">
              {!current ? (
                <Empty label="Features are added to a live website. Build one first." cta />
              ) : (
                <>
                  <p className="text-sm text-neutral-600">
                    Everything Start50 offers is shown here. Locked features unlock the moment you pay. Prices are in US dollars; local tax may be added at checkout. Nothing renews or is charged without you paying for it yourself.
                  </p>
                  {liveSites.length > 1 && (
                    <label className="mt-4 block text-sm">
                      <span className="font-semibold text-navy">Website</span>
                      <select value={siteId ?? ""} onChange={(e) => setSiteId(e.target.value)} className="mt-1 block w-full max-w-sm rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm">
                        {liveSites.map((s) => <option key={s.id} value={s.id}>{s.business_name ?? "Website"}</option>)}
                      </select>
                    </label>
                  )}
                  {buyError && <p role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{buyError}</p>}
                  {GROUPS.map((group) => (
                    <div key={group} className="mt-6">
                      <h2 className="text-xs font-bold uppercase tracking-wide text-neutral-500">{group}</h2>
                      <div className="mt-2 grid gap-3 sm:grid-cols-2">
                        {FEATURES.filter((f) => f.group === group).map((f) => (
                          <FeatureTile
                            key={f.key} feature={f} access={current}
                            busy={buying === `${current.siteId}:${f.key}`} disabled={buying !== null}
                            onBuy={() => buy(f.key, current.siteId)}
                            // A domain is priced per name, so its tile opens the search instead of a checkout.
                            open={f.key === "domain" && domainsOn ? { status: "Priced per name, yearly", cta: "Find a domain", go: () => setTab("domains") } : undefined}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </>
              )}
            </Panel>
          )}

          {tab === "domains" && domainsOn && (
            <Panel title="My Domains">
              <DomainsPanel
                sites={liveSites.map((s) => ({ id: s.id, name: s.business_name ?? "Website" }))}
                domains={domains} email={email} sandbox={domainsSandbox}
              />
            </Panel>
          )}

          {tab === "messages" && (
            <Panel title="Messages">
              <p className="text-sm text-neutral-600">
                What visitors send through the contact form on your website arrives here. Reply to them from your own email.
              </p>
              {liveSites.length > 1 && (
                <label className="mt-4 block text-sm">
                  <span className="font-semibold text-navy">Website</span>
                  <select value={siteId ?? ""} onChange={(e) => setSiteId(e.target.value)} className="mt-1 block w-full max-w-sm rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm">
                    {liveSites.map((s) => <option key={s.id} value={s.id}>{s.business_name ?? "Website"}{unreadOf(s.id) ? ` (${unreadOf(s.id)} new)` : ""}</option>)}
                  </select>
                </label>
              )}
              {inboxError && <p role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{inboxError}</p>}
              <div className="mt-4 space-y-2">
                {!siteId && <Empty label="Messages arrive once you have a live website." cta />}
                {siteId && !inboxError && messages?.siteId !== siteId && <p className="text-sm text-neutral-500">Loading…</p>}
                {messages?.siteId === siteId && messages.list.length === 0 && <Empty label="No messages yet. They appear here as soon as a visitor uses your contact form." />}
                {messages?.siteId === siteId && messages.list.map((m) => (
                  <Card key={m.id}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold text-navy">{m.name} <a href={`mailto:${m.email}`} className="ml-1 text-sm font-normal text-violet hover:underline">{m.email}</a></p>
                        <p className="text-xs text-neutral-500">{fmtDate(m.at)}{m.page && m.page !== "/" ? ` · from ${m.page}` : ""}</p>
                      </div>
                      <button onClick={() => dropMessage(m.id)} aria-label="Delete message" className="shrink-0 rounded-lg border border-neutral-200 p-1.5 text-neutral-500 hover:bg-neutral-50"><Trash2 className="size-4" /></button>
                    </div>
                    <p className="mt-2 whitespace-pre-wrap break-words text-sm text-neutral-700">{m.message}</p>
                  </Card>
                ))}
              </div>
            </Panel>
          )}

          {tab === "hosting" && (
            <Panel title="Hosting & Renewals">
              <p className="text-sm text-neutral-600">
                Your first year of hosting is included with your website. After that, hosting is US${HOSTING_YEARLY_USD} a year for each website. We never charge it automatically: you renew it here.
              </p>
              {buyError && <p role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{buyError}</p>}
              <div className="mt-4 space-y-2">
                {liveSites.map((s) => {
                  const a = access.find((x) => x.siteId === s.id)!;
                  const h = a.hosting;
                  const canRenew = h.state !== "active";
                  return (
                    <Card key={s.id}>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-semibold text-navy">{s.business_name ?? "Website"}</p>
                          <p className={`text-sm ${h.state === "offline" || h.state === "grace" ? "text-red-700" : "text-neutral-600"}`}>
                            {h.state === "offline" && `Offline since ${fmtDate(h.offlineOn)}. Renew to bring it back; nothing has been deleted.`}
                            {h.state === "grace" && `Renewal was due on ${fmtDate(h.paidThrough)}. The site goes offline on ${fmtDate(h.offlineOn)}.`}
                            {(h.state === "active" || h.state === "due") && `Paid until ${fmtDate(h.paidThrough)}. Then US$${HOSTING_YEARLY_USD} a year.`}
                          </p>
                        </div>
                        {canRenew ? (
                          <button
                            onClick={() => buy("hosting", s.id)} disabled={buying !== null}
                            className="rounded-lg bg-gold px-4 py-2 text-sm font-bold text-navy disabled:opacity-50"
                          >
                            {buying === `${s.id}:hosting` ? "Opening checkout…" : `Renew for a year · US$${HOSTING_YEARLY_USD}`}
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800"><CheckCircle2 className="size-3.5" /> Active</span>
                        )}
                      </div>
                    </Card>
                  );
                })}
                {liveSites.length === 0 && <Empty label="No live websites yet." cta />}
              </div>
              <ul className="mt-5 space-y-1.5 text-xs text-neutral-500">
                <li>• You can renew from 60 days before the renewal date. A renewal adds one year to the date already paid.</li>
                <li>• If hosting is not renewed, the website stays online for {HOSTING_GRACE_DAYS} days, then goes offline. Its content is kept for {CONTENT_KEPT_DAYS} days after that, so renewing brings it straight back.</li>
                <li>• Hosting covers your website at its Start50 address. Your own domain name is separate, with its own yearly price shown before you buy it.</li>
              </ul>
            </Panel>
          )}

          {tab === "orders" && (
            <Panel title="Orders & Payments">
              {orders.length === 0 ? (
                <Empty label="No orders yet." cta />
              ) : (
                <div className="space-y-2">
                  {orders.map((o) => (
                    <Card key={o.id}>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-navy">{o.items[0]?.productName}{o.items.length > 1 ? ` +${o.items.length - 1}` : ""}</p>
                          <p className="text-xs text-neutral-500">{o.id} · {fmtDate(o.createdAt)} · {o.sandbox ? "sandbox" : "test payment"}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-navy">{chargedLabel(o)}</p>
                          {o.feature
                            ? <span className="text-xs font-semibold text-emerald-700">Paid</span>
                            : <Link href={`/orders/${o.id}`} className="text-xs font-semibold text-violet hover:underline">View</Link>}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </Panel>
          )}

          {tab === "account" && (
            <Panel title="Account Settings">
              <dl className="divide-y text-sm">
                <div className="flex justify-between py-2"><dt className="text-neutral-500">Email</dt><dd className="font-medium text-navy">{email}</dd></div>
                <div className="flex justify-between py-2"><dt className="text-neutral-500">Plan</dt><dd className="font-medium text-navy">Pay-as-you-go</dd></div>
              </dl>
              <button onClick={signOut} className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 px-4 py-2 text-sm font-semibold text-navy hover:bg-neutral-50">
                <LogOut className="size-4" /> Sign out
              </button>
            </Panel>
          )}

          {SOON[tab] && !(tab === "domains" && domainsOn) && (
            <Panel title={TABS.find((t) => t.key === tab)!.label}>
              <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50 p-6 text-center">
                <p className="text-sm font-semibold text-navy">{tab === "support" ? "Help is one click away" : tab === "domains" ? "Temporarily unavailable" : "Coming soon"}</p>
                <p className="mx-auto mt-1 max-w-sm text-xs text-neutral-500">{SOON[tab]}</p>
              </div>
            </Panel>
          )}
        </main>
      </div>
    </div>
  );
}

/** What the customer actually paid: Stripe's figure (local currency, tax included) when known. */
function chargedLabel(o: Order): string {
  const c = o.feature?.charged;
  if (c?.amount != null && c.currency) return `${c.currency.toUpperCase()} ${(c.amount / 100).toFixed(2)}`;
  return "$" + o.dueToday;
}

const GROUPS: FeatureGroup[] = ["Your website", "Domain and email", "Sell and grow", "Business setup"];

type TileState = "active" | "locked" | "soon" | "action" | "available";

/** What one tile shows for this site: its state, a status line, and whether it can be bought now. */
function tileFor(f: Feature, a: SiteAccess): { state: TileState; status: string; cta?: string } {
  if (f.availability === "soon") return { state: "soon", status: "Coming soon" };
  const price = priceLabel(f);
  switch (f.key) {
    case "hosting": {
      const h = a.hosting;
      if (h.state === "offline") return { state: "action", status: `Offline since ${fmtDate(h.offlineOn)}`, cta: `Renew · US$${f.price}` };
      if (h.state === "grace") return { state: "action", status: `Goes offline on ${fmtDate(h.offlineOn)}`, cta: `Renew · US$${f.price}` };
      if (h.state === "due") return { state: "active", status: `Paid until ${fmtDate(h.paidThrough)}`, cta: `Renew early · US$${f.price}` };
      return { state: "active", status: `Paid until ${fmtDate(h.paidThrough)}, then ${price}` };
    }
    case "ai-edits":
      return a.editCredits.left > 0
        ? { state: "active", status: `${a.editCredits.left} extra edits left`, cta: `Add ${EDIT_PACK_SIZE} more · US$${f.price}` }
        : { state: "locked", status: price, cta: `Unlock · US$${f.price}` };
    case "premium-photos":
      return a.premiumRuns.left > 0
        ? { state: "active", status: "Ready: open the editor and ask for premium photos" }
        : { state: "locked", status: price, cta: `Unlock · US$${f.price}` };
    case "extra-page":
      return a.extraPage || a.maxPages >= 6
        ? { state: "active", status: "Unlocked: add the page in the editor" }
        : { state: "locked", status: price, cta: `Unlock · US$${f.price}` };
    default:
      return { state: "locked", status: price, cta: `Unlock · US$${f.price}` };
  }
}

const TILE_STYLE: Record<TileState, { box: string; badge: string; label: string; icon: typeof Lock }> = {
  active: { box: "border-emerald-200 bg-white", badge: "bg-emerald-100 text-emerald-800", label: "Active", icon: CheckCircle2 },
  locked: { box: "border-neutral-200 bg-neutral-50", badge: "bg-neutral-200 text-neutral-700", label: "Locked", icon: Lock },
  soon: { box: "border-dashed border-neutral-200 bg-neutral-50 opacity-70", badge: "bg-neutral-100 text-neutral-500", label: "Coming soon", icon: Clock },
  action: { box: "border-red-300 bg-red-50", badge: "bg-red-100 text-red-800", label: "Action needed", icon: AlertTriangle },
  available: { box: "border-neutral-200 bg-white", badge: "bg-violet/10 text-violet", label: "Available", icon: CheckCircle2 },
};

function FeatureTile({ feature, access, busy, disabled, onBuy, open }: {
  feature: Feature; access: SiteAccess; busy: boolean; disabled: boolean; onBuy: () => void;
  /** For a feature with its own screen: what the tile says, and where its button goes. */
  open?: { status: string; cta: string; go: () => void };
}) {
  const t: ReturnType<typeof tileFor> = open ? { state: "available", status: open.status, cta: open.cta } : tileFor(feature, access);
  const style = TILE_STYLE[t.state];
  const Icon = style.icon;
  return (
    <div className={`flex flex-col rounded-xl border p-4 ${style.box}`}>
      <div className="flex items-start justify-between gap-2">
        <p className={`font-semibold ${t.state === "locked" || t.state === "soon" ? "text-neutral-600" : "text-navy"}`}>{feature.name}</p>
        <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${style.badge}`}>
          <Icon className="size-3" /> {style.label}
        </span>
      </div>
      <p className="mt-1 text-xs text-neutral-500">{feature.blurb}</p>
      <div className="mt-3 flex flex-1 flex-wrap items-end justify-between gap-2">
        <p className={`text-sm font-semibold ${t.state === "action" ? "text-red-800" : t.state === "soon" ? "text-neutral-400" : "text-navy"}`}>
          {t.state === "soon" ? (feature.price != null ? priceLabel(feature) : "") : t.status}
        </p>
        {t.cta && (
          <button
            onClick={open ? open.go : onBuy} disabled={disabled}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold disabled:opacity-50 ${t.state === "active" ? "border border-neutral-300 bg-white text-navy" : "bg-gold text-navy"}`}
          >
            {busy ? "Opening checkout…" : t.cta}
          </button>
        )}
      </div>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border bg-white p-5 shadow-sm">
      <h1 className="text-lg font-bold text-navy">{title}</h1>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border bg-neutral-50 p-3 text-center">
      <p className="text-2xl font-extrabold text-navy">{value}</p>
      <p className="text-xs text-neutral-500">{label}</p>
    </div>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return <div className="rounded-xl border bg-white p-4 shadow-sm">{children}</div>;
}

function Empty({ label, cta }: { label: string; cta?: boolean }) {
  return (
    <div className="rounded-xl border border-dashed border-neutral-300 p-6 text-center">
      <p className="text-sm text-neutral-500">{label}</p>
      {cta && <Link href="/build" className="mt-3 inline-block rounded-lg bg-gold px-4 py-2 text-sm font-bold text-navy">Build a website →</Link>}
    </div>
  );
}
