// Applies channels/youtube.yaml (description, keywords, country, language)
// to the Sigma Studio YouTube channel, and with --cover uploads
// brand/youtube-cover.png as its banner. Prints what differs, then changes only that.
//
// Usage: npm run channel:youtube -- [--cover] [--dry-run]
// Needs YOUTUBE_OAUTH (npm run youtube:auth). --dry-run reads the channel and
// prints the difference without changing it; without YOUTUBE_OAUTH it only
// checks the file.
import { readFileSync } from "node:fs";
import path from "node:path";
import { OAuth2Client } from "google-auth-library";
import { parse } from "yaml";
import { z } from "zod";

const API = "https://www.googleapis.com/youtube/v3";
const CHANNEL_HANDLE = "@sigma.mazino2d";

const configSchema = z
  .object({
    description: z.string().max(1000).optional(),
    // Search words; multi-word ones are quoted for YouTube ("data science").
    keywords: z.array(z.string().min(1)).optional(),
    country: z.string().length(2).optional(),
    defaultLanguage: z.string().min(2).optional(),
  })
  .strict();

const root = path.resolve(import.meta.dirname, "..");
const file = configSchema.parse(parse(readFileSync(path.join(root, "channels", "youtube.yaml"), "utf8")) ?? {});
// YouTube keeps keywords as one space-separated string, at most 500 characters.
const { keywords, ...rest } = file;
const config: Record<string, string> = { ...rest, ...(keywords ? { keywords: keywords.map((k) => (/\s/.test(k) ? `"${k}"` : k)).join(" ") } : {}) };
if ((config.keywords?.length ?? 0) > 500) throw new Error(`channels/youtube.yaml keywords: ${config.keywords!.length} characters, over 500`);
const dryRun = process.argv.includes("--dry-run");
const cover = process.argv.includes("--cover");

const oauth = JSON.parse(process.env.YOUTUBE_OAUTH ?? "null");
if (!oauth?.refresh_token) {
  if (!dryRun) throw new Error("YOUTUBE_OAUTH is not set");
  console.log(`channels/youtube.yaml is valid: ${JSON.stringify(config)}${cover ? "; cover: brand/youtube-cover.png" : ""}`);
  process.exit(0);
}
const client = new OAuth2Client({ clientId: oauth.client_id, clientSecret: oauth.client_secret });
client.setCredentials({ refresh_token: oauth.refresh_token });

const api = async <T>(url: string, init: RequestInit = {}): Promise<T> => {
  const { token } = await client.getAccessToken();
  const response = await fetch(url, { ...init, headers: { Authorization: `Bearer ${token}`, ...init.headers } });
  if (!response.ok) throw new Error(`${init.method ?? "GET"} ${url}: ${response.status} ${await response.text()}`);
  return (await response.json()) as T;
};

type Branding = { channel: Record<string, string | undefined>; image?: Record<string, string> };
const { items } = await api<{ items?: { id: string; snippet: { customUrl?: string }; brandingSettings: Branding }[] }>(
  `${API}/channels?part=snippet,brandingSettings&mine=true`,
);
const channel = items?.[0];
if (channel?.snippet.customUrl?.toLowerCase() !== CHANNEL_HANDLE) throw new Error(`Signed in to ${channel?.snippet.customUrl ?? "no channel"}, not ${CHANNEL_HANDLE}`);

const current = channel.brandingSettings.channel;
const changes = Object.entries(config).filter(([key, value]) => (current[key] ?? "") !== value);
for (const [key, value] of changes) console.log(`${key}:\n  - ${current[key] || "(empty)"}\n  + ${value}`);
if (cover) console.log("cover: + brand/youtube-cover.png");
if (!changes.length && !cover) {
  console.log("The channel already matches channels/youtube.yaml");
  process.exit(0);
}
if (dryRun) process.exit(0);

// channels.update replaces brandingSettings whole, so send the current
// settings with the changes applied.
const branding: Branding = { ...channel.brandingSettings, channel: { ...current, ...Object.fromEntries(changes) } };
if (cover) {
  const { url } = await api<{ url: string }>("https://www.googleapis.com/upload/youtube/v3/channelBanners/insert", {
    method: "POST",
    headers: { "Content-Type": "image/png" },
    body: readFileSync(path.join(root, "brand", "youtube-cover.png")),
  });
  branding.image = { ...branding.image, bannerExternalUrl: url };
}
await api(`${API}/channels?part=brandingSettings`, {
  method: "PUT",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ id: channel.id, brandingSettings: branding }),
});
console.log(`Updated ${[...changes.map(([key]) => key), ...(cover ? ["cover"] : [])].join(", ")}`);
