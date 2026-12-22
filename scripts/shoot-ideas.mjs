// Capture full home pages the builder generates from diverse random business ideas,
// letting the Design Director pick its OWN archetype + personality (no forcing) so we
// see the natural output a real customer gets. Saves full-page shots to a dir for review.
//
// Usage: local server running with ALLOW_PREVIEW_ROUTES=1, then:
//   SHOT_BASE=http://localhost:3016 OUT_DIR=/path node scripts/shoot-ideas.mjs
import { chromium } from "playwright";
import path from "node:path";

const BASE = process.env.SHOT_BASE || "http://localhost:3016";
const OUT = process.env.OUT_DIR || ".";
const W = 1440, H = 900;

// 10 diverse "random startup" ideas across very different industries.
const IDEAS = [
  { slug: "01-coffee-roastery", idea: "Ember & Oak, a specialty coffee roastery in Melbourne known for single-origin beans and weekend brunch" },
  { slug: "02-dental-clinic", idea: "Brightwater Dental, a modern family dental clinic in Austin focused on gentle, anxiety-free care" },
  { slug: "03-legal-saas", idea: "ClauseAI, a legal-tech SaaS that helps small law firms draft and review contracts with AI" },
  { slug: "04-climbing-gym", idea: "Apex Boulder, a rock climbing and bouldering gym and community in Denver with coaching" },
  { slug: "05-wedding-photo", idea: "Noor Films, a luxury destination wedding photography and videography studio based in Bali" },
  { slug: "06-vegan-mealprep", idea: "Greenbox, a plant-based meal-prep delivery startup in London with weekly rotating menus" },
  { slug: "07-sneaker-ecom", idea: "Treadr, a sustainable sneaker brand selling recycled-material trainers online" },
  { slug: "08-pet-daycare", idea: "Pawsome Days, a pet grooming and dog daycare in Toronto with live webcams for owners" },
  { slug: "09-fintech-freelancer", idea: "Tallyo, a fintech app that helps freelancers track income, set aside tax, and invoice clients" },
  { slug: "10-yoga-studio", idea: "Stillpoint, a boutique yoga and breathwork studio in Singapore with sunrise rooftop classes" },
];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1.5 });
page.setDefaultTimeout(190000);

for (const c of IDEAS) {
  const url = `${BASE}/preview/shot?industry=${encodeURIComponent(c.idea)}&idea=${encodeURIComponent(c.idea)}`;
  process.stdout.write(`→ ${c.slug.padEnd(22)} … `);
  try {
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForFunction(() => document.body.dataset.shot === "ready" || document.title === "SHOT ERROR", { timeout: 160000 });
    if (await page.evaluate(() => document.title === "SHOT ERROR")) {
      console.log(`FAILED (${await page.evaluate(() => document.body.innerText.slice(0, 160))})`);
      continue;
    }
    // Wait for the (CSS background) hero/section images to actually load.
    await page.evaluate(async () => {
      const urls = new Set();
      for (const el of document.querySelectorAll("*")) {
        const m = getComputedStyle(el).backgroundImage.match(/url\("?(https?:[^")]+)"?\)/);
        if (m) urls.add(m[1]);
      }
      await Promise.race([
        Promise.all([...urls].map((u) => new Promise((res) => { const i = new Image(); i.onload = i.onerror = () => res(); i.src = u; }))),
        new Promise((res) => setTimeout(res, 25000)),
      ]);
    });
    // Scroll through so every on-scroll reveal animation fires and stays revealed.
    await page.evaluate(async () => {
      const step = window.innerHeight * 0.8;
      for (let y = 0; y < document.body.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 250));
      }
      window.scrollTo(0, 0);
      await new Promise((r) => setTimeout(r, 400));
    });
    await page.evaluate(() => document.querySelector("nextjs-portal")?.remove());
    await page.screenshot({ path: path.join(OUT, `${c.slug}.jpg`), type: "jpeg", quality: 80, fullPage: true });
    console.log("ok");
  } catch (e) {
    console.log(`ERROR ${e.message}`);
  }
}

await browser.close();
console.log("done");
