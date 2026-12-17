---
name: episode
description: Everything about what a Sigma Studio episode says — write an episode script (Vietnamese narration, scenes, captions settings), review a script for accuracy, ground rules and short-form retention, prepare the publishing kit (titles, descriptions, hashtags for YouTube Shorts and Facebook Reels). Three modes: `write <id>`, `review <id>`, `publish <id>`. Use when the user says "viết tập", "viết kịch bản", "làm video ý tưởng số 1", "review kịch bản", "check nội dung", "caption đăng Facebook", "hashtag", "tiêu đề video", names an episode id, or invokes /episode. Not for how an episode looks or renders (scenes, Remotion, Manim, dataset, render checks: render) or for opening the PR (pr-open).
argument-hint: "[write <id>|review <id>|publish <id>]"
---

# Sigma Studio episode writer

Sigma Studio makes 20–120 second vertical videos, narrated in Vietnamese, each
giving one insight from data science, understood in about a minute, as a
standalone story. There is no shared setting, no season and no episode number: videos are posted and
taken down in any order. This skill owns what a video *says*. How it looks
and renders belongs to `render`.

Read these first, every time; they are the source of truth and this skill does
not repeat them:

- `docs/ideas.md` — the idea pool: the insight, formats that fit, category and keywords per idea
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

Every video keeps a few rules and is free in everything else. Pick the shape
that makes this idea land; don't pour every idea into the same mould.

**Always**

- The first 3 seconds give a reason to stay: stakes, a surprising claim, a
  question. No greeting, no "hôm nay chúng ta".
- One idea. If a second one sneaks in, it is another video.
- One insight that lands: the moment the viewer gets it ("à, ra vậy"). It is
  a surprise (they expected A, it is B), an explanation (how something
  familiar works), a tip (something to use right away) or a real story (a
  famous case retold). Don't force a twist onto an idea that isn't a surprise.
- Standalone: makes sense to someone who saw no other video. No numbers, no
  "video trước / sau".
- The hard rules above.

**Formats.** Choose one per video, or mix two when it helps:

| Format | Shape | Fits |
| --- | --- | --- |
| Đố bạn | Ask, give ~3 s to guess ("bạn chọn A hay B?"), reveal, explain | Counter-intuitive probability, paradoxes |
| Story with a twist | A small story that ends somewhere unexpected; the data science behind it comes after | Bias, misleading numbers, real-world cases |
| Myth-buster | "Ai cũng nghĩ X", evidence, what is actually true | Common misconceptions |
| Live experiment | A simulation runs on screen; the result builds up in front of the viewer | Law of large numbers, randomness, sampling |
| Two sides | Two characters argue; the data settles it | Correlation vs causation, A/B tests, metric choice |
| Rewind | Open on the shocking result, then go back to how it happened | Survivorship bias, overfitting disasters |
| Classic mistake | A bad decision, then where it went wrong | Base rates, Simpson's paradox, leakage |
| Behind the scenes | Something everyday, then how the data makes it work | Explanations: recommendations, spam filters, forecasts |
| Quick tip | A trap people fall into, and how to spot it next time | Tips: reading charts, surveys, percentages |

**Tone.** Pick one for the video (curious, funny, dramatic) and keep it.
Talk like telling a friend a story, not like a lecture.

**Ending.** Vary it; choose what suits the video:

- a question for the comments (pairs with `comments` in `publish`);
- a line that leads back into the opening, so the loop feels seamless;
- one sentence worth retelling, with the term named as a reward if the video
  needs the term at all.

Then every video closes with a short follow scene (about 4–5 s): a `follow`
shot and one line asking to follow Sigma, tied to what this video gave the
viewer ("Muốn khỏi bị số liệu lừa, thì theo dõi Sigma nha!"). Never reuse the
words of a recent video; check `episodes/` for the last few.

