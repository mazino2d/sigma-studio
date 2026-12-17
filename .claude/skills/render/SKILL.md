---
name: render
description: Everything about how a Sigma Studio episode looks and renders — build and render an episode (narration, word timings, Remotion video, .srt), check the result frame by frame, fix mispronunciations and text-to-speech glitches, and build what scripts need that doesn't exist yet (shot types, animated icons, characters, mascot moods, theme). Use when the user says "render", "render lại", "xuất video", "xem thử", "preview", "đọc sai", "âm lạ", "thêm hình", "vẽ thêm", "đổi theme", "cảnh mới", names an episode id to render, or invokes /render. Not for what an episode says (episode) or for opening the PR (pr-open).
argument-hint: "[<id>] [--preview]"
---

# Render an episode

The episode skill owns what an episode says; this one owns how it looks and
sounds. Read `docs/pipeline.md` first: it has the commands, the script markup
and the look. `src/schema.ts` is the reference for what a script can ask for.

Talk to the user in whatever language they use; code, comments and docs are in
English.

## Render

```bash
export GOOGLE_ACCESS_TOKEN=$(CLOUDSDK_PYTHON=python3.12 gcloud auth print-access-token)
npm run render -- <id>              # 1080p → out/<id>/<id>-portrait.mp4 + .srt
npm run render -- <id> --preview    # half resolution, for a quick look
```

The token reads the narration takes from the voice bucket; a local build never
synthesises. A scene whose narration is new or changed has no take until its
PR preview makes one, so push the script to the PR first, then build locally
(or use the preview CI attaches). Everything else is cached in `.cache/` by
content hash. Report the build log: per-scene duration and how
much of each scene whisper heard (below ~70 % usually means a pronunciation
problem).

## Check it

You can't watch a video, so look at frames. Before telling the user a render
is ready:

1. Render stills at the moments that matter: each scene start, each cue
   (`at`), the last second. Find frames from `public/build/<id>/timeline.json`
   (word `startMs` × 30 / 1000):
   `npx remotion still <id>-portrait <png> --frame=<n> --scale=0.4`.
   Stitch them with `ffmpeg -filter_complex hstack` and read the image.
2. Check: nothing overlaps or leaves the frame; text stays between 10 % and
   80 % of the height (app overlays cover the rest); every shot is on screen
   long enough to read; captions break between ideas; emphasis is on the point.
3. Listen by proxy: read whisper's words for each scene from `.cache/whisper/`.
   Nonsense words mean the voice glitched; a term heard wrongly means a
   pronunciation is missing.
4. Send the user a 720p preview to watch on their phone, and say what you
   could not check (timing feel, mouth sync, music).

## Voice

Two engines, picked by the script's `voice`:

- **VieNeu-TTS** (`vieneu-hai-dang`, the voice of every new video, at speed
  1.15 unless set; `vieneu-thai-son`, `vieneu-duc-tri`): open-source v3 Turbo
  presets run on the build machine by `scripts/vieneu_take.py` (CPU, ONNX;
  about 10 s per 30 s of speech on an M1). Free, so it can be built locally:
  set up once with `python3.12 -m venv .venv-vieneu &&
  .venv-vieneu/bin/pip install -r scripts/vieneu-requirements.txt`, then
  `VOICE_TAKES=local npm run render -- <id>` makes the missing takes and keeps
  them only in `.cache` (the bucket is neither read nor written). The PR
  preview still stores the takes it makes, so the release uses the reviewed
  take. It reads `[cười]`, `[thở dài]`, `[hắng giọng]` and `[ừm]` as sounds;
  pauses (`[0.5]`) are cut in by the script, since the open model reads a
  number aloud; any other tag stops the build. Captions drop the tags. Tested
  on monty-hall-remake: whisper hears 70–100 % of the words, and `[ừm]` comes
  out as a short "ừ/hừm" sound.
- **Gemini** (`southern-male`, `charon`): only the videos already made with
  them, below.

