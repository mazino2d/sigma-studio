# TikTok

Episodes go to the **Sigma Studio** TikTok account from the release workflow ([CI](ci.md)). This page is the one-time setup.

## Inbox, then direct

TikTok's Content Posting API has two modes:

- **Inbox** (now): the video lands in the account's TikTok inbox as a draft. The owner opens TikTok, adds a sound if wanted, pastes the caption (the workflow log prints it, and `tiktok.json` on the release holds it) and posts it. Works without TikTok's audit.
- **Direct**: the video is posted straight away. Until TikTok audits the app, direct posts can only be private (`SELF_ONLY`), so it is off. Once audited, add `--direct` to the `publish:tiktok` step in `.github/workflows/release.yml`.

## What is code and what is not

| Part | Where |
| --- | --- |
| `tiktok` environment (episode tags only), `TIKTOK_OAUTH` secret | everything-as-code, `terraform/github` |
| The secret's value | `secrets/github.tfvars.json` in the state bucket, input `sigma_studio_tiktok_oauth` |
| Account, name, avatar | By hand: display name `Sigma Studio`, avatar `brand/avatar.png` |
| TikTok app | By hand, once, at developers.tiktok.com, plus TikTok's app review |
| Refresh token | By hand, once a year: a person must approve the sign-in |

## Setup

1. **Account.** Create a TikTok account with display name `Sigma Studio` (the publish script checks it) and `brand/avatar.png`.
2. **App.** At <https://developers.tiktok.com/apps>, *Connect an app*, name `Sigma Studio Publisher`, category *Education*. Description: posts the channel owner's own educational videos from CI. Terms of service <https://mazino2d.github.io/sigma-studio/terms.html>, privacy policy <https://mazino2d.github.io/sigma-studio/privacy.html>, platform *Web* with website <https://mazino2d.github.io/sigma-studio/>. TikTok only accepts verified URLs, and github.com cannot be verified, so `docs/` is published as a site with GitHub Pages (everything-as-code, `terraform/github`): in *URL properties*, add the URL prefix `https://mazino2d.github.io/sigma-studio/`, download the signature file, commit it to `docs/` as is, and verify once it is live.
3. **Products.** Add *Login Kit* with redirect URI `https://github.com/mazino2d/sigma-studio`, and *Content Posting API* (direct post on). Scopes: `user.info.basic`, `video.upload`, `video.publish`.
4. **Review.** *Submit for review*, explaining the single-user CI flow and attaching a screen recording of a release run. Until approved, add the account as a target user in the app's *Sandbox* to test.
5. **Refresh token.** `npm run -s tiktok:auth`, paste the client key and secret, open the printed link signed in as the Sigma Studio account, approve, and paste back the GitHub address the browser lands on. It prints the account name, how long the token lasts and the line for the next step.
6. **Store it.** In everything-as-code, `make secrets-edit STACK=terraform/github`, add the printed line, save, and apply `terraform/github`.

## Copy

The caption is `tiktok.caption` from `<id>.publish.yaml`, else the Facebook description, else the YouTube title and description, plus the disclaimer when the episode has one. Check it with `npm run publish:tiktok -- <id> --dry-run`.

## Rotating the token

The refresh token lasts a year from sign-in; the workflow warns a month before. Run steps 5 and 6 again.
