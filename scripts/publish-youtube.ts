// Uploads an episode's rendered video to the Sigma Studio channel as a Short,
// with its captions, and writes out/<id>/youtube.json.
//
// Usage: npm run publish:youtube -- <id> [--dry-run]
// --dry-run prints the metadata it would send, without signing in.
// Needs out/<id>/<id>-portrait.mp4 and .srt (npm run render), the episode's
// <id>.publish.yaml, and YOUTUBE_OAUTH: the JSON from `npm run youtube:auth`
// (the release workflow gets it from the `youtube` environment).
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { OAuth2Client } from "google-auth-library";
import { parse } from "yaml";
import { DISCLAIMER, episodeSchema, publishSchema } from "../src/schema";

// Refuse to upload anywhere else, e.g. if the wrong account was signed in.
const CHANNEL_HANDLE = "@sigma.mazino2d";
const EDUCATION = "27";

const root = path.resolve(import.meta.dirname, "..");
const id = process.argv[2];
if (!id) {
  console.error("Usage: npm run publish:youtube -- <episode id>");
  process.exit(1);
}

const find = (name: string) => {
  const hit = readdirSync(path.join(root, "episodes"), { recursive: true, encoding: "utf8" }).find((f) => path.basename(f) === name);
  if (!hit) throw new Error(`No episodes/**/${name}`);
  return path.join(root, "episodes", hit);
};
const episode = episodeSchema.parse(parse(readFileSync(find(`${id}.yaml`), "utf8")));
const { youtube } = publishSchema.parse(parse(readFileSync(find(`${id}.publish.yaml`), "utf8")));
const video = path.join(root, "out", id, `${id}-portrait.mp4`);
const captions = path.join(root, "out", id, `${id}.srt`);
const cover = path.join(root, "out", id, `${id}-cover.jpg`);


const api = async <T>(url: string, init: RequestInit = {}): Promise<{ data: T; response: Response }> => {
  const { token } = await client.getAccessToken();
  const response = await fetch(url, { ...init, headers: { Authorization: `Bearer ${token}`, ...init.headers } });
  if (!response.ok) throw new Error(`${init.method ?? "GET"} ${url}: ${response.status} ${await response.text()}`);
  const text = await response.text();
  return { data: (text ? JSON.parse(text) : {}) as T, response };
};

const description = episode.disclaimer ? `${youtube.description.trim()}\n\n${DISCLAIMER}` : youtube.description.trim();
const metadata = {
  snippet: {
    title: youtube.title,
    description,
    tags: youtube.tags,
    categoryId: EDUCATION,
    defaultLanguage: "vi",
    defaultAudioLanguage: "vi",
  },
  status: { privacyStatus: youtube.privacy, selfDeclaredMadeForKids: false },
};
if (process.argv.includes("--dry-run")) {
  console.log(JSON.stringify(metadata, null, 2));
  console.log(`video: ${video} (${(statSync(video).size / 1e6).toFixed(1)} MB), captions: ${captions}`);
  process.exit(0);
}

const oauth = JSON.parse(process.env.YOUTUBE_OAUTH ?? "null");
if (!oauth?.refresh_token) throw new Error("YOUTUBE_OAUTH is not set");
const client = new OAuth2Client({ clientId: oauth.client_id, clientSecret: oauth.client_secret });
client.setCredentials({ refresh_token: oauth.refresh_token });

const { data: channels } = await api<{ items?: { snippet: { customUrl?: string } }[] }>(
  "https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true",
);
const handle = channels.items?.[0]?.snippet.customUrl;
if (handle?.toLowerCase() !== CHANNEL_HANDLE) throw new Error(`Signed in to ${handle ?? "no channel"}, not ${CHANNEL_HANDLE}`);

// Resumable upload: create the session, then send the file in one request.
const size = statSync(video).size;
const { response: session } = await api(
  "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status",
  {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Upload-Content-Type": "video/mp4", "X-Upload-Content-Length": String(size) },
    body: JSON.stringify(metadata),
  },
);
const location = session.headers.get("location");
if (!location) throw new Error("YouTube returned no upload location");
const { data: uploaded } = await api<{ id: string; status: { privacyStatus: string } }>(location, {
  method: "PUT",
  headers: { "Content-Type": "video/mp4" },
  body: readFileSync(video),
});
console.log(`Uploaded https://youtube.com/shorts/${uploaded.id} (${uploaded.status.privacyStatus})`);

// Captions, as a Vietnamese track.
const boundary = `sigma${Date.now()}`;
const body = Buffer.concat([
  Buffer.from(
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n` +
      JSON.stringify({ snippet: { videoId: uploaded.id, language: "vi", name: "Tiếng Việt", isDraft: false } }) +
      `\r\n--${boundary}\r\nContent-Type: application/octet-stream\r\n\r\n`,
  ),
  readFileSync(captions),
  Buffer.from(`\r\n--${boundary}--\r\n`),
]);
await api("https://www.googleapis.com/upload/youtube/v3/captions?uploadType=multipart&part=snippet", {
  method: "POST",
  headers: { "Content-Type": `multipart/related; boundary=${boundary}` },
  body,
});
console.log("Captions uploaded");

// The thumbnail. YouTube allows custom thumbnails only on channels verified by
// phone, and Shorts feeds may still show a frame of the video, so a refusal is
// a warning, not a failed release.
if (existsSync(cover)) {
  try {
    await api(`https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${uploaded.id}`, {
      method: "POST",
      headers: { "Content-Type": "image/jpeg" },
      body: readFileSync(cover),
    });
    console.log("Thumbnail set");
  } catch (error) {
    console.log(`::warning::YouTube thumbnail not set: ${(error as Error).message.slice(0, 300)}`);
  }
}

writeFileSync(
  path.join(root, "out", id, "youtube.json"),
  JSON.stringify({ videoId: uploaded.id, url: `https://youtube.com/shorts/${uploaded.id}`, privacy: uploaded.status.privacyStatus }, null, 2),
);
