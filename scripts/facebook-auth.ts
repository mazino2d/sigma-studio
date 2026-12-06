// Turns a short-lived user token into the Page token the release workflow
// publishes Reels with, and prints it as the line to paste into
// everything-as-code's secrets/github.tfvars.json
// (make secrets-edit STACK=terraform/github):
//   "sigma_studio_facebook": "{\"page_id\": …, \"page_token\": …}"
//
// Usage: npm run -s facebook:auth
//
// It asks for the Meta app's id and secret and a user token from the Graph API
// Explorer (docs/facebook.md), so none of them lands in the shell history. A
// Page token derived from a long-lived user token does not expire.
import { createInterface } from "node:readline";

const GRAPH = "https://graph.facebook.com/v23.0";
const PAGE_NAME = "Sigma Studio";

// Reads one line per answer, so the answers can also be piped in.
const rl = createInterface({ input: process.stdin });
const lines = rl[Symbol.asyncIterator]();
const ask = async (question: string) => {
  process.stderr.write(question);
  const { value } = await lines.next();
  return String(value ?? "").trim();
};
const appId = await ask("App ID: ");
const appSecret = await ask("App secret: ");
const userToken = await ask("User token (Graph API Explorer): ");
rl.close();

const get = async <T>(path: string, params: Record<string, string>): Promise<T> => {
  const response = await fetch(`${GRAPH}${path}?${new URLSearchParams(params)}`);
  const body = await response.json();
  if (!response.ok) throw new Error(`GET ${path}: ${response.status} ${JSON.stringify(body.error ?? body)}`);
  return body as T;
};

const { access_token: longLived } = await get<{ access_token: string }>("/oauth/access_token", {
  grant_type: "fb_exchange_token",
  client_id: appId,
  client_secret: appSecret,
  fb_exchange_token: userToken,
});

const { data: pages } = await get<{ data: { id: string; name: string; access_token: string; tasks?: string[] }[] }>("/me/accounts", {
  access_token: longLived,
  fields: "id,name,access_token,tasks",
});
let page: { id: string; name: string; access_token: string } | undefined = pages.find((p) => p.name === PAGE_NAME);
// Some Pages (new Pages experience) are missing from /me/accounts; the sign-in
// still names them as targets of its permissions, so ask for those directly.
if (!page) {
  const { data: granted } = await get<{ data: { granular_scopes?: { scope: string; target_ids?: string[] }[] } }>("/debug_token", {
    input_token: longLived,
    access_token: `${appId}|${appSecret}`,
  });
  const ids = [...new Set((granted.granular_scopes ?? []).flatMap((g) => g.target_ids ?? []))];
  for (const id of ids) {
    const candidate = await get<{ id: string; name: string; access_token?: string }>(`/${id}`, { access_token: longLived, fields: "id,name,access_token" });
    if (candidate.name === PAGE_NAME && candidate.access_token) page = { id: candidate.id, name: candidate.name, access_token: candidate.access_token };
  }
}
if (!page) throw new Error(`No Page named ${PAGE_NAME}; the token sees: ${pages.map((p) => p.name).join(", ") || "none"}`);

const { data: debug } = await get<{ data: { expires_at: number; scopes: string[] } }>("/debug_token", {
  input_token: page.access_token,
  access_token: `${appId}|${appSecret}`,
});
const missing = ["pages_manage_posts", "pages_manage_engagement", "pages_manage_metadata", "pages_read_engagement", "pages_show_list"].filter((s) => !debug.scopes.includes(s));
if (missing.length) throw new Error(`The token lacks ${missing.join(", ")}; add them in the Graph API Explorer and retry`);
console.error(`Page: ${page.name} (${page.id}), token ${debug.expires_at === 0 ? "never expires" : `expires ${new Date(debug.expires_at * 1000).toISOString()}`}`);

const value = JSON.stringify({ page_id: page.id, page_token: page.access_token });
console.log(`"sigma_studio_facebook": ${JSON.stringify(value)}`);
