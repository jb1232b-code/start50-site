// Regenerate the /templates gallery previews from the live design engine.
//
// Drives the dev server's chrome-free /preview/shot route for each industry,
// forcing a curated whole-page architecture + personality so the gallery shows
// the full structural range, then screenshots a 16:9 hero into public/templates.
//
// Usage: dev server running, then `node scripts/shoot-templates.mjs`
// Optional: SHOT_BASE=http://localhost:3009 (default), SHOT_ONLY=restaurant,store
import { chromium } from "playwright";
import { fileURLToPath } from "node:url";
import path from "node:path";

const BASE = process.env.SHOT_BASE || "http://localhost:3009";
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "templates");
const W = 1440, H = 810;

// Curated so each grid row (3 across) shows three different architectures, and
// every pairing is a genuine fit the Director would itself choose for that mood.
const CARDS = [
  { slug: "restaurant", industry: "Restaurant & café",     archetype: "immersive", personality: "cinematic" },
  { slug: "services",   industry: "Professional services", archetype: "siderail",  personality: "corporate" },
  { slug: "store",      industry: "Online store",          archetype: "gallery",   personality: "vivid" },
  { slug: "portfolio",  industry: "Portfolio",             archetype: "magazine",  personality: "editorial" },
  { slug: "fitness",    industry: "Fitness & wellness",    archetype: "immersive", personality: "studio" },
  { slug: "events",     industry: "Events & tickets",      archetype: "gallery",   personality: "playful" },
  { slug: "realestate", industry: "Real estate",           archetype: "siderail",  personality: "minimal" },
  { slug: "personal",   industry: "Personal brand",        archetype: "magazine",  personality: "luxe" },
  { slug: "startup",    industry: "Startup / SaaS",        archetype: "classic",   personality: "corporate" },
];

const only = (process.env.SHOT_ONLY || "").split(",").map((s) => s.trim()).filter(Boolean);
const cards = only.length ? CARDS.filter((c) => only.includes(c.slug)) : CARDS;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
page.setDefaultTimeout(190000);
page.setDefaultNavigationTimeout(120000);

for (const c of cards) {
  const url = `${BASE}/preview/shot?industry=${encodeURIComponent(c.industry)}&archetype=${c.archetype}&personality=${c.personality}`;
  process.stdout.write(`→ ${c.slug.padEnd(11)} ${c.archetype}/${c.personality} … `);
  try {
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForFunction(() => document.body.dataset.shot === "ready" || document.title === "SHOT ERROR", { timeout: 150000 });
    if (await page.evaluate(() => document.title === "SHOT ERROR")) {
      const msg = await page.evaluate(() => document.body.innerText.slice(0, 200));
      console.log(`FAILED (${msg})`);
      continue;
    }
    // Heroes render as CSS background-images from Supabase (multi-MB) — wait for them
    // to actually download+decode before capturing, or the shot catches a blank panel.
    await page.evaluate(async () => {
      const urls = new Set();
      for (const el of document.querySelectorAll("*")) {
        const m = getComputedStyle(el).backgroundImage.match(/url\("?(https?:[^")]+)"?\)/);
        if (m) urls.add(m[1]);
      }
      await Promise.race([
        Promise.all([...urls].map((u) => new Promise((res) => {
          const img = new Image();
          img.onload = img.onerror = () => res();
          img.src = u;
        }))),
        new Promise((res) => setTimeout(res, 25000)),
      ]);
    });
    await page.waitForTimeout(700); // final paint settle
    await page.evaluate(() => document.querySelector("nextjs-portal")?.remove()); // hide dev indicator
    await page.screenshot({
      path: path.join(OUT, `${c.slug}.jpg`),
      type: "jpeg",
      quality: 82,
      clip: { x: 0, y: 0, width: W, height: H },
    });
    console.log("ok");
  } catch (e) {
    console.log(`ERROR ${e.message}`);
  }
}

await browser.close();
console.log("done");
