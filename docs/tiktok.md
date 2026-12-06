# TikTok

Episodes go to the **Sigma Studio** TikTok account from the go-live workflow ([CI](ci.md)), when their YouTube Short and Facebook Reel go public. This page is the one-time setup.

## Posting through the website (main path)

The go-live workflow posts each episode straight to the account, with its caption and cover, through TikTok Studio on the website. `scripts/publish-tiktok-web.ts` and `scripts/tiktok_web.py` drive [tiktok-uploader](https://github.com/wkaisertexas/tiktok-uploader), a headless Chromium using Playwright, signed in with the account's `sessionid` cookie (secret `TIKTOK_SESSIONID`).

- **Not TikTok's API.** TikTok's terms do not allow automated access to the website, so the account takes that risk. The owner chose this for automation on 2026-12-06.
- **Fragile.** The page changes without notice. The script patches tiktok-uploader's cover step for the current editor, and answers TikTok Studio's one-time dialogs: it turns content checks on and closes feature tours. TikTok's scheduler page was too fragile to drive, so the post goes out when the episode goes live instead of being scheduled.
- **Falls back to the inbox.** If the website post fails, or no session is stored, the job sends the video to the inbox (below) and saves a screenshot of the failure as the `tiktok-error` artifact.
- **Session.** Sign in to tiktok.com as the account in a private window. In DevTools, open *Application* → *Cookies*, copy `sessionid`, and close the window **without logging out**: logging out ends the session. Store the value as `sigma_studio_tiktok_sessionid` in `secrets/github.tfvars.json` and apply `terraform/github`. Do this again whenever posting falls back to the inbox with a sign-in error.
- **Test** without posting publicly: `TIKTOK_SESSIONID=… npm run publish:tiktok-web -- <id> --private` (needs `pip install -r scripts/requirements-tiktok.txt` and `python -m playwright install chromium`). The post is visible only to the account; delete it in the app afterwards.

## Inbox, from a sandbox (fallback)

TikTok's Content Posting API has two modes:

- **Inbox** (used): the video lands in the account's TikTok inbox as a draft. The owner opens TikTok, adds a sound if wanted, pastes the caption (inbox uploads cannot carry one; the run's job summary shows it ready to copy, and `tiktok.json` on the release holds it) and posts it publicly. Works without TikTok's audit.
- **Direct** (not used): the video is posted straight away. An unaudited app may only post privately: TikTok lists `PUBLIC_TO_EVERYONE` but refuses it at init with `unaudited_client_can_only_post_to_private_accounts` (tested 2026-12-06), so `--direct` falls back to `SELF_ONLY`.

The app is **not submitted for review** on purpose. TikTok's [Content Sharing Guidelines](https://developers.tiktok.com/docs/en/content-sharing-guidelines) name "a utility tool to help upload contents to the account(s) you or your team manages" as an unacceptable direct-post use case, which is exactly this tool. So the workflow runs on the app's **sandbox** (`ci`), whose only target user is the Sigma Studio account, in inbox mode. TikTok may change or remove sandboxes; if the token stops working, run the setup again.

## What is code and what is not

| Part | Where |
| --- | --- |
| `tiktok` environment (episode tags only), `TIKTOK_OAUTH` secret | everything-as-code, `terraform/github` |
| The secret's value | `secrets/github.tfvars.json` in the state bucket, input `sigma_studio_tiktok_oauth` |
| Account, name, avatar | By hand: display name `Sigma Studio`, avatar `brand/avatar.png` |
| TikTok app and its sandbox | By hand, once, at developers.tiktok.com |
| Refresh token | By hand, once a year: a person must approve the sign-in |

## Setup

1. **Account.** Create a TikTok account with display name `Sigma Studio` (the publish script checks it) and `brand/avatar.png`.
2. **App.** At <https://developers.tiktok.com/apps>, *Connect an app*, name `Sigma Studio Publisher`, category *Education*. Description: posts the channel owner's own educational videos from CI. Terms of service <https://mazino2d.github.io/sigma-studio/terms.html>, privacy policy <https://mazino2d.github.io/sigma-studio/privacy.html>, platform *Web* with website <https://mazino2d.github.io/sigma-studio/>. TikTok only accepts verified URLs, and github.com cannot be verified, so `docs/` is published as a site with GitHub Pages (everything-as-code, `terraform/github`): in *URL properties*, add the URL prefix `https://mazino2d.github.io/sigma-studio/`, download the signature file, commit it to `docs/` as is, and verify once it is live.
3. **Products.** Add *Login Kit* with redirect URI `https://mazino2d.github.io/sigma-studio/` (inside the verified URL prefix), and *Content Posting API* (direct post on). Scopes: `user.info.basic`, `video.upload`, `video.publish`.
4. **Sandbox.** On the app's *Sandbox* tab, create a sandbox `ci` cloned from the production draft (same products and scopes), add the Sigma Studio account under *Target users*, and *Apply changes*. Use the sandbox's client key and secret below.
5. **Refresh token.** `npm run -s tiktok:auth`, paste the sandbox client key and secret, open the printed link signed in as the Sigma Studio account, approve, and paste back the address the browser lands on (the site's home page, with `?code=` in it). It prints the account name, how long the token lasts and the line for the next step.
6. **Store it.** In everything-as-code, `make secrets-edit STACK=terraform/github`, add the printed line, save, and apply `terraform/github`.

## Copy

The caption is `tiktok.caption` from `<id>.publish.yaml`, else the Facebook description, else the YouTube title and description, plus the disclaimer when the episode has one. Check it with `npm run publish:tiktok -- <id> --dry-run`.

## Rotating the token

The refresh token lasts a year from sign-in; the workflow warns a month before. Run steps 5 and 6 again.
