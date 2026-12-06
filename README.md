# Sigma Studio

Short explainer videos, written as code.

An episode is a YAML script in Git. A pull request is an edit, and a tag is a release. There is no timeline editor.

Watch: [YouTube](https://www.youtube.com/@sigma.mazino2d) · [Facebook](https://www.facebook.com/sigma.mazino2d) · [TikTok](https://www.tiktok.com/@sigma.mazino2d) · [Instagram](https://www.instagram.com/sigma.mazino2d)

## How it works

```text
script.yaml → voice → captions → render → release → YouTube, Facebook, TikTok
```

You write the scenes, visuals and narration. CI does the rest:

- narrates the script with a neural voice,
- times every word,
- renders the video,
- posts it.

Each step is cached by content hash, so changing one line rebuilds only what depends on it.

## What it makes

Each episode is a vertical video of about a minute, narrated in Vietnamese and covering one idea.

Every episode is set at **Sigma Bank**, a fictional digital bank. Its customers, data and visuals carry over from one episode to the next.

| Series | |
| --- | --- |
| **Data science** | Statistics, machine learning and AI, told through the problems a bank has: credit scoring, fraud, churn |

## Stack

| | |
| --- | --- |
| **Remotion** | Videos as React components |
| **Google Cloud Text-to-Speech** | Vietnamese narration |
| **whisper.cpp** | Word-level caption timing |
| **GitHub Actions** | Previews on pull requests, releases on tags |
| **GitHub Releases** | One release per episode |

## Docs

- [Pipeline](docs/pipeline.md): running it locally, and how a script becomes a video
- [CI](docs/ci.md): the workflows and render times
- [Universe](docs/universe.md): Sigma Bank, its rules and its characters
- [Data science roadmap](docs/roadmap/ds.md): every planned episode, in order
- Publishing setup: [YouTube](docs/youtube.md), [Facebook](docs/facebook.md), [TikTok](docs/tiktok.md)
- [Privacy policy](docs/privacy.md) and [terms of service](docs/terms.md)
