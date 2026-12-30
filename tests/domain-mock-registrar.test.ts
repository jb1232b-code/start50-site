import { beforeEach, describe, expect, it } from "vitest";
import { mockRegistrar as r } from "@/lib/domains/providers/mock";
import { DomainProviderError, type RegistrantContact } from "@/lib/domains/types";

const owner: RegistrantContact = { firstName: "Ada", lastName: "Tan", address1: "1 Test Rd", city: "Singapore", state: "SG", zip: "018989", country: "SG", email: "ada@example.com", phone: "+6581234567" };

describe("registrar contract (in-memory registrar)", () => {
  beforeEach(() => r.reset());

  it("registers once: a retry with the same key does not buy twice", async () => {
    const a = await r.register("olivetable.com", owner, { key: "k1", expectedCost: 12.4 });
    const b = await r.register("olivetable.com", owner, { key: "k1", expectedCost: 12.4 });
    expect(b.expiresAt).toBe(a.expiresAt);
    await expect(r.register("olivetable.com", owner, { key: "k2", expectedCost: 12.4 })).rejects.toMatchObject({ kind: "unavailable" });
  });
  it("refuses a price that moved since the quote", async () => {
    await expect(r.register("olivetable.com", owner, { key: "k1", expectedCost: 9 })).rejects.toMatchObject({ kind: "price_changed" });
  });
  it("marks an outage as retryable and a refusal as final", async () => {
    const slow = await r.register("slowname.com", owner, { key: "k1", expectedCost: 12.4 }).catch((e: DomainProviderError) => e);
    expect(slow).toBeInstanceOf(DomainProviderError);
    expect((slow as DomainProviderError).retryable).toBe(true);
    expect((await r.register("slowname.com", owner, { key: "k1", expectedCost: 12.4 })).name).toBe("slowname.com");
    const no = await r.register("failname.com", owner, { key: "k1", expectedCost: 12.4 }).catch((e: DomainProviderError) => e);
    expect((no as DomainProviderError).retryable).toBe(false);
  });
  it("starts unverified, locked and without auto-renew", async () => {
    await r.register("olivetable.com", owner, { key: "k1", expectedCost: 12.4 });
    expect(await r.state("olivetable.com")).toMatchObject({ locked: true, autorenew: false, registrantVerified: false });
  });
});
