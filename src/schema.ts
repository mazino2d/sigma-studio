import { z } from "zod";

// `at` cues an item to a phrase in the scene's narration: it appears when that
// phrase is spoken. Items without one are spread over the shot.
const cue = z.string().optional();

// Drawn, animated pictures (src/Icons.tsx).
// Drawn Sigma Bank characters (src/Characters.tsx).
const character = z.enum(["binh", "cuong", "sep", "an", "dung", "phat"]);

const icon = z.enum(["credit-score", "fraud", "ab-test", "target", "transfer", "card", "app", "ask", "mine", "answer", "balance", "median"]);

// One visual inside a scene. Shots split their scene's time evenly unless a
// weight says otherwise; one with `at` starts when that phrase is spoken.
export const shotSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("headline"),
    text: z.string(),
    sub: z.string().optional(),
    icon: icon.optional(),
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    type: z.literal("cards"),
    // `character` draws that Sigma Bank character as the card's avatar.
    items: z
      .array(z.object({ label: z.string(), text: z.string(), character: character.optional(), at: cue }))
      .min(1),
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    type: z.literal("boxes"),
    // `icon` adds a drawn, animated picture (src/Icons.tsx).
    items: z
      .array(z.object({ text: z.string(), icon: icon.optional(), at: cue }))
      .min(1),
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    type: z.literal("flow"),
    // A step is its text, or { text, icon, at } to add a drawn icon and pop
    // it in when its phrase is spoken.
    steps: z.array(z.union([z.string(), z.object({ text: z.string(), icon: icon.optional(), at: cue })])).min(2),
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // One bar per person, to true scale, with optional steps cued to the
    // narration: bars level out to the mean and back ("share it out"), a mean
    // line, sorting from least to most, and the middle person highlighted.
    type: z.literal("values"),
    items: z
      .array(z.object({ label: z.string(), value: z.number().nonnegative(), display: z.string(), character: character.optional(), at: cue }))
      .min(2),
    grow: z.boolean().default(true), // bars grow in; false when a scene continues the chart
    sorted: z.boolean().default(false), // start already sorted
    even_at: cue, // bars level out to the mean
    back_at: cue, // and return
    mean: z.object({ label: z.string(), each: z.string().optional(), at: cue }).optional(),
    sort_at: cue,
    median: z.object({ label: z.string(), at: cue }).optional(),
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    type: z.literal("bar"),
    segments: z.array(z.object({ label: z.string(), weight: z.number().positive() })).min(1),
    weight: z.number().positive().default(1),
    at: cue,
  }),
]);

export const sceneSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  beat: z.enum(["hook", "situation", "concept", "trap", "takeaway"]),
  // What the scene should show, in prose, for whoever designs the shots.
  visual: z.string(),
  narration: z.string().min(1),
  shots: z.array(shotSchema).min(1),
});

export const formatSchema = z.enum(["portrait", "landscape"]);

export const episodeSchema = z.object({
  id: z.string().regex(/^[a-z]+-s\d{2}e\d{2}$/),
  title: z.string(),
  topic: z.string(),
  // Adds "not financial advice" to the post description (never the video).
  disclaimer: z.boolean().default(false),
  captions: z.object({ burn_in: z.array(formatSchema).default([]) }).default({ burn_in: [] }),
  sources: z.array(z.string()).default([]),
  // The thumbnail (out/<id>/<id>-cover.jpg): a big question, with *words*
  // highlighted and " | " for a line break; defaults to the title.
  cover: z
    .object({
      text: z.string(),
      sub: z.string().optional(),
      icon: icon.optional(),
      characters: z.array(character).max(5).default([]),
    })
    .optional(),
  scenes: z.array(sceneSchema).min(1),
});

export type Shot = z.infer<typeof shotSchema>;
export type Scene = z.infer<typeof sceneSchema>;
export type Episode = z.infer<typeof episodeSchema>;
export type Format = z.infer<typeof formatSchema>;

// What scripts/build.ts writes to public/build/<id>/timeline.json and the
// composition reads.
// `emphasis`: written *like this* in the script, highlighted in captions.
// `breakAfter`: a "|" in the script, where a caption must end.
export type Word = { text: string; startMs: number; endMs: number; emphasis: boolean; breakAfter: boolean };
export type TimelineScene = {
  id: string;
  beat: Scene["beat"];
  audio: string;
  startMs: number;
  durationMs: number;
  words: Word[];
  shots: Shot[];
};
export type Timeline = {
  id: string;
  title: string;
  disclaimer: boolean;
  burnIn: Format[];
  cover: NonNullable<Episode["cover"]>;
  durationMs: number;
  scenes: TimelineScene[];
};

// Publishing copy for one episode, per platform: episodes/<topic>/<id>.publish.yaml.
export const publishSchema = z.object({
  youtube: z.object({
    title: z.string().min(1).max(100),
    description: z.string().max(4500),
    tags: z.array(z.string()).default([]),
    // An unverified API project can have its uploads locked to private;
    // see docs/youtube.md.
    privacy: z.enum(["private", "unlisted", "public"]).default("public"),
  }),
  // Reel description; defaults to the YouTube title and description.
  facebook: z.object({ description: z.string().max(2200) }).optional(),
  // TikTok caption; defaults to the Facebook description, then to YouTube's.
  tiktok: z.object({ caption: z.string().max(2200) }).optional(),
  // When the YouTube Short and Facebook Reel go live: "now", or a time of day
  // in Vietnam (scripts/lib/schedule.ts).
  schedule: z
    .string()
    .regex(/^(now|([01]\d|2[0-3]):[0-5]\d)$/)
    .default("19:30"),
  // First comment under the Short and the Reel, posted once they are live
  // (.github/workflows/comment.yml). Pin it by hand.
  comment: z.string().max(1000).optional(),
});
export type Publish = z.infer<typeof publishSchema>;

// Added to every post of an episode with `disclaimer: true`. Never in the video.
export const DISCLAIMER =
  "Nội dung giáo dục, không phải tư vấn tài chính. Sigma Bank, các nhân vật và mọi số liệu trong video đều là hư cấu.";
