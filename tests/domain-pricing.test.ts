import { describe, expect, it } from "vitest";
import { namesAcrossTlds, parseDomainName, retailPrices, suggestLabels } from "@/lib/domains/pricing";

describe("retail prices", () => {
  it("prices the first year and the renewal separately, each ending in .99", () => {
    expect(retailPrices({ available: true, premium: false, registerCost: 13.99, renewCost: 21.99 })).toEqual({ firstYear: 18.99, renewal: 27.99 });
    expect(retailPrices({ available: true, premium: false, registerCost: 1.49, renewCost: 75.99 })).toEqual({ firstYear: 4.99, renewal: 86.99 });
  });
  it("never sells below cost plus the margin", () => {
    for (const cost of [1.49, 8, 13.99, 21.99, 60]) {
      const p = retailPrices({ available: true, premium: false, registerCost: cost, renewCost: cost })!;
      expect(p.firstYear).toBeGreaterThanOrEqual(cost * 1.1 + 3);
      expect(p.renewal).toBe(p.firstYear);
    }
  });
  it("does not price taken or premium names", () => {
    expect(retailPrices({ available: false, premium: false, registerCost: 12, renewCost: 12 })).toBeNull();
    expect(retailPrices({ available: true, premium: true, registerCost: 900, renewCost: 12 })).toBeNull();
  });
});

describe("domain name parsing", () => {
  it("cleans up what people type", () => {
    expect(parseDomainName("  Olive Table.COM ")).toMatchObject({ ok: true, name: "olivetable.com" });
    expect(parseDomainName("https://www.olivetable.com/menu")).toMatchObject({ ok: true, name: "olivetable.com" });
    expect(parseDomainName("olivetable")).toMatchObject({ ok: true, name: "olivetable.com" });
  });
  it("refuses names that cannot be registered", () => {
    for (const bad of ["", "ab", "-olive.com", "olive-.com", "olive.table.com", "olive_table.com", "olivé.com", "olive.sg", "olive.ai", "ab--cd.com"]) {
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
  it("offers a name on every ending sold", () => {
    expect(namesAcrossTlds("olivetable")).toContain("olivetable.com");
    expect(namesAcrossTlds("olivetable")).toContain("olivetable.co");
    expect(parseDomainName("olivetable.co")).toMatchObject({ ok: true, tld: "co" });
  });
});
