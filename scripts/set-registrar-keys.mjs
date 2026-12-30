// Store the Name.com API username and tokens for the domain build. You type them here; they
// are written to .env.local (never committed) and are not printed or sent anywhere except to
// Name.com for a sign-in check.
//   node scripts/set-registrar-keys.mjs
import fs from "node:fs";
import readline from "node:readline";

const ENV = ".env.local";

function ask(question, hidden = false) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    let muted = false;
    rl._writeToOutput = (text) => { if (!muted) rl.output.write(text); };
    rl.question(question, (answer) => { rl.close(); if (hidden) process.stdout.write("\n"); resolve(answer.trim()); });
    muted = hidden;
  });
}

async function works(base, user, token) {
  try {
    const res = await fetch(`${base}/core/v1/hello`, { headers: { Authorization: `Basic ${Buffer.from(`${user}:${token}`).toString("base64")}` } });
    return res.ok;
  } catch { return false; }
}

console.log("Name.com API details (from name.com > Account > API Tokens).");
const username = await ask("Account username (not your email unless that is your username): ");
const live = await ask("Production token (typing is hidden): ", true);
const test = await ask("Sandbox / test token (typing is hidden): ", true);
if (!username || !live || !test) { console.error("All three are needed. Nothing was saved."); process.exitCode = 1; }
else {
  const okTest = await works("https://api.dev.name.com", `${username}-test`, test);
  const okLive = await works("https://api.name.com", username, live);
  console.log(`Sandbox sign-in: ${okTest ? "works" : "FAILED"}   Production sign-in: ${okLive ? "works" : "FAILED"}`);
  if (!okTest) { console.error("The sandbox details were not accepted, so nothing was saved. Check the username and test token."); process.exitCode = 1; }
  else {
    const keep = fs.readFileSync(ENV, "utf8").split(/\r?\n/).filter((l) => !/^NAMECOM_(USERNAME|TOKEN|TEST_TOKEN)=/.test(l)).join("\n").replace(/\n+$/, "");
    fs.writeFileSync(ENV, `${keep}\nNAMECOM_USERNAME=${username}\nNAMECOM_TOKEN=${live}\nNAMECOM_TEST_TOKEN=${test}\n`);
    console.log(`Saved to ${ENV}.${okLive ? "" : " The production token was saved but did not sign in; re-run this when it is fixed."}`);
  }
}
