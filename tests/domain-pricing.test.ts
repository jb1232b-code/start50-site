import { describe, expect, it } from "vitest";
import { parseDomainName, retailPrice, suggestLabels } from "@/lib/domains/pricing";

describe("retail price", () => {
  it("is one yearly price from the higher of register and renew cost, ending in .99", () => {
    expect(retailPrice({ available: true, premium: false, registerCost: 12.4, renewCost: 15.1 })).toBe(19.99);
    expect(retailPrice({ available: true, premium: false, registerCost: 11.9, renewCost: 11.9 })).toBe(16.99);
  });
  it("never sells below cost", () => {
    for (const cost of [8, 12.4, 15.1, 29.99, 60]) {
      expect(retailPrice({ available: true, premium: false, registerCost: cost, renewCost: cost })!).toBeGreaterThan(cost * 1.1 + 2.9);
    }
  });
  it("does not price taken or premium names", () => {
    expect(retailPrice({ available: false, premium: false, registerCost: 12, renewCost: 12 })).toBeNull();
    expect(retailPrice({ available: true, premium: true, registerCost: 900, renewCost: 12 })).toBeNull();
  });
});

describe("domain name parsing", () => {
  it("cleans up what people type", () => {
    expect(parseDomainName("  Olive Table.COM ")).toMatchObject({ ok: true, name: "olivetable.com" });
    expect(parseDomainName("https://www.olivetable.com/menu")).toMatchObject({ ok: true, name: "olivetable.com" });
    expect(parseDomainName("olivetable")).toMatchObject({ ok: true, name: "olivetable.com" });
  });
  it("refuses names that cannot be registered", () => {
    for (const bad of ["", "ab", "-olive.com", "olive-.com", "olive.table.com", "olive_table.com", "olivé.com", "olive.io", "ab--cd.com"]) {
      expect(parseDomainName(bad).ok).toBe(false);
    }
  });
});

describe("suggestions", () => {
  it("builds registrable candidates from a business name", () => {
    const s = suggestLabels("Ember & Olive", "Bristol");
    expect(s[0]).toBe("emberandolive");
    expect(s).toContain("emberandolivebristol");
    for (const l of s) expect(parseDomainName(l).ok).toBe(true);
  });
});
