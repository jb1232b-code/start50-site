"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, ArrowRight } from "lucide-react";

/**
 * Homepage "describe your business idea" capture.
 * Phase 1: no LLM — the idea is passed to the Quick Launch configurator
 * as a prefill query param. An AI-enhancement hook lands later.
 */
export function IdeaInput() {
  const [idea, setIdea] = useState("");
  const router = useRouter();

  const go = () => {
    const q = idea.trim();
    router.push(q ? `/start?idea=${encodeURIComponent(q)}` : "/start");
  };

  return (
    <div className="w-full max-w-xl">
      <div className="flex flex-col gap-2 rounded-2xl bg-white/95 p-2 shadow-xl shadow-black/20 sm:flex-row sm:items-center sm:rounded-full sm:p-1.5">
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
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-gold px-6 text-sm font-semibold text-navy transition-all hover:brightness-105"
        >
          Start for $50 <ArrowRight className="size-4" />
        </button>
      </div>
      <p className="mt-2 pl-2 text-[12.5px] text-white/60">
        No account needed to start · Guest checkout · Clear scope before you pay
      </p>
    </div>
  );
}
