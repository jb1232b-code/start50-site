import type { Metadata } from "next";
import { Clock, ShieldCheck, Sparkles } from "lucide-react";
import { getAllProducts } from "@/lib/catalog";
import { launchKits } from "@/lib/content/kits";
import { QuickLaunch } from "@/components/checkout/quick-launch";
import { CustomBuild } from "@/components/checkout/custom-build";
import type { PublicProduct } from "@/lib/catalog/types";

export const metadata: Metadata = {
  title: "Start — build your $50 website or configure a service",
  description:
    "Describe your business and get a professional website in minutes, or configure any Start50 service. Guest checkout, no account required.",
};

const FLAGSHIP_ID = "launch-website";

const KIT_ICON: Record<string, string> = {
  "online-store": "shoppingCart",
  "service-business": "calendarClock",
  "personal-brand": "sparkles",
  "startup-mvp": "rocket",
};

function kitToProduct(slug: string): PublicProduct | null {
  const kit = launchKits.find((k) => k.slug === slug);
  if (!kit) return null;
  return {
    id: `kit-${kit.slug}`,
    slug: kit.slug,
    categorySlug: "kits",
    name: kit.name,
    tagline: kit.tagline,
    description: kit.description,
    icon: KIT_ICON[kit.slug] ?? "rocket",
    startingPrice: kit.fromPrice,
    startingCadence: "one-time",
    packages: [
      {
        id: "kit",
        name: kit.name,
        price: kit.fromPrice,
        cadence: "one-time",
        summary: kit.tagline,
        deliveryEstimate: "Confirmed at scope",
        features: kit.includes,
      },
    ],
    included: kit.includes,
    excluded: [],
    deliveryEstimate: "Confirmed at scope",
    availability: "available",
  };
}

export default async function StartPage({
  searchParams,
}: {
  searchParams: Promise<{ product?: string; package?: string; kit?: string; idea?: string; campaign?: string }>;
}) {
  const sp = await searchParams;
  const idea = sp.idea ? decodeURIComponent(sp.idea) : undefined;
  const products = getAllProducts();
  const flagship = products.find((p) => p.id === FLAGSHIP_ID)!;

  // Decide the flow.
  let mode: "quick" | "custom" = "quick";
  let customProduct: PublicProduct | null = null;
  let isKit = false;

  if (sp.kit) {
    const kp = kitToProduct(sp.kit);
    if (kp) {
      mode = "custom";
      customProduct = kp;
      isKit = true;
    }
  } else if (sp.product) {
    const found = products.find((p) => p.slug === sp.product || p.id === sp.product);
    if (found && found.id !== FLAGSHIP_ID) {
      mode = "custom";
      customProduct = found;
    }
  }

  const heading =
    mode === "quick"
      ? { eyebrow: "Quick Launch", title: "Your $50 website, in a few steps", lead: "Answer a few questions and we’ll build it for you. No account needed to start." }
      : isKit
        ? { eyebrow: "Business Launch Kit", title: customProduct!.name, lead: customProduct!.description }
        : { eyebrow: "Configure your service", title: customProduct!.name, lead: customProduct!.description };

  return (
    <>
      {/* Compact hero */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute inset-0 bg-navy-radial opacity-80" aria-hidden />
        <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-40" aria-hidden />
        <div className="container relative py-12 md:py-14">
          <p className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wider text-gold">
            <Sparkles className="size-3.5" /> {heading.eyebrow}
          </p>
          <h1 className="mt-2 max-w-2xl text-3xl text-white md:text-4xl">{heading.title}</h1>
          <p className="mt-3 max-w-xl text-white/75">{heading.lead}</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-white/70">
            <span className="inline-flex items-center gap-2"><Clock className="size-4 text-gold" /> Fast delivery</span>
            <span className="inline-flex items-center gap-2"><ShieldCheck className="size-4 text-gold" /> Guest checkout · clear scope before you pay</span>
          </div>
        </div>
        <div className="rule-brand" />
      </section>

      <section className="bg-softwhite py-12 md:py-16">
        <div className="container">
          {mode === "quick" ? (
            <QuickLaunch product={flagship} initialIdea={idea} />
          ) : (
            <CustomBuild
              product={customProduct!}
              initialIdea={idea}
              initialPackageId={sp.package}
              isKit={isKit}
            />
          )}
        </div>
      </section>
    </>
  );
}
