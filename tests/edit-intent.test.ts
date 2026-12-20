import { describe, it, expect } from "vitest";
import { classifyEdit } from "@/lib/generator/edit-intent";

describe("classifyEdit", () => {
  it("routes layout/structure requests to a re-roll (no AI)", () => {
    for (const s of [
      "give me a different homepage layout",
      "shuffle the layout",
      "rearrange the sections",
      "change the structure",
      "mix it up",
      "another layout please",
    ]) {
      expect(classifyEdit(s).kind).toBe("layout");
    }
  });

  it("routes look/personality requests to a personality swap (no AI)", () => {
    expect(classifyEdit("make it more minimal")).toEqual({ kind: "look", personality: "minimal" });
    expect(classifyEdit("make it darker")).toEqual({ kind: "look", personality: "studio" });
    expect(classifyEdit("make it feel more elegant")).toEqual({ kind: "look", personality: "luxe" });
    expect(classifyEdit("go cinematic")).toEqual({ kind: "look", personality: "cinematic" });
    expect(classifyEdit("more playful")).toEqual({ kind: "look", personality: "playful" });
    expect(classifyEdit("make it look professional")).toEqual({ kind: "look", personality: "corporate" });
  });

  it("routes content / colour / image / add requests to the LLM content edit", () => {
    for (const s of [
      "add a menu page",
      "make it warmer",
      "change the colour to forest green",
      "shorten the about section",
      "add a photo of the team",
      "rewrite the headline",
      "add more detail to the services",
    ]) {
      expect(classifyEdit(s).kind).toBe("content");
    }
  });

  it("does not mistake content that merely mentions a style word for a look swap", () => {
    // "professional photo" is content, not a request to switch to the corporate look.
    expect(classifyEdit("add a professional photo to the about page").kind).toBe("content");
  });
});
