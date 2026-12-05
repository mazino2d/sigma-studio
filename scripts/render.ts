// Builds and renders episodes.
//
// Usage: npm run render -- [<id> ...] [--format portrait|landscape|both] [--preview]
//
//   <id>       episodes to render; all episodes when none are given
//   --format   portrait (default: short-form first), landscape, or both
//   --preview  half resolution and faster encoding, for pull requests
//
// Writes out/<id>/<id>-<format>.mp4 (or -preview.mp4) next to the .srt that
// the build step writes. Auth is the same as for build.ts.
import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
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
      ...(preview ? ["--scale=0.5", "--crf=28", "--x264-preset=veryfast"] : []),
    ]);
    console.log(`${id} ${format}: ${out} in ${((Date.now() - started) / 1000).toFixed(0)} s`);
  }
}
