# CI

Everything runs on GitHub Actions. The repository is public, so standard runners cost nothing.

Both workflows authenticate to GCP with Workload Identity Federation, using the repository variables `GCP_PROJECT_ID`, `GCP_WORKLOAD_IDENTITY_PROVIDER` and `GCP_SERVICE_ACCOUNT`.

## Preview: `.github/workflows/preview.yml`

This workflow runs on pull requests that touch episodes or the pipeline. It renders every episode at half resolution and attaches the videos and `.srt` files to the run as the `previews` artifact.

The `gate` job passes when every other job passed or was skipped; docs-only pull requests skip rendering. Branch protection on `main` requires `gate`.

## Release: `.github/workflows/release.yml`

To release, push a tag named after an episode:

```bash
git tag ds-s01e02 && git push origin ds-s01e02
```

| Job | Does | Environment, secret | Attaches |
| --- | --- | --- | --- |
| `render` | Renders the episode at 1080p | | |
| `release` | Creates the GitHub Release with the video, `.srt` and cover | | |
| `youtube` | Uploads it as a Short with Vietnamese captions and the cover as thumbnail | `youtube`, `YOUTUBE_OAUTH` | `youtube.json` |
| `facebook` | Posts it as a Reel on the Page, with the cover as thumbnail | `facebook`, `FACEBOOK_PAGE` | `facebook.json` |
| `notes` | Rewrites the release notes: title, description, go-live time, links to the posts | | |
| `tiktok` | Sends it to the account's inbox as a draft; the caption goes in the job summary | `tiktok`, `TIKTOK_OAUTH` | `tiktok.json` |

- **Scheduled.** The Short and the Reel are uploaded straight away but go live at `schedule` in `<id>.publish.yaml` (default 19:30 Vietnam time). The TikTok summary gives the same time for posting from the inbox.
- **Re-runs skip platforms already done.** A platform whose JSON file is already on the release is skipped. To post again, delete the post and that asset, then re-run the workflow.
- **Who can deploy:** only episode tags can deploy to the three environments, and only repo admins can push episode tags. All of this is managed in everything-as-code (`terraform/github`).
- **Setup:** [YouTube](youtube.md), [Facebook](facebook.md), [TikTok](tiktok.md).

## Comment: `.github/workflows/comment.yml`

Nobody can comment on a post before it is live, so this runs every evening at 19:40 Vietnam time. On `main`, it finds episodes that went live in the last three days with no comment yet. It re-runs itself on their tags, because only episode tags may use the `youtube` and `facebook` environments. There it posts `comment` from `<id>.publish.yaml` and attaches `youtube-comment.json` and `facebook-comment.json`. The APIs cannot pin a comment, so pin it by hand. Commenting on Facebook needs `pages_manage_engagement` on the Page token ([Facebook](facebook.md)).

## Render times

For `ds-s01e01` (59 s, 9:16) on an Apple Silicon laptop with warm caches:

| Render | Time |
| --- | --- |
| Full 1080p | about 40 s |
| Half-resolution preview | about 35 s |

A whole release run, from the tag to the three posts, takes a few minutes on CI.

## What keeps it fast

- **Content-hash caches.** TTS audio and Whisper timings are keyed by their inputs: text, voice and pronunciation dictionary. Editing one scene redoes only that scene. `.cache/` is kept between runs with `actions/cache`.
- **Cheap previews.** Pull requests render at half resolution; the full 1080p render runs only on a tag.
- **Skipping.** Docs-only pull requests render nothing.
