---
name: episode
description: Everything about what a Sigma Studio episode says — write an episode script (Vietnamese narration, scenes, captions settings), review a script for accuracy, ground rules and short-form retention, prepare the publishing kit (titles, descriptions, hashtags for YouTube Shorts and Facebook Reels). Three modes: `write <id>`, `review <id>`, `publish <id>`. Use when the user says "viết tập", "viết kịch bản", "làm video ý tưởng số 1", "review kịch bản", "check nội dung", "caption đăng Facebook", "hashtag", "tiêu đề video", names an episode id, or invokes /episode. Not for how an episode looks or renders (scenes, Remotion, Manim, dataset, render checks: render) or for opening the PR (pr-open).
argument-hint: "[write <id>|review <id>|publish <id>]"
---

# Sigma Studio episode writer

Sigma Studio makes 40–60 second vertical videos, narrated in Vietnamese, each
telling one surprising piece of data science as a standalone story. There is
no shared setting, no season and no episode number: videos are posted and
taken down in any order. This skill owns what a video *says*. How it looks
and renders belongs to `render`.

Read these first, every time; they are the source of truth and this skill does
not repeat them:

- `docs/ideas.md` — the idea pool: hook, twist, category and keywords per idea
- `docs/cast.md` — ground rules and the drawn characters
- `docs/pipeline.md` — the pipeline and caption decisions
- `episodes/` — videos already written, for tone and to avoid repeats

## Language

- Everything in the repository is English: file names, YAML keys, comments,
  scene descriptions, docs, commit messages.
- Only what the viewer hears or reads is Vietnamese: `narration`, on-screen
  text, captions, publishing copy.
- In narration, keep technical terms in English when that is how Vietnamese
  practitioners say them (overfitting, precision, recall, feature, model,
  A/B test). Explain each the first time it appears in an episode.
- Talk to the user in whatever language they use.

## Hard rules

These come from `docs/cast.md`; a script that breaks one is not done.

1. **Fictional.** People, companies and numbers in a story are invented. Never
   name, describe or hint at a real company, bank or the user's employer. A
   famous public case may be retold as such.
2. **Fake data.** Every number is invented or generated.
   No real figures, thresholds, approval rates, model details or processes from
   any institution.
3. **Public knowledge.** Teach only what textbooks, papers and public docs
   cover. If a fact needs a source, find one and put it in `sources`.
4. **Not financial advice.** Episodes about loans, interest, cards or investing
   set `disclaimer: true`; `publish` puts the line in the post description. It
   is never shown in the video.
5. **Correct.** Short is no excuse for wrong. Simplify, never distort; if a
   simplification would mislead, say "simplified" on screen or cut the claim.

## Mode: write `<id>`

1. Start from an idea in `docs/ideas.md` (or one the user brings). Agree the
   story with the user first: where it happens, who is in it, the hook, the
   twist and the payoff. Pick the setting that makes the twist land, not a
   fixed one.
2. The id is a short English slug for the idea (`bayes-fraud-alert`); take
   `category` from the pool. The script has no tags: keywords and hashtags
   are set in `<id>.publish.yaml` (`publish` mode).
3. Draft the arc. Every video has the same beats:

   | Beat | Length | Job |
   | --- | --- | --- |
   | Hook | ≤ 3 s | A situation with stakes or a surprising claim. The viewer decides to stay here |
   | Situation | ~8 s | The story, and a question the viewer answers in their head ("bạn chọn A hay B?") |
   | Concept | ~25 s | The twist, then why, carried by one visual |
   | Takeaway | ~6 s | One sentence worth retelling, the term named here as a reward, then the outro: "Theo dõi Sigma để xem thêm nhé." |

   No episode numbers, no "tập trước / tập sau", no teaser for another video.

4. Write the narration to length. The voice (`vi-VN-Chirp3-HD-Orus`) runs at
   about **3.5 syllables per second** including pauses, so 40–60 s is
   **140–210 syllables** (count
   space-separated words, without the `|` marks). Count, don't guess, and
   report the count.
5. Write for the ear: short sentences, one idea each, numbers rounded and said
   the way people say them ("gần một phần trăm"), no parentheses, no symbols
   the voice would read out.
6. Add every English term in the narration that the voice might mispronounce
   to `pronunciations.yaml` (term → how to say it in Vietnamese spelling, e.g.
   `model: "mô đồ"`). Captions keep the original term.
7. Mark up the narration for captions:
   - `*words*` for the few phrases that carry the point of a sentence. Emphasis
     is about meaning, not about a word being English or technical; two or
     three per scene at most.
   - ` | ` where a caption should end, so each caption is one idea a viewer
     reads at a glance (up to ~20 words, about three lines).
