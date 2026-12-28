// Seed the COMMON business niches so they're image-specific + instant from day one.
// For each business description we classify it (industry + subcategory + subjects) and
// backfill that subcategory's images. The long tail fills itself on demand in production.
//   NODE_OPTIONS="--conditions=react-server" npx tsx scripts/seed-subcategories.mts [--limit N]
import { readFileSync } from "node:fs";
for (const line of readFileSync(new URL("../.env.local", import.meta.url), "utf8").split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}
const { classifyBusiness } = await import("../lib/generator/generate.ts");
const { backfillSubcategory } = await import("../lib/generator/images.ts");
const { lookupSubcatPool } = await import("../lib/generator/image-store.ts");

// Common real small-business niches a $50-website customer would describe.
const BUSINESSES = [
  // Jewellery
  "balinese traditional handmade jewellery with pearls and corals",
  "diamond and gold fine jewellery boutique",
  "artificial fashion jewellery for gen z, beads and resin",
  "handmade silver and gemstone jewellery",
  "indian traditional kundan and temple jewellery",
  // Food / restaurants
  "authentic south indian restaurant, dosa and idli",
  "north indian punjabi restaurant, tandoori and curries",
  "neapolitan wood-fired pizza restaurant",
  "mexican taqueria, tacos and burritos",
  "chinese dim sum and noodle restaurant",
  "japanese sushi and ramen restaurant",
  "thai street food restaurant",
  // Home kitchen / delivery
  "home kitchen selling south indian tiffin and meals",
  "home bakery selling custom cakes and cupcakes",
  "healthy meal prep delivery service",
  // Cafe / bakery / drinks
  "specialty coffee roastery and cafe",
  "bubble tea and dessert cafe",
  "artisan sourdough bakery",
  // Fashion / retail
  "streetwear clothing brand for gen z",
  "boutique womenswear fashion store",
  "handmade kids clothing store",
  "ethnic and traditional indian wear store",
  "sneaker and streetwear resale store",
  // Beauty / salon
  "hair salon and styling studio",
  "nail art studio",
  "makeup artist and bridal beauty",
  "day spa and massage wellness",
  "skincare and handmade soap brand",
  // Fitness
  "boutique gym and personal training",
  "yoga and pilates studio",
  "crossfit and strength training gym",
  // Home services / trades
  "aircon servicing and repair technician",
  "licensed plumber for homes",
  "residential electrician services",
  "home cleaning and housekeeping service",
  "pest control service",
  "handyman and home repair service",
  // Other common
  "wedding and event photography studio",
  "pet grooming and pet care",
  "interior design studio",
  "florist and flower delivery",
  "tattoo studio",
];

const args = process.argv.slice(2);
const li = args.indexOf("--limit");
const list = li !== -1 ? BUSINESSES.slice(0, Number(args[li + 1] || 5)) : BUSINESSES;
console.log(`Seeding ${list.length} common niches…`);

let done = 0, skipped = 0;
for (const desc of list) {
  const p = await classifyBusiness(desc);
  const key = `${p.industry}/${p.subcategory}`;
  const existing = await lookupSubcatPool(p.industry, p.subcategory, "service", "landscape", 1);
  if (existing.length) { skipped++; console.log(`  skip ${key} (already seeded)`); continue; }
  const t = Date.now();
  await backfillSubcategory(p.industry, p.subcategory, p.imageSubjects);
  done++;
  console.log(`  ✓ ${key} [${p.subcategory}] in ${((Date.now() - t) / 1000).toFixed(0)}s  (${done}/${list.length})`);
}
console.log(`\nDone. seeded=${done} skipped=${skipped}`);
