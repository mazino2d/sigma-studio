// Posts an episode straight to the Sigma Studio TikTok account through
// TikTok's website (not its API), with its caption and cover, and writes
// out/<id>/tiktok.json. It posts at once: the go-live workflow runs it when
// the YouTube Short and Facebook Reel go live, since TikTok's scheduler page
// is too fragile to drive.
//
// Usage: npm run publish:tiktok-web -- <id> [--private] [--dry-run]
// --private posts it visible only to the account, for a test.
// Needs out/<id>/<id>-portrait.mp4 and -cover.jpg (npm run render), the
// episode's <id>.publish.yaml, TIKTOK_SESSIONID (the `sessionid` cookie of a
// signed-in browser, docs/tiktok.md), and Python with tiktok-uploader and
// Playwright's Chromium (pip install -r scripts/requirements-tiktok.txt).
//
// This drives the website like a person would, which TikTok's terms do not
// allow and which breaks when TikTok changes the page. The release workflow
// falls back to the inbox (publish-tiktok.ts) when it fails.
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { parse } from "yaml";
import { DISCLAIMER, episodeSchema, publishSchema } from "../src/schema";

const root = path.resolve(import.meta.dirname, "..");
const id = process.argv[2];
if (!id || id.startsWith("--")) {
  console.error("Usage: npm run publish:tiktok-web -- <episode id> [--private] [--dry-run]");
  process.exit(1);
}
const privateTest = process.argv.includes("--private");

const find = (name: string) => {
  const hit = readdirSync(path.join(root, "episodes"), { recursive: true, encoding: "utf8" }).find((f) => path.basename(f) === name);
  if (!hit) throw new Error(`No episodes/**/${name}`);
  return path.join(root, "episodes", hit);
};
const episode = episodeSchema.parse(parse(readFileSync(find(`${id}.yaml`), "utf8")));
const publish = publishSchema.parse(parse(readFileSync(find(`${id}.publish.yaml`), "utf8")));
const video = path.join(root, "out", id, `${id}-portrait.mp4`);
const cover = path.join(root, "out", id, `${id}-cover.jpg`);

// Same copy as the inbox: tiktok.caption, else Facebook's, else YouTube's.
const copy = publish.tiktok?.caption ?? publish.facebook?.description ?? `${publish.youtube.title}\n\n${publish.youtube.description.trim()}`;
const caption = episode.disclaimer ? `${copy.trim()}\n\n${DISCLAIMER}` : copy.trim();

if (process.argv.includes("--dry-run")) {
  console.log(caption);
  console.log(`video: ${video}, cover: ${existsSync(cover) ? cover : "none"}, visibility: ${privateTest ? "only you" : "everyone"}`);
  process.exit(0);
}

const sessionId = process.env.TIKTOK_SESSIONID?.trim();
if (!sessionId) throw new Error("TIKTOK_SESSIONID is not set");

// The session cookie goes in a private temporary folder, removed afterwards.
const dir = mkdtempSync(path.join(tmpdir(), "tiktok-"));
try {
  const cookies = path.join(dir, "cookies.txt");
  writeFileSync(cookies, `# Netscape HTTP Cookie File\n.tiktok.com\tTRUE\t/\tTRUE\t2147483647\tsessionid\t${sessionId}\n`, { mode: 0o600 });
  const request = path.join(dir, "request.json");
  writeFileSync(
    request,
    JSON.stringify({
      video,
      caption,
      cookies,
      cover: existsSync(cover) ? cover : undefined,
      visibility: privateTest ? "only_you" : "everyone",
      screenshot: path.join(root, "out", id, "tiktok-error.png"),
    }),
    { mode: 0o600 },
  );
  const python = process.env.PYTHON ?? "python3";
  const result = spawnSync(python, [path.join(root, "scripts", "tiktok_web.py"), request], { stdio: "inherit", timeout: 10 * 60_000 });
  if (result.status !== 0) throw new Error(`TikTok web upload failed (exit ${result.status ?? result.signal})`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}

console.log(privateTest ? "Posted to TikTok, visible only to the account" : "Posted to TikTok");
if (!privateTest) {
  writeFileSync(
    path.join(root, "out", id, "tiktok.json"),
    JSON.stringify({ mode: "web", postedAt: new Date().toISOString(), caption }, null, 2),
  );
}