`speed` (a scene's own, else the episode's, else the voice's default in
`VOICES`: 1.15 for `vieneu-hai-dang`, 1 for the rest) changes the pace after
the take is made (ffmpeg `atempo`, pitch kept), so changing it never makes a
new take; the sped-up file is `.cache/tts/<key>.x<speed>.trimmed.wav`.

### Gemini (old videos)

The videos made before VieNeu use Google Cloud Text-to-Speech with a Gemini
voice (`gemini-2.5-flash-tts`, `Charon`), set in `scripts/build.ts`:

- **Voice is generated only in a pull request.** Every Gemini call costs
  money, so only the PR preview (`VOICE_TAKES=new` in `preview.yml`)
  synthesises narration; local builds and releases only download stored
  takes and fail on a missing one. Never set `VOICE_TAKES=new` locally and
  never call Text-to-Speech by hand to try a line: change the script, push
  to the PR, and review the preview CI attaches. Batch script edits into one
  push so each scene is synthesised once, not once per tweak.
- **One Southern male voice for the whole video.** The `southern-male`
  voice (monty-hall-doors) pins the speaker: each scene is
  its own call, so its prompt starts by pinning the speaker, one man in his
  late twenties from Saigon with a natural Southern accent, the same voice,
  accent, pitch and energy in every part. When reviewing a preview, listen
  for a scene whose accent or pitch drifts (Northern tones, a different
  "person"): raise that scene's `take` in the PR rather than editing a prompt.
- **Old videos keep their voice.** The prompt is part of every take's key, so
  editing a voice's prompt would synthesise every video using it again. A
  voice in `VOICES` (`scripts/build.ts`) is therefore frozen once used; a new
  prompt is a new entry, and new episodes opt in. Videos made before the
  Southern narrator have `voice: charon`; never move them to another voice
  unless the user asks.

- `DELIVERY` is the prompt part that sets the delivery: a natural short-video
  explainer, fast overall, whose pace follows the content (rattling through
  the story, easing off only slightly on the question, the twist and the
  point), moderate emphasis, no acting. It must ask for a fast overall pace:
  told only to "slow down on the key point", Gemini read whole videos at about
  3 syllables per second. Strong emotion prompts made it sound over-acted, so
  change it only with the user listening, and keep feeling in the script's
  wording instead.
- No speed-up for Gemini: a constant `atempo` made its takes uniformly fast
  and stiff, since its own pace already varies. If such an episode runs long,
  cut words. (VieNeu reads at an even pace, so its 1.15 sounds natural.)
- Every take is kept in the `mazino2d-as-se1-sigma-voice` bucket once
  accepted (`docs/ci.md#narration-takes`): the PR preview creates the
  missing ones, every other build only downloads them, so the released voice
  is the one reviewed. A local build needs the user's gcloud token to read
  the bucket. To replace a bad take, raise the scene's `take` (`take: 2`) in
  the PR; stored takes are never overwritten.
- `DELIVERY` (the shared pace and pronunciation part) is also the whole
  `charon` prompt, so it is frozen too.
- Gemini leaves silence around the words, sometimes seconds of it: the build
  trims each take to its sound (keeping 80 ms before and 200 ms after) into a
  `.trimmed.wav` next to the raw take in `.cache/tts`.
- Gemini sometimes stops a take in the middle of its last word (the audio
  ends while still loud; it sounded like "tuyết" was swallowed). The build
  checks the last 10 ms of every take and synthesises a cut one again.
- Gemini sometimes reads a line, or just its end, twice. The build catches it
  (whisper hears more than a few words beyond the script) and synthesises
  again, like a babble.
- The Gemini voices run on Vertex AI: `aiplatform.googleapis.com` must be
  enabled on `mazino2d-as-se1-sigma` (everything-as-code) and the caller needs
  Vertex AI User. A build locally uses `GOOGLE_ACCESS_TOKEN`.
- It is billed (about 1–2 US cents per minute of audio, no free tier) under a
  small monthly budget with a kill switch: rebuild a scene when it needs it,
  don't loop rebuilds to fish for a better take.
- Gemini may now and then skip or change a word. Whisper's coverage per scene
  (printed by the build) shows it; below ~80 %, read whisper's words for that
  scene.

