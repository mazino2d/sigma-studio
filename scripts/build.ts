// Builds everything an episode's render needs, from its script:
//   episodes/<id>.yaml
//     → narration per scene (Google Cloud Text-to-Speech, Gemini voice, sped up
//       to a short-video pace; cached by content hash)
//     → word timings (whisper.cpp on the narration, cached; text from the script)
//     → public/build/<id>/timeline.json + one .wav per scene (read by the composition)
//     → out/<id>/<id>.srt
//
// Usage: npm run build:episode -- <id>
//
// Auth: Application Default Credentials (google-github-actions/auth in CI), or
// GOOGLE_ACCESS_TOKEN (e.g. `gcloud auth print-access-token`) locally. Requests
// are billed to GCP_PROJECT_ID.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import { GoogleAuth } from "google-auth-library";
import {
  downloadWhisperModel,
  installWhisperCpp,
  toCaptions,
  transcribe,
  type WhisperModel,
} from "@remotion/install-whisper-cpp";
import { captionChunks } from "../src/lib/captions";
import { normalise, stripPunctuation } from "../src/lib/text";
import { episodeSchema, type Episode, type Timeline, type TimelineScene, type Word } from "../src/schema";

// A Gemini voice reads with natural rises and falls; the prompt keeps it to a
// short-video explainer instead of a performance. Gemini speaks a little slowly
// for Shorts, so the audio is sped up (pitch kept) by SPEED.
const VOICE = { languageCode: "vi-VN", name: "Charon", modelName: "gemini-2.5-flash-tts" };
const STYLE =
  "Đọc như một người làm video giải thích kiến thức trên TikTok tiếng Việt đang nói chuyện tự nhiên với người xem. " +
  "Nhịp nhanh, gọn, tự tin, liền mạch, không ngắt quãng dài. Giọng đều đặn, chỉ nhấn nhẹ vào vài từ quan trọng. " +
  "Không diễn kịch, không cường điệu cảm xúc, không lên giọng xuống giọng quá mức.";
const SPEED = 1.18;
const SAMPLE_RATE = 24000;
const SCENE_GAP_MS = 250;
// No spoken word takes this long; one that does is covering for a glitch.
const MAX_WORD_MS = 1500;
const TTS_ATTEMPTS = 3;
const WHISPER_VERSION = "1.7.4";
const WHISPER_MODEL = (process.env.WHISPER_MODEL ?? "small") as WhisperModel;
const PROJECT = process.env.GCP_PROJECT_ID ?? "mazino2d-as-se1-sigma";

const root = process.cwd();
const cacheDir = path.join(root, ".cache");

const sha = (value: unknown) => createHash("sha256").update(JSON.stringify(value)).digest("hex").slice(0, 16);

function findEpisode(id: string): string {
  const file = path.join(root, "episodes", `${id}.yaml`);
  if (!existsSync(file)) {
    const known = readdirSync(path.join(root, "episodes")).filter((f) => f.endsWith(".yaml") && !f.endsWith(".publish.yaml"));
    throw new Error(`No script at ${file} (episodes: ${known.join(", ") || "none"})`);
  }
  return file;
}

// ---------------------------------------------------------------------------
// Text


// Replaces single-word terms with how the voice should say them, keeping the
// punctuation around each word.
function forSpeech(text: string, pronunciations: Record<string, string>): string {
  const lookup = new Map(Object.entries(pronunciations).map(([k, v]) => [normalise(k), v]));
  return text
    .split(/\s+/)
    .map((word) => {
      const core = stripPunctuation(word);
      const spoken = lookup.get(normalise(core));
      return spoken && core ? word.replace(core, spoken) : word;
    })
    .join(" ");
}

