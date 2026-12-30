import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Icon } from "@/components/icon";
import { formatUSD } from "@/lib/utils";
import type { PublicProduct } from "@/lib/catalog/types";

function priceLabel(p: PublicProduct) {
  if (p.quote) return "";
  const suffix = p.startingCadence === "monthly" ? "/mo" : p.startingCadence === "yearly" ? "/yr" : "";
  return `${formatUSD(p.startingPrice)}${suffix}`;
}

/** Plain (non-client) card so it renders in both server pages and the client browser. */
export function ProductCard({ product }: { product: PublicProduct }) {
  const soon = product.availability === "coming_soon";
  return (
    <Link
      href={`/marketplace/${product.categorySlug}/${product.slug}`}
      className="group relative flex flex-col rounded-2xl border border-border bg-white p-6 transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-navy/5"
    >
      <div className="flex items-start justify-between">
        <span className="inline-flex size-11 items-center justify-center rounded-xl bg-brand-gradient-soft text-white">
          <Icon name={product.icon} className="size-5" />
        </span>
        {product.popular && !soon && (
          <span className="rounded-full bg-gold px-2.5 py-0.5 text-[11px] font-bold text-navy">Popular</span>
        )}
        {soon && (
          <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-bold text-muted-foreground">
            Coming soon
          </span>
        )}
      </div>
      <h3 className="mt-4 text-lg text-navy">{product.name}</h3>
      <p className="mt-1 flex-1 text-sm text-muted-foreground">{product.tagline}</p>
      <div className="mt-4 flex items-center justify-between">
        {product.quote ? (
          <span className="text-sm font-semibold text-navy">Price on request</span>
        ) : soon ? (
          <span className="text-sm text-muted-foreground">Planned from {priceLabel(product)}</span>
        ) : (
          <span className="text-sm font-semibold text-navy">
            From <span className="text-base">{priceLabel(product)}</span>
          </span>
        )}
        <span className="inline-flex items-center gap-1 text-sm font-semibold text-violet">
          {soon ? "Details" : "View"} <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
