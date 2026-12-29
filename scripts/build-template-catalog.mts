// Generates lib/catalog/templates.generated.json — the template library.
//   npx tsx scripts/build-template-catalog.mts
// Deterministic and free (no API calls). Each industry gets 12 templates that differ in
// STRUCTURE and COLOUR:
//   • 4 whole-page layouts (magazine, immersive, side rail, gallery), each under a look that suits it;
//   • 8 classic-layout templates, each with a DIFFERENT hero composition (12 exist);
//   • every template carries its own colour theme (2 per industry keep the site's original
//     colours), so a page of the gallery is never one colour family.
// Fails if the library would hold fewer than 1,000 templates.

import { writeFileSync } from "node:fs";
import { INDUSTRIES } from "../lib/catalog/industries.ts";
import { PERSONALITY_KEYS, type PersonalityKey } from "../lib/generator/personalities.ts";
import { hashString } from "../lib/generator/design-director.ts";
import { VARIANTS } from "../lib/generator/variants.ts";
import { PALETTES } from "../lib/generator/palettes.ts";

const ACRONYM: Record<string, string> = { saas: "SaaS", dj: "DJ", it: "IT", hr: "HR", seo: "SEO", ngo: "NGO", pr: "PR", ev: "EV", ai: "AI", diy: "DIY", cctv: "CCTV", hvac: "HVAC", b2b: "B2B", pt: "PT" };
const title = (s: string) => s.split("-").map((w) => ACRONYM[w] ?? w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
const CATEGORY_LABEL: Record<string, string> = { "food-beverage": "Food & Beverage" };

const WORDS = ("Ember Atlas Harbor Juniper Marlowe Solace Verona Linden Cobalt Saffron Aster Halcyon Meridian Osprey Tamarind Willow Onyx " +
  "Sienna Lumen Fable Quill Bramble Cinder Dune Everly Fjord Garnet Haven Indigo Jasper Kestrel Lyric Mosaic Nimbus Opal Pinnacle " +
  "Quartz Rowan Sable Thistle Umber Vesper Wren Yarrow Zephyr Alder Birch Cedar Dahlia Elm Fern Grove Hazel Iris Jade Kelp Laurel " +
  "Maple Nettle Olive Poppy Reed Sage Tansy Vale Wisteria Amber Basalt Coral Delta Echo Flint Glacier Horizon Isle Keystone Lagoon " +
  "Mesa North Orbit Prairie Quay Ridge Summit Tide Upland Vista Wharf Arbor Beacon Canvas Drift Easel Folio Gallery Hearth Ink Jetty " +
  "Kiln Loom Manor Nook Parlor Quarry Relic Studio Trellis Urn Vellum Workshop Aurora Bloom Crest Dawn Eden Flora Gleam Halo Ivory " +
  "Jewel Lark Muse Noble Oasis Pearl Rise Silk Terra Unity Velvet Wave Zenith").split(" ");

// Which looks suit each whole-page layout (the classic layout takes any look).
const LAYOUT_LOOKS: Record<string, PersonalityKey[]> = {
  magazine: ["editorial", "luxe"],
  immersive: ["cinematic", "studio", "vivid"],
  siderail: ["minimal", "luxe", "corporate", "studio"],
  gallery: ["vivid", "playful"],
};
const HEROES = VARIANTS.filter((v) => v.slot === "hero");

// Sectors where a candy-coloured template would look unserious get the calmer themes.
const SOBER_CATEGORIES = new Set(["professional-services", "health", "property", "technology", "logistics", "manufacturing", "automotive", "home-services", "education"]);
const SOBER = new Set(["paper", "cloud", "sand", "sage", "sky", "periwinkle", "aqua", "mint", "pistachio", "midnight", "ocean", "forest", "graphite", "espresso"]);

type Entry = {
  id: string; name: string; industry: string; industryLabel: string; category: string; categoryLabel: string;
  look: string; layout: string; seed: string; hero?: string; palette?: string;
};
const out: Entry[] = [];

INDUSTRIES.forEach((bp, bi) => {
  const suitable = bp.suitablePersonalities.filter((p): p is PersonalityKey => (PERSONALITY_KEYS as readonly string[]).includes(p));
  const pref = [...new Set<PersonalityKey>([...suitable, ...PERSONALITY_KEYS])]; // preferred look order
  const bestLook = (allowed: readonly PersonalityKey[], avoid: Map<string, number>) =>
    [...allowed].sort((a, b) => (avoid.get(a) ?? 0) - (avoid.get(b) ?? 0) || pref.indexOf(a) - pref.indexOf(b))[0];

  const used = new Map<string, number>(); // spread looks across the 12
  const combos: { look: PersonalityKey; layout: string; hero?: string }[] = [];
  for (const layout of ["magazine", "immersive", "siderail", "gallery"]) {
    const look = bestLook(LAYOUT_LOOKS[layout], used);
    used.set(look, (used.get(look) ?? 0) + 1);
    combos.push({ look, layout });
  }
  // 8 of the 12 hero compositions, starting at a different one per industry.
  for (let k = 0; k < 8; k++) {
    const hero = HEROES[(bi * 5 + k) % HEROES.length];
    const look = bestLook(hero.compatible, used);
    used.set(look, (used.get(look) ?? 0) + 1);
    combos.push({ look, layout: "classic", hero: hero.id });
  }

  const themes = PALETTES.filter((p) => !SOBER_CATEGORIES.has(bp.category) || SOBER.has(p.id));
  const start = hashString(bp.id) % themes.length;
  const usedWords = new Set<string>();
  combos.forEach((c, i) => {
    // Templates 0 and 6 keep the site's original colours; the rest step through the themes
    // with a stride that mixes light and dark ones.
    const palette = i === 0 || i === 6 ? undefined : themes[(start + i * 5) % themes.length].id;
    const id = `${bp.id}--${c.look}-${c.layout}${c.hero ? "-" + c.hero.replace(/^hero-/, "") : ""}--${palette ?? "original"}`;
    let wi = hashString(id) % WORDS.length;
    while (usedWords.has(WORDS[wi])) wi = (wi + 1) % WORDS.length;
    usedWords.add(WORDS[wi]);
    out.push({
      id, name: WORDS[wi],
      industry: bp.id, industryLabel: title(bp.id),
      category: bp.category, categoryLabel: CATEGORY_LABEL[bp.category] ?? title(bp.category),
      look: c.look, layout: c.layout, seed: `tpl:${id}`,
      ...(c.hero ? { hero: c.hero } : {}), ...(palette ? { palette } : {}),
    });
  });
});

if (new Set(out.map((t) => t.id)).size !== out.length) throw new Error("duplicate template ids");
if (out.length < 1000) throw new Error(`only ${out.length} templates — the library must hold at least 1,000`);
writeFileSync(new URL("../lib/catalog/templates.generated.json", import.meta.url), JSON.stringify(out).replace(/},{/g, "},\n{") + "\n");
const by = (f: (t: Entry) => string) => Object.entries(out.reduce((m: Record<string, number>, t) => ((m[f(t)] = (m[f(t)] ?? 0) + 1), m), {})).sort((a, b) => b[1] - a[1]).map(([a, b]) => `${a} ${b}`).join(", ");
console.log(`templates: ${out.length} across ${INDUSTRIES.length} industries`);
console.log(`by look:    ${by((t) => t.look)}`);
console.log(`by layout:  ${by((t) => t.layout)}`);
console.log(`by hero:    ${by((t) => t.hero ?? "(layout's own)")}`);
console.log(`by colour:  ${by((t) => t.palette ?? "original")}`);