// Reads the script's markup: *emphasis* (one or more words) and "|" (end the
// caption here; a scene with no "|" breaks after every sentence). Returns the
// words as shown, without the markup.
function parseNarration(text: string): { text: string; emphasis: boolean; breakAfter: boolean }[] {
  const words: { text: string; emphasis: boolean; breakAfter: boolean }[] = [];
  let open = false;
  for (const token of text.replace(/\s+/g, " ").trim().split(" ")) {
    if (token === "|") {
      if (words.length) words[words.length - 1]!.breakAfter = true;
      continue;
    }
    const starts = token.startsWith("*");
    const ends = /\*[^*\p{L}\p{N}]*$/u.test(token.slice(starts ? 1 : 0));
    words.push({ text: token.replace(/\*/g, ""), emphasis: open || starts, breakAfter: false });
    if (starts) open = true;
    if (ends) open = false;
  }
  // Without any "|", captions break after each sentence.
  if (!text.includes(" | ")) for (const w of words) if (/[.?!]$/.test(w.text)) w.breakAfter = true;
  if (words.length) words[words.length - 1]!.breakAfter = true;
  return words;
}

// ---------------------------------------------------------------------------
// Text-to-Speech

let tokenPromise: Promise<string> | undefined;
function accessToken(): Promise<string> {
  if (process.env.GOOGLE_ACCESS_TOKEN) return Promise.resolve(process.env.GOOGLE_ACCESS_TOKEN);
  tokenPromise ??= new GoogleAuth({ scopes: ["https://www.googleapis.com/auth/cloud-platform"] })
    .getAccessToken()
    .then((token) => {
      if (!token) throw new Error("No Google access token: run google-github-actions/auth or set GOOGLE_ACCESS_TOKEN");
      return token;
    });
  return tokenPromise;
}

// Gemini voices answer 429 or 5xx now and then; those are worth waiting out.
const API_ATTEMPTS = 5;
const API_RETRY_MS = 15000;

async function synthesise(text: string): Promise<string> {
  const request = {
    input: { text, prompt: STYLE },
    voice: VOICE,
    audioConfig: { audioEncoding: "LINEAR16", sampleRateHertz: SAMPLE_RATE },
  };
  const file = path.join(cacheDir, "tts", `${sha({ request, speed: SPEED })}.wav`);
  if (existsSync(file)) return file;

  let audioContent = "";
  for (let attempt = 1; ; attempt++) {
    const response = await fetch("https://texttospeech.googleapis.com/v1/text:synthesize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${await accessToken()}`,
        "x-goog-user-project": PROJECT,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    });
    if (response.ok) {
      ({ audioContent } = (await response.json()) as { audioContent: string });
      break;
    }
    const error = `Text-to-Speech ${response.status}: ${await response.text()}`;
    if ((response.status !== 429 && response.status < 500) || attempt >= API_ATTEMPTS) throw new Error(error);
    console.warn(`${error.slice(0, 200)}; retrying`);
    await new Promise((resolve) => setTimeout(resolve, API_RETRY_MS));
  }
  mkdirSync(path.dirname(file), { recursive: true });
  const raw = `${file}.raw.wav`;
  writeFileSync(raw, Buffer.from(audioContent, "base64"));
  execFileSync("npx", ["remotion", "ffmpeg", "-loglevel", "error", "-y", "-i", raw, "-af", `atempo=${SPEED}`, "-ar", String(SAMPLE_RATE), "-ac", "1", "-c:a", "pcm_s16le", file]);
  unlinkSync(raw);
  return file;
}

// Length of a PCM WAV file, from its fmt and data chunks.
function wavDurationMs(file: string): number {
  const buffer = readFileSync(file);
  let offset = 12;
  let byteRate = 0;
  while (offset + 8 <= buffer.length) {
    const id = buffer.toString("ascii", offset, offset + 4);
    const size = buffer.readUInt32LE(offset + 4);
    if (id === "fmt ") byteRate = buffer.readUInt32LE(offset + 16);
    if (id === "data") return Math.round((size / byteRate) * 1000);
    offset += 8 + size + (size % 2);
  }
  throw new Error(`No data chunk in ${file}`);
}

// ---------------------------------------------------------------------------
// Word timings

