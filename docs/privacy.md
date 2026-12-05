# Privacy policy

*Last updated: 5 December 2026*

Sigma Studio is an open-source project ([mazino2d/sigma-studio](https://github.com/mazino2d/sigma-studio)) that turns scripts into short educational videos and publishes them to its own YouTube channel, **Sigma Studio** ([@sigma.mazino2d](https://www.youtube.com/@sigma.mazino2d)). Its YouTube integration, the OAuth app *Sigma Studio Publisher*, is used by one person: the channel's owner.

## YouTube API Services

Sigma Studio uses the YouTube API Services. By using it you agree to the [YouTube Terms of Service](https://www.youtube.com/t/terms). Google's handling of data is described in the [Google Privacy Policy](https://policies.google.com/privacy).

## Facebook

Sigma Studio also posts each episode as a Reel to its own Facebook Page, **Sigma Studio**, through a Meta app used only by the Page's admin. It reads the Page's name (to check it posts to the right Page) and publishes Reels; it reads no other data. The Page access token is stored the same way as the YouTube credentials below. Removing the app from the Page revokes it.

## TikTok

Sigma Studio also sends each episode to its own TikTok account, **Sigma Studio**, through a TikTok app used only by the account's owner, with the scopes `user.info.basic` (to check it is the right account), `video.upload` and `video.publish`. It reads no other data. The OAuth credentials are stored the same way as the YouTube credentials below. The owner can revoke access in TikTok's settings (*Security* → *Manage app permissions*).

## What it accesses

With the channel owner's consent, Sigma Studio uses these YouTube Data API calls, on the owner's channel only:

| Call | Purpose |
| --- | --- |
| `channels.list` (`mine=true`) | Check that it is signed in to the Sigma Studio channel before uploading |
| `videos.insert` | Upload an episode with its title, description and tags |
| `captions.insert` | Add the episode's Vietnamese captions |

It does not read, collect or analyse anyone else's data: no viewers, comments, subscribers, analytics or other channels.

## What it stores

- **The channel owner's OAuth credentials** (client id, client secret, refresh token), encrypted as a GitHub Actions secret on this repository, available only to release runs. A copy of the inputs is kept in a private, access-controlled storage bucket used to manage that secret as code.
- **The result of each upload** (the video id and link), published with the episode's release on GitHub.

Nothing else is stored, and nothing is shared with or sold to anyone. There are no cookies, trackers or advertising.

## Revoking access and deleting data

The channel owner can revoke Sigma Studio's access at any time at [Google Account permissions](https://myaccount.google.com/permissions). Revoking makes the stored refresh token useless; the owner then deletes the secret. Uploaded videos stay on the channel until the owner deletes them in YouTube Studio.

## Contact

Questions about this policy: open an issue at [github.com/mazino2d/sigma-studio/issues](https://github.com/mazino2d/sigma-studio/issues).
