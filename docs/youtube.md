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
5. **Release.** Push an episode tag, for example `git tag ds-s01e01 && git push origin ds-s01e01`.

## Private until audited

Videos uploaded through the API by an unverified project are locked to private until the project passes YouTube's API compliance audit. Until then, make each upload public by hand in YouTube Studio, or upload the release's video by hand if YouTube refuses. Once audited, set `privacy: public` in the episode's `publish.yaml`.

### Audit request

[Form](https://support.google.com/youtube/contact/yt_api_form), *Audit and Quota Extension*. The answers:

- **API project**: `mazino2d-as-se1-sigma` (number `110526667781`), OAuth app *Sigma Studio Publisher*.
- **What it does**: an internal, single-user tool. The channel owner's CI publishes the channel's own educational Shorts: on each release it uploads one video (`videos.insert`) with Vietnamese captions (`captions.insert`), after checking the signed-in channel (`channels.list`, `mine=true`). No other users, no other channels, no data collected.
- **Channel**: <https://www.youtube.com/@sigma.mazino2d>
- **Links**: repository <https://github.com/mazino2d/sigma-studio>, this page, privacy policy <https://github.com/mazino2d/sigma-studio/blob/main/docs/privacy.md>, upload code `scripts/publish-youtube.ts`.
- **Quota**: the default is enough (a few uploads a week); no increase.

## Rotating the token

Run steps 3 and 4 again. Revoking the app at <https://myaccount.google.com/permissions> (as the channel) invalidates the old token.
