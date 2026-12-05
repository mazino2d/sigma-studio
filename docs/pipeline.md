# Pipeline

Every episode is a script in Git. CI turns it into narration, captions and video, and publishes the result as a GitHub Release. The videos are in Vietnamese; everything in this repository is in English.

## Status

Episodes render locally, as previews on pull requests, and as releases on tags, which also post to YouTube and Facebook and send to the TikTok inbox. See [CI](ci.md).

```bash
npm ci
export GOOGLE_ACCESS_TOKEN=$(gcloud auth print-access-token)   # Text-to-Speech, billed to mazino2d-as-se1-sigma
npm run render -- ds-s01e01            # → out/ds-s01e01/ds-s01e01-portrait.mp4 and .srt
npm run render -- ds-s01e01 --preview  # half resolution, ~35 s
npm run studio                         # Remotion Studio, after a build
npm run brand                          # channel avatar and banner → brand/
npm run publish:youtube -- ds-s01e01 --dry-run  # what the release would send to YouTube
npm run publish:facebook -- ds-s01e01 --dry-run # and to Facebook
npm run publish:tiktok -- ds-s01e01 --dry-run   # and to TikTok
```

Narration and word timings are cached in `.cache/` by content hash, so only scenes whose narration changed call Text-to-Speech again. The first run builds whisper.cpp, which needs `cmake`.

- [Universe](universe.md): Sigma Bank, the fictional digital bank every episode takes place in
- [Data science roadmap](roadmap/ds.md): the episode list, produced in order
- [CI](ci.md): render times and how to keep them short
- [YouTube](youtube.md): publishing to the channel, one-time setup, privacy, API audit
- [Facebook](facebook.md): publishing to the Page, one-time setup
- [TikTok](tiktok.md): sending to the account (inbox, from a sandbox), one-time setup
- [Privacy policy](privacy.md): of the YouTube, Facebook and TikTok integrations

## Pipeline

```text
episode YAML → TTS narration → Whisper word timings → Remotion render → GitHub Release
```

| Part | Choice |
| --- | --- |
| Scripts | One YAML file per episode, validated with a zod schema |
| Rendering | [Remotion](https://www.remotion.dev); math-heavy scenes in [Manim](https://www.manim.community), embedded as clips |
| Narration | Google Cloud Text-to-Speech, voice `vi-VN-Chirp3-HD-Orus`, with a pronunciation dictionary (`pronunciations.yaml`) |
| Captions | Word timings from Whisper (whisper.cpp, `small` model) on the narration audio, text from the script. Captions show whole ideas, not word by word. Every render ships a `.srt`; burning captions into the video is a per-episode option |
| Formats | Short-form first: 9:16 for TikTok, YouTube Shorts and Reels. 16:9 for YouTube can come later from the same script |
| CI | GitHub Actions: preview renders on pull requests, final renders on tags. See [CI](ci.md) for how it stays fast |
| Storage | GitHub Releases, one tag per episode (for example `ds-s01e01`) |
| Cloud | GCP project `mazino2d-as-se1-sigma`, managed in [everything-as-code](https://github.com/mazino2d/everything-as-code) |
| Publishing | YouTube Shorts and Facebook Reels from the release workflow (copy in `episodes/<topic>/<id>.publish.yaml`); TikTok as a draft in the account's inbox, posted from the app (direct public posting needs an audit TikTok does not grant to own-account tools) |

## How a script drives the video

The zod schema in `src/schema.ts` is the reference; the [episode skill](../.claude/skills/episode/SKILL.md) explains how to write one.

- **Narration** is split per scene. Text-to-Speech reads it with `pronunciations.yaml` applied; captions show it as written.
- **Markup in narration**: `*words*` are emphasised (yellow marker in captions); ` | ` ends a caption there, so each caption carries one idea. A scene without `|` breaks captions after every sentence.
- **Shots** are what is on screen during a scene: `headline`, `cards`, `boxes`, `flow`, `bar`. They share the scene's time by `weight`, or start when a phrase is spoken (`at`). Items inside a shot can also appear `at` a phrase.
- **Pictures**: `cards` items take a `character` (drawn portraits of the [universe](universe.md) characters); `boxes` items and `headline` take an `icon` (drawn, animated pictures in `src/Icons.tsx`).
- **Look**: neo-brutalism on warm paper, yellow as the main colour, set in `src/theme.ts`. Sigma, the narrator, is a living Σ that talks with the narration and changes mood with the beat.
- **Glitch check**: the voice sometimes babbles nonsense mid-sentence. The build spots it as one word lasting over 1.5 s, synthesises again, and after three tries fails and asks for the sentence to be reworded.

## Channel artwork

`brand/avatar.png` (800×800), `brand/banner.png` (2560×1440) and `brand/facebook-cover.png` (1640×624) are rendered from `src/Brand.tsx` with the same mascot and icons as the videos; re-run `npm run brand` after changing them. Platforms crop the avatar to a circle and show only the banner's middle 1546×423 on phones. Neither can be set through the YouTube API's channel settings except the banner, so upload them in YouTube Studio for now.

## Episode ids

`<topic>-s<season>e<episode>`, for example `ds-s05e01`. The id is also the release tag.

| Topic | Code |
| --- | --- |
| Data science | `ds` |