async function whisperWords(audio: string): Promise<{ text: string; startMs: number; endMs: number }[]> {
  const audioHash = createHash("sha256").update(readFileSync(audio)).digest("hex").slice(0, 16);
  const cached = path.join(cacheDir, "whisper", `${audioHash}-${WHISPER_MODEL}.json`);
  if (existsSync(cached)) return JSON.parse(readFileSync(cached, "utf8"));

  const whisperPath = path.join(cacheDir, "whisper.cpp");
  await installWhisperCpp({ version: WHISPER_VERSION, to: whisperPath, printOutput: false });
  await downloadWhisperModel({ model: WHISPER_MODEL, folder: whisperPath, printOutput: false });

  // whisper.cpp reads 16 kHz mono WAV only. Remotion ships its own ffmpeg,
  // so no system install is needed.
  const input = path.join(cacheDir, "whisper", `${audioHash}.16k.wav`);
  mkdirSync(path.dirname(input), { recursive: true });
  execFileSync("npx", ["remotion", "ffmpeg", "-loglevel", "error", "-y", "-i", audio, "-ar", "16000", "-ac", "1", input]);

  const output = await transcribe({
    inputPath: input,
    whisperPath,
    whisperCppVersion: WHISPER_VERSION,
    model: WHISPER_MODEL,
    tokenLevelTimestamps: true,
    printOutput: false,
    language: "vi",
    splitOnWord: true,
  });

  // Tokens are pieces of words; a leading space starts a new word.
  const words: { text: string; startMs: number; endMs: number }[] = [];
  for (const caption of toCaptions({ whisperCppOutput: output }).captions) {
    const text = caption.text;
    if (!text.trim() || /^\[.*\]$/.test(text.trim())) continue;
    const last = words[words.length - 1];
    if (last && !text.startsWith(" ")) {
      last.text += text;
      last.endMs = caption.endMs;
    } else {
      words.push({ text: text.trim(), startMs: caption.startMs, endMs: caption.endMs });
    }
  }
  writeFileSync(cached, JSON.stringify(words));
  return words;
}

// Gives every script word a time: words whisper also heard take its timing
// (longest common subsequence on normalised text); the rest are spread over
// the gap between their timed neighbours, by length.
function align(
  script: string[],
  heard: { text: string; startMs: number; endMs: number }[],
  durationMs: number,
): { startMs: number; endMs: number }[] {
  const a = script.map(normalise);
  const b = heard.map((w) => normalise(w.text));
  const lcs = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      lcs[i]![j] = a[i] === b[j] ? lcs[i + 1]![j + 1]! + 1 : Math.max(lcs[i + 1]![j]!, lcs[i]![j + 1]!);

  const times: ({ startMs: number; endMs: number } | null)[] = script.map(() => null);
  for (let i = 0, j = 0; i < a.length && j < b.length; ) {
    if (a[i] === b[j]) {
      times[i] = { startMs: heard[j]!.startMs, endMs: heard[j]!.endMs };
      i++;
      j++;
    } else if (lcs[i + 1]![j]! >= lcs[i]![j + 1]!) i++;
    else j++;
  }

  for (let i = 0; i < times.length; ) {
    if (times[i]) {
      i++;
      continue;
    }
    let end = i;
    while (end < times.length && !times[end]) end++;
    const from = i > 0 ? times[i - 1]!.endMs : 0;
    const to = end < times.length ? times[end]!.startMs : durationMs;
    const lengths = script.slice(i, end).map((w) => w.length);
    const total = lengths.reduce((x, y) => x + y, 0);
    let cursor = from;
    for (let k = i; k < end; k++) {
      const span = ((to - from) * lengths[k - i]!) / total;
      times[k] = { startMs: Math.round(cursor), endMs: Math.round(cursor + span) };
      cursor += span;
    }
    i = end;
  }
  return times as { startMs: number; endMs: number }[];
}

// Share of script words whisper also heard; low values mean timings are mostly
// interpolated (check pronunciations and the whisper model).
function coverage(script: string[], heard: { text: string }[]): number {
  const pool = new Map<string, number>();
  for (const w of heard) pool.set(normalise(w.text), (pool.get(normalise(w.text)) ?? 0) + 1);
  let hit = 0;
  for (const w of script) {
    const n = pool.get(normalise(w)) ?? 0;
    if (n > 0) {
      hit++;
      pool.set(normalise(w), n - 1);
    }
  }
  return hit / script.length;
}

// ---------------------------------------------------------------------------
// Subtitles

