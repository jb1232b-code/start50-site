"use client";

import { useMemo, useState } from "react";
import { Lightbulb, Wand2 } from "lucide-react";
import { BUSINESS_KINDS, IDEA_EXAMPLES, composeIdea } from "@/lib/content/idea-examples";

/**
 * Help for people who don't know what to write: example descriptions to tap, and a short
 * "answer four questions" form that writes the description for them. `onPick` receives the
 * finished text. `compact` shows only a row of examples (for the homepage).
 */
export function IdeaHelper({ onPick, compact = false, tone = "dark" }: { onPick: (text: string) => void; compact?: boolean; tone?: "dark" | "light" }) {
  const [open, setOpen] = useState(false);
  const [a, setA] = useState({ name: "", kind: "", place: "", offer: "", special: "" });
  const composed = useMemo(() => composeIdea(a), [a]);
  const dark = tone === "dark";
  const chip = dark
    ? "border-white/20 bg-white/5 text-white/85 hover:bg-white/15"
    : "border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100";
  const muted = dark ? "text-white/60" : "text-neutral-500";
  const examples = compact ? IDEA_EXAMPLES.slice(0, 6) : IDEA_EXAMPLES;
  const field = "w-full rounded-lg border-0 bg-white/95 px-3 py-2 text-sm text-navy outline-none ring-1 ring-neutral-200 placeholder:text-neutral-400 focus:ring-2 focus:ring-gold";

  return (
    <div className="text-left">
      <p className={`flex items-center gap-1.5 text-xs font-semibold ${muted}`}>
        <Lightbulb className="size-3.5" /> {compact ? "Not sure what to write? Tap one:" : "Not sure what to write? Tap an example, then change it to fit you."}
      </p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {examples.map((e) => (
          <button key={e.label} type="button" onClick={() => onPick(e.text)} className={`rounded-full border px-3 py-1 text-xs font-medium transition ${chip}`}>
            {e.label}
          </button>
        ))}
        {!compact && (
          <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition ${dark ? "border-gold/60 text-gold hover:bg-gold/10" : "border-violet/50 text-violet hover:bg-violet/5"}`}>
            <Wand2 className="size-3.5" /> {open ? "Hide the helper" : "Help me write it"}
          </button>
        )}
      </div>

      {open && !compact && (
        <div className={`mt-3 rounded-xl p-4 ${dark ? "bg-white/5 ring-1 ring-white/10" : "bg-neutral-50 ring-1 ring-neutral-200"}`}>
          <p className={`text-xs ${muted}`}>Answer what you can. Only the first one is needed.</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className={`mb-1 block text-xs font-semibold ${muted}`}>What kind of business is it?</span>
              <input list="s50-business-kinds" value={a.kind} onChange={(e) => setA({ ...a, kind: e.target.value })} placeholder="e.g. home bakery, hair salon, tuition centre" className={field} />
              <datalist id="s50-business-kinds">{BUSINESS_KINDS.map((k) => <option key={k} value={k} />)}</datalist>
            </label>
            <label className="block">
              <span className={`mb-1 block text-xs font-semibold ${muted}`}>Business name (if you have one)</span>
              <input value={a.name} onChange={(e) => setA({ ...a, name: e.target.value })} placeholder="e.g. Sunrise Bakes" className={field} />
            </label>
            <label className="block">
              <span className={`mb-1 block text-xs font-semibold ${muted}`}>Where are you?</span>
              <input value={a.place} onChange={(e) => setA({ ...a, place: e.target.value })} placeholder="e.g. Bedok, Singapore" className={field} />
            </label>
            <label className="block sm:col-span-2">
              <span className={`mb-1 block text-xs font-semibold ${muted}`}>What do you sell or do?</span>
              <input value={a.offer} onChange={(e) => setA({ ...a, offer: e.target.value })} placeholder="e.g. custom birthday cakes and dessert tables" className={field} />
            </label>
            <label className="block sm:col-span-2">
              <span className={`mb-1 block text-xs font-semibold ${muted}`}>Why do customers choose you?</span>
              <input value={a.special} onChange={(e) => setA({ ...a, special: e.target.value })} placeholder="e.g. halal-certified, less sweet, delivered island-wide" className={field} />
            </label>
          </div>
          {composed && (
            <div className="mt-3">
              <p className={`text-xs font-semibold ${muted}`}>Your description</p>
              <p className={`mt-1 rounded-lg px-3 py-2 text-sm ${dark ? "bg-white/10 text-white" : "bg-white text-navy ring-1 ring-neutral-200"}`}>{composed}</p>
              <button type="button" onClick={() => { onPick(composed); setOpen(false); }} className="mt-2 rounded-lg bg-gold px-4 py-2 text-sm font-bold text-navy hover:brightness-105">
                Use this description
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
