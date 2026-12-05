---
name: episode
description: Everything about what a Sigma Studio episode says — write the script for a roadmap episode (Vietnamese narration, scenes, captions settings), review a script for accuracy, universe rules and short-form retention, prepare the publishing kit (titles, descriptions, hashtags for TikTok, YouTube Shorts and Reels), and plan the roadmap of a new topic. Four modes: `write <id>`, `review <id>`, `publish <id>`, `roadmap <topic>`. Use when the user says "viết tập", "viết kịch bản", "kịch bản ds-s01e03", "review kịch bản", "check nội dung", "caption đăng TikTok", "hashtag", "tiêu đề video", "lên roadmap topic mới", "plan series", names an episode id, or invokes /episode. Not for how an episode looks or renders (scenes, Remotion, Manim, dataset, render checks: render) or for opening the PR (pr-open).
argument-hint: "[write <id>|review <id>|publish <id>|roadmap <topic>]"
---

# Sigma Studio episode writer

Sigma Studio makes 60–90 second vertical explainer videos, narrated in
Vietnamese, all set at Sigma Bank, a fictional digital bank. This skill owns
what an episode *says*. How it looks and renders belongs to `render`.

Read these first, every time; they are the source of truth and this skill does
not repeat them:

- `docs/universe.md` — ground rules, characters, dataset
- `docs/roadmap/<topic>.md` — the episode list, in production order
- `docs/pipeline.md` — the pipeline and caption decisions
- `episodes/` — episodes already written, for continuity and tone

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

These come from `docs/universe.md`; a script that breaks one is not done.

1. **Fictional.** Sigma Bank, its products and its people are invented. Never
   name, describe or hint at a real bank, fintech or the user's employer.
2. **Fake data.** Every number is invented or comes from the synthetic dataset.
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

1. Find `<id>` in `docs/roadmap/<topic>.md`. Episodes are produced in order:
   if earlier episodes have no script yet, tell the user and ask before
   skipping ahead.
2. Read the previous two episodes so the hook can follow on and nothing is
   re-explained.
3. Draft the arc. Every episode has the same five beats:

   | Beat | Length | Job |
   | --- | --- | --- |
   | Hook | ≤ 3 s | A question or surprising claim. The viewer decides to stay here |
   | Situation | ~10 s | A Sigma Bank moment with one of the characters |
   | Concept | ~40 s | The idea, carried by one visual |
   | Trap | ~10 s | The common mistake |
   | Takeaway | ~8 s | One sentence to remember, then the series outro from the topic's roadmap. No teaser for the next episode |

4. Write the narration to length. The voice (`vi-VN-Chirp3-HD-Orus`) runs at
   about **3.4 syllables per second** including pauses (ds-s01e01: 241
   syllables, 71 s), so 60–90 s is **200–300 syllables** (count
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
9. Save to `episodes/<topic>/<id>.yaml` in the format below, run `review` on it,
   and show the user the narration read straight through, with the syllable
   count and estimated duration.

### Script format

If a zod schema exists in `src/`, it is the source of truth and wins over this
sketch.

```yaml
id: ds-s01e03
title: "Số dư trung bình nói dối bạn thế nào"   # Vietnamese, shown on screen
topic: ds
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
      Số dư trung bình của khách Sigma Bank là *năm mươi triệu.* | Nghe giàu
      nhỉ? | Nhưng một nửa số khách có *chưa tới tám triệu.*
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
- **Length** — 200–300 syllables; flag scenes that run long.
- **Ear** — sentences a listener can follow once; terms explained on first use;
  nothing the voice will stumble on; pronunciations added; emphasis on the
  point of each sentence, not on every term; captions break between ideas.
- **Continuity** — characters behave as in `docs/universe.md`; nothing
  contradicts earlier episodes.

Don't rewrite silently: propose the change, apply it when the user agrees.

## Mode: publish `<id>`

Write `episodes/<topic>/<id>.publish.yaml` with Vietnamese copy per platform,
in the shape of `publishSchema` in `src/schema.ts` (see
`episodes/ds/ds-s01e01.publish.yaml`). The release workflow uploads the
`youtube` part as is, and posts the Facebook Reel with the YouTube title and
description unless a `facebook.description` is set, and sends TikTok the
`tiktok.caption` (else the Facebook copy); check them with
`npm run publish:<youtube|facebook|tiktok> -- <id> --dry-run`.

- **Title / caption** — hook-first, no clickbait the video doesn't pay off.
- **Description** — two or three sentences, then the series line and the
  hashtags. Don't write the disclaimer: it is appended automatically when the
  script has `disclaimer: true`.
- **Hashtags** — a few specific ones over many generic ones; mix Vietnamese
  and English (`#datascience`, `#hocdata`).
- **Thumbnail text** — at most five words.

Check each platform's current length limits before writing to them; they
change, so look them up instead of trusting memory.

## Mode: roadmap `<topic>`

Plan a new topic as `docs/roadmap/<topic>.md`, in the same shape as
`docs/roadmap/ds.md`: seasons of 5–12 episodes, one concept each, ordered so
each builds on the last, all at Sigma Bank. Read the existing roadmaps first
and avoid repeating their episodes; link to them instead. Add the topic code to
the table in `README.md`. Propose the outline to the user before writing the
file.

## Don'ts

- Don't touch scenes' code, styles or the dataset generator; hand that to
  `render`.
- Don't publish anything or post to any platform.
- Don't commit without showing the user a summary first; use `pr-open` for the
  PR.
