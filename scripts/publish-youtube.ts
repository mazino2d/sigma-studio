// Uploads an episode's rendered video to the Sigma Studio channel as a Short,
// with its captions, and writes out/<id>/youtube.json.
//
// Usage: npm run publish:youtube -- <id> [--dry-run]
// --dry-run prints the metadata it would send, without signing in.
// Needs out/<id>/<id>-portrait.mp4 and .srt (npm run render), the episode's
// <id>.publish.yaml, and YOUTUBE_OAUTH: the JSON from `npm run youtube:auth`
// (the release workflow gets it from the `youtube` environment).
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { OAuth2Client } from "google-auth-library";
import { CATEGORIES, DISCLAIMER } from "../src/schema";
import { hashtags } from "./lib/hashtags";
import { readEpisode, readPublish, root } from "./lib/publish";
import { fetchRetry, type Retry } from "./lib/retry";
import { publishTime, vietnamTime } from "./lib/schedule";

// Refuse to upload anywhere else, e.g. if the wrong account was signed in.
const CHANNEL_HANDLE = "@sigma.mazino2d";

const id = process.argv[2];
if (!id) {
  console.error("Usage: npm run publish:youtube -- <episode id>");
  process.exit(1);
}

const episode = readEpisode(id);
const publish = readPublish(id);
const { youtube } = publish;
// A public Short is uploaded private and goes public at the scheduled time.
const publishAt = youtube.privacy === "public" ? publishTime(publish.schedule) : null;
const video = path.join(root, "out", id, `${id}-portrait.mp4`);
const captions = path.join(root, "out", id, `${id}.srt`);
const cover = path.join(root, "out", id, `${id}-cover.jpg`);


const api = async <T>(url: string, init: RequestInit = {}, retry: Retry = {}): Promise<{ data: T; response: Response }> => {
  const { token } = await client.getAccessToken();
  const response = await fetchRetry(url, { ...init, headers: { Authorization: `Bearer ${token}`, ...init.headers } }, retry);
  if (!response.ok) throw new Error(`${init.method ?? "GET"} ${url}: ${response.status} ${await response.text()}`);
  const text = await response.text();
  return { data: (text ? JSON.parse(text) : {}) as T, response };
};

const description = [publish.description.trim(), ...(episode.disclaimer ? [DISCLAIMER] : []), hashtags(publish, "youtube")].join("\n\n");
const metadata = {
  snippet: {
    title: publish.title,
    description,
    tags: [...new Set(publish.keywords)],
    categoryId: youtube.categoryId,
    defaultLanguage: youtube.defaultLanguage,
    defaultAudioLanguage: youtube.defaultAudioLanguage,
  },
  status: {
    privacyStatus: publishAt ? "private" : youtube.privacy,
    ...(publishAt ? { publishAt: publishAt.toISOString() } : {}),
    selfDeclaredMadeForKids: youtube.selfDeclaredMadeForKids,
    containsSyntheticMedia: youtube.containsSyntheticMedia,
    license: youtube.license,
    embeddable: youtube.embeddable,
    publicStatsViewable: youtube.publicStatsViewable,
  },
  ...(youtube.recordingDate ? { recordingDetails: { recordingDate: `${youtube.recordingDate}T00:00:00Z` } } : {}),
  ...(youtube.localizations ? { localizations: youtube.localizations } : {}),
};
const parts = Object.keys(metadata).join(",");
if (process.argv.includes("--dry-run")) {
  console.log(JSON.stringify(metadata, null, 2));
  console.log(`notifySubscribers: ${youtube.notifySubscribers}`);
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
  `https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=${parts}&notifySubscribers=${youtube.notifySubscribers}`,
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
}, { once: true });
console.log(`Uploaded https://youtube.com/shorts/${uploaded.id} (${publishAt ? `goes public at ${vietnamTime(publishAt)}` : uploaded.status.privacyStatus})`);

// Captions, a track in the narration's language.
const trackName = new Intl.DisplayNames([youtube.defaultAudioLanguage], { type: "language" }).of(youtube.defaultAudioLanguage) ?? youtube.defaultAudioLanguage;
const boundary = `sigma${Date.now()}`;
const body = Buffer.concat([
  Buffer.from(
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n` +
      JSON.stringify({ snippet: { videoId: uploaded.id, language: youtube.defaultAudioLanguage, name: trackName, isDraft: false } }) +
      `\r\n--${boundary}\r\nContent-Type: application/octet-stream\r\n\r\n`,
  ),
  readFileSync(captions),
  Buffer.from(`\r\n--${boundary}--\r\n`),
]);
await api("https://www.googleapis.com/upload/youtube/v3/captions?uploadType=multipart&part=snippet", {
  method: "POST",
  headers: { "Content-Type": `multipart/related; boundary=${boundary}` },
  body,
}, { also: [404], delayMs: 5000, attempts: 6 }); // right after the upload the video can still be "not found"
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

// The category's playlist, so viewers find more on the same subject. A
// failure here is a warning: the Short itself is up.
{
  const title = CATEGORIES[episode.category].playlist;
  try {
    const { data: lists } = await api<{ items?: { id: string; snippet: { title: string } }[] }>(
      "https://www.googleapis.com/youtube/v3/playlists?part=snippet&mine=true&maxResults=50",
    );
    let playlistId = lists.items?.find((p) => p.snippet.title === title)?.id;
    if (!playlistId) {
      const { data: created } = await api<{ id: string }>("https://www.googleapis.com/youtube/v3/playlists?part=snippet,status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ snippet: { title, defaultLanguage: youtube.defaultLanguage }, status: { privacyStatus: "public" } }),
      });
      playlistId = created.id;
      console.log(`Created playlist ${title}`);
    }
    await api("https://www.googleapis.com/youtube/v3/playlistItems?part=snippet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ snippet: { playlistId, resourceId: { kind: "youtube#video", videoId: uploaded.id } } }),
    });
    console.log(`Added to playlist ${title}`);
  } catch (error) {
    console.log(`::warning::YouTube playlist not updated: ${(error as Error).message.slice(0, 300)}`);
  }
}

writeFileSync(
  path.join(root, "out", id, "youtube.json"),
  JSON.stringify(
    {
      videoId: uploaded.id,
      url: `https://youtube.com/shorts/${uploaded.id}`,
      privacy: publishAt ? "scheduled" : uploaded.status.privacyStatus,
      publishAt: (publishAt ?? new Date()).toISOString(),
    },
    null,
    2,
  ),
);
