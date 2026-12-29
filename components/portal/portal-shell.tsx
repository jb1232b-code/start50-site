"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard, Globe, Pencil, Rocket, Server, Plus,
  Receipt, RefreshCw, LifeBuoy, Settings, LogOut, ArrowUpRight,
} from "lucide-react";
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
  | "overview" | "websites" | "edit" | "publish" | "domains"
  | "features" | "orders" | "hosting" | "support" | "account";

const TABS: { key: TabKey; label: string; icon: typeof Globe }[] = [
  { key: "overview", label: "My Business", icon: LayoutDashboard },
  { key: "websites", label: "My Websites", icon: Globe },
  { key: "edit", label: "Edit Website", icon: Pencil },
  { key: "publish", label: "Preview & Publish", icon: Rocket },
  { key: "domains", label: "My Domains", icon: Server },
  { key: "features", label: "Add Features", icon: Plus },
  { key: "orders", label: "Orders & Payments", icon: Receipt },
  { key: "hosting", label: "Hosting & Renewals", icon: RefreshCw },
  { key: "support", label: "Support", icon: LifeBuoy },
  { key: "account", label: "Account Settings", icon: Settings },
];

const SOON: Partial<Record<TabKey, string>> = {
  publish: "One-click preview and publish to your live start50.site address is coming with the launch.",
  domains: "Buy a domain, connect one you own, and manage DNS — coming soon.",
  hosting: "Hosting status, renewal dates and maintenance plans will live here.",
  support: "Open a ticket and track replies. For now, email support@start50.co.",
};

export function PortalShell({ email, orders, sites }: { email: string; orders: Order[]; sites: SiteSummary[] }) {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>("overview");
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
              <p className="text-sm text-neutral-600">Add pages, a shop section, a logo and more — from inside the builder.</p>
              <Link href="/build" className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-gold px-4 py-2 text-sm font-bold text-navy">Add features <ArrowUpRight className="size-4" /></Link>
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
                          <p className="text-xs text-neutral-500">{o.id} · {new Date(o.createdAt).toLocaleDateString()} · {o.sandbox ? "sandbox" : "test"}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-navy">${o.dueToday}</p>
                          <Link href={`/orders/${o.id}`} className="text-xs font-semibold text-violet hover:underline">View</Link>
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

          {SOON[tab] && (
            <Panel title={TABS.find((t) => t.key === tab)!.label}>
              <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50 p-6 text-center">
                <p className="text-sm font-semibold text-navy">Coming soon</p>
                <p className="mx-auto mt-1 max-w-sm text-xs text-neutral-500">{SOON[tab]}</p>
              </div>
            </Panel>
          )}
        </main>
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
