# Privacy policy

*Last updated: 6 December 2026*

[Sigma Studio](https://github.com/mazino2d/sigma-studio) is an open-source project. It turns scripts into short educational videos and publishes them to its own accounts, all named **Sigma Studio**:

- the YouTube channel [@sigma.mazino2d](https://www.youtube.com/@sigma.mazino2d),
- the Facebook Page [sigma.mazino2d](https://www.facebook.com/sigma.mazino2d),
- the TikTok account [@sigma.mazino2d](https://www.tiktok.com/@sigma.mazino2d).

Its publishing integration, *Sigma Studio Publisher*, has one user: the owner of these accounts.

## What it accesses

Everything below is done with the owner's consent and on the owner's own accounts only.

| Platform | Access | Purpose |
| --- | --- | --- |
| YouTube | `channels.list` (`mine=true`) | Checks that it is signed in to the Sigma Studio channel |
| | `videos.insert`, `captions.insert` | Uploads an episode with its title, description, tags and Vietnamese captions |
| Facebook | Page name | Checks that it is posting to the Sigma Studio Page |
| | Reels publishing | Posts an episode as a Reel |
| TikTok | `user.info.basic` | Checks that it is the Sigma Studio account |
| | `video.upload`, `video.publish` | Sends an episode to the account |

It does not read, collect or analyse anyone else's data. That includes viewers, comments, followers, analytics and other accounts.

### YouTube API Services

Sigma Studio uses the YouTube API Services. By using it you agree to the [YouTube Terms of Service](https://www.youtube.com/t/terms). Google describes how it handles data in the [Google Privacy Policy](https://policies.google.com/privacy).

## What it stores

- **The owner's credentials** for each platform: OAuth client details and refresh tokens, plus the Facebook Page token.
  - They are kept encrypted as GitHub Actions secrets on this repository, and only release runs can read them.
  - A copy of the inputs is kept in a private, access-controlled storage bucket, which is used to manage those secrets as code.
- **The result of each post:** the post id and link, published with the episode's release on GitHub.

Nothing else is stored, and nothing is shared with or sold to anyone. There are no cookies, trackers or ads.

## Revoking access and deleting data

The owner can revoke access at any time:

| Platform | Where |
| --- | --- |
| YouTube | [Google Account permissions](https://myaccount.google.com/permissions) |
| Facebook | Page *Settings* → *Business integrations*: remove the app |
| TikTok | *Settings* → *Security* → *Manage app permissions* |

After access is revoked, the stored credentials stop working and the owner deletes the secrets. Published videos stay up until the owner deletes them on each platform.

## Contact

For questions about this policy, open an issue at [github.com/mazino2d/sigma-studio/issues](https://github.com/mazino2d/sigma-studio/issues).
