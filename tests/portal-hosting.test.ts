import { describe, expect, it } from "vitest";
import { addYears, hostingStatus, paidThroughFrom, FEATURES, featureByKey, priceLabel } from "@/lib/portal/features";

const created = "2026-12-30T10:00:00.000Z";

describe("hosting dates", () => {
  it("includes the first year", () => {
    expect(paidThroughFrom(created, [])).toBe("2027-12-30T10:00:00.000Z");
  });
  it("adds a year to the paid date for an early renewal", () => {
    expect(paidThroughFrom(created, ["2027-11-15T00:00:00.000Z"])).toBe("2028-12-30T10:00:00.000Z");
  });
  it("runs a late renewal from the day it was paid", () => {
    expect(paidThroughFrom(created, ["2028-03-01T00:00:00.000Z"])).toBe("2029-03-01T00:00:00.000Z");
  });
  it("applies renewals in date order", () => {
    expect(paidThroughFrom(created, ["2028-12-01T00:00:00.000Z", "2027-12-01T00:00:00.000Z"])).toBe("2029-12-30T10:00:00.000Z");
  });
});

describe("hosting state", () => {
  const through = addYears(created, 1);
  const at = (iso: string) => hostingStatus(through, new Date(iso)).state;
  it("is active while paid and outside the renewal window", () => expect(at("2027-06-01T00:00:00Z")).toBe("active"));
  it("is due inside 60 days of the date", () => expect(at("2027-11-15T00:00:00Z")).toBe("due"));
  it("stays online for 14 days after the date", () => {
    expect(at("2027-12-31T00:00:00Z")).toBe("grace");
    expect(at("2028-01-13T09:00:00Z")).toBe("grace");
  });
  it("goes offline after the grace period", () => expect(at("2028-01-13T11:00:00Z")).toBe("offline"));
});

describe("catalogue", () => {
  it("prices every buyable feature", () => {
    for (const f of FEATURES.filter((x) => x.availability === "buyable")) expect(f.price).toBeGreaterThan(0);
  });
  it("labels billing honestly", () => {
    expect(priceLabel(featureByKey("hosting")!)).toBe("US$39 a year");
    expect(priceLabel(featureByKey("ai-edits")!)).toBe("US$10 one-time");
  });
});
