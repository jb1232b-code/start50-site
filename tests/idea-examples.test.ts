import { describe, expect, it } from "vitest";
import { IDEA_EXAMPLES, composeIdea } from "@/lib/content/idea-examples";

describe("idea helper", () => {
  it("writes a description from one answer", () => {
    expect(composeIdea({ kind: "home bakery" })).toBe("A home bakery.");
    expect(composeIdea({ kind: "online shop" })).toBe("An online shop.");
    expect(composeIdea({ kind: "  " })).toBe("");
  });
  it("uses every answer that was given", () => {
    expect(composeIdea({ name: "Sunrise Bakes", kind: "home bakery", place: "Bedok, Singapore", offer: "custom birthday cakes.", special: "less sweet and halal-certified" }))
      .toBe("Sunrise Bakes, a home bakery in Bedok, Singapore offering custom birthday cakes. What makes us different: less sweet and halal-certified.");
  });
  it("has examples long enough to build from", () => {
    for (const e of IDEA_EXAMPLES) { expect(e.text.length).toBeGreaterThan(80); expect(e.label.length).toBeLessThan(24); }
  });
});
