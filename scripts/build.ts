// Builds everything an episode's render needs, from its script:
//   episodes/<id>.yaml
//     → narration per scene (Google Cloud Text-to-Speech, Gemini voice, or a
//       VieNeu-TTS voice run locally; cached by content hash)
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
import { MUSIC, type MusicTrack } from "../src/music";
import { findPhrase, normalise, stripPunctuation } from "../src/lib/text";
import { episodeSchema, type Episode, type VoiceName, type Timeline, type TimelineScene, type Word } from "../src/schema";

// A Gemini voice reads with natural rises and falls. The prompt sets the
// delivery: a short-video explainer whose pace follows the content (brisk
// through the story, slower on the question, the twist and the point) with
// moderate emphasis, never a performance. No fixed speed-up: the pace is the
// voice's own.
const VOICE = { languageCode: "vi-VN", name: "Charon", modelName: "gemini-2.5-flash-tts" };
// The delivery shared by every voice.
const DELIVERY =
  "Read this in Vietnamese like a creator of short explainer videos on TikTok, telling a story naturally to the viewer. " +
  "The overall pace is fast and energetic, as in a TikTok video, with no long pauses between phrases. " +
  "Within that, let the pace follow the content: rattle through setup and lists; ease off only slightly on a question, the twist or the key line, and stress it. " +
  "Moderate emphasis, confident and engaging. Don't act it out or exaggerate emotions. " +
  "Say English acronyms as English letters, clearly: \"AI\" is always \"ây-ai\", never the Vietnamese word \"ai\". " +
  "Say English words the English way, as a Vietnamese speaker fluent in English would: \"husky\" is \"HUS-kee\", never Vietnamised. " +
  "Keep every Vietnamese tone exact; a wrong tone makes a different word (\"chỗ\" is a place, \"chó\" is a dog). " +
  "Say the last word of every sentence fully and clearly, never clipped or swallowed.";
// Each episode names its voice (`voice` in the script). A voice's prompt never
// changes once a video uses it: the prompt is part of every take's key, so a
// change would synthesise (and bill) every take of those videos again. A new
// prompt is a new entry here, used by new episodes.
const VOICES = {
  // The first prompt, before the narrator was pinned: kept for the videos
  // already made with it.
  charon: { voice: VOICE, prompt: DELIVERY },
  // One Southern (Saigon) male narrator in every scene. Each scene is its own
  // call, so the prompt pins the speaker before the delivery.
  "southern-male": {
    voice: VOICE,
    prompt:
      "You are the one narrator of the whole video: a Vietnamese man in his late twenties from Saigon, speaking with a natural Southern Vietnamese accent (giọng nam miền Nam, Sài Gòn). " +
      "This text is one part of that video; keep exactly the same voice, accent, pitch and energy as in every other part, so the parts sound like one continuous recording. " +
      "Never switch to a Northern or Central accent. " +
      DELIVERY,
  },
  // VieNeu-TTS presets, run on this machine by scripts/vieneu_take.py: free,
  // and they read the inline tags ([cười], [0.5]…). `speed` is the pace an
  // episode gets when it sets none. Hải Đăng (Northern male) is the default
  // voice; at 1.15 it has a TikTok pace (monty-hall-remake: 72 s).
  "vieneu-hai-dang": { preset: "Hải Đăng", speed: 1.15 },
  // Southern male presets.
  "vieneu-thai-son": { preset: "Thái Sơn" },
  "vieneu-duc-tri": { preset: "Đức Trí" },
} satisfies Record<VoiceName, { voice: typeof VOICE; prompt: string } | { preset: string; speed?: number }>;
// The Python with the vieneu package (scripts/vieneu-requirements.txt).
const VIENEU_PYTHON = process.env.VIENEU_PYTHON ?? path.join(process.cwd(), ".venv-vieneu", "bin", "python");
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
// Every narration take is kept in this bucket once made, because the Gemini
// voices give a different take on every call. Only the pull request preview
// (VOICE_TAKES=new) synthesises the takes missing from it and stores them, so
// each take is paid for once; every other build (local, release) only
// downloads, so a released video has the take that was reviewed.
const VOICE_BUCKET = process.env.VOICE_BUCKET ?? `${PROJECT}-voice`;
// VOICE_TAKES=local makes the missing takes on this machine and keeps them only
// in .cache, never reading or writing the bucket: for trying a free (VieNeu)
// voice locally. Gemini takes cost money, so leave it to the PR preview.
const LOCAL_ONLY = process.env.VOICE_TAKES === "local";
const STORED_ONLY = process.env.VOICE_TAKES !== "new" && !LOCAL_ONLY;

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
// An acronym written in capitals (AI, OTP) only matches in capitals, so "AI"
// does not catch the Vietnamese "ai" (who).
function forSpeech(text: string, pronunciations: Record<string, string>): string {
  const isAcronym = (k: string) => /^[A-Z0-9]+$/.test(k);
  const acronyms = new Map(Object.entries(pronunciations).filter(([k]) => isAcronym(k)));
  const lookup = new Map(Object.entries(pronunciations).filter(([k]) => !isAcronym(k)).map(([k, v]) => [normalise(k), v]));
  return text
    .split(/\s+/)
    .map((word) => {
      const core = stripPunctuation(word);
      const spoken = acronyms.get(core) ?? lookup.get(normalise(core));
      return spoken && core ? word.replace(core, spoken) : word;
    })
    .join(" ");
}

