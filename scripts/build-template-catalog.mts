// Generates lib/catalog/templates.generated.json — the template library.
//   npx tsx scripts/build-template-catalog.mts
// Deterministic and free (no API calls). Each industry gets 12 templates, every one a
// genuinely different render:
//   • 10 look × layout pairs — the industry's most suitable looks first, each with the two
//     page layouts that suit that look;
//   • 2 extra section ARRANGEMENTS of the classic layout (only the classic layout has
//     arrangements, so these are never duplicates of another entry).
// Fails if the library would hold fewer than 1,000 templates.

import { writeFileSync } from "node:fs";
import { INDUSTRIES } from "../lib/catalog/industries.ts";
import { PERSONALITY_KEYS, PERSONALITIES, type PersonalityKey } from "../lib/generator/personalities.ts";
import { ARCHETYPES_BY_PERSONALITY, deriveDesign, hashString } from "../lib/generator/design-director.ts";

const PER_INDUSTRY = 12;
const ACRONYM: Record<string, string> = { saas: "SaaS", dj: "DJ", it: "IT", hr: "HR", seo: "SEO", ngo: "NGO", pr: "PR", ev: "EV", ai: "AI", diy: "DIY", cctv: "CCTV", hvac: "HVAC", b2b: "B2B", pt: "PT" };
const title = (s: string) => s.split("-").map((w) => ACRONYM[w] ?? w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
const CATEGORY_LABEL: Record<string, string> = { "food-beverage": "Food & Beverage" };

// Short evocative names, as template galleries use. Unique within an industry.
const WORDS = ("Ember Atlas Harbor Juniper Marlowe Solace Verona Linden Cobalt Saffron Aster Halcyon Meridian Osprey Tamarind Willow Onyx " +
  "Sienna Lumen Fable Quill Bramble Cinder Dune Everly Fjord Garnet Haven Indigo Jasper Kestrel Lyric Mosaic Nimbus Opal Pinnacle " +
  "Quartz Rowan Sable Thistle Umber Vesper Wren Yarrow Zephyr Alder Birch Cedar Dahlia Elm Fern Grove Hazel Iris Jade Kelp Laurel " +
  "Maple Nettle Olive Poppy Reed Sage Tansy Vale Wisteria Amber Basalt Coral Delta Echo Flint Glacier Horizon Isle Keystone Lagoon " +
  "Mesa North Orbit Prairie Quay Ridge Summit Tide Upland Vista Wharf Arbor Beacon Canvas Drift Easel Folio Gallery Hearth Ink Jetty " +
  "Kiln Loom Manor Nook Parlor Quarry Relic Studio Trellis Urn Vellum Workshop Aurora Bloom Crest Dawn Eden Flora Gleam Halo Ivory " +
  "Jewel Lark Muse Noble Oasis Pearl Rise Silk Terra Unity Velvet Wave Zenith").split(" ");

type Entry = { id: string; name: string; industry: string; industryLabel: string; category: string; categoryLabel: string; look: string; layout: string; seed: string };
const out: Entry[] = [];

for (const bp of INDUSTRIES) {
  const suitable = bp.suitablePersonalities.filter((p): p is PersonalityKey => (PERSONALITY_KEYS as readonly string[]).includes(p));
  const looks = [...new Set<PersonalityKey>([...suitable, ...PERSONALITY_KEYS])];
  const combos: { look: PersonalityKey; layout: string; variant: string }[] = [];
  for (const look of looks) {
    for (const layout of ARCHETYPES_BY_PERSONALITY[look]) {
      if (combos.length < PER_INDUSTRY - 2) combos.push({ look, layout, variant: "" });
    }
  }
  // Two more arrangements of the classic layout, for the best-suited looks that offer it.
  const classicLooks = looks.filter((l) => ARCHETYPES_BY_PERSONALITY[l].includes("classic"));
  const seenFp = new Set<string>();
  const fpOf = (look: string, seed: string) =>
    deriveDesign({ slug: seed, industryId: bp.id, personality: look, archetype: "classic", lockSeed: seed }).fingerprint;
  for (const c of combos) if (c.layout === "classic") seenFp.add(fpOf(c.look, `tpl:${bp.id}:${c.look}:classic`));
  for (const look of classicLooks) {
    if (combos.length >= PER_INDUSTRY) break;
    for (const v of ["b", "c", "d", "e", "f"]) {
      const fp = fpOf(look, `tpl:${bp.id}:${look}:classic:${v}`);
      if (seenFp.has(fp)) continue; // same arrangement as one we already have — not a new template
      seenFp.add(fp);
      combos.push({ look, layout: "classic", variant: v });
      break;
    }
  }

  const usedWords = new Set<string>();
  for (const c of combos.slice(0, PER_INDUSTRY)) {
    const id = `${bp.id}--${c.look}-${c.layout}${c.variant ? "-" + c.variant : ""}`;
    let wi = hashString(id) % WORDS.length;
    while (usedWords.has(WORDS[wi])) wi = (wi + 1) % WORDS.length;
    usedWords.add(WORDS[wi]);
    out.push({
      id, name: WORDS[wi],
      industry: bp.id, industryLabel: title(bp.id),
      category: bp.category, categoryLabel: CATEGORY_LABEL[bp.category] ?? title(bp.category),
      look: c.look, layout: c.layout,
      seed: `tpl:${bp.id}:${c.look}:${c.layout}${c.variant ? ":" + c.variant : ""}`,
    });
  }
}

const ids = new Set(out.map((t) => t.id));
if (ids.size !== out.length) throw new Error("duplicate template ids");
if (out.length < 1000) throw new Error(`only ${out.length} templates — the library must hold at least 1,000`);
writeFileSync(new URL("../lib/catalog/templates.generated.json", import.meta.url), JSON.stringify(out, null, 0).replace(/},{/g, "},\n{") + "\n");
const by = (k: keyof Entry) => Object.entries(out.reduce((m: Record<string, number>, t) => ((m[t[k]] = (m[t[k]] ?? 0) + 1), m), {})).map(([a, b]) => `${a} ${b}`).join(", ");
console.log(`templates: ${out.length} across ${INDUSTRIES.length} industries`);
console.log(`by look:   ${by("look")}`);
console.log(`by layout: ${by("layout")}`);
void PERSONALITIES;
