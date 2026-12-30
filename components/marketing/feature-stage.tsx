"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Globe, Lock, Monitor, Search, Smartphone, type LucideIcon } from "lucide-react";

/* "Built into every website" on the home page.

   A real Start50 website in a browser, with the four things every site comes with around it.
   Each one is a button: pointing at it, tabbing to it or tapping it shows that feature on the
   website itself (the secure address, the phone view, and so on). Left alone, the stage walks
   through the four by itself. The two pictures are real screenshots of one template, taken
   at desktop and phone width. */

type Feature = { key: "secure" | "world" | "phone" | "search"; icon: LucideIcon; label: string; sub: string; side: "left" | "right"; r: string; dur: string; delay: string };

const FEATURES: Feature[] = [
  { key: "secure", icon: Lock, label: "Secure connection", sub: "HTTPS on every website", side: "left", r: "-2deg", dur: "8s", delay: "0s" },
  { key: "world", icon: Globe, label: "Live worldwide", sub: "Open to customers anywhere", side: "right", r: "2deg", dur: "9s", delay: "-3s" },
  { key: "phone", icon: Smartphone, label: "Fits every screen", sub: "Phone, tablet and desktop", side: "left", r: "2deg", dur: "9.5s", delay: "-5s" },
  { key: "search", icon: Search, label: "Ready for search", sub: "A title and description on every page", side: "right", r: "-2deg", dur: "8.5s", delay: "-1.5s" },
];

const STEP_MS = 3600;

