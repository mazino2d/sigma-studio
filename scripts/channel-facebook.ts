// Applies channels/facebook.yaml (the Page's bio, website and email) to the Sigma
// Studio Facebook Page. Prints what differs, then changes only that.
//
// Usage: npm run channel:facebook -- [--dry-run]
// Needs FACEBOOK_PAGE (npm run facebook:auth, with pages_manage_metadata).
// --dry-run reads the Page and prints the difference without changing it;
// without FACEBOOK_PAGE it only checks the file.
import { readFileSync } from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import { z } from "zod";

const GRAPH = "https://graph.facebook.com/v23.0";
const PAGE_NAME = "Sigma Studio";

const configSchema = z
  .object({
    about: z.string().max(101).optional(),
    website: z.string().url().optional(),
    emails: z.array(z.string().email()).min(1).optional(),
  })
  .strict();

const root = path.resolve(import.meta.dirname, "..");
const config = configSchema.parse(parse(readFileSync(path.join(root, "channels", "facebook.yaml"), "utf8")));
const dryRun = process.argv.includes("--dry-run");

const page = JSON.parse(process.env.FACEBOOK_PAGE ?? "null") as { page_id: string; page_token: string } | null;
if (!page?.page_token) {
  if (!dryRun) throw new Error("FACEBOOK_PAGE is not set");
  console.log(`channels/facebook.yaml is valid: ${JSON.stringify(config)}`);
  process.exit(0);
}

const call = async <T>(method: "GET" | "POST", params: Record<string, string>): Promise<T> => {
  const body = new URLSearchParams({ access_token: page.page_token, ...params });
  const response =
    method === "GET" ? await fetch(`${GRAPH}/${page.page_id}?${body}`) : await fetch(`${GRAPH}/${page.page_id}`, { method, body });
  const json = await response.json();
  if (!response.ok) throw new Error(`${method} Page: ${response.status} ${JSON.stringify(json.error ?? json)}`);
  return json as T;
};

type Value = string | string[] | undefined;
const current = await call<Record<string, Value>>("GET", { fields: ["name", ...Object.keys(config)].join(",") });
if (current.name !== PAGE_NAME) throw new Error(`Token is for the Page ${current.name}, not ${PAGE_NAME}`);

// Facebook may store a website without the trailing slash; compare loosely.
const text = (v: Value) => (Array.isArray(v) ? v.join(", ") : (v ?? "")).replace(/\/$/, "");
const changes = Object.entries(config).filter(([key, value]) => text(current[key]) !== text(value)) as [string, string | string[]][];

if (!changes.length) {
  console.log("The Page already matches channels/facebook.yaml");
  process.exit(0);
}
for (const [key, value] of changes) console.log(`${key}:\n  - ${text(current[key]) || "(empty)"}\n  + ${text(value)}`);
if (dryRun) process.exit(0);

await call("POST", Object.fromEntries(changes.map(([key, value]) => [key, Array.isArray(value) ? JSON.stringify(value) : value])));
console.log(`Updated ${changes.map(([key]) => key).join(", ")}`);
