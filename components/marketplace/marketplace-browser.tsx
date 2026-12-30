"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { ProductCard } from "./product-card";
import type { PublicProduct, Category } from "@/lib/catalog/types";

type Sort = "featured" | "price-asc" | "price-desc";

export function MarketplaceBrowser({
  products,
  categories,
}: {
  products: PublicProduct[];
  categories: Category[];
}) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<string>("all");
  const [sort, setSort] = useState<Sort>("featured");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = products.filter((p) => {
      const inCat = active === "all" || p.categorySlug === active;
      const inQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return inCat && inQuery;
    });
    if (sort === "price-asc") list = [...list].sort((a, b) => a.startingPrice - b.startingPrice);
    else if (sort === "price-desc") list = [...list].sort((a, b) => b.startingPrice - a.startingPrice);
    else list = [...list].sort((a, b) => Number(b.popular ?? false) - Number(a.popular ?? false));
    // What can be bought today always comes first.
    list = [...list].sort((a, b) => Number(b.availability === "available") - Number(a.availability === "available"));
    return list;
  }, [products, query, active, sort]);

  return (
    <div>
      {/* Controls */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search services…"
            aria-label="Search services"
            className="h-11 w-full rounded-full border border-input bg-white pl-11 pr-4 text-[15px] text-navy outline-none transition-colors focus:border-violet focus:ring-2 focus:ring-violet/20"
          />
        </div>
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="size-4 text-muted-foreground" />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            aria-label="Sort services"
            className="h-11 rounded-full border border-input bg-white px-4 text-sm font-medium text-navy outline-none focus:border-violet focus:ring-2 focus:ring-violet/20"
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </select>
        </div>
      </div>

      {/* Category chips */}
      <div className="mt-5 flex flex-wrap gap-2">
        <Chip label="All" active={active === "all"} onClick={() => setActive("all")} />
        {categories.map((c) => (
          <Chip key={c.slug} label={c.name} active={active === c.slug} onClick={() => setActive(c.slug)} />
        ))}
      </div>

      {/* Results */}
      {filtered.length > 0 ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-dashed border-border bg-softwhite p-10 text-center">
          <p className="text-muted-foreground">No services match “{query}”. Try a different search or category.</p>
        </div>
      )}

      <p className="mt-6 text-sm text-muted-foreground">
        Showing {filtered.length} of {products.length} services
      </p>
    </div>
  );
}

function Chip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
        active
          ? "border-violet bg-violet text-white"
          : "border-border bg-white text-navy hover:border-violet hover:text-violet"
      }`}
    >
      {label}
    </button>
  );
}
