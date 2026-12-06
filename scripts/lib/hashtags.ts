import type { Episode } from "../../src/schema";

// The hashtag line at the end of every post: the channel's own, the episode's
// `tags`, then the platform's short-video tag. Viewers tap one to find the
// other videos on the same subject.
export const hashtags = (episode: Episode, platform: "youtube" | "facebook") =>
  ["datascience", ...episode.tags, platform === "youtube" ? "shorts" : "reels"]
    .filter((tag, i, all) => all.indexOf(tag) === i)
    .map((tag) => `#${tag}`)
    .join(" ");
