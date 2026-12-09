import { useMemo } from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Captions } from "./Captions";
import { findPhrase } from "./lib/text";
import { Mascot, moodForBeat } from "./Mascot";
import { CATEGORIES, type Format, type Mood, type Timeline, type TimelineScene } from "./schema";
import { Sfx, ShotView } from "./scenes/Shot";
import { box, colors, fontFamily } from "./theme";

export type EpisodeProps = { id: string; format: Format; timeline: Timeline | null };

// Layout, as fractions of the frame. Short-form apps (Shorts, Reels)
// cover the top ~8 %, the bottom ~25 % and a column of buttons on the right
// with their own interface, so the stage and captions stay clear of them:
// captions grow upwards from captionsBottom, and the right inset is wider.
const layout = {
  portrait: { header: 0.085, stageTop: 0.19, stageBottom: 0.62, captionsBottom: 0.75, left: 0.03, right: 0.1 },
  landscape: { header: 0.04, stageTop: 0.2, stageBottom: 0.72, captionsBottom: 0.95, left: 0, right: 0 },
};

export const Episode = ({ format, timeline }: EpisodeProps) => {
  const { fps, width, height, durationInFrames } = useVideoConfig();
  if (!timeline) return null;

  const l = layout[format];
  // Text scale: 1 at 1080 px on the short side.
  const unit = Math.min(width, height) / 1080;
  const stageUnit = unit * (format === "portrait" ? 1.2 : 1);
  const frames = (ms: number) => Math.round((ms / 1000) * fps);
  const scenes = timeline.scenes;

  return (
    <AbsoluteFill style={{ fontFamily, color: colors.ink, background: colors.paper }}>
      <Backdrop />
      {timeline.music && <MusicBed timeline={timeline} />}

      {scenes.map((scene, i) => {
        const from = frames(scene.startMs);
        // Each scene's visuals (and the talking mascot) last until the next scene.
        const until = i + 1 < scenes.length ? frames(scenes[i + 1]!.startMs) : durationInFrames;
        return (
          <Sequence key={scene.id} from={from} durationInFrames={until - from} name={scene.id}>
            <Audio src={staticFile(scene.audio)} />
            {i > 0 && <Audio src={staticFile("sfx/whoosh.wav")} volume={0.35} />}
            {i === scenes.length - 1 && <Audio src={staticFile("sfx/chime.wav")} volume={0.4} />}
            <SceneSfx scene={scene} />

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
              <SceneMascot scene={scene} size={190 * unit} />
              <div style={{ fontSize: 44 * unit, fontWeight: 900, letterSpacing: 2 }}>
                SIGMA{" "}
                <span style={{ ...box(unit, 0), background: colors.main, borderRadius: 12 * unit, padding: `0 ${14 * unit}px` }}>STUDIO</span>
              </div>
              {/* the subject, not a number: videos stand alone */}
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
                {CATEGORIES[timeline.category].name}
              </div>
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

// The music bed: looped under the whole video, quiet under the voice and a
// little louder in the gaps (ducking), faded in and out. At `drop` it cuts out
// for a beat of silence before the twist, then comes back.
const MusicBed = ({ timeline }: { timeline: Timeline }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const music = timeline.music!;
  const volumes = useMemo(() => {
    const speaking = new Uint8Array(durationInFrames);
    for (const w of timeline.scenes.flatMap((s) => s.words)) {
      const from = Math.max(0, Math.floor((w.startMs / 1000) * fps));
      const to = Math.min(durationInFrames, Math.ceil((w.endMs / 1000) * fps));
      speaking.fill(1, from, to);
    }
    const drop = timeline.scenes.find((s) => s.id === music.drop);
    const dropAt = drop ? Math.round((drop.startMs / 1000) * fps) : -1;
    const out = new Float32Array(durationInFrames);
    let level = 1;
    for (let f = 0; f < durationInFrames; f++) {
      // Glide towards the target: about a third of a second either way.
      level += ((speaking[f] ? 1 : 1.8) - level) * 0.12;
      const fade = Math.min(1, f / (fps * 0.8), (durationInFrames - f) / (fps * 1.5));
      const cut = dropAt < 0 ? 1 : interpolate(f, [dropAt - 4, dropAt, dropAt + fps * 1.2, dropAt + fps * 2], [1, 0, 0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      out[f] = music.volume * level * Math.max(0, fade) * cut;
    }
    return out;
  }, [timeline, durationInFrames, fps, music]);
  return <Audio src={staticFile(`build/${timeline.id}/music.mp3`)} loop volume={(f) => volumes[f] ?? 0} />;
};

// Sounds a scene cues by hand (`sfx`): on the phrase, except a riser, which
// builds up to it and ends there.
const SceneSfx = ({ scene }: { scene: TimelineScene }) => {
  const { fps } = useVideoConfig();
  const texts = scene.words.map((w) => w.text);
  return (
    <>
      {(scene.sfx ?? []).map((cue, i) => {
        const index = findPhrase(texts, cue.at);
        if (index < 0) return null;
        const at = Math.round(((scene.words[index]!.startMs - scene.startMs) / 1000) * fps);
        const delay = cue.sound === "riser" ? Math.max(0, at - Math.round(1.2 * fps)) : at;
        return <Sfx key={i} name={cue.sound} delay={delay} volume={cue.volume} />;
      })}
    </>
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
// Sigma in the header, its mood following the scene's `mascot` cues.
// The sound of a mood change on a cue (none for the first mood of a scene).
const moodSound: Partial<Record<Mood, { name: string; volume: number }>> = {
  surprised: { name: "boing", volume: 0.45 },
  aha: { name: "ding", volume: 0.4 },
  laugh: { name: "laugh", volume: 0.8 },
};

const SceneMascot = ({ scene, size }: { scene: TimelineScene; size: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const texts = scene.words.map((w) => w.text);
  const steps = (scene.mascot ?? [{ mood: moodForBeat[scene.beat], at: undefined, big: false }]).map((step, i) => {
    const index = i === 0 || !step.at ? -1 : findPhrase(texts, step.at);
    const at = index < 0 ? 0 : Math.round(((scene.words[index]!.startMs - scene.startMs) / 1000) * fps);
    return { mood: step.mood, at, big: step.big };
  });
  const current = steps.filter((s) => s.at <= frame).pop() ?? steps[0]!;
  const last = scene.words[scene.words.length - 1];
  const lastWord = last ? Math.round(((last.endMs - scene.startMs) / 1000) * fps) : 0;
  // A peak: Sigma springs out larger, holds, then settles back into the header.
  const since = frame - current.at;
  const grow = current.big ? spring({ frame: since, fps, config: { damping: 10, stiffness: 160 } }) : 0;
  const settle = current.big ? interpolate(since, [fps * 1.6, fps * 2.2], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  const scale = 1 + 0.6 * grow * settle;
  return (
    <div style={{ position: "relative", zIndex: 2, transform: `scale(${scale})`, transformOrigin: "10% 25%" }}>
      <Mascot size={size} mood={current.mood} audio={scene.audio} since={since} />
      {steps.map((step, i) => {
        const sound = i > 0 ? moodSound[step.mood] : undefined;
        if (!sound) return null;
        // A laugh waits for the narration to finish, so it never covers the words.
        const at = step.mood === "laugh" ? Math.max(step.at, lastWord) : step.at;
        return <Sfx key={i} name={sound.name} delay={at} volume={sound.volume} />;
      })}
    </div>
  );
};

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
