import { describe, it, expect } from "vitest";
import {
  deriveDesign,
  resolveDesign,
  fingerprintOf,
  hashString,
  sectionKindsOf,
} from "@/lib/generator/design-director";
import { coverageGaps, variantById, variantsFor } from "@/lib/generator/variants";
import { PERSONALITY_KEYS } from "@/lib/generator/personalities";
import { INDUSTRIES, matchIndustry } from "@/lib/catalog/industries";
import type { GeneratedSite } from "@/lib/generator/site-schema";

describe("variant registry coverage", () => {
  it("every personality has a variant for every slot", () => {
    expect(coverageGaps()).toEqual([]);
  });

  it("variantsFor only returns compatible variants", () => {
    for (const p of PERSONALITY_KEYS) {
      for (const v of variantsFor("hero", p)) {
        expect(v.compatible).toContain(p);
      }
    }
  });
});

describe("Design Director determinism", () => {
  it("same slug + industry → identical spec", () => {
    const a = deriveDesign({ slug: "hearth-and-crumb", industryId: "restaurant" });
    const b = deriveDesign({ slug: "hearth-and-crumb", industryId: "restaurant" });
    expect(a).toEqual(b);
    expect(a.fingerprint).toBe(b.fingerprint);
  });

  it("hashString is stable", () => {
    expect(hashString("start50")).toBe(hashString("start50"));
  });

  it("chosen variants are valid and compatible with the chosen personality", () => {
    const d = deriveDesign({ slug: "northbridge-advisory", industryId: "consulting" });
    const slots = [d.layout.nav, d.layout.footer, ...Object.values(d.layout.sectionVariants)];
    for (const id of slots) {
      const v = variantById(id);
      expect(v, `variant ${id} exists`).toBeTruthy();
      expect(v!.compatible).toContain(d.personality);
    }
  });

  it("only includes variants for section kinds that are present", () => {
    const d = deriveDesign({ slug: "x", industryId: "restaurant", sectionKinds: ["hero", "services", "cta"] });
    expect(Object.keys(d.layout.sectionVariants).sort()).toEqual(["cta", "hero", "services"]);
  });
});

describe("Diversity (council §7)", () => {
  it("different slugs in the same industry produce varied structures", () => {
    const slugs = ["cafe-one", "cafe-two", "cafe-three", "cafe-four", "cafe-five", "cafe-six"];
    const fps = slugs.map((s) => deriveDesign({ slug: s, industryId: "cafe" }).fingerprint);
    const unique = new Set(fps);
    // Expect strong divergence — at least 5 of 6 distinct without even using recent-list.
    expect(unique.size).toBeGreaterThanOrEqual(5);
  });

  it("re-rolls to avoid a known recent fingerprint", () => {
    const first = deriveDesign({ slug: "same-seed", industryId: "gym" });
    const second = deriveDesign({ slug: "same-seed", industryId: "gym", recentFingerprints: [first.fingerprint] });
    expect(second.fingerprint).not.toBe(first.fingerprint);
  });

  it("a locked seed reproduces the exact design and ignores recent list", () => {
    const base = deriveDesign({ slug: "locked", industryId: "salon" });
    const relocked = deriveDesign({ slug: "locked", industryId: "salon", lockSeed: base.seed, recentFingerprints: [base.fingerprint] });
    expect(relocked.fingerprint).toBe(base.fingerprint);
  });

  it("spans many personalities across the full industry set", () => {
    const seen = new Set<string>();
    for (const bp of INDUSTRIES) {
      for (const n of [0, 1, 2]) {
        seen.add(deriveDesign({ slug: `${bp.id}-${n}`, industryId: bp.id }).personality);
      }
    }
    // The Director should reach well beyond the original 2 auto-skins.
    expect(seen.size).toBeGreaterThanOrEqual(6);
  });
});

describe("Personality override", () => {
  it("honours a valid personality override", () => {
    const d = deriveDesign({ slug: "anything", industryId: "restaurant", personality: "minimal" });
    expect(d.personality).toBe("minimal");
  });
  it("ignores an invalid personality override", () => {
    const d = deriveDesign({ slug: "anything", industryId: "restaurant", personality: "not-a-real-one" });
    expect(PERSONALITY_KEYS as readonly string[]).toContain(d.personality);
  });
});

describe("Back-compat resolveDesign", () => {
  const legacy: GeneratedSite = {
    schemaVersion: 1,
    slug: "old-bakery",
    businessName: "Old Town Bakery",
    template: "classic",
    theme: { primary: "#8a5a2b", accent: "#d9a441", background: "#ffffff", text: "#0a0a0a", font: "serif", radius: "soft" },
    nav: [{ label: "Home", href: "/" }],
    pages: [
      { path: "/", title: "Home", sections: [
        { kind: "hero", headline: "Fresh daily", subhead: "Bakes", ctaLabel: "Order", ctaHref: "/contact" },
        { kind: "services", title: "Our bakes", items: [{ name: "Sourdough", description: "Daily" }] },
        { kind: "cta", headline: "Order today", ctaLabel: "Order", ctaHref: "/contact" },
      ] },
    ],
    seo: { title: "Old Town Bakery", description: "A bakery" },
    footer: { socials: [] },
  } as GeneratedSite;

  it("derives a stable design for a legacy row with no design block", () => {
    const a = resolveDesign(legacy);
    const b = resolveDesign(legacy);
    expect(a.fingerprint).toBe(b.fingerprint);
    // Only section kinds the site actually uses appear.
    expect(Object.keys(a.layout.sectionVariants).sort()).toEqual(["cta", "hero", "services"]);
  });

  it("infers a sensible industry from the business name", () => {
    expect(matchIndustry("Old Town Bakery fresh bread").id).toBe("bakery");
  });

  it("returns the stored design when present", () => {
    const withDesign: GeneratedSite = { ...legacy, design: deriveDesign({ slug: legacy.slug, industryId: "bakery" }) };
    expect(resolveDesign(withDesign)).toEqual(withDesign.design);
  });

  it("sectionKindsOf collects distinct kinds", () => {
    expect(sectionKindsOf(legacy).sort()).toEqual(["cta", "hero", "services"]);
  });

  it("fingerprintOf is order-independent across sectionVariants insertion", () => {
    const base = deriveDesign({ slug: "fp", industryId: "cafe" });
    const reordered = {
      personality: base.personality,
      layout: {
        ...base.layout,
        sectionVariants: Object.fromEntries(Object.entries(base.layout.sectionVariants).reverse()),
      },
    };
    expect(fingerprintOf(reordered)).toBe(base.fingerprint);
  });
});
