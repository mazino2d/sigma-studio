import type { Publish } from "../../src/schema";

// The hashtag line at the end of every post: the episode's `keywords` without
// spaces or diacritics ("xác suất" → #xacsuat), then the platform's
// short-video tag. Viewers tap one to find other videos on the same subject.
export const hashtag = (keyword: string) =>
  keyword.normalize("NFD").replace(/\p{M}/gu, "").replace(/[đĐ]/g, "d").toLowerCase().replace(/[^a-z0-9]/g, "");

export const hashtags = (publish: Publish, platform: "youtube" | "facebook") =>
  [...publish.keywords.map(hashtag), platform === "youtube" ? "shorts" : "reels"]
    .filter((tag, i, all) => tag && all.indexOf(tag) === i)
    .map((tag) => `#${tag}`)
    .join(" ");
