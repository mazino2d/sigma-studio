// Prints an episode's GitHub Release notes: the title, the description, when
// it goes live and where to watch it.
//
// Usage: npm run -s release-notes -- <id> > notes.md
// Reads <id>.publish.yaml and, when present, out/<id>/youtube.json and
// facebook.json (downloaded from the release by the workflow).
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { DISCLAIMER } from "../src/schema";
import { hashtags } from "./lib/hashtags";
import { readEpisode, readPublish, root } from "./lib/publish";
import { vietnamTime } from "./lib/schedule";

const CHANNELS = {
  YouTube: "https://www.youtube.com/@sigma.mazino2d",
  Facebook: "https://www.facebook.com/sigma.mazino2d",
};

const id = process.argv[2];
if (!id) {
  console.error("Usage: npm run -s release-notes -- <episode id>");
  process.exit(1);
}

const episode = readEpisode(id);
const publish = readPublish(id);
const posted = (name: string) => {
  const file = path.join(root, "out", id, `${name}.json`);
  return existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as { url: string; publishAt?: string }) : undefined;
};
const yt = posted("youtube");
const fb = posted("facebook");

const links = {
  YouTube: yt?.url ?? CHANNELS.YouTube,
  Facebook: fb?.url ?? CHANNELS.Facebook,
};
const live = yt?.publishAt ?? fb?.publishAt;

const lines = [
  `## ${publish.title}`,
  "",
  publish.description.trim(),
  ...(episode.disclaimer ? ["", `*${DISCLAIMER}*`] : []),
  "",
  hashtags(publish, "youtube"),
  "",
  `**Xem:** ${Object.entries(links).map(([name, url]) => `[${name}](${url})`).join(" · ")}`,
  ...(live ? ["", `Lên sóng lúc ${vietnamTime(new Date(live))} (giờ Việt Nam).`] : []),
  "",
  `Files: \`${id}-portrait.mp4\` (video), \`${id}.srt\` (captions), \`${id}-cover.jpg\` (cover).`,
];
console.log(lines.join("\n"));
