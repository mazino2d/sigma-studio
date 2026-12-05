// Signs in to the TikTok account once and prints the credentials the release
// workflow posts with, as the line to paste into everything-as-code's
// secrets/github.tfvars.json (make secrets-edit STACK=terraform/github):
//   "sigma_studio_tiktok_oauth": "{\"client_key\": …, \"refresh_token\": …}"
//
// Usage: npm run -s tiktok:auth
//
// It asks for the app's client key and secret (docs/tiktok.md), prints the
// sign-in link, then asks for the address the browser lands on after
// approving: TikTok only redirects to the registered https address, so the
// code is copied from there. The refresh token lasts a year.
import { randomBytes } from "node:crypto";
import { createInterface } from "node:readline";

const REDIRECT_URI = "https://mazino2d.github.io/sigma-studio/";
const SCOPES = ["user.info.basic", "video.upload", "video.publish"];

// Reads one line per answer, so the answers can also be piped in.
const rl = createInterface({ input: process.stdin });
const lines = rl[Symbol.asyncIterator]();
const ask = async (question: string) => {
  process.stderr.write(question);
  const { value } = await lines.next();
  return String(value ?? "").trim();
};

const clientKey = await ask("Client key: ");
const clientSecret = await ask("Client secret: ");
const state = randomBytes(8).toString("hex");
const url = `https://www.tiktok.com/v2/auth/authorize/?${new URLSearchParams({
  client_key: clientKey,
  scope: SCOPES.join(","),
  response_type: "code",
  redirect_uri: REDIRECT_URI,
  state,
})}`;
console.error(`\nOpen this link signed in as the Sigma Studio TikTok account, and approve:\n${url}\n`);
const landed = new URL(await ask("Address the browser landed on: "));
rl.close();
if (landed.searchParams.get("state") !== state) throw new Error("State mismatch: use the link printed above");
const code = landed.searchParams.get("code");
if (!code) throw new Error(`Sign-in failed: ${landed.searchParams.get("error_description") ?? landed.searchParams.get("error")}`);

const response = await fetch("https://open.tiktokapis.com/v2/oauth/token/", {
  method: "POST",
  headers: { "Content-Type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams({
    client_key: clientKey,
    client_secret: clientSecret,
    code,
    grant_type: "authorization_code",
    redirect_uri: REDIRECT_URI,
  }),
});
const tokens = await response.json();
if (!response.ok || !tokens.refresh_token) throw new Error(`Token exchange failed: ${JSON.stringify(tokens.error_description ?? tokens)}`);
const granted = String(tokens.scope ?? "").split(",");
const missing = SCOPES.filter((s) => !granted.includes(s));
if (missing.length) throw new Error(`Not granted: ${missing.join(", ")}`);

// Say which account this is, so a wrong pick is caught now, not at release.
const me = await fetch("https://open.tiktokapis.com/v2/user/info/?fields=display_name", {
  headers: { Authorization: `Bearer ${tokens.access_token}` },
}).then((r) => r.json());
const days = Math.round(tokens.refresh_expires_in / 86400);
console.error(`Signed in as: ${me.data?.user?.display_name ?? "(unknown)"}; refresh token valid ${days} days`);

const value = JSON.stringify({ client_key: clientKey, client_secret: clientSecret, refresh_token: tokens.refresh_token });
console.log(`"sigma_studio_tiktok_oauth": ${JSON.stringify(value)}`);