function srt(words: Word[]): string {
  const cues = captionChunks(words);

  const stamp = (ms: number) => {
    const pad = (n: number, w = 2) => String(n).padStart(w, "0");
    return `${pad(Math.floor(ms / 3_600_000))}:${pad(Math.floor(ms / 60_000) % 60)}:${pad(Math.floor(ms / 1000) % 60)},${pad(ms % 1000, 3)}`;
  };
  return cues
    .map((c, i) => `${i + 1}\n${stamp(c[0]!.startMs)} --> ${stamp(c[c.length - 1]!.endMs)}\n${c.map((w) => w.text).join(" ")}\n`)
    .join("\n");
}

// ---------------------------------------------------------------------------

async function build(id: string) {
  const episode: Episode = episodeSchema.parse(parse(readFileSync(findEpisode(id), "utf8")));
  if (episode.id !== id) throw new Error(`Script id ${episode.id} does not match ${id}`);
  const pronunciations: Record<string, string> = parse(readFileSync(path.join(root, "pronunciations.yaml"), "utf8")) ?? {};

  const publicDir = path.join(root, "public", "build", id);
  const outDir = path.join(root, "out", id);
  mkdirSync(publicDir, { recursive: true });
  mkdirSync(outDir, { recursive: true });

  const scenes: TimelineScene[] = [];
  let cursor = 0;
  for (const scene of episode.scenes) {
    const parsed = parseNarration(scene.narration);
    const display = parsed.map((w) => w.text);
    const narration = display.join(" ");
    // The voice sometimes babbles a few seconds of nonsense mid-sentence. That
    // shows up as one script word stretched over the babble: synthesise again,
    // and give up after a few tries (rewording the sentence usually helps).
    let audio = "";
    let heard: Awaited<ReturnType<typeof whisperWords>> = [];
    let times: { startMs: number; endMs: number }[] = [];
    for (let attempt = 1; ; attempt++) {
      audio = await synthesise(forSpeech(narration, pronunciations));
      heard = await whisperWords(audio);
      times = align(display, heard, wavDurationMs(audio));
      const glitch = display.findIndex((_, i) => times[i]!.endMs - times[i]!.startMs > MAX_WORD_MS);
      if (glitch < 0) break;
      const where = `${scene.id}: "${display.slice(Math.max(0, glitch - 3), glitch + 1).join(" ")}" lasts ${times[glitch]!.endMs - times[glitch]!.startMs} ms`;
      if (attempt >= TTS_ATTEMPTS) throw new Error(`Text-to-speech glitch in ${where}; reword that sentence.`);
      console.warn(`Text-to-speech glitch in ${where}; synthesising again`);
      unlinkSync(audio);
    }
    // The picture stays `hold` seconds after the voice ends.
    const durationMs = wavDurationMs(audio) + Math.round(scene.hold * 1000);
    copyFileSync(audio, path.join(publicDir, `${scene.id}.wav`));
    const words: Word[] = parsed.map((w, i) => ({ ...w, startMs: cursor + times[i]!.startMs, endMs: cursor + times[i]!.endMs }));

    scenes.push({ id: scene.id, beat: scene.beat, audio: `build/${id}/${scene.id}.wav`, startMs: cursor, durationMs, words, shots: scene.shots, ...(scene.mascot ? { mascot: scene.mascot } : {}) });
    console.log(
      `${scene.id}: ${(durationMs / 1000).toFixed(1)} s, ${display.length} words, ${Math.round(coverage(display, heard) * 100)} % heard by whisper`,
    );
    cursor += durationMs + SCENE_GAP_MS;
  }

  const timeline: Timeline = {
    id,
    title: episode.title,
    disclaimer: episode.disclaimer,
    burnIn: episode.captions.burn_in,
    category: episode.category,
    cover: episode.cover ?? { text: episode.title, characters: [] },
    durationMs: cursor,
    scenes,
  };
  writeFileSync(path.join(publicDir, "timeline.json"), JSON.stringify(timeline, null, 2));
  writeFileSync(path.join(outDir, `${id}.srt`), srt(scenes.flatMap((s) => s.words)));
  console.log(`${id}: ${(cursor / 1000).toFixed(1)} s → public/build/${id}/timeline.json, out/${id}/${id}.srt`);
}

const id = process.argv[2];
if (!id) {
  console.error("Usage: npm run build:episode -- <episode id>");
  process.exit(1);
}
await build(id);
