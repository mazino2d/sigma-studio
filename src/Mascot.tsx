import { useAudioData, visualizeAudio } from "@remotion/media-utils";
import { interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { Scene } from "./schema";
import { colors } from "./theme";

export type Mood = "neutral" | "surprised" | "worried" | "happy";

export const moodForBeat: Record<Scene["beat"], Mood> = {
  hook: "surprised",
  situation: "neutral",
  concept: "neutral",
  trap: "worried",
  takeaway: "happy",
};

// How loud the narration is right now, 0–1: drives the mouth.
const useLoudness = (audio: string | undefined) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const data = useAudioData(audio ? staticFile(audio) : staticFile("sfx/tick.wav"));
  if (!audio || !data) return 0;
  const spectrum = visualizeAudio({ fps, frame, audioData: data, numberOfSamples: 16 });
  const voice = spectrum.slice(0, 6).reduce((sum, v) => sum + v, 0) / 6;
  return Math.min(1, voice * 6);
};

// The Σ glyph itself.
const SIGMA = "M18 14 L86 14 L86 38 L73 38 L73 28 L42 28 L63 62 L42 96 L73 96 L73 86 L86 86 L86 110 L18 110 L18 101 L48 62 L18 23 Z";

// Sigma, the narrator: a living Σ with googly eyes on its top bar and a mouth
// on its diagonal. Bobs, blinks, glances around, and talks with the narration.
export const Mascot = ({ size, mood = "neutral", audio }: { size: number; mood?: Mood; audio?: string }) => {
  const frame = useCurrentFrame();
  const loudness = useLoudness(audio);
  const open = interpolate(loudness, [0.05, 0.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const talking = open > 0.12;

  const bob = Math.sin(frame / 9) * 2.5;
  const tilt = { neutral: 0, surprised: 0, worried: -6, happy: 5 }[mood] + Math.sin(frame / 23) * 1.5;
  const blink = frame % 96 >= 92 ? 0.12 : 1;
  const eyeR = mood === "surprised" ? 14 : 12;
  const glance = Math.floor(frame / 45) % 3; // look ahead, left, right in turn
  const pupil = mood === "worried" ? [-3, 3] : [[0, 2], [-3, 2], [3, 1]][glance]!;
  const browY = { neutral: 0, surprised: -7, worried: 0, happy: -4 }[mood] - open * 2;
  const brows = mood === "worried" ? [14, -14] : [0, 0];

  const eye = (cx: number) => (
    <g transform={`translate(0 14) scale(1 ${blink}) translate(0 -14)`}>
      <circle cx={cx} cy="14" r={eyeR} fill="#fff" stroke={colors.ink} strokeWidth="4" />
      <circle cx={cx + pupil[0]!} cy={14 + pupil[1]!} r={eyeR * 0.45} fill={colors.ink} />
      <circle cx={cx + pupil[0]! - 2} cy={14 + pupil[1]! - 2} r={eyeR * 0.14} fill="#fff" />
    </g>
  );
  const brow = (cx: number, angle: number) => (
    <path
      d={`M${cx - 11} ${-4 + browY} Q${cx} ${-10 + browY} ${cx + 11} ${-4 + browY}`}
      stroke={colors.ink}
      strokeWidth="5"
      fill="none"
      strokeLinecap="round"
      transform={`rotate(${angle} ${cx} ${-6 + browY})`}
    />
  );

  return (
    <svg
      width={size}
      height={size * 1.25}
      viewBox="-10 -30 120 150"
      style={{ overflow: "visible", transform: `translateY(${bob}px) rotate(${tilt}deg)` }}
    >
      <ellipse cx="54" cy="120" rx="38" ry="5" fill="rgba(0,0,0,.18)" />
      <path d={SIGMA} transform="translate(6,6)" fill={colors.ink} />
      <path d={SIGMA} fill={colors.main} stroke={colors.ink} strokeWidth="5" strokeLinejoin="round" />
      {eye(40)}
      {eye(66)}
      {brow(40, brows[0]!)}
      {brow(66, brows[1]!)}
      <Mouth mood={mood} open={talking ? open : 0} />
    </svg>
  );
};

const Mouth = ({ mood, open }: { mood: Mood; open: number }) => {
  if (mood === "surprised") {
    const ry = 11 + open * 3;
    return (
      <>
        <ellipse cx="50" cy="46" rx="9" ry={ry} fill={colors.ink} />
        <ellipse cx="50" cy={46 + ry - 5} rx="5" ry="3.5" fill={colors.orange} />
      </>
    );
  }
  if (open > 0) {
    const ry = 3 + open * 7;
    return (
      <>
        <ellipse cx="50" cy="45" rx={mood === "worried" ? 9 : 11} ry={ry} fill={colors.ink} />
        {ry > 5 && <ellipse cx="50" cy={45 + ry - 4} rx="6" ry="3" fill={colors.orange} />}
      </>
    );
  }
  if (mood === "worried")
    return <path d="M39 50 Q44.5 42 50 47 Q55.5 52 61 44" stroke={colors.ink} strokeWidth="6" fill="none" strokeLinecap="round" />;
  if (mood === "happy")
    return (
      <>
        <path d="M38 39 Q50 39 62 39 Q60 58 50 58 Q40 58 38 39 Z" fill={colors.ink} stroke={colors.ink} strokeWidth="3" strokeLinejoin="round" />
        <ellipse cx="50" cy="53" rx="6" ry="3.5" fill={colors.orange} />
      </>
    );
  return <path d="M41 42 Q50 52 59 42" stroke={colors.ink} strokeWidth="5.5" fill="none" strokeLinecap="round" />;
};
