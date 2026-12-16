import { FlaskConical } from "lucide-react";
import { cn } from "@/lib/utils";

/** Clearly-labelled banner: nothing here is a real transaction. */
export function SandboxNotice({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-amber-900",
        className,
      )}
      role="note"
    >
      <FlaskConical className="mt-0.5 size-5 shrink-0" />
      <p className="text-sm">
        <strong className="font-semibold">Sandbox / demonstration.</strong>{" "}
        {compact
          ? "No card is charged and no real order is created."
          : "This is a preview of the purchasing experience. No card is charged, no real order is created, and no work begins. Payments, fulfilment and accounts go live in a later phase."}
      </p>
    </div>
  );
}
