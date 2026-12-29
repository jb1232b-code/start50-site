// Builds the sample site each industry's templates are previewed with (one per industry).
//   NODE_OPTIONS="--conditions=react-server" npx tsx scripts/build-template-samples.mts [--c 4] [--limit N] [--only id,id] [--force]
// Resumable: industries that already have a sample are skipped unless --force.
// COSTS REAL MONEY: about US$0.2 of Claude and US$0.5–0.7 of images per industry.

import { readFileSync } from "node:fs";
for (const line of readFileSync(new URL("../.env.local", import.meta.url), "utf8").split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}
const { INDUSTRIES } = await import("../lib/catalog/industries.ts");
const { generateSite } = await import("../lib/generator/generate.ts");
const { saveSampleSite, listSampleIndustries } = await import("../lib/db/records.ts");

const arg = (n: string, d = "") => { const i = process.argv.indexOf(`--${n}`); return i !== -1 && process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : d; };
const C = Math.max(1, parseInt(arg("c", "4"), 10));
const LIMIT = parseInt(arg("limit", "0"), 10) || Infinity;
const ONLY = arg("only").split(",").map((s) => s.trim()).filter(Boolean);
const FORCE = process.argv.includes("--force");
// --images N: generate at most N images per site (heroes, tiles, about first); gallery slots
// beyond that are filled from the curated industry library. 0 = no cap.
const IMAGES = parseInt(arg("images", "0"), 10) || undefined;

const done = FORCE ? new Set<string>() : await listSampleIndustries();
const todo = INDUSTRIES.filter((b) => (ONLY.length ? ONLY.includes(b.id) : true) && !done.has(b.id)).slice(0, LIMIT);
console.log(`\nSample sites: ${done.size} already built · ${todo.length} to build now · concurrency ${C} · image cap ${IMAGES ?? "none"}\n`);

let ok = 0, fail = 0, next = 0;
const started = Date.now();
await Promise.all(Array.from({ length: Math.min(C, todo.length) }, async () => {
  while (next < todo.length) {
    const bp = todo[next++];
    const t = Date.now();
    try {
      // The blueprint's own description is the brief; the explicit industry id fixes content shape.
      const site = await generateSite({ idea: `${bp.description} Invent a believable name and details for a great example business of this kind.`, industryId: bp.id, maxImages: IMAGES });
      const urls = JSON.stringify(site).match(/"url":"https?:/g)?.length ?? 0;
      await saveSampleSite(bp.id, site);
      ok++;
      console.log(`  ✓ ${bp.id.padEnd(26)} ${((Date.now() - t) / 1000).toFixed(0)}s  ${site.pages.length} pages · ${urls} images · ${site.businessName}`);
    } catch (e) {
      fail++;
      console.log(`  ✗ ${bp.id.padEnd(26)} ${e instanceof Error ? e.message.slice(0, 100) : e}`);
    }
  }
}));
console.log(`\nBuilt ${ok}, failed ${fail}, in ${((Date.now() - started) / 60000).toFixed(1)} min. Total with samples: ${(await listSampleIndustries()).size} of ${INDUSTRIES.length}.\n`);
