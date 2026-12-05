# Sigma Studio

Explainer videos as code. Data science first, more topics later.

Every episode is a script in Git. CI turns it into narration, captions and video, and publishes the result as a GitHub Release. The videos are in Vietnamese; everything in this repository is in English.

## Status

Planning. Nothing renders yet.

- [Universe](docs/universe.md): Sigma Bank, the fictional digital bank every episode takes place in
- [Data science roadmap](docs/roadmap/ds.md): the episode list, produced in order
- [CI](docs/ci.md): render times and how to keep them short

## Pipeline

```text
episode YAML → TTS narration → Whisper word timings → Remotion render → GitHub Release
```

| Part | Choice |
| --- | --- |
| Scripts | One YAML file per episode, validated with a zod schema |
| Rendering | [Remotion](https://www.remotion.dev); math-heavy scenes in [Manim](https://www.manim.community), embedded as clips |
| Narration | Google Cloud Text-to-Speech, voice `vi-VN-Chirp3-HD-Orus`, with a pronunciation dictionary |
| Captions | Word timings from Whisper on the narration audio, text from the script. Every render ships a `.srt`; burning captions into the video is a per-episode option |
| Formats | Short-form first: 9:16 for TikTok, YouTube Shorts and Reels. 16:9 for YouTube can come later from the same script |
| CI | GitHub Actions: preview renders on pull requests, final renders on tags. See [CI](docs/ci.md) for how it stays fast |
| Storage | GitHub Releases, one tag per episode (for example `ds-s01e01`) |
| Cloud | GCP project `mazino2d-as-se1-sigma`, managed in [everything-as-code](https://github.com/mazino2d/everything-as-code) |
| Publishing | By hand at first; CI produces the video, thumbnail and metadata |

## Episode ids

`<topic>-s<season>e<episode>`, for example `ds-s05e01`. The id is also the release tag.

| Topic | Code |
| --- | --- |
| Data science | `ds` |
