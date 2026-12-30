"use client";

import { useEffect, useState } from "react";

/** Start50-branded "building your site" screen — glowing, spinning brand mark
 *  with cycling status lines. No model/vendor name shown to the customer. */
const BUILD_STEPS = [
  "Reading your idea…",
  "Choosing a layout…",
  "Writing your pages…",
  "Designing your brand…",
  "Sourcing your images…",
  "Polishing the details…",
  "Almost ready…",
];

const RING =
  "conic-gradient(from 0deg, #FF7900, #E50091, #7824E8, #00DFF5, #FFC400, #FF7900)";
const RING_MASK =
  "radial-gradient(farthest-side, transparent calc(100% - 6px), #000 calc(100% - 6px))";

/**
 * `compact` is the same screen at a small size, filling its parent: the home page demo uses
 * it so that what people see there is exactly what they will see when they build. `stepMs`
 * is how long each status line stays (the demo runs them quickly).
 */
export function BuildingOverlay({ label = "Building your website", compact = false, stepMs = 9000 }: { label?: string; compact?: boolean; stepMs?: number }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    // Pace the steps across the real build time (~70s at medium depth) so the screen
    // doesn't race to "Almost ready…" in 17s and then look frozen for the next minute.
    const t = setInterval(
      () => setStep((s) => (s + 1 < BUILD_STEPS.length ? s + 1 : s)),
      stepMs,
    );
    return () => clearInterval(t);
  }, [stepMs]);

  return (
    <div className={compact
      ? "absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[#0b0820] p-4 text-center"
      : "flex min-h-[420px] flex-col items-center justify-center gap-7 rounded-2xl bg-[#0b0820] p-12 text-center"}>
      <div className={compact ? "relative h-20 w-20" : "relative h-36 w-36"}>
        {/* soft glow */}
        <div
          className="absolute -inset-4 rounded-full opacity-60 blur-2xl animate-pulse"
          style={{ background: RING }}
        />
        {/* spinning gradient ring */}
        <div
          className="absolute inset-0 rounded-full animate-spin"
          style={{
            background: RING,
            WebkitMask: RING_MASK,
            mask: RING_MASK,
            animationDuration: "3s",
          }}
        />
        {/* brand mark (transparent), gently pulsing */}
        <img
          src="/img/logo.png"
          alt="Start50"
          className="absolute inset-[20%] h-[60%] w-[60%] object-contain animate-pulse"
          style={{ animationDuration: "2.2s", filter: "drop-shadow(0 8px 24px rgba(0,0,0,0.35))" }}
        />
      </div>

      <div>
        <p className={compact ? "text-sm font-semibold text-white" : "text-lg font-semibold text-white"}>{label}</p>
        <p
          key={step}
          className={compact ? "mt-0.5 text-xs text-neutral-300" : "mt-1 text-sm text-neutral-300"}
          style={{ animation: "s50fade 0.5s ease" }}
        >
          {BUILD_STEPS[step]}
        </p>
        {!compact && (
          <p className="mt-3 text-xs text-neutral-400">
            We write your pages, then create a photo for every section. This takes up to five minutes.
            <br />If this page reloads or your phone sleeps, your build carries on.</p>
        )}
      </div>

      {/* indeterminate progress sweep */}
      <div className={`relative h-1 overflow-hidden rounded-full bg-white/10 ${compact ? "w-32" : "w-56"}`}>
        <div
          className="absolute inset-y-0 w-1/3 rounded-full"
          style={{ background: RING, animation: "s50sweep 1.6s ease-in-out infinite" }}
        />
      </div>

      <style>{`
        @keyframes s50sweep { 0% { left: -35%; } 100% { left: 100%; } }
        @keyframes s50fade { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
      `}</style>
    </div>
  );
}
