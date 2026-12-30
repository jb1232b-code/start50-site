// Take the Vercel access token that was just copied to the clipboard, check it works, store it
// (Vercel production as sensitive + .env.local) together with the team and project ids, and
// clear the clipboard. The token is never printed.
//   node scripts/store-vercel-token.mjs
import fs from "node:fs";
import { spawnSync } from "node:child_process";

const ENV = ".env.local";
const ps = (cmd) => spawnSync("powershell", ["-NoProfile", "-Command", cmd], { encoding: "utf8" });
const token = (ps("Get-Clipboard").stdout ?? "").trim();
ps("Set-Clipboard -Value ' '"); // clear it straight away, whatever happens next
if (!/^[A-Za-z0-9_\-]{20,120}$/.test(token)) { console.error("The clipboard does not hold a Vercel token. Nothing was saved."); process.exit(1); }

const { projectId, orgId: teamId } = JSON.parse(fs.readFileSync(".vercel/project.json", "utf8"));
const check = await fetch(`https://api.vercel.com/v9/projects/${projectId}/domains?teamId=${teamId}`, { headers: { Authorization: `Bearer ${token}` } });
if (check.status !== 200) { console.error(`The copied token was not accepted by Vercel (HTTP ${check.status}). Nothing was saved.`); process.exit(1); }
const domains = ((await check.json()).domains ?? []).map((d) => d.name);

const vercel = (args, input) => spawnSync("vercel.cmd", [...args, "--global-config", ".vercelauth"], { input, encoding: "utf8", shell: true });
const have = (() => { const r = vercel(["env", "ls", "production"]); return r.stdout + r.stderr; })();
const local = fs.readFileSync(ENV, "utf8");
const values = { VERCEL_API_TOKEN: token, VERCEL_TEAM_ID: teamId, VERCEL_PLATFORM_PROJECT_ID: projectId };
for (const [name, value] of Object.entries(values)) {
  if (!have.includes(name)) {
    const add = vercel(["env", "add", name, "production", ...(name === "VERCEL_API_TOKEN" ? ["--sensitive"] : [])], value);
    if (add.status !== 0) { console.error(`${name}: Vercel refused the setting.`); process.exit(1); }
  }
  if (!new RegExp(`^${name}=`, "m").test(local)) fs.appendFileSync(ENV, `\n${name}=${value}\n`);
  console.log(`${name}: saved.`);
}
console.log(`Token works. The project currently serves ${domains.length} domain(s): ${domains.join(", ")}`);
