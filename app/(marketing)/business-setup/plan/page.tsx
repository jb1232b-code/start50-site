"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowLeft,
  Check,
  Globe,
  Palette,
  Building2,
  Landmark,
  Calculator,
  ShieldCheck,
  Sparkles,
  RotateCcw,
  Mail,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section } from "@/components/marketing/section";
import { site } from "@/lib/site";

type Option = { v: string; label: string };
type Question = { key: string; q: string; help?: string; multi?: boolean; options: Option[] };

const QUESTIONS: Question[] = [
  {
    key: "stage",
    q: "Where are you right now?",
    options: [
      { v: "new", label: "Starting something brand new" },
      { v: "social", label: "Already selling on Instagram or socials" },
      { v: "trading", label: "Already running a business — want a proper website" },
      { v: "exploring", label: "Just exploring the idea" },
    ],
  },
  {
    key: "location",
    q: "Where will your business be based?",
    help: "Requirements differ by country — this helps us tailor the steps and partners.",
    options: [
      { v: "Singapore", label: "Singapore" },
      { v: "Malaysia", label: "Malaysia" },
      { v: "India", label: "India" },
      { v: "United States", label: "United States" },
      { v: "United Kingdom", label: "United Kingdom" },
      { v: "somewhere else", label: "Somewhere else / not sure" },
    ],
  },
  {
    key: "people",
    q: "Who's involved?",
    options: [
      { v: "solo", label: "Just me" },
      { v: "partners", label: "Me and one or more partners" },
      { v: "undecided", label: "Not decided yet" },
    ],
  },
  {
    key: "needs",
    q: "What do you want help with?",
    help: "Pick as many as you like — we'll build the roadmap around them.",
    multi: true,
    options: [
      { v: "website", label: "A professional website" },
      { v: "brand", label: "Logo & branding" },
      { v: "register", label: "Registering the company" },
      { v: "bank", label: "A business bank account" },
      { v: "accounting", label: "Accounting, tax & GST" },
      { v: "compliance", label: "Ongoing compliance" },
    ],
  },
];

type Stepdef = {
  key: string;
  icon: typeof Globe;
  title: string;
  body: string;
  status: "now" | "soon";
};

// Website-first. The website (and brand) are the fastest win and available today — most
// people, including those already selling on socials or with payments sorted, just need
// that. Company registration and the financial steps come after, and only if you need them.
const ALL_STEPS: Stepdef[] = [
  { key: "website", icon: Globe, title: "Launch your website", body: "A real, multi-page site — written, designed and live in about 30 minutes for $50. The fastest way to look legitimate, and it can link straight to your existing Instagram shop or payment link.", status: "now" },
  { key: "brand", icon: Palette, title: "Create your brand & logo", body: "Your website comes with its own colours, words and photos. A separate logo and identity service is on the way.", status: "soon" },
  { key: "register", icon: Landmark, title: "Register the company (when you need it)", body: "Optional, and not required to start selling. When you're ready to make it official, we're building guided registration with licensed partners so your country's specifics are handled correctly.", status: "soon" },
  { key: "bank", icon: Building2, title: "Open a business bank account", body: "Keep business and personal money separate once you've registered. Guided setup and partner introductions.", status: "soon" },
  { key: "accounting", icon: Calculator, title: "Set up accounting, tax & GST", body: "Bookkeeping, invoicing and tax registration handled through accounting partners at wholesale rates.", status: "soon" },
  { key: "compliance", icon: ShieldCheck, title: "Stay compliant year-round", body: "Annual filings, renewals and reminders so nothing slips — coordinated in one place.", status: "soon" },
];

