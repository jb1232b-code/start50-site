// Create an admin account, or reset its password. YOU type the password, hidden, in your own
// terminal — it is never shown, logged or stored anywhere but Supabase Auth.
//
//   node scripts/admin-user.mjs                      → admin@start50.co
//   node scripts/admin-user.mjs someone@start50.co   → another admin
//   node scripts/admin-user.mjs --status             → only report whether the account exists
//
// The email must also be listed in START50_ADMIN_EMAILS to be let into /admin.

import { readFileSync } from "node:fs";
import readline from "node:readline";
import { createClient } from "@supabase/supabase-js";

for (const line of readFileSync(new URL("../.env.local", import.meta.url), "utf8").split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}

const args = process.argv.slice(2);
const statusOnly = args.includes("--status");
const email = (args.find((a) => !a.startsWith("--")) ?? "admin@start50.co").trim().toLowerCase();

const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function findUser(addr) {
  for (let page = 1; page <= 50; page++) {
    const { data, error } = await sb.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw new Error(error.message);
    const hit = data.users.find((u) => (u.email ?? "").toLowerCase() === addr);
    if (hit) return hit;
    if (data.users.length < 200) return null;
  }
  return null;
}

/** Ask a question; with `hidden`, nothing typed is echoed to the screen. */
function ask(question, hidden = false) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    let muted = false;
    rl._writeToOutput = (text) => { if (!muted) rl.output.write(text); };
    rl.question(question, (answer) => { rl.close(); if (hidden) process.stdout.write("\n"); resolve(answer); });
    muted = hidden;
  });
}

// No process.exit(): on Windows it can abort while network handles are still closing.
async function main() {
  const existing = await findUser(email);
  if (statusOnly) {
    console.log(existing ? `Account exists: ${email}` : `No account yet for ${email}`);
    return 0;
  }

  console.log(existing ? `Resetting the password for ${email}.` : `Creating the admin account ${email}.`);
  const pw = await ask("New password (hidden, at least 10 characters): ", true);
  if (pw.length < 10) { console.log("Too short — nothing was changed."); return 1; }
  const again = await ask("Type it again: ", true);
  if (pw !== again) { console.log("The two entries don't match — nothing was changed."); return 1; }

  if (existing) {
    const { error } = await sb.auth.admin.updateUserById(existing.id, { password: pw });
    if (error) { console.log("Failed:", error.message); return 1; }
    console.log("Password reset. Sign in at https://start50.co/login?next=/admin");
  } else {
    const { error } = await sb.auth.admin.createUser({ email, password: pw, email_confirm: true });
    if (error) { console.log("Failed:", error.message); return 1; }
    console.log("Account created. Sign in at https://start50.co/login?next=/admin");
  }
  return 0;
}

process.exitCode = await main();
