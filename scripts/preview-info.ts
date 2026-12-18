// The text sent to the owner on Telegram with a PR preview: what the post will
// say (title, description with its hashtags, when it goes live, the comments),
// so the whole post can be reviewed from the phone.
//
// Usage: npx tsx scripts/preview-info.ts <id>
import { DISCLAIMER } from "../src/schema";
import { hashtags } from "./lib/hashtags";
import { readEpisode, readPublish } from "./lib/publish";

const id = process.argv[2];
if (!id) throw new Error("Usage: npx tsx scripts/preview-info.ts <id>");
const episode = readEpisode(id);
const publish = readPublish(id);

const when = (at: string) => (at === "live" ? "lúc lên sóng" : at.startsWith("+") ? `${at.slice(1)} sau khi lên sóng` : at);
const lines = [
  `📝 ${publish.title}`,
  "",
  publish.description.trim(),
  ...(episode.disclaimer ? ["", DISCLAIMER] : []),
  "",
  hashtags(publish, "youtube"),
  "",
  `🗓 Lên sóng: ${publish.schedule === "now" ? "ngay khi gắn tag" : publish.schedule}`,
  ...(publish.comments.length
    ? ["", "💬 Bình luận:", ...publish.comments.map((c) => `• ${when(c.at)}${c.platforms.length < 2 ? ` (${c.platforms.join(", ")})` : ""}: ${c.text}`)]
    : []),
];
// Telegram's limit for one message is 4096 characters.
const text = lines.join("\n");
console.log(text.length > 4000 ? `${text.slice(0, 3990)}…` : text);