## Music and sound effects

- **Music beds** are listed in `src/music.ts` by mood (`curious`, `playful`,
  `tense`, `story`, `news`): the source path on the FreePD mirror
  (archive.org/details/freepd; freepd.com closed), its sha256 and `start` to
  skip a slow intro. Only CC0 tracks. The audio is never committed: the build
  downloads the one an episode uses, checks the hash, trims it to 100 s
  (Remotion's bundled ffmpeg has no `afade`) and levels it into `.cache/music` (cached in CI with the rest of
  `.cache`) and copies it to `public/build/<id>/music.mp3`. To add a track,
  pick it from the mirror, send the user a 15 s clip, and add its path and
  sha256 to `src/music.ts` once they like it.
- **Mixing** (`MusicBed` in `src/Episode.tsx`): the bed loops under the whole
  video at `music.volume` (0.12) while words are spoken and about 1.8× that in
  pauses, gliding over a third of a second; it fades in over 0.8 s and out
  over 1.5 s; at `music.drop` it cuts out for 1.2 s and comes back. The final
  mix is then normalised to −14 LUFS by `scripts/render.ts`, so check that the
  voice still sits clearly on top: if whisper's coverage drops or the voice
  sounds buried, lower `volume`.
- **Sound effects** are synthesised by `scripts/sfx.sh` (no third-party
  audio). Shots play theirs on entry, scene changes whoosh, Sigma's moods
  boing/ding/laugh; a scene's `sfx` cues more on a phrase (`riser` is timed
  to end on it). The build fails on a cue whose phrase is not in the
  narration. To add a sound, add a `gen` line to `scripts/sfx.sh`, run it,
  and add the name to `SOUNDS` in `src/schema.ts`.
- When you listen by proxy, also check the mix: music level under the voice,
  the drop on the twist, effects not covering a word.

## Fix sound

- **Mispronounced term**: add it to `pronunciations.yaml` (as written → how a
  Vietnamese reader would spell the sound). English words a Vietnamese viewer
  knows in English (husky) are better left as written and covered by the voice prompt:
  a respelling such as "hớt ki" came out as "hớt cây". A wrong tone on a
  Vietnamese word ("chỗ" heard as "chó") is a voice prompt issue too (a fix there is a new `VOICES` entry: used ones are frozen). Rebuild and confirm with whisper.
  A key in capitals (`AI`, `OTP`) matches only in capitals; any other key
  matches regardless of case, so never add a lower-case key that is also a
  Vietnamese word (`ai`, `model` is fine).
- **Glitch** (babble, strange sounds): the build retries and then fails with
  the sentence. Reword it (avoid repeating the same word across a comma) and
  propose the new wording to the user; narration is the episode skill's
  territory, so don't change meaning.

## Build what's missing

Keep the look consistent with `src/theme.ts`: ink borders (`box()`), hard
shadows, warm paper, yellow main colour, orange and sky as accents, Be Vietnam
Pro 800–900.

- **Shot types** live in `src/scenes/Shot.tsx` and the union in
  `src/schema.ts`. Every element enters with motion (`usePop`), on a cue when
  it has one, with a sound effect from `public/sfx/` (generated by
  `scripts/sfx.sh`, no third-party audio).
- **Icons** live in `src/Icons.tsx`: flat SVG on a 100×100 viewBox, ink
  outlines, animated from `t` (frames since the icon appeared) with
  `spring`/`interpolate`. One small story per icon (a needle swings, a hook
  drops, a dart hits), finished within about a second.
- **Characters** live in `src/Characters.tsx`, one per character in
  `docs/cast.md`, each on its own colour.
- **Sigma** (`src/Mascot.tsx`) is the Σ glyph with eyes and a mouth; moods
  follow the beat.

Before building something visual that is new, mock it up as a still (HTML or a
Remotion still) and show the user; build it once they agree.

## Don'ts

- Don't change narration or on-screen wording without the user's agreement.
- Don't add fonts, music or images you can't show a licence for; music is
  CC0 only.
- Don't commit without showing the user a summary first; use `pr-open` for
  the PR.
