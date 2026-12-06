// Builds and renders episodes.
//
// Usage: npm run render -- [<id> ...] [--format portrait|landscape|both] [--preview]
//
//   <id>       episodes to render; all episodes when none are given
//   --format   portrait (default: short-form first), landscape, or both
//   --preview  half resolution and faster encoding, for pull requests
//
// Writes out/<id>/<id>-<format>.mp4 (or -preview.mp4) and the cover,
// out/<id>/<id>-cover.jpg, next to the .srt that the build step writes. Auth
// is the same as for build.ts.
import { execFileSync, spawnSync } from "node:child_process";
import { readdirSync, renameSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const args = process.argv.slice(2);
const preview = args.includes("--preview");
const formatArg = args.includes("--format") ? args[args.indexOf("--format") + 1] : "portrait";
const formats = formatArg === "both" ? ["portrait", "landscape"] : [formatArg!];
if (!formats.every((f) => f === "portrait" || f === "landscape")) {
  console.error(`Unknown --format ${formatArg}: use portrait, landscape or both`);
  process.exit(1);
}

const allEpisodes = () =>
  readdirSync(path.join(root, "episodes"), { recursive: true, encoding: "utf8" })
    .filter((f) => /^[a-z]+-s\d{2}e\d{2}\.yaml$/.test(path.basename(f)))
    .map((f) => path.basename(f, ".yaml"))
    .sort();
const ids = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--format");
const episodes = ids.length ? ids : allEpisodes();

const run = (command: string, commandArgs: string[]) =>
  execFileSync(command, commandArgs, { cwd: root, stdio: "inherit" });

// Short-form apps play at about -14 LUFS and do not turn quiet videos up, so
// the mix is normalised to that, in two passes (measure, then apply; loudnorm
// limits peaks itself when a plain gain would clip).
// Remotion's bundled ffmpeg is used, so CI needs no ffmpeg of its own.
const LOUDNESS = "I=-14:TP=-1.5:LRA=11";
const normaliseLoudness = (file: string) => {
  const measure = spawnSync("npx", ["remotion", "ffmpeg", "-hide_banner", "-i", file, "-vn", "-af", `loudnorm=${LOUDNESS}:print_format=json`, "-f", "null", "-"], {
    cwd: root,
    encoding: "utf8",
  });
  const json = /\{[^{}]*"input_i"[^{}]*\}/.exec(measure.stderr)?.[0];
  if (!json) throw new Error(`Could not measure the loudness of ${file}:\n${measure.stderr.slice(-2000)}`);
  const m = JSON.parse(json) as Record<string, string>;
  const measured = `measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}`;
  const tmp = file.replace(/\.mp4$/, ".loud.mp4");
  run("npx", [
    "remotion", "ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", file,
    "-af", `loudnorm=${LOUDNESS}:${measured}:linear=true`,
    "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-ar", "48000", "-movflags", "+faststart", tmp,
  ]);
  renameSync(path.join(root, tmp), path.join(root, file));
  console.log(`${file}: loudness ${m.input_i} → -14 LUFS`);
};

for (const id of episodes) {
  run("npx", ["tsx", "scripts/build.ts", id]);
  for (const format of formats) {
    const out = `out/${id}/${id}-${format}${preview ? "-preview" : ""}.mp4`;
    const started = Date.now();
    run("npx", [
      "remotion",
      "render",
      `${id}-${format}`,
      out,
      "--log=error",
      // Platforms re-encode every upload; a generous bitrate (YouTube's
      // recommendation for 1080p) keeps text and lines sharp after that.
      ...(preview ? ["--scale=0.5", "--crf=28", "--x264-preset=veryfast"] : ["--video-bitrate=8M"]),
    ]);
    normaliseLoudness(out);
    console.log(`${id} ${format}: ${out} in ${((Date.now() - started) / 1000).toFixed(0)} s`);
  }
  run("npx", ["remotion", "still", `${id}-cover`, `out/${id}/${id}-cover.jpg`, "--image-format=jpeg", "--jpeg-quality=90", "--log=error"]);
  console.log(`${id} cover: out/${id}/${id}-cover.jpg`);
}
