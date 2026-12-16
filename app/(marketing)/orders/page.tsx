import type { Metadata } from "next";
import { OrdersList } from "@/components/checkout/orders-list";

export const metadata: Metadata = {
  title: "Your orders",
  robots: { index: false, follow: false },
};

export default function OrdersPage() {
  return (
    <section className="bg-softwhite py-12 md:py-16">
      <div className="container">
        <h1 className="text-3xl text-navy md:text-4xl">Your orders</h1>
        <p className="mt-2 text-muted-foreground">Track the services you’ve ordered. Saved on this device.</p>
        <div className="mt-8">
          <OrdersList />
        </div>
      </div>
    </section>
  );
}
