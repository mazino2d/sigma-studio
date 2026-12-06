import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Captions } from "./Captions";
import { findPhrase } from "./lib/text";
import { Mascot, moodForBeat } from "./Mascot";
import type { Format, Timeline, TimelineScene } from "./schema";
import { ShotView } from "./scenes/Shot";
import { box, colors, fontFamily } from "./theme";

export type EpisodeProps = { id: string; format: Format; timeline: Timeline | null };

// Layout, as fractions of the frame. Short-form apps (TikTok, Reels, Shorts)
// cover the top ~8 %, the bottom ~25 % and a column of buttons on the right
// with their own interface, so the stage and captions stay clear of them:
// captions grow upwards from captionsBottom, and the right inset is wider.
const layout = {
  portrait: { header: 0.085, stageTop: 0.19, stageBottom: 0.62, captionsBottom: 0.75, left: 0.03, right: 0.1 },
  landscape: { header: 0.04, stageTop: 0.2, stageBottom: 0.72, captionsBottom: 0.95, left: 0, right: 0 },
};

export const Episode = ({ id, format, timeline }: EpisodeProps) => {
  const { fps, width, height, durationInFrames } = useVideoConfig();
  if (!timeline) return null;

  const l = layout[format];
  // Text scale: 1 at 1080 px on the short side.
  const unit = Math.min(width, height) / 1080;
  const stageUnit = unit * (format === "portrait" ? 1.2 : 1);
  const frames = (ms: number) => Math.round((ms / 1000) * fps);
  const scenes = timeline.scenes;
  const number = Number(id.match(/e(\d+)$/)?.[1] ?? 0);

  return (
    <AbsoluteFill style={{ fontFamily, color: colors.ink, background: colors.paper }}>
      <Backdrop />

      {scenes.map((scene, i) => {
        const from = frames(scene.startMs);
        // Each scene's visuals (and the talking mascot) last until the next scene.
        const until = i + 1 < scenes.length ? frames(scenes[i + 1]!.startMs) : durationInFrames;
        return (
          <Sequence key={scene.id} from={from} durationInFrames={until - from} name={scene.id}>
            <Audio src={staticFile(scene.audio)} />
            {i > 0 && <Audio src={staticFile("sfx/whoosh.wav")} volume={0.35} />}
            {scene.beat === "takeaway" && <Audio src={staticFile("sfx/chime.wav")} volume={0.4} />}

            <AbsoluteFill
              style={{ top: height * l.stageTop, height: height * (l.stageBottom - l.stageTop), bottom: "auto", left: width * l.left, right: width * l.right, width: "auto" }}
            >
              <SceneStage scene={scene} durationInFrames={until - from} unit={stageUnit} />
            </AbsoluteFill>

            <div
              style={{
                position: "absolute",
                top: height * l.header,
                left: width * 0.07,
                right: width * 0.07,
                display: "flex",
                alignItems: "center",
                gap: 26 * unit,
              }}
            >
              <Mascot size={190 * unit} mood={moodForBeat[scene.beat]} audio={scene.audio} />
              <div style={{ fontSize: 44 * unit, fontWeight: 900, letterSpacing: 2 }}>
                SIGMA{" "}
                <span style={{ ...box(unit, 0), background: colors.main, borderRadius: 12 * unit, padding: `0 ${14 * unit}px` }}>BANK</span>
              </div>
              {number > 0 && (
                <div
                  style={{
                    ...box(unit, 8),
                    marginLeft: "auto",
                    background: colors.orange,
                    fontSize: 30 * unit,
                    fontWeight: 900,
                    padding: `${8 * unit}px ${20 * unit}px`,
                    transform: `rotate(${4 + Math.sin(i) * 2}deg)`,
                  }}
                >
                  TẬP {number}
                </div>
              )}
            </div>
          </Sequence>
        );
      })}

      {timeline.burnIn.includes(format) && (
        <div style={{ position: "absolute", bottom: height * (1 - l.captionsBottom), left: width * (l.left + 0.02), right: width * l.right }}>
          <Captions words={scenes.flatMap((s) => s.words)} unit={unit} />
        </div>
      )}
    </AbsoluteFill>
  );
};

// Dotted grid paper, drifting slowly so the frame is never still.
const Backdrop = () => {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();
  const gap = width / 24;
  const dot = gap * 0.06;
  return (
    <AbsoluteFill
      style={{
        backgroundImage: `radial-gradient(${colors.ink}22 ${dot}px, transparent ${dot}px)`,
        backgroundSize: `${gap}px ${gap}px`,
        backgroundPosition: `${(frame * 0.3) % gap}px ${(frame * 0.5) % gap}px`,
      }}
    />
  );
};

// A scene's shots, with an entrance (slide and fade from the right), a slow
// push-in while it plays, and a fade at the end.
const SceneStage = ({ scene, durationInFrames, unit }: { scene: TimelineScene; durationInFrames: number; unit: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 120 } });
  const exit = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const push = interpolate(frame, [0, durationInFrames], [1, 1.05]);

  const frames = (ms: number) => Math.round((ms / 1000) * fps);
  const texts = scene.words.map((w) => w.text);
  // Frame, relative to the scene, at which a phrase of the narration starts.
  const sceneCue = (phrase?: string) => {
    if (!phrase) return undefined;
    const index = findPhrase(texts, phrase);
    return index < 0 ? undefined : frames(scene.words[index]!.startMs - scene.startMs);
  };

  // Shots start at their cue if they have one, otherwise split time by weight.
  const total = scene.shots.reduce((sum, shot) => sum + shot.weight, 0);
  let acc = 0;
  const starts = scene.shots.map((shot) => {
    const byWeight = Math.round((durationInFrames * acc) / total);
    acc += shot.weight;
    return sceneCue(shot.at) ?? byWeight;
  });
  starts[0] = 0;
  for (let i = 1; i < starts.length; i++) starts[i] = Math.max(starts[i]!, starts[i - 1]! + 1);

  return (
    <AbsoluteFill style={{ opacity: Math.min(enter, exit), transform: `translateX(${(1 - enter) * 120}px) scale(${push})` }}>
      {scene.shots.map((shot, i) => {
        const start = starts[i]!;
        const length = (starts[i + 1] ?? durationInFrames) - start;
        // Frame, relative to this shot, at which a phrase of the narration starts.
        const cue = (phrase?: string) => {
          const at = sceneCue(phrase);
          return at === undefined ? undefined : at - start;
        };
        return (
          <Sequence key={i} from={start} durationInFrames={length} layout="none">
            <ShotView shot={shot} durationInFrames={length} unit={unit} cue={cue} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
