"use client";

import { useState } from "react";
import { CheckCircle2, AlertTriangle, Clock, Search, XCircle } from "lucide-react";
import { resendDomainConfirmation, searchDomains, startDomainCheckout, type DomainOption } from "@/lib/domains/actions";
import { SUPPORTED_TLDS } from "@/lib/domains/pricing";
import type { DomainView } from "@/lib/domains/store";
import type { RegistrantContact } from "@/lib/domains/types";

const COUNTRIES: [string, string][] = [
  ["SG", "Singapore"], ["MY", "Malaysia"], ["IN", "India"], ["ID", "Indonesia"], ["PH", "Philippines"], ["TH", "Thailand"], ["VN", "Vietnam"],
  ["HK", "Hong Kong"], ["AE", "United Arab Emirates"], ["AU", "Australia"], ["NZ", "New Zealand"], ["GB", "United Kingdom"], ["US", "United States"],
  ["CA", "Canada"], ["DE", "Germany"], ["FR", "France"], ["NL", "Netherlands"], ["JP", "Japan"], ["KR", "South Korea"], ["CN", "China"],
  ["LK", "Sri Lanka"], ["BD", "Bangladesh"], ["PK", "Pakistan"], ["NP", "Nepal"], ["ZA", "South Africa"],
];
const usd = (n: number | null) => (n == null ? "" : `US$${n.toFixed(2)}`);
const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

const STATUS: Record<string, { label: string; cls: string; icon: typeof Clock }> = {
  registering: { label: "Registering", cls: "bg-amber-100 text-amber-800", icon: Clock },
  configuring: { label: "Connecting", cls: "bg-amber-100 text-amber-800", icon: Clock },
  active: { label: "Live", cls: "bg-emerald-100 text-emerald-800", icon: CheckCircle2 },
  action_needed: { label: "Action needed", cls: "bg-red-100 text-red-800", icon: AlertTriangle },
  failed: { label: "Not registered, refunded", cls: "bg-neutral-200 text-neutral-700", icon: XCircle },
  expired: { label: "Expired", cls: "bg-neutral-200 text-neutral-700", icon: XCircle },
};

