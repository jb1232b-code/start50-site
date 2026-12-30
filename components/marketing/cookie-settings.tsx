"use client";

import { useState } from "react";
import { useConsent } from "@/components/analytics";

/**
 * Footer control that lets a visitor see and change their cookie choice at any time.
 * Essential cookies (keeping you signed in, remembering this choice) are always on.
 * Measurement cookies are off unless the visitor switches them on here or in the banner.
 */
export function CookieSettings() {
  const { consent, accept, reject } = useConsent();
  const [open, setOpen] = useState(false);
  const analyticsOn = consent === "granted";

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="text-sm text-white/70 transition-colors hover:text-white">
        Cookie settings
      </button>
      {open && (
        <div role="dialog" aria-modal="true" aria-label="Cookie settings" className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 p-4 sm:items-center" onClick={() => setOpen(false)}>
          <div className="w-full max-w-md rounded-2xl bg-white p-6 text-left text-navy shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold">Cookie settings</h2>
            <p className="mt-2 text-sm text-neutral-600">
              You choose what Start50 stores in your browser. You can change this at any time from the link at the bottom of every page.
            </p>
            <div className="mt-4 space-y-3">
              <div className="flex items-start justify-between gap-4 rounded-xl border border-neutral-200 p-3">
                <div>
                  <p className="text-sm font-semibold">Essential</p>
                  <p className="text-xs text-neutral-500">Keeps you signed in, remembers your draft website and this choice. Needed for the site to work.</p>
                </div>
                <span className="shrink-0 rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-semibold text-neutral-600">Always on</span>
              </div>
              <div className="flex items-start justify-between gap-4 rounded-xl border border-neutral-200 p-3">
                <div>
                  <p className="text-sm font-semibold">Measurement and advertising</p>
                  <p className="text-xs text-neutral-500">Helps us see which pages and adverts bring visitors. Off unless you turn it on.</p>
                </div>
                <button
                  type="button" role="switch" aria-checked={analyticsOn} aria-label="Measurement and advertising cookies"
                  onClick={() => (analyticsOn ? reject() : accept())}
                  className={`relative h-6 w-11 shrink-0 rounded-full transition ${analyticsOn ? "bg-emerald-500" : "bg-neutral-300"}`}
                >
                  <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${analyticsOn ? "left-[22px]" : "left-0.5"}`} />
                </button>
              </div>
            </div>
            <div className="mt-5 flex items-center justify-between">
              <a href="/legal/cookies" className="text-sm font-semibold text-violet hover:underline">Read the cookie policy</a>
              <button type="button" onClick={() => setOpen(false)} className="rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-white">Done</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
