import { z } from "zod";

// Background music beds. Every track is CC0 (public domain) from FreePD
// (freepd.com, closed; its catalogue is mirrored at archive.org/details/freepd),
// so it may be used anywhere and posts need no credit. The audio is not in the
// repository: scripts/build.ts downloads the track an episode uses from the
// mirror, checks its sha256, trims and levels it into .cache/music, and copies
// it to public/build/<id>/music.mp3 for the render.
// Pick by the feeling of the whole video, not of one scene.
export const MUSIC = {
  // Bright and steady: explainers, tips, "how it works".
  curious: { source: "upbeat/From Page to Practice", sha256: "dd20cb51c948a14e45d71b9a03b9d6afc48a4b7fd7b5020da623fbd86390b519", start: 0 },
  // Light and cheeky: jokes, silly correlations, two characters arguing.
  playful: { source: "comedy/Managing Mischief", sha256: "bd4edf542d4875e79de7aa70a2d64aaab84624b22c4bb60b311a2a8590a4fb0b", start: 0 },
  // Pulsing and uneasy: a bias that bites, a trap, a costly mistake.
  tense: { source: "scoring/Driving Concern", sha256: "35407f04ab4e982883a62b5bf559cace11404d979e3ebe59e404aef4e988832f", start: 0 },
  // Warm and narrative: a real case retold, history.
  story: { source: "scoring/Travelers Notebook", sha256: "1435dc65a285242e5012ae9e853a9db2a5e303bfdec243cfe67340e67284b7b1", start: 0 },
  // Newsroom: a statistic from the news, read the right way.
  news: { source: "upbeat/Stereotype News", sha256: "be0c93c2c4d59ec054e8f214eae3ce9bca83005491943ce1f8bf0086f2764d9f", start: 1.1 },
} as const satisfies Record<string, { source: string; sha256: string; start: number }>;

export type MusicTrack = keyof typeof MUSIC;
export const musicSchema = z.enum(Object.keys(MUSIC) as [MusicTrack, ...MusicTrack[]]);
