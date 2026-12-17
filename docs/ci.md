# CI

Everything runs on GitHub Actions. The repository is public, so standard runners cost nothing.

Both workflows authenticate to GCP with Workload Identity Federation, using the repository variables `GCP_PROJECT_ID`, `GCP_WORKLOAD_IDENTITY_PROVIDER` and `GCP_SERVICE_ACCOUNT`.

## Preview: `.github/workflows/preview.yml`

This workflow runs on pull requests that touch episodes or the pipeline. It typechecks, renders the **unreleased** episodes at half resolution and attaches the videos and `.srt` files to the run as the `previews` artifact.

- **Released episodes are never rendered again.** An episode is released once a tag of its id exists. A pull request that changes an episode renders that episode; one that changes the pipeline renders every unreleased episode, or nothing (typecheck only) when all are released.
- **Previews go to Telegram.** Each preview video is sent to the owner on Telegram with the pull request's title and link, for review on the phone (the `TELEGRAM` secret, `{token, chat_id}`, set in everything-as-code; fork PRs get no secrets and send nothing). A failed send is a warning, not a failed run.
- **Released scripts are frozen.** A pull request that edits `episodes/<id>.yaml` of a released episode fails: its video is already posted, and new narration would change it. `<id>.publish.yaml` stays editable. For a deliberate edit (say, pinning a field so the takes stay the same), add the `edit-released` label to the pull request.

The `gate` job passes when every other job passed or was skipped; docs-only pull requests skip everything. Branch protection on `main` requires `gate`.

## Release: `.github/workflows/release.yml`

To release, push a tag named after an episode:

```bash
git tag bayes-fraud-alert && git push origin bayes-fraud-alert
```

| Job | Does | Environment, secret | Attaches |
| --- | --- | --- | --- |
| `render` | Renders the episode at 1080p, with the narration takes its pull request preview stored (never synthesised again) | | |
| `release` | Creates the GitHub Release with the video, `.srt` and cover | | |
| `youtube` | Uploads it as a Short with Vietnamese captions and the cover as thumbnail | `youtube`, `YOUTUBE_OAUTH` | `youtube.json` |
| `facebook` | Posts it as a Reel on the Page, with the cover as thumbnail | `facebook`, `FACEBOOK_PAGE` | `facebook.json` |
| `notes` | Rewrites the release notes: title, description, go-live time, links to the posts | | |
| `golive` | Runs the go-live workflow on the tag (below), for `schedule: now` | | |

- **Scheduled.** The Short and the Reel are uploaded straight away but go live at `schedule` in `<id>.publish.yaml` (default 19:30 Vietnam time). `schedule` may also be a date and time (`2026-12-20 19:30`, at most 29 days ahead), so a batch of videos can be tagged at once and go live on their own days. Comments follow when due (below).
- **Re-runs skip platforms already done.** A platform whose JSON file is already on the release is skipped. To post again, delete the post and that asset, then re-run the workflow.
- **Who can deploy:** only tags (episode ids) and `main` can deploy to the two environments, and only repo admins can push tags. All of this is managed in everything-as-code (`terraform/github`).
- **Setup:** [YouTube](youtube.md), [Facebook](facebook.md).

## Go live: `.github/workflows/golive.yml`

This workflow posts the comments in `comments` of `<id>.publish.yaml`, each when it is due: when the posts go live (`at: live`, the default), some time after (`+30m`, `+2h`, `+3d`) or at a date and time. It runs every hour at :33, so a comment can come up to about an hour late. On `main`, it finds releases with a comment due and re-runs itself on their tags, because only episode tags may use the publishing environments. `<platform>-comments.json` on the release records the comments posted and when the next is due (`next`, null when all are posted), so none is posted twice. The comments come from the tag's code: to change them after tagging, tag again. The release workflow also runs it on the tag, which covers `schedule: now`.

| Job | Does | Environment, secret | Attaches |
| --- | --- | --- | --- |
| `youtube-comments` | Posts the comments due under the Short | `youtube`, `YOUTUBE_OAUTH` | `youtube-comments.json` |
| `facebook-comments` | The same under the Reel (needs `pages_manage_engagement`, [Facebook](facebook.md)) | `facebook`, `FACEBOOK_PAGE` | `facebook-comments.json` |

The APIs cannot pin a comment, so pin it by hand.

## Render times

For a 59 s portrait video on an Apple Silicon laptop with warm caches:

| Render | Time |
| --- | --- |
| Full 1080p | about 40 s |
| Half-resolution preview | about 35 s |

A whole release run, from the tag to the two posts, takes a few minutes on CI.

## What keeps it fast

- **Content-hash caches.** TTS audio and Whisper timings are keyed by their inputs: text, voice and pronunciation dictionary. Editing one scene redoes only that scene. `.cache/` is kept between runs with `actions/cache`.
- **Cheap previews.** Pull requests render at half resolution; the full 1080p render runs only on a tag.
- **Skipping.** Docs-only pull requests render nothing; a pull request that changes only episode files renders only those episodes.

## Narration takes

A take can differ between runs and machines, so every take is kept once made, in the `mazino2d-as-se1-sigma-voice` bucket (everything-as-code), under its content hash. Only a pull request preview (`VOICE_TAKES=new`) makes takes, and only those missing there, storing those it accepts; every other build (local or release) only downloads, failing if a take is missing (`VOICE_TAKES=local` makes them on the machine without the bucket, for trying a script). The released video therefore has exactly the voice of the preview that was reviewed. To replace a scene's take that came out wrong, raise its `take` in the script (`take: 2`) in a pull request; stored takes are never overwritten.

The videos made before 2026-12-18 were narrated by Gemini voices (Google Cloud Text-to-Speech, billed per call). That API is no longer called and is disabled on the project; those videos build only from their stored takes.
