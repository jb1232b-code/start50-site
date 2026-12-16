import { Clock, RefreshCw } from "lucide-react";
import { formatUSD } from "@/lib/utils";
import { summarize, headlineEta } from "@/lib/checkout/summary";
import type { CartItem, Cadence } from "@/lib/checkout/types";

function suffix(c: Cadence) {
  return c === "monthly" ? "/mo" : c === "yearly" ? "/yr" : "";
}

/** Price breakdown — one-time, recurring, tax, due today + ETA. Reusable. */
export function OrderSummary({
  items,
  showEta = true,
  showClockNote = false,
  children,
}: {
  items: CartItem[];
  showEta?: boolean;
  showClockNote?: boolean;
  children?: React.ReactNode;
}) {
  const s = summarize(items);
  const eta = headlineEta(items);

  return (
    <div className="rounded-2xl border border-border bg-white p-6">
      <h3 className="font-semibold text-navy">Order summary</h3>

      <ul className="mt-4 space-y-3">
        {items.map((item) => (
          <li key={item.key} className="text-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-medium text-navy">{item.productName}</p>
                <p className="text-muted-foreground">{item.packageName}</p>
              </div>
              <span className="shrink-0 font-semibold text-navy">
                {formatUSD(item.price)}
                <span className="text-xs font-medium text-muted-foreground">{suffix(item.cadence)}</span>
              </span>
            </div>
            {item.addOns.filter((a) => a.price).length > 0 && (
              <ul className="mt-1.5 space-y-1 border-l border-border pl-3">
                {item.addOns
                  .filter((a) => a.price)
                  .map((a) => (
                    <li key={a.name} className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
                      <span>+ {a.name}</span>
                      <span className="font-medium text-navy">
                        {formatUSD(a.price!)}
                        {a.cadence ? suffix(a.cadence) : ""}
                      </span>
                    </li>
                  ))}
              </ul>
            )}
          </li>
        ))}
      </ul>

      <div className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
        <Row label="One-time" value={formatUSD(s.oneTime)} />
        {s.recurring.map((r, i) => (
          <Row
            key={`${r.name}-${i}`}
            label={
              <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                <RefreshCw className="size-3.5" /> {r.name}
              </span>
            }
            value={`${formatUSD(r.price)}${suffix(r.cadence)}`}
            muted
          />
        ))}
        <Row label="Tax" value={formatUSD(s.tax)} muted hint="Sandbox — calculated from billing country at checkout" />
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
        <span className="font-semibold text-navy">Due today</span>
        <span className="font-display text-2xl font-extrabold text-navy">{formatUSD(s.dueToday)}</span>
      </div>

      {s.recurring.length > 0 && (
        <p className="mt-1 text-xs text-muted-foreground">
          Then{" "}
          {s.recurringMonthly > 0 && <>{formatUSD(s.recurringMonthly)}/mo</>}
          {s.recurringMonthly > 0 && s.recurringYearly > 0 && " + "}
          {s.recurringYearly > 0 && <>{formatUSD(s.recurringYearly)}/yr</>}{" "}
          — cancel anytime, shown before you buy.
        </p>
      )}

      {showEta && eta && (
        <div className="mt-4 flex items-start gap-2 rounded-xl bg-softwhite p-3 text-xs text-muted-foreground">
          <Clock className="mt-0.5 size-4 shrink-0 text-violet" />
          <span>
            <strong className="font-semibold text-navy">Estimated delivery:</strong> {eta}.
            {showClockNote && " The clock starts once your required details are submitted and payment clears."}
          </span>
        </div>
      )}

      {children}
    </div>
  );
}

function Row({
  label,
  value,
  muted,
  hint,
}: {
  label: React.ReactNode;
  value: string;
  muted?: boolean;
  hint?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className={muted ? "text-muted-foreground" : "text-navy"}>
        {label}
        {hint && <span className="block text-[11px] text-muted-foreground">{hint}</span>}
      </span>
      <span className={muted ? "font-medium text-navy" : "font-semibold text-navy"}>{value}</span>
    </div>
  );
}