export function FeatureStage() {
  const [active, setActive] = useState<number | null>(null);
  const [pin, setPin] = useState<number | null>(null);
  const pinned = pin !== null;
  const [hovering, setHovering] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [still, setStill] = useState(true);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const el = stage.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const auto = onScreen && !still && !pinned && !hovering;
  useEffect(() => {
    if (!auto) return;
    const t = setTimeout(() => setActive((a) => (a === null ? 0 : a + 1 >= FEATURES.length ? null : a + 1)), active === null ? STEP_MS * 0.6 : STEP_MS);
    return () => clearTimeout(t);
  }, [auto, active]);

  const press = (n: number) => {
    if (pin === n) { setPin(null); setActive(null); return; }
    setPin(n); setActive(n);
  };
  const on = active === null ? null : FEATURES[active].key;

  const button = (f: Feature, floating: boolean) => {
    const n = FEATURES.indexOf(f);
    const lit = active === n;
    return (
      <button key={f.key} type="button" aria-pressed={lit} aria-label={`${f.label}: ${f.sub}`}
        onPointerEnter={(e) => { if (e.pointerType !== "touch") setActive(n); }}
        onFocus={() => setActive(n)}
        onClick={() => press(n)}
        className={`group/f block w-full cursor-pointer rounded-2xl text-left focus-visible:outline-none ${floating ? "s50-float hover:[animation-play-state:paused]" : ""}`}
        style={floating ? { ["--r" as string]: f.r, ["--dur" as string]: f.dur, ["--delay" as string]: f.delay, ["--lift" as string]: "-9px", ["--sway" as string]: "0.6deg" } : undefined}>
        <span className={`relative flex h-full flex-col gap-3 overflow-hidden rounded-2xl p-4 ring-1 backdrop-blur-md transition-all duration-300 group-focus-visible/f:ring-2 group-focus-visible/f:ring-violet lg:p-5 ${lit ? "scale-[1.04] bg-white shadow-[0_24px_60px_-22px_rgba(120,36,232,0.55)] ring-violet/60" : "bg-white/65 shadow-[0_14px_40px_-24px_rgba(13,11,36,0.4)] ring-black/5 group-hover/f:bg-white"}`}>
          <span className="flex items-center justify-between">
            <span className={`inline-flex size-10 items-center justify-center rounded-xl transition-colors duration-300 lg:size-12 ${lit ? "bg-brand-gradient-soft text-white shadow-lg shadow-violet/30" : "bg-violet/10 text-violet"}`}><f.icon className="size-5 lg:size-[22px]" /></span>
            <span className={`inline-flex size-6 items-center justify-center rounded-full transition-all duration-300 ${lit ? "bg-violet text-white" : "bg-violet/10 text-violet/60"}`}><Check className="size-3.5" /></span>
          </span>
          <span>
            <span className="block text-[15px] font-semibold leading-tight text-navy lg:text-base">{f.label}</span>
            <span className="mt-1 block text-[12px] leading-snug text-muted-foreground lg:text-[13px]">{f.sub}</span>
          </span>
          {lit && (
            <span className="absolute inset-x-0 bottom-0 h-0.5 bg-violet/10" aria-hidden>
              <span key={auto ? "run" : "hold"} className={`block h-full bg-violet ${auto ? "s50-progress" : "w-full"}`} style={{ animationDuration: `${STEP_MS}ms` }} />
            </span>
          )}
        </span>
      </button>
    );
  };

  const left = FEATURES.filter((f) => f.side === "left");
  const right = FEATURES.filter((f) => f.side === "right");

  return (
    <div ref={stage}
      onPointerEnter={(e) => { if (e.pointerType !== "touch") setHovering(true); }}
      onPointerLeave={() => { setHovering(false); setActive(pin); }}
      className="relative isolate overflow-hidden rounded-[32px] p-4 ring-1 ring-black/5 sm:p-7 lg:p-10"
      style={{ background: "radial-gradient(60% 80% at 12% 18%, #ece2ff 0%, rgba(236,226,255,0) 62%), radial-gradient(52% 72% at 90% 22%, #ffefc4 0%, rgba(255,239,196,0) 62%), radial-gradient(60% 80% at 58% 105%, #d3f4f9 0%, rgba(211,244,249,0) 62%), #f6f4fb" }}>
      <div className="s50-drift pointer-events-none absolute -left-24 top-1/3 -z-10 size-72 rounded-full bg-[#7824E8] opacity-[0.13] blur-[90px]" aria-hidden />
      <div className="s50-drift pointer-events-none absolute -right-20 bottom-0 -z-10 size-72 rounded-full bg-[#FFC400] opacity-20 blur-[90px]" style={{ ["--delay" as string]: "-8s" }} aria-hidden />

      <div className="grid items-center gap-5 lg:grid-cols-[minmax(0,220px)_minmax(0,1fr)_minmax(0,220px)] lg:gap-8">
        <div className="hidden flex-col gap-6 lg:flex">{left.map((f) => button(f, true))}</div>

        {/* the website, in a browser */}
        <div className="mx-auto w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-[0_50px_120px_-50px_rgba(13,11,36,0.6)] ring-1 ring-black/10">
          <div className="flex items-center gap-2.5 border-b border-black/5 px-3 py-2.5 sm:px-4">
            <span className="hidden gap-1.5 sm:flex" aria-hidden>
              <span className="size-2.5 rounded-full bg-neutral-200" /><span className="size-2.5 rounded-full bg-neutral-200" /><span className="size-2.5 rounded-full bg-neutral-200" />
            </span>
            <div className={`mx-auto flex min-w-0 max-w-sm flex-1 items-center gap-2 rounded-full px-3 py-1.5 text-[12px] transition-all duration-300 ${on === "secure" ? "bg-emerald-50 text-emerald-800 ring-2 ring-emerald-400/70" : "bg-neutral-100 text-neutral-600"}`}>
              <Lock className={`size-3.5 shrink-0 ${on === "secure" ? "text-emerald-600" : "text-neutral-400"}`} />
              <span className="truncate"><span className={on === "secure" ? "font-bold" : ""}>https://</span>start50.co/s/your-business</span>
            </div>
            <div className="flex shrink-0 gap-1 rounded-full bg-neutral-100 p-0.5">
              <button type="button" aria-label="Show the desktop view" aria-pressed={on !== "phone"} onClick={() => { setPin(null); setActive(null); }}
                className={`inline-flex size-7 items-center justify-center rounded-full transition-colors ${on !== "phone" ? "bg-white text-violet shadow-sm" : "text-neutral-400 hover:text-navy"}`}><Monitor className="size-3.5" /></button>
              <button type="button" aria-label="Show the phone view" aria-pressed={on === "phone"} onClick={() => { setPin(2); setActive(2); }}
                className={`inline-flex size-7 items-center justify-center rounded-full transition-colors ${on === "phone" ? "bg-white text-violet shadow-sm" : "text-neutral-400 hover:text-navy"}`}><Smartphone className="size-3.5" /></button>
            </div>
          </div>

          <div className="relative aspect-[16/10] overflow-hidden bg-neutral-100">
            <img src="/home/site-desktop.webp" alt="A florist's website built with Start50" loading="lazy"
              className={`size-full object-cover object-top transition-all duration-700 ease-out ${on === "phone" ? "scale-110 blur-md brightness-[0.6]" : ""}`} />

            {/* the same website on a phone */}
            <div className={`absolute inset-y-[5%] left-1/2 aspect-[390/780] -translate-x-1/2 overflow-hidden rounded-[9%/4.5%] bg-neutral-900 shadow-2xl ring-[5px] ring-neutral-900 transition-all duration-500 ease-out ${on === "phone" ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-8 opacity-0"}`} aria-hidden={on !== "phone"}>
              <img src="/home/site-phone.webp" alt="The same website on a phone" loading="lazy" className="size-full object-cover object-top" />
            </div>

            {on === "secure" && (
              <div className="s50-panel absolute left-1/2 top-3 flex -translate-x-1/2 items-center gap-2.5 rounded-2xl bg-white/95 px-4 py-2.5 shadow-xl ring-1 ring-black/5 backdrop-blur">
                <span className="inline-flex size-8 items-center justify-center rounded-full bg-emerald-100 text-emerald-700"><Lock className="size-4" /></span>
                <span>
                  <span className="block text-[13px] font-semibold text-navy">Connection is secure</span>
                  <span className="block text-[11px] text-muted-foreground">Set up for you. Nothing to install.</span>
                </span>
              </div>
            )}

            {on === "world" && (
              <div className="s50-panel absolute bottom-4 left-4 flex items-center gap-3 rounded-2xl bg-white/95 px-4 py-3 shadow-xl ring-1 ring-black/5 backdrop-blur">
                <span className="relative inline-flex size-10 items-center justify-center">
                  <span className="s50-ring absolute inset-0 rounded-full bg-violet/30" />
                  <span className="s50-ring absolute inset-0 rounded-full bg-violet/30" style={{ ["--delay" as string]: "-1.2s" }} />
                  <span className="relative inline-flex size-10 items-center justify-center rounded-full bg-violet text-white"><Globe className="size-5" /></span>
                </span>
                <span>
                  <span className="flex items-center gap-1.5 text-[13px] font-semibold text-navy"><span className="size-1.5 animate-pulse rounded-full bg-emerald-500" /> Live worldwide</span>
                  <span className="block text-[11px] text-muted-foreground">Online the moment you pay.</span>
                </span>
              </div>
            )}

            {on === "search" && (
              <div className="s50-panel absolute inset-x-4 bottom-4 mx-auto max-w-md rounded-2xl bg-white/[0.97] px-4 py-3 text-left shadow-xl ring-1 ring-black/5 backdrop-blur">
                <p className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground"><Search className="size-3" /> How it can look in search results</p>
                <p className="mt-1.5 truncate text-[11px] text-emerald-700">start50.co › s › your-business</p>
                <p className="truncate text-[15px] font-semibold text-[#3b2bd6]">Hollow &amp; Bloom | Flowers that say it better than words</p>
                <p className="mt-0.5 line-clamp-2 text-[12px] leading-snug text-neutral-600">Hand-tied bouquets, seasonal arrangements and small gifts chosen with care.</p>
              </div>
            )}
          </div>
        </div>

        <div className="hidden flex-col gap-6 lg:flex">{right.map((f) => button(f, true))}</div>
        <div className="grid grid-cols-2 gap-3 lg:hidden">{FEATURES.map((f) => button(f, false))}</div>
      </div>
    </div>
  );
}
