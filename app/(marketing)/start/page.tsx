import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAllProducts } from "@/lib/catalog";
import { launchKits } from "@/lib/content/kits";
import { ComingSoon } from "@/components/marketing/coming-soon";

export const metadata: Metadata = {
  title: "Start your $50 website",
  description: "Describe your business and get a professional website in minutes.",
  robots: { index: false },
};

/**
 * /start used to hold an order form for every service. Only the website can be bought
 * today, and it is built in the builder, so this address now sends people there. A link
 * that names a service or kit that is not on sale yet shows a Coming soon page instead of
 * an order form.
 */
export default async function StartPage({
  searchParams,
}: {
  searchParams: Promise<{ product?: string; kit?: string; idea?: string; campaign?: string }>;
}) {
  const sp = await searchParams;

  const kit = sp.kit ? launchKits.find((k) => k.slug === sp.kit) : undefined;
  if (kit) return <ComingSoon title={kit.name} />;

  if (sp.product) {
    const product = getAllProducts().find((p) => p.slug === sp.product || p.id === sp.product);
    if (product && product.availability !== "available") return <ComingSoon title={product.name} />;
  }

  const q = new URLSearchParams();
  if (sp.idea) q.set("idea", sp.idea);
  if (sp.campaign) q.set("campaign", sp.campaign);
  redirect(q.size ? `/build?${q.toString()}` : "/build");
}
