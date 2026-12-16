"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, ArrowLeft, Clock, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatUSD } from "@/lib/utils";
import { Stepper } from "./stepper";
import { FieldControl } from "./field-control";
import { OrderSummary } from "./order-summary";
import { GuestPayPanel } from "./guest-pay-panel";
import { SandboxNotice } from "./sandbox-notice";
import {
  quickLaunchSteps,
  isVisible,
  firstMissing,
  type Answers,
} from "@/lib/schemas/configurator";
import { loadDraft, saveDraft, clearDraft, newLineKey } from "@/lib/checkout/store";
import type { PublicProduct } from "@/lib/catalog/types";
import type { CartItem } from "@/lib/checkout/types";

const DRAFT_KEY = "quick-launch";
const STEP_LABELS = ["Business", "Style", "Domain", "Review"];

type Draft = { answers: Answers; packageId: string };

export function QuickLaunch({
  product,
  initialIdea,
}: {
  product: PublicProduct;
  initialIdea?: string;
}) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>(initialIdea ? { idea: initialIdea } : {});
  const [packageId, setPackageId] = useState(product.packages[0]?.id ?? "starter");
  const [invalid, setInvalid] = useState<string | null>(null);
  const topRef = useRef<HTMLDivElement>(null);

  // Resume an abandoned draft (client-only, after mount → hydration-safe).
  useEffect(() => {
    const d = loadDraft<Draft | null>(DRAFT_KEY, null);
    if (d) {
      setAnswers((prev) => ({ ...d.answers, ...prev }));
      if (d.packageId) setPackageId(d.packageId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist draft as the user works.
  useEffect(() => {
    saveDraft<Draft>(DRAFT_KEY, { answers, packageId });
  }, [answers, packageId]);

  const set = (id: string, value: string | string[]) => {
    setAnswers((a) => ({ ...a, [id]: value }));
    if (invalid === id) setInvalid(null);
  };

  const pkg = product.packages.find((p) => p.id === packageId) ?? product.packages[0];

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
    addOns:
      answers.domainChoice === "register" && typeof answers.desiredDomain === "string" && answers.desiredDomain.trim()
        ? [{ name: `Custom domain (${answers.desiredDomain})`, price: 15, cadence: "yearly" }]
        : [],
    config: answers,
  };

  const scrollTop = () => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  const next = () => {
    if (step < 3) {
      const miss = firstMissing(quickLaunchSteps[step], answers);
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

  const onPlaced = (orderId: string) => {
    clearDraft(DRAFT_KEY);
    router.push(`/orders/${orderId}?new=1`);
  };

  return (
    <div ref={topRef} className="mx-auto max-w-3xl">
      <Stepper steps={STEP_LABELS} current={step} />

      <div className="mt-8">
        {step < 3 ? (
          <StepPanel
            title={quickLaunchSteps[step].title}
            subtitle={quickLaunchSteps[step].subtitle}
          >
            <div className="space-y-5">
              {quickLaunchSteps[step].fields
                .filter((f) => isVisible(f, answers))
                .map((f) => (
                  <FieldControl key={f.id} field={f} answers={answers} invalid={invalid === f.id} onChange={set} />
                ))}
            </div>
          </StepPanel>
        ) : (
          <div className="grid gap-6 lg:grid-cols-5">
            <div className="lg:col-span-3 space-y-5">
              <SandboxNotice />
              <PackagePicker product={product} value={packageId} onChange={setPackageId} />
              <GuestPayPanel items={[line]} onPlaced={(o) => onPlaced(o.id)} />
            </div>
            <div className="lg:col-span-2">
              <div className="lg:sticky lg:top-24">
                <OrderSummary items={[line]} showClockNote />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Nav */}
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
        {step < 3 && (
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
        Need something more custom?{" "}
        <Link href="/marketplace" className="font-semibold text-violet hover:underline">
          Browse all services
        </Link>
      </p>
    </div>
  );
}

function StepPanel({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border bg-white p-6 md:p-8">
      <h2 className="text-xl text-navy md:text-2xl">{title}</h2>
      {subtitle && <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>}
      <div className="mt-6">{children}</div>
    </div>
  );
}

function PackagePicker({
  product,
  value,
  onChange,
}: {
  product: PublicProduct;
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="rounded-2xl border border-border bg-white p-6">
      <h3 className="font-semibold text-navy">Your package</h3>
      <div className="mt-4 space-y-2.5">
        {product.packages.map((p) => {
          const selected = p.id === value;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onChange(p.id)}
              className={cn(
                "flex w-full items-center justify-between gap-3 rounded-xl border p-4 text-left transition-all",
                selected ? "border-violet bg-violet/5 ring-1 ring-violet" : "border-border hover:border-violet/50",
              )}
              aria-pressed={selected}
            >
              <span className="flex items-start gap-3">
                <span
                  className={cn(
                    "mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full border",
                    selected ? "border-violet bg-violet text-white" : "border-border",
                  )}
                >
                  {selected && <Check className="size-3" />}
                </span>
                <span>
                  <span className="block text-sm font-semibold text-navy">{p.name}</span>
                  <span className="block text-xs text-muted-foreground">{p.summary}</span>
                  <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-violet">
                    <Clock className="size-3" /> {p.deliveryEstimate}
                  </span>
                </span>
              </span>
              <span className="shrink-0 font-display text-lg font-extrabold text-navy">{formatUSD(p.price)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
