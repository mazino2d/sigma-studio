# CI

Rendering runs on GitHub Actions. The repository is public, so standard runners cost nothing; the goal is fast feedback, not saving money.

## Workflows

- **CI** (`.github/workflows/preview.yml`): on pull requests that touch episodes or the pipeline, renders every episode at half resolution and attaches the videos and `.srt` files to the run as the `previews` artifact. Authenticates to GCP with Workload Identity Federation (repository variables `GCP_PROJECT_ID`, `GCP_WORKLOAD_IDENTITY_PROVIDER`, `GCP_SERVICE_ACCOUNT`).
- **Required check**: `gate` passes when every job passed or was skipped (docs-only PRs skip rendering). Branch protection on `main` requires it; it is set in everything-as-code.
- **Release** (`.github/workflows/release.yml`): pushing a tag named after an episode (`git tag ds-s01e01 && git push origin ds-s01e01`) renders it at 1080p, creates a GitHub Release with the video and `.srt`, then uploads it to YouTube as a Short with Vietnamese captions and attaches `youtube.json` (video id and link) to the release. A release that already has `youtube.json` is not uploaded again; delete that asset to re-upload. The YouTube job runs in the `youtube` environment, which only episode tags may deploy to and which alone holds the channel's credentials (`YOUTUBE_OAUTH`); only repo admins may push episode tags. Both are managed in everything-as-code (`terraform/github`). A `facebook` job does the same for the Facebook Page: it posts the portrait video as a Reel and attaches `facebook.json`, in the `facebook` environment with the `FACEBOOK_PAGE` secret. A `tiktok` job sends it to the TikTok account's inbox as a draft, which the owner posts from the app, and attaches `tiktok.json` (environment `tiktok`, secret `TIKTOK_OAUTH`). Setup: [YouTube](youtube.md), [Facebook](facebook.md), [TikTok](tiktok.md).

## Measured locally

`ds-s01e01` (71 s, 9:16) on an Apple Silicon laptop: build with warm caches ~2 s, 1080p render ~50 s, half-resolution preview ~35 s.

## Estimated time per short episode on CI

| Step | Estimate | Notes |
| --- | --- | --- |
| Dependencies (Node, headless Chrome) | ~1 min | ~20 s with a cache |
| TTS (Google Cloud) | seconds | Only when narration changes |
| Whisper word timings | 30 s–1 min | Small model, cached |
| Manim scene (when present) | 1–3 min each | Plus 3–5 min to install LaTeX without a prebuilt image |
| Remotion render, 9:16 1080p | 1–3 min | 90 s at 30 fps is 2,700 frames on a 4 vCPU runner |
| Upload to the release | seconds | |

About 3–6 minutes per episode with caches, 8–12 minutes cold.

## Keeping it fast

- **Cache by content hash.** TTS audio, Whisper timings and Manim clips are keyed by a hash of their inputs (text, voice, pronunciation dictionary, scene source). Editing one scene redoes only that scene.
- **Cheap previews on pull requests.** Render 540p, one format, and attach it to the pull request (1–2 minutes). Full 1080p renders run only on a release tag.
- **Prebuilt image.** One container image with Node, Chrome, whisper.cpp, Manim and LaTeX, built by the `docker/` pipeline in [everything-as-code](https://github.com/mazino2d/everything-as-code) and pushed to `ghcr.io`. Jobs skip installation entirely.
- **Parallel jobs.** A matrix job per format and per episode.
