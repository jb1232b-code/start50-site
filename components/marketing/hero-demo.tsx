"use client";

import { useEffect, useState } from "react";
import { BuildingOverlay } from "@/components/generator/building-overlay";

/** How long the demo shows the build screen: long enough to read its status lines. */
const BUILD_MS = 3400;

export interface HeroDemoItem {
  /** Short label, e.g. "Home bakery". */
  kind: string;
  /** The one-sentence description being "typed". */
  text: string;
  /** Screenshot of a real Start50 website for that kind of business. */
  image: string;
}

type Phase = "typing" | "building" | "ready";

/**
 * The home page's animated demo: a description is typed in large type, the site is
 * "built", and a real Start50 website appears. Then the next business. It shows the whole
 * product in a few seconds without a paragraph of explanation. People who ask their device
 * for less motion get a calm version: the finished state, changing every few seconds.
 */
export function HeroDemo({ items }: { items: HeroDemoItem[] }) {
  const [i, setI] = useState(0);
  const [chars, setChars] = useState(0);
  const [phase, setPhase] = useState<Phase>("typing");
  const [calm, setCalm] = useState(false);
  const item = items[i % items.length];

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setCalm(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (calm) {
      setChars(item.text.length); setPhase("ready");
      const t = setTimeout(() => setI((n) => n + 1), 6000);
      return () => clearTimeout(t);
    }
    let t: ReturnType<typeof setTimeout>;
    if (phase === "typing") {
      t = chars < item.text.length
        ? setTimeout(() => setChars((c) => c + 1), 28)
        : setTimeout(() => setPhase("building"), 500);
    } else if (phase === "building") {
      t = setTimeout(() => setPhase("ready"), BUILD_MS);
    } else {
      t = setTimeout(() => { setChars(0); setPhase("typing"); setI((n) => n + 1); }, 4200);
    }
    return () => clearTimeout(t);
  }, [calm, phase, chars, item.text.length]);

  const step = phase === "typing" ? 0 : phase === "building" ? 1 : 2;

  return (
    <div className="relative mx-auto w-full max-w-xl" aria-hidden="true">
      {/* 1. The description, in big type */}
      <div className="relative z-10 rounded-2xl bg-white p-5 shadow-2xl shadow-black/30 ring-1 ring-white/20">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-violet">{item.kind}</p>
        <p className="mt-2 min-h-[5.25rem] text-xl font-semibold leading-snug text-navy md:text-[1.4rem]">
          {item.text.slice(0, chars)}
          {phase === "typing" && <span className="ml-0.5 inline-block h-6 w-0.5 translate-y-1 animate-pulse bg-violet" />}
        </p>
      </div>

      {/* 2 + 3. The website it becomes */}
      <div className="relative z-0 -mt-4 overflow-hidden rounded-2xl bg-neutral-900 shadow-2xl shadow-black/40 ring-1 ring-white/15">
        <div className="flex items-center gap-1.5 px-4 py-2.5">
          <span className="size-2.5 rounded-full bg-white/25" /><span className="size-2.5 rounded-full bg-white/25" /><span className="size-2.5 rounded-full bg-white/25" />
          <span className="ml-3 h-5 flex-1 rounded-full bg-white/10" />
        </div>
        <div className="relative aspect-[16/10] bg-neutral-800">
          {items.map((it, n) => (
            <img
              key={it.image} src={it.image} alt="" loading={n === 0 ? "eager" : "lazy"}
              className={`absolute inset-0 size-full object-cover object-top transition-all ${n === i % items.length && phase === "ready" ? "scale-100 opacity-100 duration-700" : "scale-[1.03] opacity-0 duration-200"}`}
            />
          ))}
          {/* The real build screen, the same one the builder shows, with its status lines sped up. */}
          {phase === "building" && <BuildingOverlay compact stepMs={BUILD_MS / 7} />}
          {phase === "typing" && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#0b0820]">
              <p className="text-xs font-semibold tracking-wide text-white/50">Your website appears here</p>
            </div>
          )}
        </div>
      </div>

      {/* The three steps, lit as they happen */}
      <div className="mt-4 flex items-center justify-center gap-2 text-[12px] font-semibold">
        {["Describe", "We build", "You're live"].map((label, n) => (
          <span key={label} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 transition-colors duration-300 ${n <= step ? "bg-gold text-navy" : "bg-white/10 text-white/55"}`}>
            <span className={`inline-flex size-4 items-center justify-center rounded-full text-[10px] ${n <= step ? "bg-navy text-gold" : "bg-white/15 text-white/70"}`}>{n + 1}</span>
            {label}
          </span>
        ))}
      </div>
      <p className="mt-2.5 text-center text-[11px] text-white/45">Shown sped up. A real build takes one to two minutes.</p>
    </div>
  );
}
