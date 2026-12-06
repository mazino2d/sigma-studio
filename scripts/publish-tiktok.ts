// Sends an episode's rendered video to the Sigma Studio TikTok account, and
// writes out/<id>/tiktok.json.
//
// Usage: npm run publish:tiktok -- <id> [--direct] [--dry-run]
// By default the video goes to the account's TikTok inbox as a draft: the
// owner opens TikTok, adds a sound if wanted, and posts it. --direct posts it
// straight away; the app is not audited (docs/tiktok.md), so TikTok only
// accepts private (SELF_ONLY) direct posts. --dry-run prints the caption,
// without calling TikTok.
// Needs out/<id>/<id>-portrait.mp4 (npm run render), the episode's
// <id>.publish.yaml, and TIKTOK_OAUTH: the JSON from `npm run tiktok:auth`
// (the release workflow gets it from the `tiktok` environment).
import { appendFileSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import { DISCLAIMER, episodeSchema, publishSchema } from "../src/schema";
import { publishTime, vietnamTime } from "./lib/schedule";

const API = "https://open.tiktokapis.com/v2";
// Refuse to post anywhere else, e.g. if the wrong account was signed in.
const DISPLAY_NAME = "Sigma Studio";
// TikTok's videos must be under 64 MB to go up in one chunk.
const MAX_SINGLE_CHUNK = 64 * 1024 * 1024;

const root = path.resolve(import.meta.dirname, "..");
const id = process.argv[2];
if (!id || id.startsWith("--")) {
  console.error("Usage: npm run publish:tiktok -- <episode id> [--direct] [--dry-run]");
  process.exit(1);
}
const direct = process.argv.includes("--direct");

const find = (name: string) => {
  const hit = readdirSync(path.join(root, "episodes"), { recursive: true, encoding: "utf8" }).find((f) => path.basename(f) === name);
  if (!hit) throw new Error(`No episodes/**/${name}`);
  return path.join(root, "episodes", hit);
};
const episode = episodeSchema.parse(parse(readFileSync(find(`${id}.yaml`), "utf8")));
const publish = publishSchema.parse(parse(readFileSync(find(`${id}.publish.yaml`), "utf8")));
const video = path.join(root, "out", id, `${id}-portrait.mp4`);

// TikTok copy defaults to the Facebook one, then to the YouTube title and
// description.
const copy = publish.tiktok?.caption ?? publish.facebook?.description ?? `${publish.youtube.title}\n\n${publish.youtube.description.trim()}`;
const caption = episode.disclaimer ? `${copy.trim()}\n\n${DISCLAIMER}` : copy.trim();
const size = statSync(video).size;
if (process.argv.includes("--dry-run")) {
  console.log(caption);
  console.log(`video: ${video} (${(size / 1e6).toFixed(1)} MB), mode: ${direct ? "direct" : "inbox"}`);
  process.exit(0);
}
if (size > MAX_SINGLE_CHUNK) throw new Error(`${video} is over 64 MB; chunked upload is not implemented`);

const oauth = JSON.parse(process.env.TIKTOK_OAUTH ?? "null") as { client_key: string; client_secret: string; refresh_token: string } | null;
if (!oauth?.refresh_token) throw new Error("TIKTOK_OAUTH is not set");

const refreshed = await fetch(`${API}/oauth/token/`, {
  method: "POST",
  headers: { "Content-Type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams({
    client_key: oauth.client_key,
    client_secret: oauth.client_secret,
    grant_type: "refresh_token",
    refresh_token: oauth.refresh_token,
  }),
}).then((r) => r.json());
if (!refreshed.access_token) throw new Error(`Token refresh failed: ${JSON.stringify(refreshed.error_description ?? refreshed)}`);
// The refresh token lasts a year from sign-in; warn a month ahead.
if (refreshed.refresh_expires_in < 30 * 86400) {
  console.log(`::warning::TikTok refresh token expires in ${Math.round(refreshed.refresh_expires_in / 86400)} days; run npm run tiktok:auth again (docs/tiktok.md)`);
}

