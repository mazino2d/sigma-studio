// Publishes an episode's rendered video to the Sigma Studio Facebook Page as a
// Reel, and writes out/<id>/facebook.json.
//
// Usage: npm run publish:facebook -- <id> [--dry-run]
// --dry-run prints the description it would post, without calling Facebook.
// Needs out/<id>/<id>-portrait.mp4 (npm run render), the episode's
// <id>.publish.yaml, and FACEBOOK_PAGE: the JSON from `npm run facebook:auth`
// (the release workflow gets it from the `facebook` environment).
// Reels take no caption file: the portrait video has its captions burnt in.
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { DISCLAIMER } from "../src/schema";
import { hashtags } from "./lib/hashtags";
import { readEpisode, readPublish, root } from "./lib/publish";
import { publishTime, vietnamTime } from "./lib/schedule";
import { fetchRetry, type Retry } from "./lib/retry";

const GRAPH = "https://graph.facebook.com/v23.0";
const UPLOAD = "https://rupload.facebook.com/video-upload/v23.0";
// Refuse to post anywhere else, e.g. if the wrong Page's token was stored.
const PAGE_NAME = "Sigma Studio";

const id = process.argv[2];
if (!id) {
  console.error("Usage: npm run publish:facebook -- <episode id>");
  process.exit(1);
}

const episode = readEpisode(id);
const publish = readPublish(id);
const video = path.join(root, "out", id, `${id}-portrait.mp4`);

const description = [publish.description.trim(), ...(episode.disclaimer ? [DISCLAIMER] : []), hashtags(publish, "facebook")].join("\n\n");
const publishAt = publishTime(publish.schedule);
if (process.argv.includes("--dry-run")) {
  console.log(`title: ${publish.title}\n${description}`);
  if (publish.facebook.place) console.log(`place: ${publish.facebook.place}`);
  console.log(`live: ${publishAt ? vietnamTime(publishAt) : "now"}`);
  console.log(`video: ${video} (${(statSync(video).size / 1e6).toFixed(1)} MB)`);
  process.exit(0);
}

const page = JSON.parse(process.env.FACEBOOK_PAGE ?? "null") as { page_id: string; page_token: string } | null;
if (!page?.page_token) throw new Error("FACEBOOK_PAGE is not set");

const call = async <T>(method: "GET" | "POST", url: string, params: Record<string, string> = {}, init: RequestInit = {}, retry: Retry = {}): Promise<T> => {
  const query = new URLSearchParams({ access_token: page.page_token, ...params });
  const response = await fetchRetry(`${url}?${query}`, { method, ...init }, retry);
  const body = await response.json();
  if (!response.ok) throw new Error(`${method} ${url}: ${response.status} ${JSON.stringify(body.error ?? body)}`);
  return body as T;
};

const { name } = await call<{ name: string }>("GET", `${GRAPH}/${page.page_id}`, { fields: "name" });
if (name !== PAGE_NAME) throw new Error(`Token is for the Page ${name}, not ${PAGE_NAME}`);

// The token never expires, but Meta's data access does, 90 days after the
// sign-in (npm run facebook:auth); after that, posting fails. Warn two weeks ahead.
const { data: debug } = await call<{ data: { data_access_expires_at?: number } }>("GET", `${GRAPH}/debug_token`, { input_token: page.page_token });
const days = debug.data_access_expires_at ? (debug.data_access_expires_at * 1000 - Date.now()) / 86_400_000 : Infinity;
if (days < 14) console.log(`::warning::Facebook data access expires in ${Math.floor(days)} days; run npm run facebook:auth again (docs/facebook.md)`);

// Three phases: start (get a video id), upload the bytes, finish (publish).
const { video_id: videoId } = await call<{ video_id: string }>("POST", `${GRAPH}/${page.page_id}/video_reels`, { upload_phase: "start" });
const size = statSync(video).size;
const uploaded = await fetchRetry(`${UPLOAD}/${videoId}`, {
  method: "POST",
  headers: { Authorization: `OAuth ${page.page_token}`, offset: "0", file_size: String(size) },
  body: readFileSync(video),
});
if (!uploaded.ok) throw new Error(`Upload: ${uploaded.status} ${await uploaded.text()}`);
await call("POST", `${GRAPH}/${page.page_id}/video_reels`, {
  upload_phase: "finish",
  video_id: videoId,
  title: publish.title,
  description,
  ...(publish.facebook.place ? { place: publish.facebook.place } : {}),
  ...(publishAt ? { video_state: "SCHEDULED", scheduled_publish_time: String(Math.floor(publishAt.getTime() / 1000)) } : { video_state: "PUBLISHED" }),
}, {}, { once: true });

// Publishing is asynchronous; wait until Facebook has processed it (and, for
// a scheduled Reel, has it queued).
type Status = {
  status: { video_status: string; processing_phase?: { status: string }; publishing_phase?: { status: string; publish_status?: string; errors?: unknown[] } };
};
for (let i = 0; ; i++) {
  const { status } = await call<Status>("GET", `${GRAPH}/${videoId}`, { fields: "status" });
  const phase = status.publishing_phase?.status;
  if (status.video_status === "error" || phase === "error") throw new Error(`Facebook could not publish ${videoId}: ${JSON.stringify(status)}`);
  if (phase === "complete") break;
  if (publishAt && (status.processing_phase?.status === "complete" || status.video_status === "ready")) {
    console.log(`Facebook status: ${JSON.stringify(status)}`);
    break;
  }
  if (i === 60) throw new Error(`Still processing after 10 minutes: ${JSON.stringify(status)}`);
  await new Promise((r) => setTimeout(r, 10_000));
}

// The thumbnail. Not every Reel accepts a custom one through the API, so a
// refusal is a warning, not a failed release.
const cover = path.join(root, "out", id, `${id}-cover.jpg`);
if (existsSync(cover)) {
  const form = new FormData();
  form.append("source", new Blob([readFileSync(cover)], { type: "image/jpeg" }), "cover.jpg");
  form.append("is_preferred", "true");
  const response = await fetchRetry(`${GRAPH}/${videoId}/thumbnails?access_token=${encodeURIComponent(page.page_token)}`, { method: "POST", body: form });
  if (response.ok) console.log("Thumbnail set");
  else console.log(`::warning::Facebook thumbnail not set: ${response.status} ${(await response.text()).slice(0, 300)}`);
}

const url = `https://www.facebook.com/reel/${videoId}`;
console.log(publishAt ? `Scheduled ${url} for ${vietnamTime(publishAt)}` : `Published ${url}`);
writeFileSync(path.join(root, "out", id, "facebook.json"), JSON.stringify({ videoId, url, publishAt: (publishAt ?? new Date()).toISOString() }, null, 2));
