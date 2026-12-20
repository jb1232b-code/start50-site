import { describe, it, expect } from "vitest";
import { PERSONALITY_KEYS } from "@/lib/generator/personalities";
import {
  routeModel, brandPrompt, resolveHeroBg, BRAND_ASSET_PLAN,
  type AssetRole,
} from "@/lib/generator/image-router";

const ROLES: AssetRole[] = ["hero-bg", "texture", "pattern", "logo"];
// Models the router is allowed to choose (real Higgsfield image-model ids).
const KNOWN_MODELS = new Set(["soul_cinematic", "flux_2", "z_image", "recraft_v4_1"]);

describe("image-router", () => {
  it("routes every role × personality to a known model with an aspect", () => {
    for (const p of PERSONALITY_KEYS) {
      for (const role of ROLES) {
        const c = routeModel(role, p);
        expect(KNOWN_MODELS.has(c.model)).toBe(true);
        expect(c.aspect).toMatch(/^\d+:\d+$/);
        expect(typeof c.useCase).toBe("string");
      }
    }
  });

  it("is deterministic — same inputs, same choice", () => {
    for (const p of PERSONALITY_KEYS) {
      expect(routeModel("hero-bg", p)).toEqual(routeModel("hero-bg", p));
    }
  });

  it("sends dark personalities to Soul Cinema and the rest to FLUX for hero backgrounds", () => {
    expect(routeModel("hero-bg", "studio").model).toBe("soul_cinematic");
    expect(routeModel("hero-bg", "cinematic").model).toBe("soul_cinematic");
    expect(routeModel("hero-bg", "editorial").model).toBe("flux_2");
    expect(routeModel("hero-bg", "vivid").model).toBe("flux_2");
  });

  it("gives every personality a non-empty, text-free hero-bg prompt recipe", () => {
    for (const p of PERSONALITY_KEYS) {
      const prompt = brandPrompt("hero-bg", p);
      expect(prompt.length).toBeGreaterThan(40);
      expect(prompt.toLowerCase()).toContain("no text");
    }
  });

  it("has a build plan and a hero-background asset for every personality", () => {
    expect(BRAND_ASSET_PLAN).toHaveLength(PERSONALITY_KEYS.length);
    // Library is generated + committed: every personality resolves to a webp asset.
    for (const p of PERSONALITY_KEYS) {
      expect(resolveHeroBg(p)).toMatch(/^\/brand\/bg\/.+\.webp$/);
    }
  });
});
