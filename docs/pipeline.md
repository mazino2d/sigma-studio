# Pipeline

Each episode is a script in Git. CI turns it into narration, captions and video, publishes the result as a GitHub Release, and posts it. The videos are in Vietnamese; everything in this repository is in English.

```text
episode YAML → TTS narration → Whisper word timings → Remotion render → GitHub Release → posts
```

## Run it locally

```bash
npm ci
export GOOGLE_ACCESS_TOKEN=$(gcloud auth print-access-token)   # reads stored narration takes from the voice bucket
npm run render -- bayes-fraud-alert            # → out/bayes-fraud-alert/bayes-fraud-alert-portrait.mp4 and .srt
npm run render -- bayes-fraud-alert --preview  # half resolution
npm run studio                         # Remotion Studio, after a build
npm run brand                          # channel artwork → brand/
npm run publish:youtube -- bayes-fraud-alert --dry-run   # what a release would post (also publish:facebook)
```

Narration and word timings are cached in `.cache/` by content hash, and every narration take is also kept in a bucket so a release uses the take its preview had ([ci.md](ci.md#narration-takes)). New videos use a VieNeu voice, which is free and runs on the build machine: `VOICE_TAKES=local npm run render -- <id>` makes its takes locally without touching the bucket. Otherwise narration is synthesised only in a pull request preview, to keep Gemini calls (and cost) down: a plain local build downloads the takes the preview stored and fails on a scene that has none yet. Only scenes whose narration changed call Text-to-Speech again. The first run builds whisper.cpp, which needs `cmake`.

## Choices

| Part | Choice |
| --- | --- |
| Scripts | One YAML file per video in `episodes/`, validated with the zod schema in `src/schema.ts` |
| Rendering | [Remotion](https://www.remotion.dev), 9:16 at 1080p |
| Narration | VieNeu-TTS v3 Turbo for new videos (`vieneu-hai-dang`, at speed 1.15 unless set; scripts name it, since the schema default stays the old Gemini voice for released scripts); the older videos use Google Cloud Text-to-Speech, Gemini voice `Charon` (`gemini-2.5-flash-tts`; the `voice` in the script picks the prompt: `southern-male` pins one Southern (Saigon) male narrator for every scene; older videos keep `charon`; both share a short-video explainer delivery whose pace follows the content), or a VieNeu-TTS v3 Turbo preset run on the build machine (`vieneu-hai-dang` (default for new videos), `vieneu-thai-son`, `vieneu-duc-tri`; free, reads inline tags such as `[cười]` and pauses such as `[0.5]`, `scripts/vieneu_take.py`), with a pronunciation dictionary (`pronunciations.yaml`) and an optional `speed` applied after the take is made |
| Music and sound | An optional CC0 music bed per episode (FreePD, `src/music.ts`; downloaded and cached at build time, never committed), ducked under the voice and cut at the twist; sound effects synthesised by `scripts/sfx.sh`, cued by shots, moods and a scene's `sfx` |
| Captions | Timing comes from Whisper word timings (whisper.cpp, `small` model) on the narration audio; the text comes from the script. Every render ships a `.srt`. Burning captions into the video is a per-episode option |
| Storage | GitHub Releases, one tag per episode |
| Cloud | GCP project `mazino2d-as-se1-sigma`, managed in [everything-as-code](https://github.com/mazino2d/everything-as-code) |
| Publishing | Settings come from `<id>.publish.yaml` merged over `publish.defaults.yaml`: the title, description, `keywords` (YouTube hidden tags, and the hashtags of both posts) and `comments` are shared by both platforms; the Reel is always public, the Short follows `youtube.privacy` (default public); the `youtube:` and `facebook:` blocks hold what only one has, named as in its API. Posts go live at `schedule` (default the next 19:30 Vietnam time; or `now`, or a date and time such as `2026-12-20 19:30` to release a batch ahead); YouTube adds each Short to its category's playlist; each of `comments` is posted when due: at go-live, an offset after it (`+2h`) or a date and time. The release posts a YouTube Short and a Facebook Reel. |

## How a script drives the video

The [episode skill](../.claude/skills/episode/SKILL.md) explains how to write a script; `src/schema.ts` is the reference.

- **Narration** is split per scene. Text-to-Speech reads it with `pronunciations.yaml` applied; captions show it as written.
- **Markup:**
  - `*words*` are emphasised, with a yellow marker in the captions.
  - ` | ` ends a caption, so each caption carries one idea. A scene without any `|` breaks captions after every sentence.
- **Shots** are what is on screen during a scene: `headline`, `cards`, `boxes`, `flow`, `bar`, `values`, `versus`, `days`, `dots` and `meter`.
  - Shots split the scene's time by `weight`, or start when a phrase is spoken (`at`).
  - Items inside a shot can also appear `at` a phrase.
  - `values` draws one bar per person to true scale. It can even the bars out to the mean, sort them and light up the median.
  - `versus` puts two people side by side, their numbers counting up, with a sign dropping in between.
  - `days` shows a week per person as tiles that flip over, taller and more orange on bigger days.
  - `dots` drops a dot per value onto a ruler per person. It can draw the mean, sticks from each dot to it, and a band one standard deviation either side.
  - `meter` swings a needle on a dial per person; it trembles more the further right it sits.
- **Pictures:**
  - `cards`, `values`, `versus`, `days`, `dots` and `meter` items take a `character`, a drawn portrait of a [cast](cast.md) character (`src/Characters.tsx`).
  - `boxes`, `flow` steps and `headline` take an `icon`, an animated drawing from `src/Icons.tsx`.
- **Cover:** `cover:` in the script sets the thumbnail, `out/<id>/<id>-cover.jpg` (`src/Cover.tsx`): a big question with `*highlights*` and ` | ` line breaks, an icon, a sub-line and up to five characters. Without it, the cover shows the title. The release sets it on YouTube and Facebook.
- **Safe zones:** Shorts and Reels draw their own buttons on the right and their caption at the bottom. The stage keeps a wider right margin, and captions grow upwards from three quarters of the way down.
- **Sound and picture:** every render is normalised to -14 LUFS, the level the apps play at, and releases are encoded at 8 Mbps so they stay sharp after the platforms re-encode them.
- **Look:** neo-brutalism on warm paper, with yellow as the main colour (`src/theme.ts`). Sigma, the narrator, is a living Σ that talks along with the narration and changes mood with each beat.
- **Glitch check:** the voice sometimes babbles mid-sentence. The build detects a single word lasting over 1.5 s and synthesises the sentence again. After three failed tries it stops and asks for the sentence to be reworded.

## Channel artwork

`npm run brand` renders these from `src/Brand.tsx`, using the same mascot and icons as the videos:

| File | Size |
| --- | --- |
| `brand/avatar.png` | 800×800 |
| `brand/youtube-cover.png` | 2560×1440 |
| `brand/facebook-cover.png` | 1640×624 |

Platforms crop the avatar to a circle and show only the middle of the two covers on phones. The channel workflow uploads the YouTube banner when `brand/youtube-cover.png` changes ([YouTube](youtube.md)) and sets the Facebook cover when `brand/facebook-cover.png` changes ([Facebook](facebook.md)); upload the avatars by hand.

## Episode ids

The id is a short English slug for the idea, for example `bayes-fraud-alert`. It is the script's file name (`episodes/<id>.yaml`) and the release tag. Videos have no number, so they can be posted and taken down in any order; each has a `category` (the header chip and its YouTube playlist); its keywords and hashtags are in `<id>.publish.yaml`.
