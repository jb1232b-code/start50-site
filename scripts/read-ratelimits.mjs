// Prints the account's current Anthropic rate limits from the response headers.
// Reads ANTHROPIC_API_KEY from .env.local; prints ONLY the limit headers, never the key.
import { readFileSync } from "node:fs";
for (const line of readFileSync(new URL("../.env.local", import.meta.url), "utf8").split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}
const key = process.env.ANTHROPIC_API_KEY;
if (!key) { console.error("No ANTHROPIC_API_KEY in .env.local"); process.exit(1); }

const res = await fetch("https://api.anthropic.com/v1/messages", {
  method: "POST",
  headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
  body: JSON.stringify({ model: "claude-opus-5-5", max_tokens: 1, messages: [{ role: "user", content: "hi" }] }),
});

console.log(`HTTP ${res.status} ${res.statusText}\n`);
const interesting = [...res.headers.keys()].filter((k) => k.includes("ratelimit") || k === "retry-after").sort();
if (!interesting.length) { console.log("(no rate-limit headers returned)"); }
for (const k of interesting) console.log(`${k}: ${res.headers.get(k)}`);
// Drain body so the key-free summary is all we surface.
try { await res.json(); } catch {}
