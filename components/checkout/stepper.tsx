"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/** Horizontal step progress indicator. `current` is 0-based. */
export function Stepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="flex items-center gap-2" aria-label="Progress">
      {steps.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={label} className="flex flex-1 items-center gap-2">
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "inline-flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors",
                  done && "bg-violet text-white",
                  active && "bg-navy text-white ring-4 ring-navy/10",
                  !done && !active && "bg-secondary text-muted-foreground",
                )}
                aria-current={active ? "step" : undefined}
              >
                {done ? <Check className="size-4" /> : i + 1}
              </span>
              <span
                className={cn(
                  "hidden text-xs font-semibold sm:inline",
                  active ? "text-navy" : "text-muted-foreground",
                )}
              >
                {label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <span className={cn("h-px flex-1", done ? "bg-violet" : "bg-border")} aria-hidden />
            )}
          </li>
        );
      })}
    </ol>
  );
}
