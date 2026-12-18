// Posts an episode's comments (`comments` in <id>.publish.yaml) under its
// YouTube Short or Facebook Reel, each once it is due, and keeps track in
// out/<id>/<platform>-comments.json: what was posted, and `next`, when the
// next one is due (null when all are posted). The go-live workflow
// (.github/workflows/golive.yml) runs it every hour and keeps that file on the
// release.
//
// Usage: npm run comment -- <id> youtube|facebook [--dry-run]
// Needs out/<id>/<platform>.json (from the release) and YOUTUBE_OAUTH or
// FACEBOOK_PAGE. --dry-run lists the comments and when each is due.
// The APIs cannot pin a comment; pin it by hand.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { OAuth2Client } from "google-auth-library";
import { readPublish, root } from "./lib/publish";
import { commentTime, publishTime, vietnamTime } from "./lib/schedule";
import { fetchRetry } from "./lib/retry";

const GRAPH = "https://graph.facebook.com/v23.0";

const [id, platform] = process.argv.slice(2);
if (!id || (platform !== "youtube" && platform !== "facebook")) {
  console.error("Usage: npm run comment -- <episode id> youtube|facebook [--dry-run]");
  process.exit(1);
}

const publish = readPublish(id);
const out = (name: string) => path.join(root, "out", id, name);
const postFile = out(`${platform}.json`);
const dryRun = process.argv.includes("--dry-run");
// The live time from the release; in a dry run before it, from `schedule`.
const live = existsSync(postFile)
  ? new Date((JSON.parse(readFileSync(postFile, "utf8")) as { publishAt: string }).publishAt)
  : dryRun
    ? (publishTime(publish.schedule) ?? new Date())
    : (() => {
        throw new Error(`No ${postFile}`);
      })();

// Index in `comments` → when it is due. Comments come from the tag's code, so
// the indexes stay stable for the release.
const due = publish.comments
  .map((comment, index) => ({ ...comment, index, time: commentTime(comment.at, live) }))
  .filter((c) => c.platforms.includes(platform));

if (dryRun) {
  if (!due.length) console.log(`No comments for ${platform}`);
  for (const c of due) console.log(`${vietnamTime(c.time)}  ${c.text}`);
  process.exit(0);
}

type Marker = { posted: Record<string, string>; next: string | null };
const markerFile = out(`${platform}-comments.json`);
const marker: Marker = existsSync(markerFile) ? JSON.parse(readFileSync(markerFile, "utf8")) : { posted: {}, next: null };

const now = Date.now();
const toPost = due.filter((c) => !(c.index in marker.posted) && c.time.getTime() <= now);

const postYoutube = async (text: string, videoId: string) => {
  const oauth = JSON.parse(process.env.YOUTUBE_OAUTH ?? "null");
  if (!oauth?.refresh_token) throw new Error("YOUTUBE_OAUTH is not set");
  const client = new OAuth2Client({ clientId: oauth.client_id, clientSecret: oauth.client_secret });
  client.setCredentials({ refresh_token: oauth.refresh_token });
  const { token } = await client.getAccessToken();
  const response = await fetchRetry("https://www.googleapis.com/youtube/v3/commentThreads?part=snippet", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ snippet: { videoId, topLevelComment: { snippet: { textOriginal: text } } } }),
  }, { once: true });
  if (!response.ok) throw new Error(`YouTube comment: ${response.status} ${await response.text()}`);
  return ((await response.json()) as { id: string }).id;
};

const postFacebook = async (text: string, videoId: string) => {
  const page = JSON.parse(process.env.FACEBOOK_PAGE ?? "null") as { page_token: string } | null;
  if (!page?.page_token) throw new Error("FACEBOOK_PAGE is not set");
  // Commenting as the Page needs pages_manage_engagement (docs/facebook.md).
  const response = await fetchRetry(`${GRAPH}/${videoId}/comments`, {
    method: "POST",
    body: new URLSearchParams({ access_token: page.page_token, message: text }),
  }, { once: true });
  if (!response.ok) throw new Error(`Facebook comment: ${response.status} ${await response.text()}`);
  return ((await response.json()) as { id: string }).id;
};

const save = () => {
  const pending = due.filter((c) => !(c.index in marker.posted)).map((c) => c.time.getTime());
  marker.next = pending.length ? new Date(Math.min(...pending)).toISOString() : null;
  writeFileSync(markerFile, JSON.stringify(marker, null, 2));
};

const { videoId } = JSON.parse(readFileSync(postFile, "utf8")) as { videoId: string };
try {
  for (const c of toPost) {
    marker.posted[c.index] = await (platform === "youtube" ? postYoutube : postFacebook)(c.text, videoId);
    console.log(`Commented on ${platform} (#${c.index}, due ${vietnamTime(c.time)}): ${marker.posted[c.index]}`);
  }
} finally {
  // Record what was posted even if a later one failed, so nothing is posted twice.
  save();
}
console.log(marker.next ? `Next ${platform} comment due ${vietnamTime(new Date(marker.next))}` : `All ${platform} comments posted`);
