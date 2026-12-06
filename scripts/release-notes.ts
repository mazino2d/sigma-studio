// Prints an episode's GitHub Release notes: the title, the description, when
// it goes live and where to watch it.
//
// Usage: npm run -s release-notes -- <id> > notes.md
// Reads <id>.publish.yaml and, when present, out/<id>/youtube.json and
// facebook.json (downloaded from the release by the workflow).
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import { DISCLAIMER, episodeSchema, publishSchema } from "../src/schema";
import { vietnamTime } from "./lib/schedule";

const CHANNELS = {
  YouTube: "https://www.youtube.com/@sigma.mazino2d",
  Facebook: "https://www.facebook.com/sigma.mazino2d",
  Instagram: "https://www.instagram.com/sigma.mazino2d",
  TikTok: "https://www.tiktok.com/@sigma.mazino2d",
};

const root = path.resolve(import.meta.dirname, "..");
const id = process.argv[2];
if (!id) {
  console.error("Usage: npm run -s release-notes -- <episode id>");
  process.exit(1);
}

const find = (name: string) => {
  const hit = readdirSync(path.join(root, "episodes"), { recursive: true, encoding: "utf8" }).find((f) => path.basename(f) === name);
  if (!hit) throw new Error(`No episodes/**/${name}`);
  return path.join(root, "episodes", hit);
};
const episode = episodeSchema.parse(parse(readFileSync(find(`${id}.yaml`), "utf8")));
const { youtube } = publishSchema.parse(parse(readFileSync(find(`${id}.publish.yaml`), "utf8")));
const posted = (name: string) => {
  const file = path.join(root, "out", id, `${name}.json`);
  return existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as { url: string; publishAt?: string }) : undefined;
};
const yt = posted("youtube");
const fb = posted("facebook");

const links = {
  YouTube: yt?.url ?? CHANNELS.YouTube,
  Facebook: fb?.url ?? CHANNELS.Facebook,
  Instagram: CHANNELS.Instagram,
  TikTok: CHANNELS.TikTok,
};
const live = yt?.publishAt ?? fb?.publishAt;

const lines = [
  `## ${youtube.title}`,
  "",
  youtube.description.trim(),
  ...(episode.disclaimer ? ["", `*${DISCLAIMER}*`] : []),
  "",
  `**Xem:** ${Object.entries(links).map(([name, url]) => `[${name}](${url})`).join(" · ")}`,
  ...(live ? ["", `Lên sóng lúc ${vietnamTime(new Date(live))} (giờ Việt Nam).`] : []),
  "",
  `Files: \`${id}-portrait.mp4\` (video), \`${id}.srt\` (captions), \`${id}-cover.jpg\` (cover).`,
];
console.log(lines.join("\n"));