**Length.** 20 to 120 seconds, whatever the idea needs: a sharp quiz can be
25 s and loop; a story with a setup needs 60; a puzzle explained step by step,
with its rules and a simulation, may need 100. Never clip sentences to save
seconds: whole, flowing, feeling sentences come first, and the length follows
from them. If a video runs long, drop a beat or an example, not the words that
make a sentence whole. Say why you chose the length.

**Visual rhythm.** Change the shot or add an element every 2–4 seconds; a
single picture held for 20 seconds loses people.

Steps:

1. Start from an idea in `docs/ideas.md` (or one the user brings). Pitch 2–3
   options that differ in format or story (format, setting, characters, hook,
   insight, ending, length, tone, each in a line or two), and let the user pick
   or mix before writing.
2. The id is a short English slug for the idea (`bayes-fraud-alert`); take
   `category` from the pool. The script has no tags: keywords and hashtags
   are set in `<id>.publish.yaml` (`publish` mode).
3. Split the chosen shape into scenes. `beat` labels each scene's job (see
   `src/schema.ts` for the values); a format may use them in any order, skip
   some or repeat one.
4. The voice: every new video writes `voice: vieneu-hai-dang` (VieNeu-TTS, a
   natural Northern male) and leaves `speed` out, so it reads at 1.15, a brisk
   TikTok pace. Never leave `voice` out: the schema's default is still the old
   Gemini voice, which released scripts rely on. It is free, built locally, and reads the inline tags
   below. Pick another voice only when the user asks (`vieneu-thai-son`, a
   Southern storyteller; `vieneu-duc-tri`, softer; the Gemini voices
   `southern-male` and `charon` are only for the videos already made with
   them). Write the narration to length: the default runs at about **4.5
   syllables per second** including pauses (monty-hall-remake: 328 syllables,
   72 s). 20–120 s is **90–520 syllables** (count space-separated words,
   without the `|` marks and tags). Count, don't guess, and report the count and the
   estimated length.
