---
name: pr-open
description: Take local changes in sigma-studio all the way to a GitHub pull request — branch, commit, push, and a PR description that says which episodes, scenes or pipeline parts change and links the preview renders CI attaches. Skips any step already done (existing branch, commits, push, or open PR) and updates an open PR instead of creating a second one. Use whenever the user wants to open, create, write or update a PR, says "tạo PR", "viết PR", "mở PR", "push lên", "commit và tạo PR", "ship this", asks for a PR title or description, or invokes /pr-open. Not for writing the episode (episode) or building scenes and checking renders (render).
---

# Open a PR

Turn the current working state into a reviewable pull request. Merging to
`main` changes what the next release renders, so the PR description says which
episodes are affected and how they look now.

Branch names, commit messages and PR text are in English. Talk to the user in
whatever language they use.

## Accounts

The repo lives under the personal `mazino2d` GitHub account; the machine's
defaults are a work account.

- `gh`: prefix every command with `GH_TOKEN=$(gh auth token --user mazino2d)`.
- git: the remote must be `git@github.com-mazino2d:mazino2d/sigma-studio.git`;
  commits are authored as `Khoi Do <mazino2d@gmail.com>`. Check both with
  `git remote get-url origin` and `git config user.email`, and fix them locally
  before pushing.

## Step 1 — Work out where the user already is

Run these together and decide which steps to skip:

```bash
git status --short
git branch --show-current
git fetch -q origin && git log --oneline origin/main..HEAD
git rev-parse --abbrev-ref --symbolic-full-name @{u} 2>/dev/null
GH_TOKEN=$(gh auth token --user mazino2d) gh pr view --json number,title,url,state 2>/dev/null
```

| State | Action |
| --- | --- |
| On `main` with changes | Create a branch (Step 2) |
| On a feature branch whose PR is open | Keep it if the change belongs there; otherwise ask |
| On a feature branch whose PR is merged or closed | Branch again from `origin/main` and carry the changes over |
| Uncommitted changes | Commit (Step 3); ask if it is unclear which files belong |
| Nothing uncommitted, commits ahead of `origin/main` | Skip commit |
| Branch has upstream and is not ahead of it | Skip push |
| PR already open for the branch | Update it with `gh pr edit` |
| No changes and no commits ahead | Say there is nothing to PR and stop |

Tell the user in one line which steps you skip and why.

## Step 2 — Branch

`<type>/<short-kebab-description>`; put the episode id first when the change is
for one episode: `feat/bayes-fraud-alert-script`,
`fix/bayes-fraud-alert-caption-overflow`, `feat/scene-histogram`, `docs/ideas`.

```bash
git switch -c <type>/<description> origin/main
```

## Step 3 — Commit

- Stage only files that belong to the change; read `git status` first.
- Never commit rendered media (`*.mp4`, `*.webm`, render output folders) or
  credentials (service account keys, `.env`). Renders go to GitHub Releases;
  the repo is public.
- Conventional Commits, imperative, no trailing full stop, summary ≤ 72
  characters: `<type>(<scope>): <summary>`.
  - Types: `feat`, `fix`, `refactor`, `docs`, `chore`, `ci`, `perf`, `test`.
  - Scopes: the episode id (`bayes-fraud-alert`), `scenes`, `pipeline`,
    `ideas`, `ci`, `skills`.
- Show the user a summary of what will be committed (files and what changed)
  and wait for approval before committing.
- Follow the session's attribution instructions for commit trailers.

## Step 4 — Validate

| Changed path | Check |
| --- | --- |
| `episodes/**` | The `episode` skill's review passes; schema validation if `src/` has one |
| `src/**`, scenes | Typecheck and a local preview render of one affected episode (`render check`) |
| `docs/**`, `.claude/**`, `README.md` | None; nothing renders |
| `.github/workflows/**` | Read the workflow end to end |

Don't invent results: if a check can't run locally, say so.

## Step 5 — Write the PR

**Title:** the commit format; with several commits, summarise the whole change.

**Body:** omit any empty section.

```markdown
## Summary
<1–3 sentences: what changes and why.>

## Episodes affected
- `bayes-fraud-alert`: new script / caption fix / re-rendered because <scene> changed

## Changes
- …

## Preview
<Link the preview renders CI attaches to the PR, or "not rendered: docs only".>

## Validation
- [x] …
```

End the body with the session's PR attribution line, if one was given.

## Step 6 — Push and create

```bash
git push -u origin <branch>
GH_TOKEN=$(gh auth token --user mazino2d) gh pr create --base main --title "<title>" --body-file - <<'EOF'
<body>
EOF
```

Give the user the PR URL. CI may take a few minutes to start; don't block on
it.

## Don'ts

- Don't push to `main` or force-push unless the user explicitly asks.
- Don't merge unless the user said so for this work.
- Don't bundle unrelated changes; mention them instead.
