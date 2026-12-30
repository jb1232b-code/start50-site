// Capture the home page of each reference site as a thumbnail for the homepage showcase.
//   node scripts/shoot-showcase.mjs
import { chromium } from "playwright";
import sharp from "sharp";
const sites = [["crelis", "https://crelis.ai", "Essential only"], ["formscape", "https://formscape.co", null]];
const browser = await chromium.launch();
for (const [name, url, dismiss] of sites) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  try {
    await page.goto(url, { waitUntil: "networkidle", timeout: 45000 });
    if (dismiss) await page.getByRole("button", { name: dismiss }).click({ timeout: 4000 }).catch(() => {});
    await page.waitForTimeout(7000); // let entrance animations and image fades settle
    const png = await page.screenshot({ type: "png" });
    await sharp(png).resize(1200).webp({ quality: 80 }).toFile(`public/showcase/${name}.webp`);
    console.log(name, "captured");
  } catch (e) { console.log(name, "FAILED", String(e).slice(0, 160)); }
  await page.close();
}
await browser.close();
