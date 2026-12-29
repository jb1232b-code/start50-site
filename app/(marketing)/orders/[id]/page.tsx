import type { Metadata } from "next";
import { OrderTracker } from "@/components/checkout/order-tracker";
import { getOrder, getOrderSiteSlug } from "@/lib/db/records";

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
  const [order, slug] = await Promise.all([getOrder(id), getOrderSiteSlug(id)]);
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
        <OrderTracker order={order} id={id} isNew={sp?.new === "1"} liveUrl={liveUrl} />
      </div>
    </section>
  );
}
