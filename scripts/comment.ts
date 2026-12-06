// Posts an episode's first comment (`comment` in <id>.publish.yaml) under its
// YouTube Short or Facebook Reel, once the post is live, and writes
// out/<id>/<platform>-comment.json so it is posted only once.
//
// Usage: npm run comment -- <id> youtube|facebook [--dry-run]
// Needs out/<id>/<platform>.json (from the release) and YOUTUBE_OAUTH or
// FACEBOOK_PAGE. The comment workflow (.github/workflows/comment.yml) runs it
// after the scheduled time. The APIs cannot pin a comment; pin it by hand.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { OAuth2Client } from "google-auth-library";
import { parse } from "yaml";
import { publishSchema } from "../src/schema";

const GRAPH = "https://graph.facebook.com/v23.0";

const root = path.resolve(import.meta.dirname, "..");
const [id, platform] = process.argv.slice(2);
if (!id || (platform !== "youtube" && platform !== "facebook")) {
  console.error("Usage: npm run comment -- <episode id> youtube|facebook [--dry-run]");
  process.exit(1);
}

const find = (name: string) => {
  const hit = readdirSync(path.join(root, "episodes"), { recursive: true, encoding: "utf8" }).find((f) => path.basename(f) === name);
  if (!hit) throw new Error(`No episodes/**/${name}`);
  return path.join(root, "episodes", hit);
};
const publish = publishSchema.parse(parse(readFileSync(find(`${id}.publish.yaml`), "utf8")));
const out = (name: string) => path.join(root, "out", id, name);
const marker = out(`${platform}-comment.json`);

const text = publish.comment?.trim();
if (!text) {
  console.log(`${id} has no comment; nothing to post`);
  writeFileSync(marker, JSON.stringify({ skipped: true }, null, 2));
  process.exit(0);
}
if (process.argv.includes("--dry-run")) {
  console.log(text);
  process.exit(0);
}

const post = JSON.parse(readFileSync(out(`${platform}.json`), "utf8")) as { videoId: string; publishAt?: string };
if (post.publishAt && new Date(post.publishAt).getTime() > Date.now()) throw new Error(`${id} goes live at ${post.publishAt}; too early to comment`);
if (existsSync(marker)) {
  console.log(`Already commented on ${platform}`);
  process.exit(0);
}

let commentId: string;
if (platform === "youtube") {
  const oauth = JSON.parse(process.env.YOUTUBE_OAUTH ?? "null");
  if (!oauth?.refresh_token) throw new Error("YOUTUBE_OAUTH is not set");
  const client = new OAuth2Client({ clientId: oauth.client_id, clientSecret: oauth.client_secret });
  client.setCredentials({ refresh_token: oauth.refresh_token });
  const { token } = await client.getAccessToken();
  const response = await fetch("https://www.googleapis.com/youtube/v3/commentThreads?part=snippet", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ snippet: { videoId: post.videoId, topLevelComment: { snippet: { textOriginal: text } } } }),
  });
  if (!response.ok) throw new Error(`YouTube comment: ${response.status} ${await response.text()}`);
  commentId = ((await response.json()) as { id: string }).id;
} else {
  const page = JSON.parse(process.env.FACEBOOK_PAGE ?? "null") as { page_token: string } | null;
  if (!page?.page_token) throw new Error("FACEBOOK_PAGE is not set");
  // Commenting as the Page needs pages_manage_engagement (docs/facebook.md).
  const response = await fetch(`${GRAPH}/${post.videoId}/comments`, {
    method: "POST",
    body: new URLSearchParams({ access_token: page.page_token, message: text }),
  });
  if (!response.ok) throw new Error(`Facebook comment: ${response.status} ${await response.text()}`);
  commentId = ((await response.json()) as { id: string }).id;
}

console.log(`Commented on ${platform}: ${commentId}`);
writeFileSync(marker, JSON.stringify({ commentId }, null, 2));
