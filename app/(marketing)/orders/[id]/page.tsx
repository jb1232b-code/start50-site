import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderTracker } from "@/components/checkout/order-tracker";

export const metadata: Metadata = {
  title: "Order status",
  robots: { index: false, follow: false },
};

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <section className="bg-softwhite py-10 md:py-14">
      <div className="container">
        <Suspense fallback={<div className="mx-auto max-w-4xl text-sm text-muted-foreground">Loading…</div>}>
          <OrderTracker id={id} />
        </Suspense>
      </div>
    </section>
  );
}