// Inline tags in the narration: voice cues ([cười], [thở dài], [hắng giọng],
// [ừm]) and pauses ([0.5] seconds). Only VieNeu voices read them; captions and
// Gemini voices never see them.
const TAG = /\[[^\]]*\]/g;
const withoutTags = (text: string) => text.replace(/\s*\[[^\]]*\]/g, "").replace(/^\s*[,.!?…]\s*/, "");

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

type Take = { file: string; raw: string; key: string; stored: boolean };

async function synthesise(text: string, take: number, voiceName: VoiceName, speed: number): Promise<Take> {
  const spec = VOICES[voiceName];
  const gemini = "voice" in spec;
  const request = gemini
    ? {
        input: { text, prompt: spec.prompt },
        voice: spec.voice,
        audioConfig: { audioEncoding: "LINEAR16", sampleRateHertz: SAMPLE_RATE },
      }
    : { engine: "vieneu", model: "v3turbo", preset: spec.preset, text };
  // Take 1 keeps the key it had before takes were numbered.
  const key = sha(take > 1 ? { request, take } : request);
  const raw = path.join(cacheDir, "tts", `${key}.wav`);
  // The pace is applied after the take is made, so changing it never makes a new take.
  const file = raw.replace(/\.wav$/, speed === 1 ? ".trimmed.wav" : `.x${speed}.trimmed.wav`);
  const finish = (audio: Buffer) => writeFileSync(file, paced(trimSilence(audio), speed));
  const stored = existsSync(`${raw}.stored`);
  // A cached take that was cut off (from before this check) is synthesised again.
  // A release uses only takes from the bucket, never one only cached here.
  const cut = existsSync(raw) && ((gemini && endsMidWord(readFileSync(raw))) || (STORED_ONLY && !stored));
  if (existsSync(file) && !cut) return { file, raw, key, stored };
  if (existsSync(raw) && !cut) {
    finish(readFileSync(raw));
    return { file, raw, key, stored };
  }

  mkdirSync(path.dirname(file), { recursive: true });
  const kept = LOCAL_ONLY ? undefined : await downloadTake(key);
  if (kept) {
    writeFileSync(raw, kept);
    writeFileSync(`${raw}.stored`, "");
    finish(kept);
    return { file, raw, key, stored: true };
  }
  if (STORED_ONLY) {
    throw new Error(`No stored take for "${text.slice(0, 60)}…" (take ${take}): push it to a pull request: only its preview synthesises narration (VOICE_TAKES=new).`);
  }

  let audio: Buffer = Buffer.alloc(0);
  if (!gemini) audio = vieneuSpeech(spec.preset, text, key);
  else {
    for (let attempt = 1; attempt <= TTS_ATTEMPTS; attempt++) {
      audio = await requestSpeech(request);
      if (!endsMidWord(audio)) break;
      console.warn(`Text-to-speech take cut off mid-word ("${text.slice(-30)}"); synthesising again`);
    }
    if (endsMidWord(audio)) throw new Error(`Text-to-speech keeps cutting off "${text.slice(-40)}"; reword the end of that sentence.`);
  }
  writeFileSync(raw, audio);
  finish(audio);
  return { file, raw, key, stored: false };
}

