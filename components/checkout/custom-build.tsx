"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, ArrowLeft, Check, ShoppingCart } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatUSD } from "@/lib/utils";
import { Stepper } from "./stepper";
import { FieldControl } from "./field-control";
import { OrderSummary } from "./order-summary";
import { GuestPayPanel } from "./guest-pay-panel";
import { SandboxNotice } from "./sandbox-notice";
import {
  customBuildSteps,
  isVisible,
  firstMissing,
  type Step,
  type Answers,
} from "@/lib/schemas/configurator";
import { addToCart, loadDraft, saveDraft, clearDraft, newLineKey } from "@/lib/checkout/store";
import type { PublicProduct } from "@/lib/catalog/types";
import type { CartItem, LineAddOn, Cadence } from "@/lib/checkout/types";

export function CustomBuild({
  product,
  initialIdea,
  initialPackageId,
  isKit = false,
}: {
  product: PublicProduct;
  initialIdea?: string;
  initialPackageId?: string;
  isKit?: boolean;
}) {
  const router = useRouter();
  const draftKey = `custom-${product.id}`;
  const multiPackage = product.packages.length > 1;

  // Build the dynamic package-selection step when there's a choice to make.
  const packageStep: Step = useMemo(
    () => ({
      id: "package",
      title: "Choose a package",
      subtitle: "Pick the scope that fits. You can discuss adjustments before any work starts.",
      fields: [
        {
          id: "__package",
          label: "Package",
          type: "cards",
          required: true,
          options: product.packages.map((p) => ({
            value: p.id,
            label: `${p.name} — ${formatUSD(p.price)}${p.cadence !== "one-time" ? `/${p.cadence === "monthly" ? "mo" : "yr"}` : ""}`,
            hint: p.summary,
          })),
        },
      ],
    }),
    [product.packages],
  );

  const fieldSteps = useMemo(
    () => (multiPackage ? [packageStep, ...customBuildSteps] : customBuildSteps),
    [multiPackage, packageStep],
  );
  const labels = [...fieldSteps.map((s) => stepLabel(s.id)), "Review"];
  const reviewIndex = fieldSteps.length;

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>(() => {
    const a: Answers = {};
    if (initialIdea) a.idea = initialIdea;
    if (initialPackageId) a.__package = initialPackageId;
    return a;
  });
  const [addOnSel, setAddOnSel] = useState<string[]>([]);
  const [invalid, setInvalid] = useState<string | null>(null);
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const d = loadDraft<{ answers: Answers; addOnSel: string[] } | null>(draftKey, null);
    if (d) {
      setAnswers((prev) => ({ ...d.answers, ...prev }));
      if (Array.isArray(d.addOnSel)) setAddOnSel(d.addOnSel);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    saveDraft(draftKey, { answers, addOnSel });
  }, [answers, addOnSel, draftKey]);

  const set = (id: string, value: string | string[]) => {
    setAnswers((a) => ({ ...a, [id]: value }));
    if (invalid === id) setInvalid(null);
  };

  const selectedPackageId = (answers.__package as string) || initialPackageId || product.packages[0].id;
  const pkg = product.packages.find((p) => p.id === selectedPackageId) ?? product.packages[0];

  // Only add-ons with a concrete price are selectable; others are shown as info.
  const pricedAddOns = (product.addOns ?? []).filter((a) => typeof a.price === "number");
  const lineAddOns: LineAddOn[] = pricedAddOns
    .filter((a) => addOnSel.includes(a.name))
    .map((a) => ({ name: a.name, price: a.price, cadence: a.cadence as Cadence | undefined }));

  const line: CartItem = {
    key: newLineKey(),
    productId: product.id,
    productSlug: product.slug,
    categorySlug: product.categorySlug,
    productName: product.name,
    icon: product.icon,
    packageId: pkg.id,
    packageName: pkg.name,
    price: pkg.price,
    cadence: pkg.cadence,
    deliveryEstimate: pkg.deliveryEstimate,
    addOns: lineAddOns,
    config: answers,
    isKit,
  };

  const scrollTop = () => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  const next = () => {
    if (step < reviewIndex) {
      const miss = firstMissing(fieldSteps[step], answers);
      if (miss) {
        setInvalid(miss);
        return;
      }
      setStep(step + 1);
      scrollTop();
    }
  };
  const back = () => {
    if (step > 0) {
      setStep(step - 1);
      scrollTop();
    }
  };

  const addToCartAndGo = () => {
    addToCart(line);
    clearDraft(draftKey);
    router.push("/cart");
  };

  const onPlaced = (orderId: string) => {
    clearDraft(draftKey);
    router.push(`/orders/${orderId}?new=1`);
  };

  return (
    <div ref={topRef} className="mx-auto max-w-3xl">
      <Stepper steps={labels} current={step} />

      <div className="mt-8">
        {step < reviewIndex ? (
          <div className="rounded-2xl border border-border bg-white p-6 md:p-8">
            <h2 className="text-xl text-navy md:text-2xl">{fieldSteps[step].title}</h2>
            {fieldSteps[step].subtitle && (
              <p className="mt-1.5 text-sm text-muted-foreground">{fieldSteps[step].subtitle}</p>
            )}
            <div className="mt-6 space-y-5">
              {fieldSteps[step].fields
                .filter((f) => isVisible(f, answers))
                .map((f) => (
                  <FieldControl key={f.id} field={f} answers={answers} invalid={invalid === f.id} onChange={set} />
                ))}
            </div>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-5">
            <div className="lg:col-span-3 space-y-5">
              <SandboxNotice />
              {isKit && (
                <div className="rounded-xl border border-violet/30 bg-violet/5 p-4 text-sm text-navy">
                  <strong className="font-semibold">Business Launch Kit.</strong> This bundle composes several
                  services into one outcome. The price shown is a starting point — exact scope and price are
                  confirmed with you before any work begins.
                </div>
              )}
              {pricedAddOns.length > 0 && (
                <div className="rounded-2xl border border-border bg-white p-6">
                  <h3 className="font-semibold text-navy">Optional add-ons</h3>
                  <div className="mt-3 space-y-2">
                    {pricedAddOns.map((a) => {
                      const checked = addOnSel.includes(a.name);
                      return (
                        <button
                          key={a.name}
                          type="button"
                          onClick={() =>
                            setAddOnSel((s) => (checked ? s.filter((x) => x !== a.name) : [...s, a.name]))
                          }
                          className={cn(
                            "flex w-full items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-all",
                            checked ? "border-violet bg-violet/5 ring-1 ring-violet" : "border-border hover:border-violet/50",
                          )}
                          aria-pressed={checked}
                        >
                          <span className="flex items-start gap-3">
                            <span
                              className={cn(
                                "mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded border",
                                checked ? "border-violet bg-violet text-white" : "border-border",
                              )}
                            >
                              {checked && <Check className="size-3" />}
                            </span>
                            <span>
                              <span className="block text-sm font-semibold text-navy">{a.name}</span>
                              <span className="block text-xs text-muted-foreground">{a.note}</span>
                            </span>
                          </span>
                          <span className="shrink-0 text-sm font-semibold text-navy">
                            {formatUSD(a.price!)}
                            {a.cadence ? (a.cadence === "monthly" ? "/mo" : a.cadence === "yearly" ? "/yr" : "") : ""}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
              <GuestPayPanel items={[line]} onPlaced={(o) => onPlaced(o.id)} />
              <button
                type="button"
                onClick={addToCartAndGo}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-border bg-white px-6 text-sm font-semibold text-navy transition-colors hover:bg-secondary"
              >
                <ShoppingCart className="size-4" /> Add to cart &amp; keep browsing
              </button>
            </div>
            <div className="lg:col-span-2">
              <div className="lg:sticky lg:top-24">
                <OrderSummary items={[line]} showClockNote />
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="mt-8 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={back}
          disabled={step === 0}
          className={cn(
            "inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors",
            step === 0 ? "cursor-not-allowed text-muted-foreground/50" : "text-navy hover:bg-secondary",
          )}
        >
          <ArrowLeft className="size-4" /> Back
        </button>
        {step < reviewIndex && (
          <button
            type="button"
            onClick={next}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-navy px-6 text-sm font-semibold text-white transition-all hover:bg-navy-2"
          >
            Continue <ArrowRight className="size-4" />
          </button>
        )}
      </div>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Just need the $50 website?{" "}
        <Link href="/start" className="font-semibold text-violet hover:underline">
          Try Quick Launch
        </Link>
      </p>
    </div>
  );
}

function stepLabel(id: string): string {
  switch (id) {
    case "package":
      return "Package";
    case "project":
      return "Project";
    case "details":
      return "Details";
    default:
      return id;
  }
}
