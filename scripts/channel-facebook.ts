// Applies channels/facebook.yaml (the Page's bio, description, category,
// website and email) to the Sigma Studio Facebook Page; with --cover sets
// brand/facebook-cover.png as its cover photo and with --avatar
// brand/avatar.png as its profile picture. Prints what differs, then changes
// only that.
//
// Usage: npm run channel:facebook -- [--cover] [--avatar] [--dry-run]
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
    description: z.string().max(5000).optional(),
    // A Page category by its English name, e.g. "Education website".
    category: z.string().min(1).optional(),
    website: z.string().url().optional(),
    emails: z.array(z.string().email()).min(1).optional(),
  })
  .strict();

const root = path.resolve(import.meta.dirname, "..");
const { category, ...config } = configSchema.parse(parse(readFileSync(path.join(root, "channels", "facebook.yaml"), "utf8")));
const dryRun = process.argv.includes("--dry-run");
const images = (
  [
    ["cover", "brand/facebook-cover.png"],
    ["avatar", "brand/avatar.png"],
  ] as const
).filter(([flag]) => process.argv.includes(`--${flag}`));

const page = JSON.parse(process.env.FACEBOOK_PAGE ?? "null") as { page_id: string; page_token: string } | null;
if (!page?.page_token) {
  if (!dryRun) throw new Error("FACEBOOK_PAGE is not set");
  console.log(`channels/facebook.yaml is valid: ${JSON.stringify({ ...config, category })}${images.map(([flag, file]) => `; ${flag}: ${file}`).join("")}`);
  process.exit(0);
}

const call = async <T>(method: "GET" | "POST", params: Record<string, string>, node = page.page_id): Promise<T> => {
  const body = new URLSearchParams({ access_token: page.page_token, ...params });
  const response = method === "GET" ? await fetch(`${GRAPH}/${node}?${body}`) : await fetch(`${GRAPH}/${node}`, { method, body });
  const json = await response.json();
  if (!response.ok) throw new Error(`${method} ${node}: ${response.status} ${JSON.stringify(json.error ?? json)}`);
  return json as T;
};

type Value = string | string[] | undefined;
type Category = { id: string; name: string; fb_page_categories?: Category[] };
const current = await call<Record<string, Value> & { category_list?: Category[] }>("GET", {
  fields: ["name", "category_list", ...Object.keys(config)].join(","),
});
if (current.name !== PAGE_NAME) throw new Error(`Token is for the Page ${current.name}, not ${PAGE_NAME}`);

// Facebook may store a website without the trailing slash; compare loosely.
const text = (v: Value) => (Array.isArray(v) ? v.join(", ") : (v ?? "")).replace(/\/$/, "");
const changes = Object.entries(config).filter(([key, value]) => text(current[key]) !== text(value)) as [string, string | string[]][];

for (const [key, value] of changes) console.log(`${key}:\n  - ${text(current[key]) || "(empty)"}\n  + ${text(value)}`);

// The API takes a category's id; look the name up among Facebook's categories.
const currentCategory = current.category_list?.map((c) => c.name).join(", ") ?? "";
// Facebook capitalises category names its own way; compare without case.
if (category && currentCategory.toLowerCase() !== category.toLowerCase()) {
  const flatten = (list: Category[]): Category[] => list.flatMap((c) => [c, ...flatten(c.fb_page_categories ?? [])]);
  const { data } = await call<{ data: Category[] }>("GET", {}, "fb_page_categories");
  const all = flatten(data);
  const match = all.find((c) => c.name.toLowerCase() === category.toLowerCase());
  if (!match) {
    const near = all.filter((c) => c.name.toLowerCase().includes(category.toLowerCase().split(" ")[0]!)).map((c) => c.name);
    throw new Error(`No Facebook Page category named "${category}"${near.length ? `; similar: ${[...new Set(near)].slice(0, 15).join(", ")}` : ""}`);
  }
  changes.push(["category_list", [match.id]]);
  console.log(`category:\n  - ${currentCategory || "(empty)"}\n  + ${match.name}`);
}
for (const [flag, file] of images) console.log(`${flag}: + ${file}`);
if (!changes.length && !images.length) {
  console.log("The Page already matches channels/facebook.yaml");
  process.exit(0);
}
if (dryRun) process.exit(0);

if (changes.length) {
  await call("POST", Object.fromEntries(changes.map(([key, value]) => [key, Array.isArray(value) ? JSON.stringify(value) : value])));
  console.log(`Updated ${changes.map(([key]) => (key === "category_list" ? "category" : key)).join(", ")}`);
}

// The cover photo and the profile picture: upload the picture to the Page
// unpublished, then make it the cover (without a "changed its cover photo"
// post) or the profile picture.
for (const [flag, file] of images) {
  const form = new FormData();
  form.set("access_token", page.page_token);
  form.set("published", "false");
  form.set("source", new Blob([readFileSync(path.join(root, file))], { type: "image/png" }), path.basename(file));
  const response = await fetch(`${GRAPH}/${page.page_id}/photos`, { method: "POST", body: form });
  const photo = (await response.json()) as { id?: string; error?: unknown };
  if (!response.ok || !photo.id) throw new Error(`Upload ${file}: ${response.status} ${JSON.stringify(photo.error ?? photo)}`);
  if (flag === "cover") await call("POST", { cover: photo.id, no_feed_story: "true" });
  else await call("POST", { photo: photo.id }, `${page.page_id}/picture`);
  console.log(`Updated ${flag}`);
}