// One take from a VieNeu preset (scripts/vieneu_take.py), as 16-bit mono WAV at
// SAMPLE_RATE like the Gemini takes.
function vieneuSpeech(preset: string, text: string, key: string): Buffer {
  if (!existsSync(VIENEU_PYTHON)) {
    throw new Error(
      `No VieNeu Python at ${VIENEU_PYTHON}: run \`python3.12 -m venv .venv-vieneu && .venv-vieneu/bin/pip install -r scripts/vieneu-requirements.txt\` (or set VIENEU_PYTHON).`,
    );
  }
  const dir = path.join(cacheDir, "tts", "vieneu");
  mkdirSync(dir, { recursive: true });
  const input = path.join(dir, `${key}.txt`);
  const output = path.join(dir, `${key}.48k.wav`);
  writeFileSync(input, text);
  execFileSync(VIENEU_PYTHON, [path.join(root, "scripts", "vieneu_take.py"), preset, input, output], { stdio: ["ignore", "ignore", "inherit"] });
  const converted = path.join(dir, `${key}.wav`);
  execFileSync("npx", ["remotion", "ffmpeg", "-loglevel", "error", "-y", "-i", output, "-ar", String(SAMPLE_RATE), "-ac", "1", "-c:a", "pcm_s16le", converted]);
  const audio = readFileSync(converted);
  for (const f of [input, output, converted]) unlinkSync(f);
  return audio;
}

// Speeds a WAV up or slows it down, keeping the pitch (ffmpeg atempo).
// The pace of a voice when neither the episode nor the scene sets one.
function defaultSpeed(voiceName: VoiceName): number {
  const spec = VOICES[voiceName];
  return "speed" in spec ? spec.speed : 1;
}

function paced(wav: Buffer, speed: number): Buffer {
  if (speed === 1) return wav;
  const dir = path.join(cacheDir, "tts");
  const input = path.join(dir, `pace-${process.pid}.in.wav`);
  const output = path.join(dir, `pace-${process.pid}.out.wav`);
  writeFileSync(input, wav);
  execFileSync("npx", ["remotion", "ffmpeg", "-loglevel", "error", "-y", "-i", input, "-af", `atempo=${speed}`, "-c:a", "pcm_s16le", output]);
  const result = readFileSync(output);
  unlinkSync(input);
  unlinkSync(output);
  return result;
}

const voiceObject = (key: string) => `tts/${key}.wav`;

async function downloadTake(key: string): Promise<Buffer | undefined> {
  const response = await fetch(
    `https://storage.googleapis.com/storage/v1/b/${VOICE_BUCKET}/o/${encodeURIComponent(voiceObject(key))}?alt=media`,
    { headers: { Authorization: `Bearer ${await accessToken()}` } },
  );
  if (response.status === 404) return undefined;
  if (!response.ok) throw new Error(`Voice bucket ${VOICE_BUCKET}: ${response.status} ${(await response.text()).slice(0, 200)}`);
  return Buffer.from(await response.arrayBuffer());
}