5. Write for the ear, like a creator telling a friend something gripping:
   - **Whole sentences that flow into each other.** Every sentence has its
     subject and its verb and says one complete thought; never a clipped
     fragment ("Thế chiến hai." / "Máy bay về, chi chít vết đạn." → "Hồi Thế
     chiến thứ hai, mỗi lần máy bay ném bom trở về là thân nó chi chít vết
     đạn."). Join a thought into one sentence that runs with spoken links
     ("vì", "nên", "mà", "thì", "rồi", "trong khi", "tức là", "để mà"), and
     open the next sentence from where the last one ended ("Rồi…", "Nhưng
     mà…", "Vậy thì…", "Kết quả là…"), so the scene reads as one story told in
     one breath, not a list. Most sentences are 15–30 words; a short one is
     allowed only for a punch, and it still is a full sentence ("Vẫn chưa tin
     hả?").
   - **The `|` marks are for captions only**, never a pause: don't break a
     sentence into pieces to fit captions; write the sentence first, then
     place the marks.
   - **Feeling in the words.** Talk to the viewer as "bạn", put them in the
     story ("Nếu bạn là chỉ huy…, bạn sẽ…?"), give stakes ("để cứu mạng phi
     công của mình"), let surprise and doubt show ("Vậy thì quá dễ rồi đúng
     không…", "Nhưng… lại nói một câu ngược đời"). The voice reads phrasing
     and punctuation, so `?`, `!`, `…` and commas shape the delivery; don't
     write stage directions in words.
   - **Inline tags (VieNeu voices only).** The voice reads `[cười]` (a soft
     laugh), `[thở dài]` (a sigh), `[hắng giọng]` (clearing the throat) and
     `[ừm]` (a hesitation) as sounds, and `[0.5]` is a pause of that many
     seconds (`[0.3]`–`[1]` is the useful range, at most `[10]`). Captions
     never show them. Use them like seasoning, two to four per video, each
     where a person would really make that sound: `[ừm]` before a doubt
     ("[ừm] Vẫn chưa tin hả?"), `[cười]` after the joke or the punchline,
     `[thở dài]` before the bad news, `[hắng giọng]` before "now seriously",
     and a pause `[0.3]`–`[0.5]` right before a reveal or after the question
     to the viewer. A tag goes after the punctuation of the phrase it colours
     ("…có đổi không? [cười]"). Any other tag fails the build (`[shh]` and
     `[suỵt]` are read as noise by the open model). Gemini voices take no
     tags.
   - **Pace.** `speed` (0.5–3) speeds the take up or down after it is made,
     keeping the pitch; left out, the voice's own default applies (1.15 for
     `vieneu-hai-dang`). Set it on a scene only to change that scene
     (`speed: 1` for a slow emotional moment). Stay within 0.9–1.3: further
     out it sounds unnatural.
   - **Pace comes from the writing.** The voice runs brisk through story and
     lists and slows on questions, twists and the point, so pace is set by
     what each sentence does: keep setup moving in long flowing sentences, and
     give the moment that matters its own short sentence.
   - Numbers rounded and said the way people say them ("gần một phần trăm"),
     no parentheses, no symbols the voice would read out.
6. Add every English term in the narration that the voice might mispronounce
   to `pronunciations.yaml` (term → how to say it in Vietnamese spelling, e.g.
   `model: "mô đồ"`). Captions keep the original term.
7. Mark up the narration for captions:
   - `*words*` for the few phrases that carry the point of a sentence. Emphasis
     is about meaning, not about a word being English or technical; two or
     three per scene at most.
   - ` | ` where a caption should end, so each caption is one idea a viewer
     reads at a glance (up to ~20 words, about three lines).
8. Plan the pictures to the rhythm above: describe each scene's visuals in
   English in `visual`, and write its `shots` with the types in
   `src/schema.ts`. Start a shot or an item when its
   phrase is spoken with `at`; draw characters with `character` and concepts
   with `icon`. If a beat needs a shot type or icon that doesn't exist, say
   that `render` must build it first.
   Give Sigma an emotional arc with `mascot` (moods in `src/schema.ts`):
   the viewer feels what Sigma shows, so switch mood on the phrase where the
   feeling turns, e.g. surprised at the surprise, aha at the reveal, laugh at
   the joke. A cued switch to surprised, aha or laugh plays its sound (boing,
   ding, a laugh after the narration); add `big: true` to the two or three
   peaks so Sigma springs out larger for a moment.
   The closing follow scene uses a `follow` shot (the channel card, its
   button tapped at `tap_at`, on the words "theo dõi").
9. Plan the sound, so the video pulls the viewer along. Sound is part of
   the story, not decoration:
   - **Music bed** (`music`): one track for the whole video, chosen by its
     feeling (see the moods in `src/music.ts`): curious for an explainer,
     playful for a joke, tense for a mystery or a bias that bites, a story
     track for a real case. It sits quiet under the voice and lifts in the
     pauses by itself. Leave it out only when silence serves the idea better.
   - **The drop** (`music.drop: <scene id>`): the music cuts out for a beat
     right where the twist starts, so the line that turns the story lands in
     near silence. One per video, on the twist, never on the hook.
   - **Cued effects** (`sfx` in a scene, on a phrase): `riser` builds up and
     ends on the phrase just before a reveal; `impact` hits on the reveal or
     the big number; `scratch` stops the story short ("Khoan đã…", "Nhưng…");
     `ding` for a right answer, `tick` for a countdown. Shots, scene changes
     and Sigma's moods already make their own sounds, so cue only the two or
     three moments that matter; a sound on every line is noise.
10. Save to `episodes/<id>.yaml` in the format below, run `review` on it,
   and show the user the narration read straight through, with the syllable
   count and estimated duration.
11. Review the wording with the user (below) before anything is rendered for
    real, and again whenever the narration changes. Then render it locally
    with `VOICE_TAKES=local npm run render -- <id>` (see `render`), check
    whisper's coverage per scene, and send the user the 720p preview to
    listen to before pushing. (A Gemini voice, for the old videos only, is
    generated only by the PR preview, since every call is billed.)

### Wording review

Every time a script is written or its narration changes, go over the words
line by line and show the user choices; never rewrite silently. A table, most
important first:

| # | Now | Suggested | Why |
| --- | --- | --- | --- |
| 1 | Một thứ thứ ba gây ra cả hai | Kẻ thứ ba đứng sau cả hai | "thứ thứ" stumbles; a pun that fits the funny tone |

Look for:

- **Spoken, not written**: words people say aloud ("nhìn biểu đồ là thấy",
  not "biểu đồ rõ ràng"); no stiff or bookish phrasing.
- **Stumbles**: the same word twice in a row ("thứ thứ"), tongue-twisters,
  sounds the voice or whisper got wrong in the last build.
- **Flow between sentences**: each sentence picks up from the last; a scene
  that reads like separate facts gets joined with links ("rồi", "nên",
  "trong khi", "tức là").
- **Tags**: two to four per video, each where a person would make that
  sound; none stacked; a pause before a reveal rather than after it.
- **Complete phrases**: nothing clipped ("đuối nước cũng nhiều" → "cũng lắm vụ
  đuối nước"); small words that make speech natural ("chưa chắc *đã*").
- **Precise enough**: the word says what the picture shows ("ngang nhau" over
  "như nhau" for equal heat), without becoming jargon.
- **The memorable line**: rhythm and rhyme matter more than precision in the
  sentence people retell; offer alternatives side by side with their trade-off
  (e.g. "đi cùng nhau" vs "xảy ra cùng nhau" vs "cùng tăng").
- **On-screen text**: consistent with itself and the narration (one label for
  one thing), and it never shows a punchline before it is said.
- **Tone**: every line in the video's tone; a joke lands on its own line.

Also say what works and needs no change, so the user knows it was read. Keep
the cues (`at`, `mascot`) in step with any wording the user accepts.

### Script format

If a zod schema exists in `src/`, it is the source of truth and wins over this
sketch.

```yaml
id: billionaire-cafe
title: "Tỷ phú vào quán, cả quán thành triệu phú?"   # Vietnamese, shown on screen
category: misleading         # CATEGORIES in src/schema.ts
voice: vieneu-hai-dang       # always; speed defaults to 1.15 for it
disclaimer: false
captions:
  burn_in: [portrait]        # [] | [portrait] | [landscape] | both; a .srt is always produced
music:                       # optional: a bed from src/music.ts under the whole video
  track: curious
  volume: 0.12               # under the voice; it lifts in pauses by itself
  drop: twist                # optional: the music cuts out as this scene starts
sources: []                  # URLs backing any factual claim
scenes:
  - id: hook
    beat: hook
    visual: "Big number '50 triệu' fills the screen, then shrinks to '8 triệu'"
    shots:
      - type: headline
        text: "50 triệu?"
        sub: "Một nửa có chưa tới 8 triệu"
    mascot:                  # Sigma's mood: the first from the start, others at their cue
      - mood: surprised        # neutral | curious | surprised | worried | aha | happy | laugh
    sfx:                     # optional: two or three cued sounds per video
      - sound: impact          # riser (ends on the phrase) | impact | scratch | ding | tick | ...
        at: "tỷ phú"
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
- **Retention** — the first 3 seconds work without context; no slow intro, no
  "xin chào các bạn"; one idea only; the insight lands; the picture changes
  every 2–4 seconds.
- **Shape** — the format chosen suits the idea; the tone holds throughout; the
  ending is not a stock phrase repeated from other videos.
- **Length** — 90–520 syllables at the default voice (at most 120 s with holds); no sentence clipped to fit, matching the length chosen and its reason;
  flag scenes that run long.
- **Wording** — the wording review above; list choices, don't apply them.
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
