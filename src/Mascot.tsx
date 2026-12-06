import { useAudioData, visualizeAudio } from "@remotion/media-utils";
import { interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { Mood, Scene } from "./schema";
import { colors, fontFamily } from "./theme";

export type { Mood };

// The mood a scene starts in when its script sets none (`mascot` in a scene).
export const moodForBeat: Record<Scene["beat"], Mood> = {
  hook: "surprised",
  situation: "curious",
  concept: "aha",
  trap: "worried",
  takeaway: "happy",
};

const ink = colors.ink;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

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

// Where the hands go for each mood (left, right), from shoulders at the
// glyph's sides; `w` wiggles them.
const hands = (mood: Mood, t: number): [number, number, number, number] => {
  const w = Math.sin(t / 4) * 4;
  switch (mood) {
    case "surprised":
      return [-6, 22 + w * 0.3, 112, 22 - w * 0.3]; // flung up beside the face
    case "curious":
      return [2, 84, 58, 58]; // hand on hip, the other on the chin
    case "worried":
      return [38, 84, 64, 84]; // wringing hands
    case "aha":
      return [4, 88, 104, -2 + w * 0.4]; // one finger up
    case "happy":
      return [-8, 6 + w, 112, 6 - w]; // both arms up, waving
    case "laugh":
      return [34, 82, 70, 80]; // holding the belly
    default:
      return [6, 92 + w * 0.3, 98, 90 - w * 0.3];
  }
};

const Limb = ({ from, to, bend, foot }: { from: [number, number]; to: [number, number]; bend: number; foot?: -1 | 1 }) => {
  const mx = (from[0] + to[0]) / 2 + bend;
  const my = (from[1] + to[1]) / 2 + Math.abs(bend) * 0.4;
  const d = `M${from[0]} ${from[1]} Q${mx} ${my} ${to[0]} ${to[1]}`;
  return (
    <>
      <path d={d} stroke={ink} strokeWidth="11" fill="none" strokeLinecap="round" />
      <path d={d} stroke={colors.main} strokeWidth="5" fill="none" strokeLinecap="round" />
      {foot ? (
        <ellipse cx={to[0] + foot * 4} cy={to[1] + 1} rx="9" ry="5" fill={ink} />
      ) : (
        <circle cx={to[0]} cy={to[1]} r="6.5" fill={colors.main} stroke={ink} strokeWidth="3.5" />
      )}
    </>
  );
};

// Sigma, the narrator: a living Σ with googly eyes on its top bar, a mouth
// on its diagonal, and arms and legs. It talks with the narration, and each
// mood has its own face, pose, motion and a symbol that pops in when the mood
// starts (`since`: frames since it did).
export const Mascot = ({ size, mood = "neutral", audio, since = 1000, limbs = true }: { size: number; mood?: Mood; audio?: string; since?: number; limbs?: boolean }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const loudness = useLoudness(audio);
  const open = interpolate(loudness, [0.05, 0.6], [0, 1], clamp);
  const talking = open > 0.12;
  const t = since;
  const enter = spring({ frame: t, fps, config: { damping: 8, stiffness: 180 } });

  // Body motion.
  const jump = mood === "surprised" || mood === "aha" ? Math.sin(Math.min(Math.PI, (t / 12) * Math.PI)) * (mood === "surprised" ? 16 : 9) : 0;
  const shake = mood === "laugh" ? Math.sin(t * 1.1) * 5 : 0;
  const bounce = mood === "laugh" ? Math.abs(Math.sin(t * 0.55)) * -5 : Math.sin(frame / 9) * 2.5;
  const tilt = { neutral: 0, curious: 9, surprised: -4, worried: -6, aha: 4, happy: 5, laugh: 0 }[mood] + shake + Math.sin(frame / 23) * 1.5;
  const squash = limbs ? 1 + (1 - enter) * 0.12 : 1;

  // Eyes.
  const blink = mood === "happy" || mood === "laugh" ? 1 : frame % 96 >= 92 ? 0.12 : 1;
  const eyeR = { surprised: 16, aha: 14, worried: 12, curious: 12, neutral: 12, happy: 12, laugh: 12 }[mood];
  const glance = Math.floor(frame / 45) % 3;
  const pupil: [number, number] =
    mood === "worried" ? [-3, 3] : mood === "curious" ? [3, -4] : mood === "surprised" || mood === "aha" ? [0, 0] : ([[0, 2], [-3, 2], [3, 1]][glance] as [number, number]);
  const pupilR = mood === "surprised" ? 0.28 : mood === "aha" ? 0.5 : 0.45;

  const eye = (cx: number, side: -1 | 1) => {
    if (mood === "happy" && limbs)
      return (
        <>
          <circle cx={cx} cy="14" r="12" fill="#fff" stroke={ink} strokeWidth="4" />
          <path d={`M${cx - 8} 18 Q${cx} 6 ${cx + 8} 18`} stroke={ink} strokeWidth="5.5" fill="none" strokeLinecap="round" />
        </>
      );
    if (mood === "laugh")
      return (
        <>
        <circle cx={cx} cy="14" r="12" fill="#fff" stroke={ink} strokeWidth="4" />
        <path
          d={side < 0 ? `M${cx - 6} 8 L${cx + 5} 14 L${cx - 6} 20` : `M${cx + 6} 8 L${cx - 5} 14 L${cx + 6} 20`}
          stroke={ink}
          strokeWidth="5.5"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        </>
      );
    const squint = mood === "curious" && side > 0 ? 0.7 : 1;
    const px = cx + pupil[0];
    const py = 14 + pupil[1];
    return (
      <g transform={`translate(0 14) scale(1 ${blink * squint}) translate(0 -14)`}>
        <circle cx={cx} cy="14" r={eyeR} fill="#fff" stroke={ink} strokeWidth="4" />
        <circle cx={px} cy={py} r={eyeR * pupilR} fill={ink} />
        {mood === "aha" ? (
          <path d={`M${px} ${py - 5} L${px + 1.6} ${py - 1.6} L${px + 5} ${py} L${px + 1.6} ${py + 1.6} L${px} ${py + 5} L${px - 1.6} ${py + 1.6} L${px - 5} ${py} L${px - 1.6} ${py - 1.6} Z`} fill="#fff" />
        ) : (
          <circle cx={px - 2} cy={py - 2} r={eyeR * 0.14} fill="#fff" />
        )}
      </g>
    );
  };

  // Brows: height and angle per mood.
  // The brand art keeps the original look: open eyes, brows just raised.
  const browY = (!limbs && mood === "happy" ? -4 : { neutral: 0, curious: 0, surprised: -11, worried: 0, aha: -8, happy: -12, laugh: -12 }[mood]) - open * 2;
  const browTilt = ({ neutral: [0, 0], curious: [-6, 18], surprised: [-8, 8], worried: [16, -16], aha: [-10, 10], happy: [0, 0], laugh: [-14, 14] } as Record<Mood, [number, number]>)[mood];
  const browLift: [number, number] = mood === "curious" ? [3, -8] : [0, 0];
  const brow = (cx: number, i: 0 | 1) => {
    const y = browY + browLift[i];
    return (
      <path
        d={`M${cx - 11} ${-4 + y} Q${cx} ${-10 + y} ${cx + 11} ${-4 + y}`}
        stroke={ink}
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
        transform={`rotate(${browTilt[i]} ${cx} ${-6 + y})`}
      />
    );
  };

  const [lx, ly, rx, ry] = hands(mood, frame);
  const legKick = mood === "laugh" ? Math.sin(t * 0.55) * 5 : mood === "surprised" ? -jump * 0.4 : 0;

  return (
    <svg
      width={size}
      height={size * 1.25}
      viewBox="-10 -30 120 150"
      style={{ overflow: "visible", transform: `translateY(${bounce - jump}px) rotate(${tilt}deg) scale(${1 / squash}, ${squash})`, transformOrigin: limbs ? "50% 90%" : undefined }}
    >
      <ellipse cx="54" cy={limbs ? 134 : 120} rx={38 - jump} ry="5" fill="rgba(0,0,0,.18)" transform={`translate(0 ${jump})`} />
      {/* legs and arms, behind the glyph; the brand art has none */}
      {limbs && (
        <>
          <Limb from={[34, 106]} to={[28 - legKick, 130]} bend={-3} foot={-1} />
          <Limb from={[72, 106]} to={[78 + legKick, 130]} bend={3} foot={1} />
          <Limb from={[24, 60]} to={[lx, ly]} bend={-10} />
          <Limb from={[80, 56]} to={[rx, ry]} bend={10} />
          {mood === "aha" && <path d={`M${rx} ${ry - 4} L${rx} ${ry - 16}`} stroke={ink} strokeWidth="6" strokeLinecap="round" />}
        </>
      )}
      <path d={SIGMA} transform="translate(6,6)" fill={ink} />
      <path d={SIGMA} fill={colors.main} stroke={ink} strokeWidth="5" strokeLinejoin="round" />
      {mood === "laugh" && (
        <>
          <ellipse cx="30" cy="30" rx="6" ry="3.5" fill="#F9A8D4" opacity="0.8" />
          <ellipse cx="76" cy="30" rx="6" ry="3.5" fill="#F9A8D4" opacity="0.8" />
        </>
      )}
      {eye(40, -1)}
      {eye(66, 1)}
      {brow(40, 0)}
      {brow(66, 1)}
      <Mouth mood={mood} open={talking ? open : 0} t={frame} />
      {limbs && <Effect mood={mood} t={t} />}
    </svg>
  );
};

const Mouth = ({ mood, open, t }: { mood: Mood; open: number; t: number }) => {
  if (mood === "surprised") {
    const ry = 11 + open * 3;
    return (
      <>
        <ellipse cx="50" cy="47" rx="9" ry={ry} fill={ink} />
        <ellipse cx="50" cy={47 + ry - 5} rx="5" ry="3.5" fill={colors.orange} />
      </>
    );
  }
  if (mood === "laugh") {
    const h = 20 + Math.abs(Math.sin(t * 0.55)) * 6 + open * 3;
    return (
      <>
        <path d={`M34 38 Q50 36 66 38 Q63 ${38 + h} 50 ${38 + h} Q37 ${38 + h} 34 38 Z`} fill={ink} stroke={ink} strokeWidth="3" strokeLinejoin="round" />
        <path d="M37 39 Q50 37.5 63 39 L62 43 Q50 41.5 38 43 Z" fill="#fff" />
        <ellipse cx="50" cy={38 + h - 5} rx="8" ry="4.5" fill={colors.orange} />
      </>
    );
  }
  if (mood === "happy" || mood === "aha") {
    const h = (mood === "aha" ? 14 : 19) + open * 4;
    return (
      <>
        <path d={`M38 39 Q50 39 62 39 Q60 ${39 + h} 50 ${39 + h} Q40 ${39 + h} 38 39 Z`} fill={ink} stroke={ink} strokeWidth="3" strokeLinejoin="round" />
        <ellipse cx="50" cy={39 + h - 5} rx="6" ry="3.5" fill={colors.orange} />
      </>
    );
  }
  if (open > 0) {
    const ry = 3 + open * 7;
    const cx = mood === "curious" ? 54 : 50;
    return (
      <>
        <ellipse cx={cx} cy="45" rx={mood === "worried" ? 9 : mood === "curious" ? 8 : 11} ry={ry} fill={ink} />
        {ry > 5 && <ellipse cx={cx} cy={45 + ry - 4} rx="5.5" ry="3" fill={colors.orange} />}
      </>
    );
  }
  if (mood === "worried") return <path d="M39 50 Q44.5 42 50 47 Q55.5 52 61 44" stroke={ink} strokeWidth="6" fill="none" strokeLinecap="round" />;
  if (mood === "curious") return <path d="M44 46 Q50 42 58 45" stroke={ink} strokeWidth="5.5" fill="none" strokeLinecap="round" />;
  return <path d="M41 42 Q50 52 59 42" stroke={ink} strokeWidth="5.5" fill="none" strokeLinecap="round" />;
};

// The symbol each mood pops in with.
const Effect = ({ mood, t }: { mood: Mood; t: number }) => {
  const { fps } = useVideoConfig();
  const pop = spring({ frame: t, fps, config: { damping: 7, stiffness: 200 } });
  const float = Math.sin(t / 8) * 3;
  if (mood === "surprised")
    return (
      <g transform={`translate(104 -18) rotate(12) scale(${pop})`}>
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <path key={deg} d="M0 -24 L5 -14 L-5 -14 Z" transform={`rotate(${deg})`} fill={colors.orange} stroke={ink} strokeWidth="2.5" />
        ))}
        <circle r="15" fill={colors.orange} stroke={ink} strokeWidth="4" />
        <rect x="-2.8" y="-10" width="5.6" height="12" rx="2.5" fill={ink} />
        <circle cy="7" r="3" fill={ink} />
      </g>
    );
  if (mood === "curious")
    return (
      <g transform={`translate(102 ${-14 + float}) scale(${pop})`}>
        <path d="M-15 -14 Q-15 -22 -7 -22 L7 -22 Q15 -22 15 -14 L15 2 Q15 10 7 10 L-2 10 L-10 18 L-8 10 Q-15 9 -15 2 Z" fill="#fff" stroke={ink} strokeWidth="4" strokeLinejoin="round" />
        <text y="0" textAnchor="middle" fontSize="22" fontWeight="900" fontFamily={fontFamily} fill={ink}>
          ?
        </text>
      </g>
    );
  if (mood === "aha") {
    const glow = 0.6 + Math.sin(t / 3) * 0.4;
    return (
      <g transform={`translate(50 -42) scale(${pop})`}>
        {[-60, -30, 0, 30, 60].map((deg) => (
          <line key={deg} x1="0" y1="-20" x2="0" y2={-27 - glow * 3} transform={`rotate(${deg})`} stroke={ink} strokeWidth="4" strokeLinecap="round" />
        ))}
        <circle r="14" fill={colors.main} stroke={ink} strokeWidth="4" />
        <path d="M-6 -2 Q0 6 6 -2" stroke={ink} strokeWidth="2.5" fill="none" />
        <rect x="-7" y="12" width="14" height="9" rx="2.5" fill={colors.muted} stroke={ink} strokeWidth="3.5" />
      </g>
    );
  }
  if (mood === "worried") {
    const slide = (t % 40) / 40;
    return (
      <path
        d="M0 -9 Q7 0 5 5 Q0 10 -5 5 Q-7 0 0 -9 Z"
        transform={`translate(${92} ${-4 + slide * 14}) scale(${pop})`}
        fill={colors.sky}
        stroke={ink}
        strokeWidth="3"
        opacity={1 - slide * 0.6}
      />
    );
  }
  if (mood === "laugh") {
    const ha = (x: number, y: number, delay: number, r: number) => {
      const p = spring({ frame: (t - delay) % 24, fps, config: { damping: 8, stiffness: 220 } });
      return (
        <text x={x} y={y - p * 6} textAnchor="middle" fontSize="20" fontWeight="900" fontFamily={fontFamily} fill={colors.orange} stroke={ink} strokeWidth="1.5" transform={`rotate(${r} ${x} ${y})`} opacity={p}>
          HA
        </text>
      );
    };
    const tear = (x: number, dir: number) => {
      const p = (t % 18) / 18;
      return <ellipse cx={x + dir * p * 14} cy={20 + p * p * 22} rx="3" ry="4.5" fill={colors.sky} stroke={ink} strokeWidth="2" opacity={1 - p} />;
    };
    return (
      <>
        {ha(-12, -6, 0, -14)}
        {ha(112, -14, 12, 12)}
        {tear(26, -1)}
        {tear(80, 1)}
      </>
    );
  }
  if (mood === "happy")
    return (
      <>
        {[
          [-4, -10, 0],
          [106, -6, 8],
          [52, -34, 16],
        ].map(([x, y, d]) => {
          const s = spring({ frame: (t - d!) % 36, fps, config: { damping: 9, stiffness: 160 } }) * (1 - (((t - d!) % 36) / 36) * 0.6);
          return (
            <path
              key={d}
              d="M0 -9 L2.5 -2.5 L9 0 L2.5 2.5 L0 9 L-2.5 2.5 L-9 0 L-2.5 -2.5 Z"
              transform={`translate(${x} ${y}) scale(${Math.max(0, s)})`}
              fill={colors.main}
              stroke={ink}
              strokeWidth="2.5"
            />
          );
        })}
      </>
    );
  return null;
};

// All moods side by side, for checking how they read (`mascot-moods` still).
export const MascotMoods = () => {
  const moods: Mood[] = ["neutral", "curious", "surprised", "worried", "aha", "happy", "laugh"];
  return (
    <div style={{ position: "absolute", inset: 0, background: colors.paper, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: "40px 70px", padding: 60 }}>
      {moods.map((mood) => (
        <div key={mood} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
          <Mascot size={220} mood={mood} since={20} />
          <div style={{ fontSize: 40, fontWeight: 900, color: ink, fontFamily: "sans-serif" }}>{mood}</div>
        </div>
      ))}
    </div>
  );
};
