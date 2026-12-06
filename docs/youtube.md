# YouTube

Episodes go to the **Sigma Studio** channel (`@sigma.mazino2d`) as Shorts, from the release workflow ([CI](ci.md)). This page is the one-time setup.

## What is code and what is not

| Part | Where |
| --- | --- |
| YouTube Data API enabled in `mazino2d-as-se1-sigma` | everything-as-code, `terraform/gcp/mazino2d-as-se1-sigma` |
| `youtube` environment (episode tags only), `YOUTUBE_OAUTH` secret, admin-only episode tags | everything-as-code, `terraform/github` |
| The secret's value | `secrets/github.tfvars.json` in the state bucket, input `sigma_studio_youtube_oauth` |
| Channel, handle, avatar | By hand: the API cannot create a channel or set its name or avatar. Artwork is in `brand/` |
| OAuth consent screen and client | By hand, once, in the console |
| Refresh token | By hand, once: a person must approve the sign-in |

## Setup

1. **Consent screen.** In <https://console.cloud.google.com/auth/overview?project=mazino2d-as-se1-sigma>, *Get started*: app name `Sigma Studio Publisher`, audience *External*, support and contact email the channel owner's. On *Branding*, leave the logo empty (a logo requires verification), set the home page to the repository and the privacy policy to [privacy.md](privacy.md) on GitHub. Then *Audience* → **Publish app**. In *Testing* mode refresh tokens expire after 7 days. The app stays unverified: Google shows a warning on sign-in, which is fine for one user.
2. **Client.** *Clients* → *Create client* → *Desktop app*, name `sigma-studio-cli` → *Download JSON*.
3. **Refresh token.** `npm run -s youtube:auth -- ~/Downloads/client_secret_….json`. In the browser pick the **Sigma Studio** channel, accept the unverified-app warning (*Advanced* → *Go to Sigma Studio Publisher*), allow both permissions. The script prints which channel it got, then the line for the next step.
4. **Store it.** In everything-as-code, `make secrets-edit STACK=terraform/github`, add the printed line, save, and apply `terraform/github` (a PR, or re-run the last apply). Then delete the downloaded client file and clear the terminal.
5. **Release.** Push an episode tag, for example `git tag bayes-fraud-alert && git push origin bayes-fraud-alert`.

## Channel settings as code

The channel's description, keywords (a list), country and default language live in `channels/youtube.yaml`. When that file changes on `main`, `.github/workflows/channel.yml` applies it and changes only the fields that differ. The banner is `brand/youtube-cover.png`, uploaded when it changes on `main` or when the workflow is run by hand with *youtube_cover* ticked. Preview with `npm run channel:youtube -- --dry-run`. For this, the `youtube` environment also allows `main` (everything-as-code, `terraform/github`). The name, handle, avatar and links have no API, so edit them in YouTube Studio.

## Privacy

Uploads are public by default: a scheduled Short is uploaded private with `publishAt`. Each video's settings (`privacy`: `public`, `unlisted` or `private`; category, languages, made for kids, the synthetic-media label, license, embedding, notifying subscribers) are in `publish.defaults.yaml`, which an episode's `<id>.publish.yaml` can override. Google can lock uploads from an unverified API project to private; this one was tested on 5 December 2026 and public uploads stay public. If uploads start coming out private, or more quota is needed, send the audit request below.

### Audit request

[Form](https://support.google.com/youtube/contact/yt_api_form), *Audit and Quota Extension*. The answers:

- **API project**: `mazino2d-as-se1-sigma` (number `110526667781`), OAuth app *Sigma Studio Publisher*.
- **What it does**: an internal, single-user tool. The channel owner's CI publishes the channel's own educational Shorts: on each release it uploads one video (`videos.insert`) with Vietnamese captions (`captions.insert`), after checking the signed-in channel (`channels.list`, `mine=true`). No other users, no other channels, no data collected.
- **Channel**: <https://www.youtube.com/@sigma.mazino2d>
- **Links**: repository <https://github.com/mazino2d/sigma-studio>, this page, privacy policy <https://github.com/mazino2d/sigma-studio/blob/main/docs/privacy.md>, upload code `scripts/publish-youtube.ts`.
- **Quota**: the default is enough (a few uploads a week); no increase.
- **Evidence**: architecture and user-flow diagrams, an upload-process document (the release run, the command, the API calls), and screenshots of the README's *Docs* section, [privacy.md](privacy.md) and [terms.md](terms.md), each with the address bar.

## Rotating the token

Run steps 3 and 4 again. Revoking the app at <https://myaccount.google.com/permissions> (as the channel) invalidates the old token.
