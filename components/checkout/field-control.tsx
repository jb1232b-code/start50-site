"use client";

import { useState } from "react";
import { Check, Search, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatUSD } from "@/lib/utils";
import { mockDomain } from "@/lib/adapters/mock";
import type { DomainQuote } from "@/lib/adapters/types";
import type { Field, Answers } from "@/lib/schemas/configurator";

type Props = {
  field: Field;
  answers: Answers;
  invalid?: boolean;
  onChange: (id: string, value: string | string[]) => void;
};

export function FieldControl({ field, answers, invalid, onChange }: Props) {
  const value = answers[field.id];

  return (
    <div>
      <label htmlFor={field.id} className="block text-sm font-semibold text-navy">
        {field.label}
        {field.required && <span className="ml-1 text-magenta">*</span>}
      </label>
      {field.help && <p className="mt-1 text-xs text-muted-foreground">{field.help}</p>}

      <div className="mt-2">
        {field.type === "text" && (
          <input
            id={field.id}
            type="text"
            value={(value as string) ?? ""}
            placeholder={field.placeholder}
            onChange={(e) => onChange(field.id, e.target.value)}
            className={inputCls(invalid)}
          />
        )}

        {field.type === "textarea" && (
          <textarea
            id={field.id}
            rows={3}
            value={(value as string) ?? ""}
            placeholder={field.placeholder}
            onChange={(e) => onChange(field.id, e.target.value)}
            className={cn(inputCls(invalid), "min-h-[88px] resize-y")}
          />
        )}

        {field.type === "select" && (
          <select
            id={field.id}
            value={(value as string) ?? ""}
            onChange={(e) => onChange(field.id, e.target.value)}
            className={cn(inputCls(invalid), "appearance-none bg-white")}
          >
            <option value="" disabled>
              Choose…
            </option>
            {field.options?.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        )}

        {field.type === "cards" && (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {field.options?.map((o) => {
              const selected = value === o.value;
              return (
                <button
                  key={o.value}
                  type="button"
                  onClick={() => onChange(field.id, o.value)}
                  className={cn(
                    "flex items-start gap-3 rounded-xl border p-3.5 text-left transition-all",
                    selected ? "border-violet bg-violet/5 ring-1 ring-violet" : "border-border bg-white hover:border-violet/50",
                  )}
                  aria-pressed={selected}
                >
                  <span
                    className={cn(
                      "mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full border",
                      selected ? "border-violet bg-violet text-white" : "border-border",
                    )}
                  >
                    {selected && <Check className="size-3" />}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-navy">{o.label}</span>
                    {o.hint && <span className="block text-xs text-muted-foreground">{o.hint}</span>}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {field.type === "checkbox" && (
          <div className="flex flex-wrap gap-2">
            {field.options?.map((o) => {
              const arr = Array.isArray(value) ? value : [];
              const checked = arr.includes(o.value);
              return (
                <button
                  key={o.value}
                  type="button"
                  onClick={() =>
                    onChange(
                      field.id,
                      checked ? arr.filter((x) => x !== o.value) : [...arr, o.value],
                    )
                  }
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-medium transition-all",
                    checked ? "border-violet bg-violet/10 text-navy" : "border-border bg-white text-muted-foreground hover:border-violet/50",
                  )}
                  aria-pressed={checked}
                >
                  <span
                    className={cn(
                      "inline-flex size-4 items-center justify-center rounded border",
                      checked ? "border-violet bg-violet text-white" : "border-border",
                    )}
                  >
                    {checked && <Check className="size-3" />}
                  </span>
                  {o.label}
                </button>
              );
            })}
          </div>
        )}

        {field.type === "domain" && (
          <DomainField
            id={field.id}
            value={(value as string) ?? ""}
            placeholder={field.placeholder}
            invalid={invalid}
            onChange={(v) => onChange(field.id, v)}
          />
        )}
      </div>

      {invalid && <p className="mt-1.5 text-xs font-medium text-magenta">This field is required.</p>}
    </div>
  );
}

function inputCls(invalid?: boolean) {
  return cn(
    "h-11 w-full rounded-xl border bg-white px-3.5 text-[15px] text-navy outline-none transition-colors placeholder:text-muted-foreground focus:ring-2 focus:ring-violet/40",
    invalid ? "border-magenta" : "border-border",
  );
}

function DomainField({
  id,
  value,
  placeholder,
  invalid,
  onChange,
}: {
  id: string;
  value: string;
  placeholder?: string;
  invalid?: boolean;
  onChange: (v: string) => void;
}) {
  const [checking, setChecking] = useState(false);
  const [quote, setQuote] = useState<DomainQuote | null>(null);

  const check = async () => {
    if (!value.trim()) return;
    setChecking(true);
    setQuote(null);
    const q = await mockDomain.check(value);
    setQuote(q);
    setChecking(false);
  };

  return (
    <div>
      <div className="flex gap-2">
        <input
          id={id}
          type="text"
          value={value}
          placeholder={placeholder}
          onChange={(e) => {
            onChange(e.target.value);
            setQuote(null);
          }}
          className={inputCls(invalid)}
        />
        <button
          type="button"
          onClick={check}
          disabled={checking || !value.trim()}
          className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl border border-border bg-white px-4 text-sm font-semibold text-navy transition-colors hover:bg-secondary disabled:opacity-50"
        >
          {checking ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4" />}
          Check
        </button>
      </div>
      {quote && (
        <div
          className={cn(
            "mt-2 flex items-center justify-between gap-3 rounded-xl border p-3 text-sm",
            quote.available ? "border-emerald-300 bg-emerald-50 text-emerald-900" : "border-border bg-secondary text-muted-foreground",
          )}
        >
          <span className="inline-flex items-center gap-2 font-medium">
            {quote.available ? <Check className="size-4" /> : <X className="size-4" />}
            <span className="font-mono">{quote.domain}</span>
            {quote.available ? "is available" : "isn’t available — try another"}
          </span>
          {quote.available && (
            <span className="shrink-0 font-semibold text-navy">
              {formatUSD(quote.firstYearPrice)}/yr
            </span>
          )}
        </div>
      )}
      <p className="mt-1 text-[11px] text-muted-foreground">Availability &amp; pricing are sandbox figures.</p>
    </div>
  );
}