// Keeps an accepted take. A take already in the bucket is never replaced
// (ifGenerationMatch=0; CI may not overwrite either).
async function storeTake(take: Take): Promise<void> {
  if (take.stored || LOCAL_ONLY) return;
  const response = await fetch(
    `https://storage.googleapis.com/upload/storage/v1/b/${VOICE_BUCKET}/o?uploadType=media&ifGenerationMatch=0&name=${encodeURIComponent(voiceObject(take.key))}`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${await accessToken()}`, "Content-Type": "audio/wav" },
      body: readFileSync(take.raw),
    },
  );
  if (!response.ok && response.status !== 412) {
    throw new Error(`Voice bucket ${VOICE_BUCKET}: ${response.status} ${(await response.text()).slice(0, 200)}`);
  }
  writeFileSync(`${take.raw}.stored`, "");
}

// Gemini sometimes stops a take in the middle of its last word: the audio
// ends while still loud instead of fading to silence.
function endsMidWord(wav: Buffer): boolean {
  const tail = Math.round(SAMPLE_RATE / 100);
  let peak = 0;
  for (let i = Math.max(44, wav.length - tail * 2); i + 1 < wav.length; i += 2) peak = Math.max(peak, Math.abs(wav.readInt16LE(i)));
  return peak > 1000;
}

async function requestSpeech(request: object): Promise<Buffer> {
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
  return Buffer.from(audioContent, "base64");
}

// Gemini voices sometimes leave seconds of silence before or after the words.
// Cuts a 16-bit PCM WAV down to its sound, keeping a short breath either side.
function trimSilence(wav: Buffer, keepBeforeMs = 80, keepAfterMs = 200): Buffer {
  let offset = 12;
  let channels = 1;
  let rate = SAMPLE_RATE;
  while (offset + 8 <= wav.length) {
    const id = wav.toString("ascii", offset, offset + 4);
    const size = wav.readUInt32LE(offset + 4);
    if (id === "fmt ") {
      channels = wav.readUInt16LE(offset + 10);
      rate = wav.readUInt32LE(offset + 12);
    }
    if (id === "data") {
      const start = offset + 8;
      const frameBytes = 2 * channels;
      const frames = Math.floor(Math.min(size, wav.length - start) / frameBytes);
      // Loud enough to be speech: about -40 dBFS, over a 10 ms window.
      const window = Math.round(rate / 100);
      const loud = (f: number) => {
        let peak = 0;
        for (let i = f; i < Math.min(frames, f + window); i++) peak = Math.max(peak, Math.abs(wav.readInt16LE(start + i * frameBytes)));
        return peak > 330;
      };
      let first = 0;
      while (first < frames && !loud(first)) first += window;
      let last = frames - window;
      while (last > first && !loud(last)) last -= window;
      if (first >= frames) return wav;
      const from = Math.max(0, first - Math.round((keepBeforeMs / 1000) * rate));
      const to = Math.min(frames, last + window + Math.round((keepAfterMs / 1000) * rate));
      const data = wav.subarray(start + from * frameBytes, start + to * frameBytes);
      const head = Buffer.from(wav.subarray(0, start));
      head.writeUInt32LE(data.length, offset + 4);
      head.writeUInt32LE(head.length - 8 + data.length, 4);
      return Buffer.concat([head, data]);
    }
    offset += 8 + size + (size % 2);
  }
  return wav;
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
// Music

// The bed an episode uses (src/music.ts): downloaded from the FreePD mirror
// once, checked, trimmed to 100 s (it loops; videos are shorter) and levelled,
// then cached. Remotion's bundled ffmpeg has no afade, so the cut is plain.
async function musicBed(track: MusicTrack): Promise<string> {
  const { source, sha256, start } = MUSIC[track];
  const file = path.join(cacheDir, "music", `${track}-${sha256.slice(0, 12)}.mp3`);
  if (existsSync(file)) return file;
  const response = await fetch(`https://archive.org/download/freepd/${encodeURIComponent(source).replace(/%2F/g, "/")}.mp3`);
  if (!response.ok) throw new Error(`Music ${track} (${source}): ${response.status}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  const got = createHash("sha256").update(bytes).digest("hex");
  if (got !== sha256) throw new Error(`Music ${track} (${source}): sha256 ${got}, expected ${sha256}`);
  mkdirSync(path.dirname(file), { recursive: true });
  const raw = `${file}.src.mp3`;
  writeFileSync(raw, bytes);
  execFileSync("npx", ["remotion", "ffmpeg", "-loglevel", "error", "-y", "-ss", String(start), "-i", raw, "-t", "100", "-af", "loudnorm=I=-16:TP=-1.5", "-ac", "2", "-ar", "44100", "-b:a", "128k", file]);
  unlinkSync(raw);
  return file;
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

  if (episode.music?.drop && !episode.scenes.some((s) => s.id === episode.music!.drop)) {
    throw new Error(`music.drop: no scene ${episode.music.drop}`);
  }

  const publicDir = path.join(root, "public", "build", id);
  const outDir = path.join(root, "out", id);
  mkdirSync(publicDir, { recursive: true });
  mkdirSync(outDir, { recursive: true });

  const scenes: TimelineScene[] = [];
  let cursor = 0;
  for (const scene of episode.scenes) {
    const tags = scene.narration.match(TAG) ?? [];
    if (tags.length && !("preset" in VOICES[episode.voice])) {
      throw new Error(`${scene.id}: ${tags.join(" ")}: inline tags need a vieneu-* voice`);
    }
    const parsed = parseNarration(withoutTags(scene.narration));
    const display = parsed.map((w) => w.text);
    for (const cue of scene.sfx ?? []) {
      if (findPhrase(display, cue.at) < 0) throw new Error(`${scene.id}: sfx ${cue.sound} at "${cue.at}" is not in the narration`);
    }
    // What the voice reads: the narration without the caption markup, tags
    // kept. Without tags it is exactly the caption words, as before tags
    // existed, so the stored takes keep their keys.
    const narration = tags.length
      ? scene.narration.replace(/(^|\s)\|(?=\s|$)/g, " ").replace(/\*/g, "").replace(/\s+/g, " ").trim()
      : display.join(" ");
    // The voice sometimes babbles a few seconds of nonsense mid-sentence. That
    // shows up as one script word stretched over the babble: synthesise again,
    // and give up after a few tries (rewording the sentence usually helps).
    let take: Take | undefined;
    let audio = "";
    let heard: Awaited<ReturnType<typeof whisperWords>> = [];
    let times: { startMs: number; endMs: number }[] = [];
    for (let attempt = 1; ; attempt++) {
      take = await synthesise(forSpeech(narration, pronunciations), scene.take, episode.voice, scene.speed ?? episode.speed ?? defaultSpeed(episode.voice));
      audio = take.file;
      heard = await whisperWords(audio);
      times = align(display, heard, wavDurationMs(audio));
      const glitch = display.findIndex((_, i) => times[i]!.endMs - times[i]!.startMs > MAX_WORD_MS);
      // Gemini now and then says a line, or its end, twice: whisper hears more
      // words than the script has. Whisper itself splits a few words (Sigma is
      // heard as two), so a small surplus is allowed.
      const repeated = heard.length > display.length + Math.max(3, Math.round(display.length * 0.1));
      if (glitch < 0 && !repeated) break;
      const where = repeated
        ? `${scene.id}: whisper heard ${heard.length} words for ${display.length} (read twice?)`
        : `${scene.id}: "${display.slice(Math.max(0, glitch - 3), glitch + 1).join(" ")}" lasts ${times[glitch]!.endMs - times[glitch]!.startMs} ms`;
      if (take.stored) throw new Error(`Text-to-speech glitch in the stored take of ${where}; raise the scene's take to make a new one.`);
      if (attempt >= TTS_ATTEMPTS) throw new Error(`Text-to-speech glitch in ${where}; reword that sentence.`);
      console.warn(`Text-to-speech glitch in ${where}; synthesising again`);
      unlinkSync(audio);
      unlinkSync(take.raw); // so the next try is a new one
    }
    await storeTake(take!);
    // The picture stays `hold` seconds after the voice ends.
    const durationMs = wavDurationMs(audio) + Math.round(scene.hold * 1000);
    copyFileSync(audio, path.join(publicDir, `${scene.id}.wav`));
    const words: Word[] = parsed.map((w, i) => ({ ...w, startMs: cursor + times[i]!.startMs, endMs: cursor + times[i]!.endMs }));

    scenes.push({ id: scene.id, beat: scene.beat, audio: `build/${id}/${scene.id}.wav`, startMs: cursor, durationMs, words, shots: scene.shots, ...(scene.mascot ? { mascot: scene.mascot } : {}), ...(scene.sfx ? { sfx: scene.sfx } : {}) });
    console.log(
      `${scene.id}: ${(durationMs / 1000).toFixed(1)} s, ${display.length} words, ${Math.round(coverage(display, heard) * 100)} % heard by whisper`,
    );
    cursor += durationMs + SCENE_GAP_MS;
  }

  if (episode.music) copyFileSync(await musicBed(episode.music.track), path.join(publicDir, "music.mp3"));

  const timeline: Timeline = {
    id,
    title: episode.title,
    disclaimer: episode.disclaimer,
    burnIn: episode.captions.burn_in,
    category: episode.category,
    cover: episode.cover ?? { text: episode.title, characters: [] },
    ...(episode.music ? { music: episode.music } : {}),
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