export function DomainsPanel({ sites, domains, email, sandbox }: {
  sites: { id: string; name: string }[]; domains: DomainView[]; email: string; sandbox: boolean;
}) {
  const [siteId, setSiteId] = useState(sites[0]?.id ?? "");
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [found, setFound] = useState<{ exact: DomainOption | null; options: DomainOption[] } | null>(null);
  const [chosen, setChosen] = useState<DomainOption | null>(null);
  const [owner, setOwner] = useState<RegistrantContact>({ firstName: "", lastName: "", companyName: "", address1: "", address2: "", city: "", state: "", zip: "", country: "SG", email, phone: "+65" });
  const [note, setNote] = useState<string | null>(null);

  async function search(e?: React.FormEvent) {
    e?.preventDefault();
    if (!siteId || busy) return;
    setBusy(true); setError(null); setChosen(null);
    const res = await searchDomains(siteId, query);
    setBusy(false);
    if (!res.ok) { setFound(null); return setError(res.error); }
    setFound({ exact: res.exact, options: res.options });
  }

  async function pay(e: React.FormEvent) {
    e.preventDefault();
    if (!chosen || busy) return;
    setBusy(true); setError(null);
    const res = await startDomainCheckout(siteId, chosen.name, owner);
    if (res.ok) { window.location.href = res.url; return; }
    setBusy(false); setError(res.error);
  }

  async function resend(id: string) {
    const res = await resendDomainConfirmation(id);
    setNote(res.ok ? "We sent the confirmation email again. Please check your inbox and spam folder." : res.error ?? "Could not send the email.");
  }

  const field = "w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-navy outline-none focus:border-navy";
  const set = (k: keyof RegistrantContact) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setOwner({ ...owner, [k]: e.target.value });
  const mine = domains.filter((d) => !siteId || d.siteId === siteId || sites.length <= 1);

  if (!sites.length) return <p className="rounded-xl border border-dashed border-neutral-300 p-6 text-center text-sm text-neutral-500">A domain is added to a live website. Build one first.</p>;

  return (
    <div>
      <p className="text-sm text-neutral-600">
        Give your website its own address, like <span className="font-semibold">yourbusiness.com</span>. You pay once a year; the domain is registered in your name and is yours to keep or move.
      </p>
      {sandbox && (
        <p className="mt-3 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          Test mode: a purchase here makes a practice registration and a test payment. No real domain is bought and no money is charged.
        </p>
      )}
      {sites.length > 1 && (
        <label className="mt-4 block text-sm">
          <span className="font-semibold text-navy">Website</span>
          <select value={siteId} onChange={(e) => { setSiteId(e.target.value); setFound(null); setChosen(null); }} className={`${field} mt-1 max-w-sm`}>
            {sites.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </label>
      )}

      {mine.length > 0 && (
        <div className="mt-5 space-y-2">
          <h2 className="text-xs font-bold uppercase tracking-wide text-neutral-500">Your domains</h2>
          {note && <p role="status" className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm text-neutral-700">{note}</p>}
          {mine.map((d) => {
            const s = STATUS[d.status] ?? STATUS.configuring;
            const Icon = s.icon;
            return (
              <div key={d.id} className="rounded-xl border bg-white p-4 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-navy">{d.name}</p>
                  <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${s.cls}`}><Icon className="size-3.5" /> {d.practice ? "Practice registration" : s.label}</span>
                </div>
                <p className="mt-1 text-xs text-neutral-500">
                  {d.status === "failed" ? "This name could not be registered, so your payment was refunded. Search again to choose another."
                    : d.practice ? "Test mode: registered in the registrar's test system only."
                    : d.status === "active" ? `Connected to your website. ${d.expiresAt ? `Paid until ${fmtDate(d.expiresAt)}` : ""}${d.renewalUsd ? `, then ${usd(d.renewalUsd)} a year.` : "."}`
                    : d.status === "action_needed" && !d.needsConfirmation ? "This is taking longer than usual. We have been alerted and are looking into it."
                    : `Being set up now. This usually takes a few minutes and can take up to a few hours. ${d.detail ?? ""}`}
                </p>
                {d.needsConfirmation && !d.practice && (
                  <div className="mt-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-900">
                    <p className="font-semibold">Please confirm your email address.</p>
                    <p className="mt-0.5">Domain rules require the owner to confirm their email within 15 days, or the domain stops working. Open the email sent to you and press the link.</p>
                    <button type="button" onClick={() => resend(d.id)} className="mt-2 rounded-lg bg-navy px-3 py-1.5 text-xs font-semibold text-white">Send the email again</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <h2 className="mt-6 text-xs font-bold uppercase tracking-wide text-neutral-500">Find a domain</h2>
      <form onSubmit={search} className="mt-2 flex flex-wrap gap-2">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="yourbusiness.com" aria-label="Domain name" className={`${field} min-w-[200px] flex-1`} />
        <button type="submit" disabled={busy} className="inline-flex items-center gap-1.5 rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
          <Search className="size-4" /> {busy && !chosen ? "Searching…" : "Search"}
        </button>
      </form>
      <p className="mt-1.5 text-xs text-neutral-500">
        Leave it empty to get ideas from your business name. Endings available now: {SUPPORTED_TLDS.map((t) => `.${t}`).join(", ")}. .sg, .com.sg and more are coming soon.
      </p>
      {error && <p role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      {found && !chosen && (
        <div className="mt-4 space-y-2">
          {found.exact && (
            <Row option={found.exact} highlight onChoose={() => setChosen(found.exact)} />
          )}
          {found.exact && !found.exact.available && found.options.length > 0 && <p className="pt-1 text-xs font-semibold text-neutral-500">Available alternatives</p>}
          {found.options.map((o) => <Row key={o.name} option={o} onChoose={() => setChosen(o)} />)}
          {!found.exact?.available && found.options.length === 0 && <p className="text-sm text-neutral-500">Nothing available for that name. Try a different one.</p>}
        </div>
      )}

      {chosen && (
        <form onSubmit={pay} className="mt-4 rounded-xl border bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-lg font-bold text-navy">{chosen.name}</p>
              <p className="text-sm text-neutral-600">{usd(chosen.firstYear)} today for the first year, then {usd(chosen.renewal)} a year.</p>
            </div>
            <button type="button" onClick={() => setChosen(null)} className="text-sm font-semibold text-violet hover:underline">Choose another</button>
          </div>
          <h3 className="mt-4 text-sm font-bold text-navy">Who will own this domain?</h3>
          <p className="text-xs text-neutral-500">The domain is registered in this name. These details are required by the domain registry and are kept private where the ending allows.</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <input required value={owner.firstName} onChange={set("firstName")} placeholder="First name" aria-label="First name" className={field} />
            <input required value={owner.lastName} onChange={set("lastName")} placeholder="Last name" aria-label="Last name" className={field} />
            <input value={owner.companyName} onChange={set("companyName")} placeholder="Company (leave empty if it is you personally)" aria-label="Company" className={`${field} sm:col-span-2`} />
            <input required value={owner.address1} onChange={set("address1")} placeholder="Street address" aria-label="Street address" className={`${field} sm:col-span-2`} />
            <input required value={owner.city} onChange={set("city")} placeholder="City" aria-label="City" className={field} />
            <input required value={owner.state} onChange={set("state")} placeholder="State or region" aria-label="State or region" className={field} />
            <input required value={owner.zip} onChange={set("zip")} placeholder="Postcode" aria-label="Postcode" className={field} />
            <select required value={owner.country} onChange={set("country")} aria-label="Country" className={field}>
              {COUNTRIES.map(([c, n]) => <option key={c} value={c}>{n}</option>)}
            </select>
            <input required type="email" value={owner.email} onChange={set("email")} placeholder="Email" aria-label="Email" className={field} />
            <input required value={owner.phone} onChange={set("phone")} placeholder="+6581234567" aria-label="Phone with country code" className={field} />
          </div>
          <ul className="mt-4 space-y-1 text-xs text-neutral-600">
            <li>• You will get an email asking you to confirm your address. Please confirm within 15 days, or the domain stops working.</li>
            <li>• The domain renews at {usd(chosen.renewal)} a year. We never charge it automatically; we remind you, and you renew here.</li>
            <li>• For the first 60 days a new domain cannot be moved to another provider. After that it is yours to move whenever you like.</li>
            <li>• Once a domain is registered the payment cannot be refunded. If we cannot register it, you are refunded in full.</li>
          </ul>
          <button type="submit" disabled={busy} className="mt-4 rounded-lg bg-gold px-5 py-2.5 text-sm font-bold text-navy disabled:opacity-50">
            {busy ? "Opening checkout…" : `Pay ${usd(chosen.firstYear)} and register`}
          </button>
          <p className="mt-2 text-[11px] text-neutral-400">Local tax may be added at checkout. By paying you accept the Domain Registration Terms.</p>
        </form>
      )}

      <div className="mt-6 rounded-xl border border-dashed border-neutral-300 bg-neutral-50 p-4">
        <p className="text-sm font-semibold text-navy">Already own a domain?</p>
        <p className="mt-0.5 text-xs text-neutral-500">Connecting a domain you bought elsewhere, without moving it, is coming soon.</p>
      </div>
    </div>
  );
}

function Row({ option, highlight, onChoose }: { option: DomainOption; highlight?: boolean; onChoose: () => void }) {
  return (
    <div className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 ${highlight && option.available ? "border-emerald-300 bg-emerald-50" : "bg-white"}`}>
      <div className="min-w-0">
        <p className="break-all font-semibold text-navy">{option.name}</p>
        <p className="text-xs text-neutral-500">
          {option.available ? `${usd(option.firstYear)} first year, then ${usd(option.renewal)} a year` : option.note ?? "Already taken"}
        </p>
      </div>
      {option.available && <button type="button" onClick={onChoose} className="rounded-lg bg-gold px-4 py-1.5 text-sm font-bold text-navy">Choose</button>}
    </div>
  );
}
