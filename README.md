# Sigma Studio

Short explainer videos, written as code.

No timeline editor. No dragging clips around. An episode is a script in Git; a pull request is an edit; a tag is a release.

Watch: [YouTube](https://www.youtube.com/@sigma.mazino2d) · [Facebook](https://www.facebook.com/sigma.mazino2d) · [TikTok](https://www.tiktok.com/@sigma.mazino2d)

---

## How it works

```text
script.yaml → voice → captions → render → release
```

Write the script: scenes, visuals and narration. CI does the rest: it narrates the script with a neural voice, times every word, renders the video, and publishes it. Change one line, and only what depends on it is rebuilt.

---

## What it makes

Vertical, 60–90 second videos for TikTok, YouTube Shorts and Reels, narrated in Vietnamese. One concept per episode.

Every episode is set at **Sigma Bank**, a fictional digital bank with its own customers, data and scammer. A shared world means the same dataset, characters and visuals carry from one episode to the next.

| Series | |
| --- | --- |
| **Data science** | Statistics, machine learning, model evaluation, time series and modern AI, told through the problems a bank actually has: credit scoring, fraud, churn |
| *More to come* | Data engineering, DevOps, cloud, AI engineering |

---

## Stack

| | |
| --- | --- |
| **Remotion** | Videos as React components |
| **Manim** | Math animations, embedded as clips |
| **Google Cloud Text-to-Speech** | Vietnamese narration |
| **Whisper** | Word-level caption timing |
| **GitHub Actions** | Rendering, cached by content hash |
| **GitHub Releases** | One release per episode |

---

## Learn more

- [Pipeline](docs/pipeline.md): how an episode becomes a video, and the decisions behind it
- [Universe](docs/universe.md): Sigma Bank, its rules and its characters
- [Data science roadmap](docs/roadmap/ds.md): every planned episode, in order
- [CI](docs/ci.md): render times and how they stay short
- [YouTube publishing](docs/youtube.md): how episodes reach the channel
- [Facebook publishing](docs/facebook.md): how episodes reach the Page
- [TikTok publishing](docs/tiktok.md): how episodes reach the account

---

## Policies

Episodes are published to the YouTube channel [Sigma Studio (@sigma.mazino2d)](https://www.youtube.com/@sigma.mazino2d) through the YouTube API Services.

- [Privacy policy](docs/privacy.md)
- [Terms of service](docs/terms.md)
