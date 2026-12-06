import { z } from "zod";

// `at` cues an item to a phrase in the scene's narration: it appears when that
// phrase is spoken. Items without one are spread over the shot.
const cue = z.string().optional();

// Drawn, animated pictures (src/Icons.tsx).
// Drawn characters (src/Characters.tsx), a cast any episode may use.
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
    // `character` draws that character as the card's avatar.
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
    // Two people side by side, their numbers counting up from zero, then a
    // sign between them ("=", "≠", "vs") that drops in at its cue.
    type: z.literal("versus"),
    items: z
      .array(z.object({ label: z.string(), character: character.optional(), count: z.number().nonnegative(), suffix: z.string().default(""), sub: z.string().optional() }))
      .length(2),
    sign: z.string().default("="),
    sign_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // A week per person: one tile a day flips over to show the amount, shaded
    // by how big it is. Rows appear at their cue.
    type: z.literal("days"),
    days: z.array(z.string()).default(["T2", "T3", "T4", "T5", "T6", "T7", "CN"]),
    suffix: z.string().default(""),
    rows: z
      .array(z.object({ label: z.string(), character: character.optional(), values: z.array(z.number().nonnegative()).min(1), at: cue }))
      .min(1),
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // One ruler per person, a dot per value dropping onto it. Optional steps
    // at their cues: a dashed line at each row's mean, sticks from every dot
    // to the mean ("how far"), and a band one standard deviation either side
    // with the row's `spread` label.
    type: z.literal("dots"),
    min: z.number(),
    max: z.number(),
    ticks: z.array(z.object({ value: z.number(), label: z.string() })).default([]),
    rows: z
      .array(z.object({ label: z.string(), character: character.optional(), values: z.array(z.number()).min(1), spread: z.string().optional(), at: cue }))
      .min(1),
    drop: z.boolean().default(true), // dots fall in; false when a scene continues the chart
    mean: z.object({ label: z.string(), at: cue }).optional(),
    sticks_at: cue,
    band_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // A dial per item, its needle swinging to `value` (0 = left, 1 = right)
    // at its cue, with a word under it.
    type: z.literal("meter"),
    left: z.string(), // the dial's ends
    right: z.string(),
    items: z
      .array(z.object({ label: z.string(), character: character.optional(), value: z.number().min(0).max(1), text: z.string(), at: cue }))
      .min(1),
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

// The idea pool's groups (docs/ideas.md). Each is a YouTube playlist, and its
// short name is the chip in the video's header and on the cover.
export const CATEGORIES = {
  probability: { name: "XÁC SUẤT", playlist: "Xác suất ngược trực giác" },
  misleading: { name: "SỐ LIỆU", playlist: "Số liệu đánh lừa" },
  causality: { name: "NHÂN QUẢ", playlist: "Nhân quả và thí nghiệm" },
  ml: { name: "MÁY HỌC", playlist: "Máy học khôn và ngốc" },
  "real-world": { name: "ĐỜI THẬT", playlist: "Dữ liệu trong đời thật" },
} as const;
export const categorySchema = z.enum(Object.keys(CATEGORIES) as [keyof typeof CATEGORIES, ...(keyof typeof CATEGORIES)[]]);

export const episodeSchema = z.object({
  // A short English slug, e.g. bayes-fraud-alert. It is also the file name
  // (episodes/<id>.yaml) and the release tag. Videos carry no number, so they
  // can be posted and taken down in any order.
  id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  title: z.string(),
  category: categorySchema,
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
  category: Episode["category"];
  cover: NonNullable<Episode["cover"]>;
  durationMs: number;
  scenes: TimelineScene[];
};

// Publishing settings for one episode: publish.defaults.yaml with
// episodes/<id>.publish.yaml merged over it (scripts/lib/publish.ts). Shared
// fields apply to both the YouTube Short and the Facebook Reel; the `youtube`
// and `facebook` blocks hold what only one platform has, named as in its API.
// The Facebook Reel is always public.
export const publishSchema = z
  .object({
    title: z.string().min(1).max(100),
    // Facebook's limit, the stricter one. Don't write hashtags or the
    // disclaimer: the publish scripts append them.
    description: z.string().min(1).max(2200),
    // Search words, e.g. [data science, xác suất]. YouTube gets them as
    // hidden tags as written; both descriptions end with them as hashtags,
    // without spaces or diacritics (#datascience #xacsuat).
    keywords: z.array(z.string().min(1)).max(15),
    // When both posts go live: "now", a time of day ("19:30", the next one)
    // or a date and time ("2026-12-20 19:30"), in Vietnam time
    // (scripts/lib/schedule.ts).
    schedule: z.string().regex(/^(now|(\d{4}-\d{2}-\d{2} )?([01]\d|2[0-3]):[0-5]\d)$/),
    // Comments under the Short and the Reel, each posted when it is due
    // (.github/workflows/golive.yml checks every hour). Pin one by hand.
    comments: z.array(
      z
        .object({
          text: z.string().min(1).max(1000),
          // "live" (when the posts go live), "+30m" / "+2h" / "+3d" after that,
          // or a date and time in Vietnam ("2026-12-22 20:00").
          at: z
            .string()
            .regex(/^(live|\+\d+[mhd]|\d{4}-\d{2}-\d{2} ([01]\d|2[0-3]):[0-5]\d)$/)
            .default("live"),
          platforms: z.array(z.enum(["youtube", "facebook"])).min(1).default(["youtube", "facebook"]),
        })
        .strict(),
    ),
    youtube: z
      .object({
        // A public Short goes public at `schedule`; unlisted and private ones
        // are uploaded as such right away.
        privacy: z.enum(["public", "unlisted", "private"]),
        categoryId: z.string().regex(/^\d+$/),
        defaultLanguage: z.string().min(2),
        defaultAudioLanguage: z.string().min(2),
        selfDeclaredMadeForKids: z.boolean(),
        // The "altered or synthetic content" label (the narration is TTS).
        containsSyntheticMedia: z.boolean(),
        license: z.enum(["youtube", "creativeCommon"]),
        embeddable: z.boolean(),
        publicStatsViewable: z.boolean(),
        notifySubscribers: z.boolean(),
        recordingDate: z.iso.date().optional(),
        // Title and description in other languages, e.g. { en: { title, description } }.
        localizations: z.record(z.string().min(2), z.object({ title: z.string().min(1).max(100), description: z.string().max(4500) })).optional(),
      })
      .strict(),
    facebook: z
      .object({
        // The Page ID of a place to tag the Reel with.
        place: z.string().regex(/^\d+$/).nullable(),
      })
      .strict(),
  })
  .strict();
export type Publish = z.infer<typeof publishSchema>;

// Added to every post of an episode with `disclaimer: true`. Never in the video.
export const DISCLAIMER =
  "Nội dung giáo dục, không phải tư vấn tài chính. Các nhân vật và mọi số liệu trong video đều là hư cấu.";