export default function PlanPage() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [done, setDone] = useState(false);

  const current = QUESTIONS[step];
  const selected = answers[current?.key] ?? [];

  function choose(v: string) {
    setAnswers((a) => {
      const prev = a[current.key] ?? [];
      if (current.multi) {
        return { ...a, [current.key]: prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v] };
      }
      return { ...a, [current.key]: [v] };
    });
    if (!current.multi) {
      // auto-advance single-choice after a tick
      setTimeout(() => next(v), 180);
    }
  }

  function next(justPicked?: string) {
    const picked = justPicked ? [justPicked] : selected;
    if (!picked.length) return;
    if (step < QUESTIONS.length - 1) setStep((s) => s + 1);
    else setDone(true);
  }

  function restart() {
    setStep(0);
    setAnswers({});
    setDone(false);
  }

  const needs = answers.needs ?? [];
  const roadmap = useMemo(() => {
    // Always include website + brand as the available-now foundation; add chosen setup steps.
    const include = new Set<string>(["website", "brand", ...needs]);
    return ALL_STEPS.filter((s) => include.has(s.key));
  }, [needs]);

  const location = answers.location?.[0] ?? "your country";

  const mailtoHref = useMemo(() => {
    const lines = [
      "Hi Start50 team,",
      "",
      "I used the Company Setup planner and I'd like to get started / join early access.",
      "",
      `Stage: ${(answers.stage ?? ["—"]).join(", ")}`,
      `Location: ${(answers.location ?? ["—"]).join(", ")}`,
      `People: ${(answers.people ?? ["—"]).join(", ")}`,
      `Needs: ${(answers.needs ?? ["—"]).join(", ")}`,
      "",
      "Please send me my setup roadmap and next steps.",
    ];
    return `mailto:${site.contactEmail}?subject=${encodeURIComponent("Company setup plan — early access")}&body=${encodeURIComponent(lines.join("\n"))}`;
  }, [answers]);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute inset-0 bg-navy-radial" aria-hidden />
        <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-50" aria-hidden />
        <div className="container relative py-12 text-center md:py-16">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[12.5px] font-semibold text-white/80">
            <Sparkles className="size-3.5 text-gold" /> Free · takes about a minute
          </span>
          <h1 className="mx-auto mt-5 max-w-2xl text-balance text-3xl text-white md:text-5xl">
            Build your <span className="text-gradient-brand">company setup plan</span>
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-white/75">
            Answer a few questions and we&apos;ll map the exact steps to set up and launch your
            business — what you can do today, and what&apos;s coming with our partners.
          </p>
        </div>
        <div className="rule-brand" />
      </section>

      <Section tone="light">
        <div className="mx-auto max-w-2xl">
          {!done ? (
            <div className="rounded-3xl border border-border bg-white p-6 md:p-8">
              {/* progress */}
              <div className="flex items-center gap-2">
                {QUESTIONS.map((_, i) => (
                  <span
                    key={i}
                    className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-violet" : "bg-border"}`}
                  />
                ))}
              </div>
              <p className="mt-6 text-[12px] font-bold uppercase tracking-wider text-violet">
                Step {step + 1} of {QUESTIONS.length}
              </p>
              <h2 className="mt-1 text-2xl text-navy">{current.q}</h2>
              {current.help && <p className="mt-1 text-sm text-muted-foreground">{current.help}</p>}

              <div className="mt-6 grid gap-3">
                {current.options.map((o) => {
                  const on = selected.includes(o.v);
                  return (
                    <button
                      key={o.v}
                      type="button"
                      onClick={() => choose(o.v)}
                      className={`flex items-center justify-between rounded-2xl border p-4 text-left text-[15px] font-medium transition-all ${
                        on
                          ? "border-violet bg-violet/5 text-navy"
                          : "border-border bg-white text-navy hover:border-violet/40 hover:bg-softwhite"
                      }`}
                    >
                      {o.label}
                      <span
                        className={`inline-flex size-6 items-center justify-center rounded-full border ${
                          on ? "border-violet bg-violet text-white" : "border-border text-transparent"
                        }`}
                      >
                        <Check className="size-4" />
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-7 flex items-center justify-between">
                <Button
                  variant="ghost"
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                  disabled={step === 0}
                  className={step === 0 ? "invisible" : ""}
                >
                  <ArrowLeft className="size-4" /> Back
                </Button>
                {current.multi && (
                  <Button onClick={() => next()} disabled={!selected.length}>
                    Build my plan <ArrowRight className="size-4" />
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-border bg-white p-6 md:p-8">
              <p className="text-[12px] font-bold uppercase tracking-wider text-violet">Your setup roadmap</p>
              <h2 className="mt-1 text-2xl text-navy">Start with your website</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Based in {location}. Your website is the fastest win and all most people need to start
                selling — registering a company is optional and comes later, only when you&apos;re ready.
              </p>

              <ol className="mt-6 space-y-3">
                {roadmap.map((s, i) => (
                  <li key={s.key} className="flex gap-4 rounded-2xl border border-border bg-white p-4">
                    <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-gradient-soft text-white">
                      <s.icon className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-bold text-muted-foreground/70">STEP {i + 1}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold ${
                            s.status === "now" ? "bg-violet/10 text-violet" : "bg-softwhite text-muted-foreground"
                          }`}
                        >
                          {s.status === "now" ? "Available now" : "Coming soon"}
                        </span>
                      </div>
                      <h3 className="mt-0.5 text-base text-navy">{s.title}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">{s.body}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="mt-7 rounded-2xl bg-softwhite p-4 text-xs text-muted-foreground">
                Honest note: Start50 doesn&apos;t file incorporations or give legal advice itself.
                Company registration, banking, accounting and compliance are being rolled out with
                licensed partners and are marked &ldquo;coming soon.&rdquo; Your website and brand are
                live to build today.
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <Link href="/build">Start your website — $50 <ArrowRight className="size-5" /></Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <a href={mailtoHref}><Mail className="size-4" /> Email me this plan</a>
                </Button>
                <Button variant="ghost" size="lg" onClick={restart}>
                  <RotateCcw className="size-4" /> Start over
                </Button>
              </div>
            </div>
          )}
        </div>
      </Section>
    </>
  );
}
