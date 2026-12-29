import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { OrderTracker } from "@/components/checkout/order-tracker";
import { getOrder, getOrderSiteSlug, getOrderOwner } from "@/lib/db/records";

export const metadata: Metadata = {
  title: "Order status",
  robots: { index: false, follow: false },
};

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ new?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const [order, slug, owner] = await Promise.all([getOrder(id), getOrderSiteSlug(id), getOrderOwner(id)]);
  // A portal feature purchase has no build to track: its receipt lives in the dashboard.
  if (order?.feature) redirect("/portal?tab=orders");
  const liveUrl = slug ? `/s/${slug}` : null;
  return (
    <section className="bg-softwhite py-10 md:py-14">
      <div className="container">
        {liveUrl && (
          <div className="mb-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">🎉 Your website is live</p>
            <a
              href={liveUrl}
              target="_blank"
              rel="noopener"
              className="mt-2 inline-block text-lg font-bold text-emerald-800 underline underline-offset-4 break-all"
            >
              start50.co{liveUrl}
            </a>
            <p className="mt-2 text-sm text-emerald-700">
              Open it, share it, and bookmark it. You can edit it any time from your dashboard.
            </p>
          </div>
        )}
        {liveUrl && !owner && (
          <div className="mx-auto mb-6 max-w-4xl rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-900">
            <p className="font-semibold">One step left: create your account to manage this website.</p>
            <p className="mt-1">
              Use the link shown right after payment (we also emailed it to you). Already created it?{" "}
              <a href="/login?next=/portal" className="font-semibold underline">Sign in</a>.
            </p>
          </div>
        )}
        <OrderTracker order={order} id={id} isNew={sp?.new === "1"} liveUrl={liveUrl} />
      </div>
    </section>
  );
}
