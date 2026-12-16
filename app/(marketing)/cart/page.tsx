import type { Metadata } from "next";
import { CartView } from "@/components/checkout/cart-view";

export const metadata: Metadata = {
  title: "Your cart",
  robots: { index: false, follow: false },
};

export default function CartPage() {
  return (
    <section className="bg-softwhite py-12 md:py-16">
      <div className="container">
        <h1 className="text-3xl text-navy md:text-4xl">Your cart</h1>
        <p className="mt-2 text-muted-foreground">Review your services, then check out as a guest.</p>
        <div className="mt-8">
          <CartView />
        </div>
      </div>
    </section>
  );
}
