import type { Metadata } from "next";
import { OrderTracker } from "@/components/checkout/order-tracker";
import { getOrder } from "@/lib/db/records";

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
  const order = await getOrder(id);
  return (
    <section className="bg-softwhite py-10 md:py-14">
      <div className="container">
        <OrderTracker order={order} id={id} isNew={sp?.new === "1"} />
      </div>
    </section>
  );
}