8. Pick one visual per beat, describe it in English in `visual`, and write its
   `shots` with the types in `src/schema.ts`. Start a shot or an item when its
   phrase is spoken with `at`; draw characters with `character` and concepts
   with `icon`. If a beat needs a shot type or icon that doesn't exist, say
   that `render` must build it first.
9. Save to `episodes/<id>.yaml` in the format below, run `review` on it,
   and show the user the narration read straight through, with the syllable
   count and estimated duration.

### Script format

If a zod schema exists in `src/`, it is the source of truth and wins over this
sketch.

```yaml
id: billionaire-cafe
title: "Tỷ phú vào quán, cả quán thành triệu phú?"   # Vietnamese, shown on screen
category: misleading         # CATEGORIES in src/schema.ts
disclaimer: false
captions:
  burn_in: [portrait]        # [] | [portrait] | [landscape] | both; a .srt is always produced
sources: []                  # URLs backing any factual claim
scenes:
  - id: hook
    beat: hook
    visual: "Big number '50 triệu' fills the screen, then shrinks to '8 triệu'"
    shots:
      - type: headline
        text: "50 triệu?"
        sub: "Một nửa có chưa tới 8 triệu"
    narration: >-
      Mười người trong quán cà phê, mỗi người kiếm *mười triệu* một tháng. |
      Rồi một tỷ phú bước vào. | Giờ *trung bình* mỗi người kiếm bao nhiêu?
  - id: situation
    beat: situation
    visual: "..."
    narration: >-
      ...
```

## Mode: review `<id>`

Read the script and report findings, most serious first, each with the scene
id and a concrete fix:

- **Accuracy** — every claim true as stated; numbers consistent with each other
  and with the dataset; sources for anything non-obvious.
- **Hard rules** — all five, above.
- **Retention** — the hook works in the first 3 seconds without context; no
  slow intro, no "xin chào các bạn"; one concept only; the takeaway is one
  sentence.
- **Length** — 140–210 syllables; flag scenes that run long.
- **Ear** — sentences a listener can follow once; terms explained on first use;
  nothing the voice will stumble on; pronunciations added; emphasis on the
  point of each sentence, not on every term; captions break between ideas.
- **Standalone** — makes sense to someone who saw no other video; no episode
  numbers or references to other videos.

Don't rewrite silently: propose the change, apply it when the user agrees.

## Mode: publish `<id>`

Write `episodes/<id>.publish.yaml` in Vietnamese. It is merged over
`publish.defaults.yaml` (shape: `publishSchema` in `src/schema.ts`), so write
only the episode's own fields; the YouTube Short and the Facebook Reel share
them. The Reel is always public; the Short follows `youtube.privacy`
(default `public`):

```yaml
title: "Máy đúng 99% mà vẫn sai?"
description: |-
  Hai ba câu kể vấn đề và cú lật.
keywords: [data science, xác suất, bayes]
comments:
  - text: Bạn đoán bao nhiêu phần trăm? 👇        # at go-live
  - at: +1d                                       # or "2026-12-22 20:00"
    text: Đáp án là 9%! Ai đoán đúng?
    platforms: [youtube]                          # default both
```

`schedule` is the next 19:30 by default; set a date and time
(`"2026-12-20 19:30"`, at most 29 days ahead) when the user releases videos
in a batch. Override a default (a `youtube:` or `facebook:` setting) only when
this episode needs it, e.g. `youtube: { notifySubscribers: false }`. Check the
result with `npm run publish:<youtube|facebook> -- <id> --dry-run`.

- **Title / caption** — hook-first, no clickbait the video doesn't pay off.
- **Description** — two or three sentences. Don't write hashtags or the
  disclaimer: the publish scripts append `keywords` as hashtags (without
  spaces or diacritics, plus `#shorts` / `#reels`), and the disclaimer when
  the script has `disclaimer: true`.
- **Keywords** — 3 to 6, starting from the idea pool, written naturally
  (`xác suất`, `data science`): YouTube gets them as hidden tags as written.
  Prefer specific ones (`bayes`, `nghịch lý`) over generic ones. Nothing is
  added automatically, so include `data science` if the video should carry it.
- **Thumbnail text** — at most five words.

Check each platform's current length limits before writing to them; they
change, so look them up instead of trusting memory.

## Don'ts

- Don't touch scenes' code, styles or the dataset generator; hand that to
  `render`.
- Don't publish anything or post to any platform.
- Don't commit without showing the user a summary first; use `pr-open` for the
  PR.
