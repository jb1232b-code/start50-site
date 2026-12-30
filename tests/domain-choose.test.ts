import { describe, expect, it } from "vitest";
import { cheapestOffers, pickForPurchase } from "@/lib/domains/choose";
import type { DomainQuote } from "@/lib/domains/types";

const q = (name: string, registerCost: number | null, renewCost: number | null, extra: Partial<DomainQuote> = {}): DomainQuote =>
  ({ name, available: registerCost != null, premium: false, registerCost, renewCost, ...extra });

describe("choosing a registrar", () => {
  const a = { provider: "a", quotes: [q("olive.com", 13.99, 21.99), q("olive.co", 29.99, 44.99), q("taken.com", null, null)] };
  const b = { provider: "b", quotes: [q("olive.com", 11.9, 11.9), q("olive.co", 31, 30), q("taken.com", null, null)] };

  it("offers each name from the cheapest registrar", () => {
    const offers = cheapestOffers(["olive.com", "olive.co"], [a, b]);
    expect(offers[0]).toMatchObject({ provider: "b", registerCost: 11.9 });
    expect(offers[1]).toMatchObject({ provider: "a", registerCost: 29.99 });
  });
  it("keeps selling when one registrar is down", () => {
    expect(cheapestOffers(["olive.com"], [a])[0]).toMatchObject({ provider: "a", available: true });
  });
  it("breaks a first-year tie on the renewal price", () => {
    const c = { provider: "c", quotes: [q("olive.com", 11.9, 10)] };
    expect(cheapestOffers(["olive.com"], [b, c])[0].provider).toBe("c");
  });
  it("calls a name taken only when no registrar can register it", () => {
    expect(cheapestOffers(["taken.com"], [a, b])[0].available).toBe(false);
    const half = { provider: "c", quotes: [q("taken.com", 12, 12)] };
    expect(cheapestOffers(["taken.com"], [a, half])[0]).toMatchObject({ provider: "c", available: true });
  });
  it("never offers a premium name", () => {
    const p = { provider: "p", quotes: [q("olive.com", 5, 5, { premium: true })] };
    expect(cheapestOffers(["olive.com"], [p, a])[0].provider).toBe("a");
  });
  it("says so when nobody answered", () => {
    expect(cheapestOffers(["olive.com"], [])[0]).toMatchObject({ available: false, reason: "no registrar answered" });
  });
});

describe("buying", () => {
  const a = { provider: "a", quotes: [q("olive.com", 13.99, 21.99)] };
  const b = { provider: "b", quotes: [q("olive.com", 11.9, 11.9)] };
  it("buys from the registrar that was quoted when it is still the cheapest", () => {
    expect(pickForPurchase("olive.com", 11.9, "b", [a, b])).toEqual({ provider: "b", cost: 11.9 });
  });
  it("falls back to another registrar only at or below the price the customer paid for", () => {
    expect(pickForPurchase("olive.com", 13.99, "b", [a])).toEqual({ provider: "a", cost: 13.99 });
    expect(pickForPurchase("olive.com", 11.9, "b", [a])).toBeNull(); // b is down and a costs more: refund instead
  });
  it("takes a cheaper registrar that has appeared since the quote", () => {
    expect(pickForPurchase("olive.com", 13.99, "a", [a, b])).toEqual({ provider: "b", cost: 11.9 });
  });
});
