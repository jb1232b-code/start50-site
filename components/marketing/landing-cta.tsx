"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Sparkles, ArrowRight } from "lucide-react";
import { trackEvent } from "@/lib/analytics/events";

/**
 * Conversion CTA for ad landing pages. Carries the campaign slug and any
 * incoming UTM / click-id params through to the Quick Launch flow so the
 * purchase stays attributed to the ad that drove it.
 */
export function LandingCta({ campaign, label }: { campaign: string; label: string }) {
  const [idea, setIdea] = useState("");
  const router = useRouter();
  const params = useSearchParams();

  const go = () => {
    const sp = new URLSearchParams(params?.toString());
    sp.set("campaign", campaign);
    const q = idea.trim();
    if (q) sp.set("idea", q);
    trackEvent("select_promotion", { campaign });
    router.push(`/start?${sp.toString()}`);
  };

  return (
    <div className="w-full max-w-xl">
      <div className="flex flex-col gap-2 rounded-2xl bg-white/95 p-2 shadow-xl shadow-black/25 sm:flex-row sm:items-center sm:rounded-full sm:p-1.5">
        <div className="flex flex-1 items-center gap-2 px-3">
          <Sparkles className="size-5 shrink-0 text-violet" />
          <input
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && go()}
            placeholder="Describe your business idea…"
            aria-label="Describe your business idea"
            className="h-11 w-full bg-transparent text-[15px] text-navy outline-none placeholder:text-muted-foreground"
          />
        </div>
        <button
          onClick={go}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-gold px-6 text-sm font-semibold text-navy transition-all hover:brightness-105"
        >
          {label} <ArrowRight className="size-4" />
        </button>
      </div>
    </div>
  );
}
