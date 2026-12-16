import type { Metadata } from "next";
import { CheckoutView } from "@/components/checkout/checkout-view";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <section className="bg-softwhite py-12 md:py-16">
      <div className="container">
        <h1 className="text-3xl text-navy md:text-4xl">Checkout</h1>
        <p className="mt-2 text-muted-foreground">Guest checkout — no account required.</p>
        <div className="mt-8">
          <CheckoutView />
        </div>
      </div>
    </section>
  );
}
