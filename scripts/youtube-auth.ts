// Signs in to the channel once and prints the credentials the release
// workflow publishes with, as the line to paste into everything-as-code's
// secrets/github.tfvars.json (make secrets-edit STACK=terraform/github):
//   "sigma_studio_youtube_oauth": "{\"client_id\": …, \"refresh_token\": …}"
//
// Usage: npm run -s youtube:auth -- <client_secret_….json>
//
// <client_secret_….json> is the Desktop OAuth client downloaded from the
// console (docs/youtube.md). In the browser, pick the Sigma Studio channel,
// not the personal account.
import { execFile } from "node:child_process";
import { readFileSync } from "node:fs";
import http from "node:http";
import { OAuth2Client } from "google-auth-library";

const SCOPES = [
  "https://www.googleapis.com/auth/youtube.upload",
  // captions, and the channel's banner and settings
  "https://www.googleapis.com/auth/youtube.force-ssl",
];

const file = process.argv[2];
if (!file) {
  console.error("Usage: npm run -s youtube:auth -- <client_secret_….json>");
  process.exit(1);
}
const json = JSON.parse(readFileSync(file, "utf8"));
const { client_id: clientId, client_secret: clientSecret } = json.installed ?? json.web ?? {};
if (!clientId || !clientSecret) throw new Error(`${file} is not an OAuth client file`);

const server = http.createServer();
await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address() as { port: number };
const client = new OAuth2Client({ clientId, clientSecret, redirectUri: `http://127.0.0.1:${port}` });
const url = client.generateAuthUrl({ access_type: "offline", prompt: "consent", scope: SCOPES });

console.error(`Opening the browser to sign in. If it does not open, visit:\n${url}\n`);
execFile("open", [url], () => {});

const code = await new Promise<string>((resolve, reject) => {
  server.on("request", (req, res) => {
    const params = new URL(req.url ?? "/", `http://127.0.0.1:${port}`).searchParams;
    const value = params.get("code");
    res.end(value ? "Signed in. You can close this tab." : `Sign-in failed: ${params.get("error")}`);
    server.close();
    if (value) resolve(value);
    else reject(new Error(`Sign-in failed: ${params.get("error")}`));
  });
});

const { tokens } = await client.getToken(code);
if (!tokens.refresh_token) throw new Error("No refresh token returned; remove the app's access at myaccount.google.com/permissions and retry");
client.setCredentials(tokens);

// Say which channel this is, so a wrong pick is caught now, not at release.
const channels = await client.request<{ items?: { snippet: { title: string; customUrl?: string } }[] }>({
  url: "https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true",
});
const channel = channels.data.items?.[0]?.snippet;
console.error(`Signed in as channel: ${channel?.title ?? "(none)"} ${channel?.customUrl ?? ""}`);

const value = JSON.stringify({ client_id: clientId, client_secret: clientSecret, refresh_token: tokens.refresh_token });
console.error("\nPaste this line into secrets/github.tfvars.json, then clear the terminal:\n");
process.stdout.write(`"sigma_studio_youtube_oauth": ${JSON.stringify(value)}\n`);