const api = async <T>(endpoint: string, body?: unknown): Promise<T> => {
  const response = await fetch(`${API}${endpoint}`, {
    method: body === undefined ? "GET" : "POST",
    headers: { Authorization: `Bearer ${refreshed.access_token}`, "Content-Type": "application/json; charset=UTF-8" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = await response.json();
  if (!response.ok || (json.error?.code && json.error.code !== "ok")) throw new Error(`${endpoint}: ${response.status} ${JSON.stringify(json.error ?? json)}`);
  return json.data as T;
};

const { user } = await api<{ user: { display_name: string } }>("/user/info/?fields=display_name");
if (user.display_name !== DISPLAY_NAME) throw new Error(`Signed in as ${user.display_name}, not ${DISPLAY_NAME}`);

const source_info = { source: "FILE_UPLOAD", video_size: size, chunk_size: size, total_chunk_count: 1 };
let init: { publish_id: string; upload_url: string };
if (direct) {
  // TikTok requires querying the creator first; it says which privacy levels
  // the account may use. It lists PUBLIC_TO_EVERYONE even for an unaudited
  // app, then refuses it at init, so fall back to SELF_ONLY then.
  const creator = await api<{ privacy_level_options: string[] }>("/post/publish/creator_info/query/", {});
  const start = (privacy: string) =>
    api<typeof init>("/post/publish/video/init/", {
      post_info: { title: caption, privacy_level: privacy, disable_comment: false, disable_duet: false, disable_stitch: false },
      source_info,
    });
  let privacy = creator.privacy_level_options.includes("PUBLIC_TO_EVERYONE") ? "PUBLIC_TO_EVERYONE" : "SELF_ONLY";
  try {
    init = await start(privacy);
  } catch (error) {
    if (privacy === "SELF_ONLY" || !String(error).includes("unaudited_client_can_only_post_to_private_accounts")) throw error;
    privacy = "SELF_ONLY";
    init = await start(privacy);
  }
  console.log(`Direct post, privacy ${privacy}`);
} else {
  init = await api("/post/publish/inbox/video/init/", { source_info });
}

const uploaded = await fetch(init.upload_url, {
  method: "PUT",
  headers: { "Content-Type": "video/mp4", "Content-Length": String(size), "Content-Range": `bytes 0-${size - 1}/${size}` },
  body: readFileSync(video),
});
if (!uploaded.ok) throw new Error(`Upload: ${uploaded.status} ${await uploaded.text()}`);

// Wait until TikTok has the video in the inbox, or has published it.
const done = direct ? "PUBLISH_COMPLETE" : "SEND_TO_USER_INBOX";
for (let i = 0; ; i++) {
  const { status, fail_reason } = await api<{ status: string; fail_reason?: string }>("/post/publish/status/fetch/", { publish_id: init.publish_id });
  if (status === "FAILED") throw new Error(`TikTok could not take ${init.publish_id}: ${fail_reason}`);
  if (status === done || status === "PUBLISH_COMPLETE") break;
  if (i === 60) throw new Error(`Still ${status} after 10 minutes`);
  await new Promise((r) => setTimeout(r, 10_000));
}

console.log(direct ? "Posted to TikTok" : "Sent to the TikTok inbox: open TikTok to post it. Caption to paste:\n\n" + caption);
// Inbox uploads cannot carry a caption, so put it on the run's page, where it
// is easy to copy from a phone (GitHub app or browser).
if (!direct && process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## TikTok: ${id} is in the inbox\n\nOpen TikTok, tap the notification from Sigma Studio Publish, paste this caption and post${(() => { const at = publishTime(publish.schedule); return at ? ` at ${vietnamTime(at)}, when YouTube and Facebook go live` : ""; })()}. For the cover, pick a frame, or save \`${id}-cover.jpg\` from the release to the phone first.\n\n\`\`\`text\n${caption}\n\`\`\`\n`);
}
writeFileSync(path.join(root, "out", id, "tiktok.json"), JSON.stringify({ publishId: init.publish_id, mode: direct ? "direct" : "inbox", caption }, null, 2));
