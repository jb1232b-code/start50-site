// One-off: register the Stripe webhook for the portal and store its signing secret in Vercel.
// The secret is passed straight from Stripe's reply to the Vercel CLI and is never printed.
// Run from the repo root in the terminal that is signed in to Start50's Vercel:
//   node scripts/setup-stripe-webhook.mjs
import fs from "node:fs";
import { spawnSync } from "node:child_process";
import Stripe from "stripe";

for (const line of fs.readFileSync(".env.local", "utf8").split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^"|"$/g, "");
}
const URL = "https://start50.co/api/stripe/webhook";
const NAME = "STRIPE_WEBHOOK_SECRET";
const EVENTS = ["checkout.session.completed", "checkout.session.expired", "checkout.session.async_payment_succeeded"];
const vercel = (args, input) =>
  spawnSync("vercel.cmd", [...args, "--global-config", ".vercelauth"], { input, encoding: "utf8", shell: true });

const key = process.env.STRIPE_SECRET_KEY ?? "";
if (!key.startsWith("sk_test_")) { console.error("Refusing: this script is for Stripe TEST mode only."); process.exit(1); }
const stripe = new Stripe(key);

const ls = vercel(["env", "ls", "production"]);
if (ls.status !== 0) { console.error("Could not list Vercel variables. Is this terminal signed in?"); process.exit(1); }
if ((ls.stdout + ls.stderr).includes(NAME)) { console.error(`${NAME} already exists in Vercel. Nothing changed.`); process.exit(1); }

const existing = (await stripe.webhookEndpoints.list({ limit: 100 })).data.filter((e) => e.url === URL);
if (existing.length) { console.error(`Stripe already has ${existing.length} webhook for ${URL}. Nothing changed.`); process.exit(1); }

const endpoint = await stripe.webhookEndpoints.create({ url: URL, enabled_events: EVENTS, description: "Start50 portal: unlock paid features" });
const add = vercel(["env", "add", NAME, "production", "--sensitive"], endpoint.secret);
if (add.status !== 0) {
  await stripe.webhookEndpoints.del(endpoint.id); // leave nothing half-done
  console.error("Vercel refused the variable, so the Stripe webhook was removed again. Nothing changed.");
  process.exit(1);
}
console.log(`Done. Stripe webhook ${endpoint.id} (${endpoint.status}) -> ${URL}`);
console.log(`Events: ${EVENTS.join(", ")}`);
console.log(`${NAME} saved to Vercel production. Redeploy for it to take effect.`);
