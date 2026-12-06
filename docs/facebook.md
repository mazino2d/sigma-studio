# Facebook

Episodes go to the **Sigma Studio** Facebook Page as Reels, from the release workflow ([CI](ci.md)). This page is the one-time setup.

## What is code and what is not

| Part | Where |
| --- | --- |
| `facebook` environment (episode tags only), `FACEBOOK_PAGE` secret | everything-as-code, `terraform/github` |
| The secret's value | `secrets/github.tfvars.json` in the state bucket, input `sigma_studio_facebook` |
| Page, name, avatar, cover | By hand: the Graph API cannot create a Page. Artwork is in `brand/` (`avatar.png`, `facebook-cover.png`) |
| Meta app | By hand, once, at developers.facebook.com |
| Page token | By hand, once: a person must approve the sign-in |

The Meta app stays in **Development** mode and needs no app review: its only user is its admin, posting to a Page they manage. Reels take no caption file; the portrait video has its captions burnt in.

## Setup

1. **Page.** On Facebook, *Pages* → *Create new Page*: name `Sigma Studio`, category *Education*. Upload `brand/avatar.png` and `brand/facebook-cover.png` (1640×624; phones show only its middle).
2. **App.** At <https://developers.facebook.com/apps>, *Create app*: name `Sigma Studio Publisher`, use case *Manage everything on your Page*, no business portfolio. Leave it in Development mode. Note the *App ID* and *App secret* (*App settings* → *Basic*).
3. **User token.** Open the [Graph API Explorer](https://developers.facebook.com/tools/explorer/), pick the app, *User token*, add `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `pages_manage_engagement` (for the first comment) and `pages_manage_metadata` (for the Page's bio and website), *Generate access token*, and allow the Sigma Studio Page.
4. **Page token.** `npm run -s facebook:auth`, then paste the App ID, App secret and user token when asked. It swaps the token for a long-lived one, picks the Sigma Studio Page, checks the permissions and that the Page token never expires, and prints the line for the next step.
5. **Store it.** In everything-as-code, `make secrets-edit STACK=terraform/github`, add the printed line, save, and apply `terraform/github`. Then clear the terminal.
6. **Release.** Push an episode tag. An episode already released reaches Facebook by re-running its release workflow: the YouTube job skips, the Facebook job posts.

## Instagram

The Instagram account [@sigma.mazino2d](https://www.instagram.com/sigma.mazino2d) is linked to the Page. Reels reach it through Meta's cross-posting from the Page, not through the workflow; there is no Instagram job or token. If a Reel posted by the workflow is not shared automatically, share it from *Publish on Instagram* in the Facebook app.

## Page settings as code

The Page's bio (`about`, at most 101 characters), link (`website`) and contact email (`emails`) live in `channels/facebook.yaml`. The social links (Instagram, TikTok, YouTube) have no API; edit them on Facebook. When the file changes on `main`, `.github/workflows/channel.yml` applies it, changing only the fields that differ. Preview the change with `npm run channel:facebook -- --dry-run`. For this, the `facebook` environment also allows `main` (everything-as-code, `terraform/github`). A Meta app in the new dashboard lists only the permissions added to its use case, so add `pages_manage_engagement` and `pages_manage_metadata` under *Use cases* → *Manage everything on your Page* → *Customize* first.

## Copy

The Reel's description is the YouTube title and description from `<id>.publish.yaml`, plus the disclaimer when the episode has one. Set `facebook.description` there to write it separately. Check it with `npm run publish:facebook -- <id> --dry-run`.

## Rotating the token

The Page token itself never expires, but Meta's *data access* does, 90 days after the sign-in; after that, posting fails until the owner signs in again. The workflow warns two weeks ahead. Run steps 3 to 5 again. Removing the app from the Page (*Settings* → *Business integrations*) or changing the admin's password invalidates the old token.
