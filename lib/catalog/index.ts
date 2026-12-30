import "server-only";
import { categories, products } from "./data";
import { productSchema, type Product, type PublicProduct, type Category } from "./types";

/* Validate the catalogue once at module load so bad data fails fast in dev/CI. */
for (const p of products) {
  const result = productSchema.safeParse(p);
  if (!result.success) {
    throw new Error(`Invalid catalogue product "${p.id}": ${result.error.message}`);
  }
}

/** Remove admin-only commercial economics before anything reaches the client. */
export function toPublicProduct(p: Product): PublicProduct {
  // Destructure the internal field out; return the rest.
  const { internal: _internal, ...pub } = p;
  void _internal;
  return pub;
}

export function getCategories(): Category[] {
  return categories;
}

export function getCategory(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}

export function getAllProducts(): PublicProduct[] {
  return products.map(toPublicProduct);
}

export function getProductsByCategory(categorySlug: string): PublicProduct[] {
  return products.filter((p) => p.categorySlug === categorySlug).map(toPublicProduct);
}

export function getProduct(categorySlug: string, slug: string): PublicProduct | undefined {
  const match = products.find((p) => p.categorySlug === categorySlug && p.slug === slug);
  return match ? toPublicProduct(match) : undefined;
}

/** For generateStaticParams — every category/product pair. */
export function getProductParams(): { category: string; slug: string }[] {
  return products.map((p) => ({ category: p.categorySlug, slug: p.slug }));
}

/** Count of available products per category (for the marketplace index). */
export function getCategoryCounts(): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const p of products) counts[p.categorySlug] = (counts[p.categorySlug] ?? 0) + 1;
  return counts;
}

/** Categories that have at least one service on sale today. */
export function getOpenCategories(): Set<string> {
  return new Set(products.filter((p) => p.availability === "available").map((p) => p.categorySlug));
}

/* ---- Admin-only (full economics). Never import into a client component. ---- */
export function getProductsWithInternal(): Product[] {
  return products;
}
