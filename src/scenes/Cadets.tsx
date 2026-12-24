// Praise, scolding and luck (schema.ts "flights", "debate",
// "tosses", "form", "retest"):
// regression to the mean told with flying lessons. Planes draw loops in smoke
// under a praising and a shouting instructor; the instructors toss coins at a
// chalk target behind their backs, with no one to praise or scold them, and
// get the same pattern; a plane is blown above and below its own usual level;
// and two school groups, only one of them scolded, improve alike.
import type { ReactNode } from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { colors } from "../theme";
import { type Props, Sfx, usePop } from "./Shot";

const ink = colors.ink;
const red = "#EF4444";
const green = "#4ADE80";
const grass = "#86EFAC";
const gold = "#FACC15";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - (1 - t) ** 3;
const smooth = (t: number) => t * t * (3 - 2 * t);
const SKIN = ["#FCD9B8", "#F5C9A0", "#E8B48A", "#FFE0C2"];

// Every shot's own coordinates (viewBox), drawn at 680 * unit wide.
const W = 400;
const H = 352;

export type Point = readonly [number, number];
export const line = (points: Point[]) => points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");

export const Stage = ({ unit, children }: { unit: number; children: ReactNode }) => (
  <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
    <svg viewBox={`0 0 ${W} ${H}`} width={680 * unit} height={(680 * unit * H) / W} style={{ ...usePop(0), overflow: "visible" }}>
      {children}
    </svg>
  </div>
);

// A framed picture with a hard shadow; its content is clipped to the frame.
export const Panel = ({ id, x, y, w, h, fill, children }: { id: string; x: number; y: number; w: number; h: number; fill: string; children: ReactNode }) => (
  <g transform={`translate(${x} ${y})`}>
    <defs>
      <clipPath id={id}>
        <rect width={w} height={h} rx={11} />
      </clipPath>
    </defs>
    <rect x={6} y={6} width={w} height={h} rx={11} fill={ink} />
    <g clipPath={`url(#${id})`}>
      <rect width={w} height={h} fill={fill} />
      {children}
    </g>
    <rect width={w} height={h} rx={11} fill="none" stroke={ink} strokeWidth={3} />
  </g>
);

export const Label = ({ x, y, text, size = 13, fill = ink, anchor = "middle" }: { x: number; y: number; text: string; size?: number; fill?: string; anchor?: "start" | "middle" }) => (
  <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={900} fill={fill}>{text}</text>
);

export const Tag = ({ x, y, w, h = 24, text, size = 14, fill, scale = 1, tilt = 0, color = ink }: {
  x: number; y: number; w: number; h?: number; text: string; size?: number; fill: string; scale?: number; tilt?: number; color?: string;
}) =>
  scale > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${scale}) rotate(${tilt})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill={fill} stroke={ink} strokeWidth={2.4} />
      <Label x={0} y={size * 0.36} text={text} size={size} fill={color} />
    </g>
  ) : null;

export const Cloud = ({ x, y, s = 1, fill = colors.white }: { x: number; y: number; s?: number; fill?: string }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M-24 9 Q-34 8 -32 -1 Q-29 -9 -19 -7 Q-14 -19 -1 -16 Q11 -18 15 -7 Q28 -9 30 1 Q31 9 21 9 Z" fill={fill} stroke={ink} strokeWidth={2 / s} strokeLinejoin="round" />
);

// Clouds drifting left, as if the plane flew past them.
export const Sky = ({ frame, width, speed, rows }: { frame: number; width: number; speed: number; rows: { y: number; s: number; from: number }[] }) => (
  <>
    {rows.map((c, i) => {
      const span = width + 90;
      const x = ((((c.from - frame * speed * c.s) % span) + span) % span) - 45;
      return <Cloud key={i} x={x} y={c.y} s={c.s} />;
    })}
  </>
);

// A little trainer plane from the side, nose to the right, propeller spinning.
const Trainer = ({ x, y, angle, frame, s = 1, fill = colors.orange }: { x: number; y: number; angle: number; frame: number; s?: number; fill?: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${s})`} stroke={ink} strokeWidth={2} strokeLinejoin="round">
    <path d="M-20 -3 L-26 -15 L-18 -15 L-10 -5 Z" fill={red} />
    <path d="M-22 -3 Q-4 -9 13 -7 Q20 -5 20 0 Q20 6 12 7 Q-6 8 -22 1 Z" fill={fill} />
    <path d="M-5 -7 Q-2 -15 6 -13 L9 -7 Z" fill="#BAE6FD" />
    <circle cx={1.5} cy={-9.5} r={2.8} fill={SKIN[0]} strokeWidth={1.2} />
    <path d="M-8 1 L9 1 L5 6 L-12 6 Z" fill={colors.main} />
    <circle cx={5} cy={11} r={2.8} fill={ink} />
    <line x1={5} y1={7} x2={5} y2={10} />
    <ellipse cx={22} cy={0} rx={1.8} ry={3 + 9 * Math.abs(Math.sin(frame * 1.1))} fill={colors.white} strokeWidth={1.4} />
  </g>
);

const Smoke = ({ points, width = 5 }: { points: Point[]; width?: number }) =>
  points.length > 1 ? (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={line(points)} stroke={ink} strokeWidth={width + 3.4} />
      <path d={line(points)} stroke={colors.white} strokeWidth={width} />
    </g>
  ) : null;

// The instructor: a peaked cap, sunglasses, a moustache and a whistle.
const Instructor = ({ x, y, mood, frame, s = 1 }: { x: number; y: number; mood: "calm" | "praise" | "scold"; frame: number; s?: number }) => {
  const shout = mood === "scold" ? Math.sin(frame * 1.3) * 1.6 : 0;
  const arm = mood === "praise" ? -48 + Math.sin(frame * 0.35) * 8 : mood === "scold" ? -20 + Math.sin(frame * 0.7) * 16 : 38;
  return (
    <g transform={`translate(${x + shout} ${y + Math.sin(frame * 0.1) * 0.8}) scale(${s})`} stroke={ink} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round">
      <g transform={`rotate(${arm} 13 18)`}>
        <rect x={12} y={14} width={19} height={8} rx={4} fill="#4D7C0F" />
        <circle cx={33} cy={18} r={4.2} fill={SKIN[1]} />
        {mood === "praise" && <line x1={33} y1={14} x2={35} y2={8} strokeWidth={4} />}
      </g>
      <path d="M-18 42 L-16 17 Q0 9 16 17 L18 42 Z" fill="#65A30D" />
      <path d="M-5 13 L0 23 L5 13 Z" fill={colors.white} strokeWidth={1.6} />
      <circle r={12.5} fill={mood === "scold" ? "#FCA5A5" : SKIN[1]} />
      <path d="M-14 -5 Q-14 -19 0 -19 Q14 -19 14 -5 Z" fill="#365314" />
      <path d="M-15 -5 Q0 -9 17 -4 L15 -1 Q0 -5 -14 -2 Z" fill={ink} />
      <circle cy={-12} r={2.4} fill={gold} strokeWidth={1.2} />
      <rect x={-8.5} y={-1.5} width={7.5} height={4.6} rx={2} fill={ink} strokeWidth={1} />
      <rect x={1} y={-1.5} width={7.5} height={4.6} rx={2} fill={ink} strokeWidth={1} />
      {mood === "scold" ? <ellipse cy={8} rx={4} ry={2.4 + Math.abs(Math.sin(frame * 0.6)) * 1.6} fill="#7F1D1D" strokeWidth={1.4} /> : <path d={mood === "praise" ? "M-5 6 Q0 12 5 6" : "M-4 8 L4 8"} fill="none" strokeWidth={1.8} />}
    </g>
  );
};

// --- flights ---------------------------------------------------------------

const LANE = { h: 170, gap: 12, base: 100, r: 35, c: [92, 306] as const, ground: 146 };

// The lane's flight path: in from the left, a loop, on, a second loop, out to
// the right. A low score bends the loop out of shape.
const lanePath = (scores: readonly number[]) => {
  const points: Point[] = [];
  const marks: number[] = [];
  for (let x = -30; x < LANE.c[0]; x += 4) points.push([x, LANE.base]);
  LANE.c.forEach((cx, k) => {
    const bend = Math.max(0, 7.5 - scores[k]!) * 0.1;
    for (let i = 0; i <= 60; i++) {
      const t = (i / 60) * Math.PI * 2;
      const r = LANE.r * (1 + bend * Math.sin(t / 2) * Math.sin(3 * t + 0.6));
      points.push([cx + r * Math.sin(t) + bend * 14 * Math.sin(2 * t), LANE.base - LANE.r + r * Math.cos(t)]);
    }
    marks.push(points.length - 1);
    for (let x = cx + 4; x < (LANE.c[k + 1] ?? W + 40); x += 4) points.push([x, LANE.base]);
  });
  const length = [0];
  for (let i = 1; i < points.length; i++) length.push(length[i - 1]! + Math.hypot(points[i]![0] - points[i - 1]![0], points[i]![1] - points[i - 1]![1]));
  return { points, length, first: length[marks[0]!]!, second: length[marks[1]!]!, total: length.at(-1)! };
};

export const Flights = ({ shot, durationInFrames, unit, cue }: Props<"flights">) => {
  const cues = shot.lanes.map((lane, i) => {
    const react = cue(lane.react_at) ?? Math.round(durationInFrames * (0.1 + 0.3 * i));
    return { react, second: Math.max(react + 16, (cue(lane.second_at) ?? react + 40) + 14) };
  });
  return (
    <>
      <Stage unit={unit}>
        {shot.lanes.map((lane, i) => (
          <Lane key={i} lane={lane} index={i} react={cues[i]!.react} second={cues[i]!.second} />
        ))}
      </Stage>
      {cues.map((c, i) => (
        <Sfx key={i} name="pop" delay={c.react} volume={0.4} />
      ))}
      {cues.map((c, i) => (
        <Sfx key={i} name={shot.lanes[i]!.second > shot.lanes[i]!.first ? "ding" : "thud"} delay={c.second} volume={0.4} />
      ))}
    </>
  );
};

const Lane = ({ lane, index, react, second }: { lane: Props<"flights">["shot"]["lanes"][number]; index: number; react: number; second: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const path = lanePath([lane.first, lane.second]);
  const from = Math.max(0, path.first - react * 6);
  const flown = interpolate(frame, [0, Math.max(1, react - 2), second, second + 26], [from, path.first, path.second, path.total], clamp);
  // Done: the plane comes round and flies the same two loops again.
  const again = second + 40;
  const at = frame < again ? flown : ((frame - again) * 9) % (path.total + 120);
  const index2 = path.length.findIndex((l) => l >= at);
  const k = index2 < 0 ? path.points.length - 1 : Math.max(1, index2);
  const [x, y] = path.points[k]!;
  const [px, py] = path.points[Math.max(0, k - 1)]!;
  const trail = path.points.filter((_, i) => path.length[i]! <= flown);
  const reacted = spring({ frame: frame - react, fps, config: { damping: 9, stiffness: 200 } });
  const up = lane.second > lane.first;
  const verdict = spring({ frame: frame - second - 4, fps, config: { damping: 8, stiffness: 190 } });
  const mood = frame >= react ? lane.react : "calm";
  const words = lane.react === "praise" ? ["GIỎI", "LẮM!"] : ["BAY", "KIỂU GÌ!"];
  return (
    <Panel id={`flights-${index}`} x={0} y={index * (LANE.h + LANE.gap)} w={W - 6} h={LANE.h} fill={index ? "#BAE6FD" : "#E0F2FE"}>
      <Sky frame={frame + index * 90} width={W} speed={0.6} rows={[{ y: 34, s: 0.7, from: 200 }, { y: 62, s: 0.5, from: 20 }, { y: 22, s: 0.55, from: 390 }]} />
      <path d={`M0 ${LANE.ground - 12} Q90 ${LANE.ground - 26} 190 ${LANE.ground - 8} T400 ${LANE.ground - 14} L400 180 L0 180 Z`} fill="#BBF7D0" stroke={ink} strokeWidth={2} />
      <rect x={-5} y={LANE.ground} width={410} height={40} fill={grass} stroke={ink} strokeWidth={2.4} />
      <Windsock x={26} y={LANE.ground} frame={frame + index * 20} />
      <Smoke points={trail} />
      {[lane.first, lane.second].map((score, i) => (
        <Score key={i} x={LANE.c[i]!} y={LANE.base - LANE.r} score={score} scale={spring({ frame: frame - (i ? second : react - 4), fps, config: { damping: 9, stiffness: 220 } })} />
      ))}
      <Tag x={LANE.c[0] - 62} y={17} w={46} h={20} text="LẦN 1" size={12} fill={colors.white} />
      <Tag x={LANE.c[1] + 62} y={17} w={46} h={20} text="LẦN 2" size={12} fill={colors.white} />
      <Instructor x={199} y={122} mood={mood} frame={frame} s={0.92} />
      {x < W + 30 && at < path.total && <Trainer x={x} y={y} angle={(Math.atan2(y - py, x - px) * 180) / Math.PI} frame={frame} fill={index ? "#C4B5FD" : colors.orange} />}
      {reacted > 0.01 && (
        <g transform={`translate(199 88) scale(${reacted * (lane.react === "scold" ? 1 + 0.04 * Math.sin(frame * 0.8) : 1)})`}>
          <path d="M-8 -14 L0 5 L9 -14 Z" fill={lane.react === "scold" ? red : green} stroke={ink} strokeWidth={2.4} strokeLinejoin="round" />
          <rect x={-47} y={-66} width={94} height={53} rx={10} fill={lane.react === "scold" ? red : green} stroke={ink} strokeWidth={2.6} />
          {words.map((word, i) => (
            <Label key={i} x={0} y={-44 + i * 22} text={word} size={19} fill={lane.react === "scold" ? colors.white : ink} />
          ))}
        </g>
      )}
      <Tag x={336} y={LANE.ground + 6} w={98} h={28} text={`${lane.first} → ${lane.second} ${up ? "▲" : "▼"}`} size={19} fill={up ? green : "#FCA5A5"} scale={verdict} tilt={-3} />
    </Panel>
  );
};

const Score = ({ x, y, score, scale }: { x: number; y: number; score: number; scale: number }) =>
  scale > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <circle r={17} fill={score >= 7 ? green : "#FCA5A5"} stroke={ink} strokeWidth={2.6} />
      <Label x={0} y={8} text={`${score}`} size={23} />
    </g>
  ) : null;

const Windsock = ({ x, y, frame }: { x: number; y: number; frame: number }) => {
  const wave = Math.sin(frame * 0.16) * 5;
  return (
    <g stroke={ink} strokeWidth={2} strokeLinejoin="round">
      <line x1={x} y1={y + 8} x2={x} y2={y - 26} strokeWidth={3} />
      <path d={`M${x} ${y - 27} L${x + 24} ${y - 24 + wave} L${x + 24} ${y - 17 + wave} L${x} ${y - 14} Z`} fill={colors.white} />
      <path d={`M${x} ${y - 27} L${x + 8} ${y - 26 + wave / 3} L${x + 8} ${y - 15 + wave / 3} L${x} ${y - 14} Z`} fill={red} />
    </g>
  );
};

// --- debate ----------------------------------------------------------------

export const Debate = ({ shot, durationInFrames, unit, cue }: Props<"debate">) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (phrase: string | undefined, share: number) => cue(phrase) ?? Math.round(durationInFrames * share);
  const adviseAt = at(shot.advise_at, 0.2);
  const objectAt = at(shot.object_at, 0.45);
  const proofAt = at(shot.proof_at, 0.6);
  const slamAt = at(shot.slam_at, 0.8);
  const pop = (f: number) => spring({ frame: frame - f, fps, config: { damping: 9, stiffness: 190 } });
  const gone = interpolate(frame, [slamAt - 5, slamAt], [1, 0], clamp);
  const since = frame - slamAt;
  const shake = since >= 0 ? Math.sin(since * 2.7) * 7 * Math.max(0, 1 - since / 14) : 0;
  const walk = interpolate(frame, [0, 26], [0, 1], { ...clamp, easing: ease });
  const taxi = ((60 + frame * 1.5) % 520) - 60; // a plane passing overhead
  return (
    <>
      <Stage unit={unit}>
        <Panel id="debate-field" x={0} y={0} w={W - 6} h={H - 6} fill="#BAE6FD">
          <g transform={`translate(${shake} ${Math.abs(shake) * 0.5})`}>
            <Sky frame={frame} width={W} speed={0.6} rows={[{ y: 26, s: 0.8, from: 150 }, { y: 62, s: 0.55, from: 330 }]} />
            <Smoke points={[[-20, 24], [taxi - 14, 24]]} width={3.5} />
            <Trainer x={taxi} y={24} angle={Math.sin(frame * 0.1) * 3} frame={frame} s={0.8} fill="#C4B5FD" />
            {/* a hangar, the runway and the grass */}
            <path d="M136 236 L136 176 Q197 126 258 176 L258 236 Z" fill="#CBD5E1" stroke={ink} strokeWidth={3} />
            <rect x={156} y={186} width={82} height={50} fill="#475569" stroke={ink} strokeWidth={2.4} />
            <Trainer x={196} y={219} angle={0} frame={0} s={1.2} />
            <rect x={-5} y={234} width={410} height={130} fill={grass} stroke={ink} strokeWidth={2.6} />
            <Windsock x={24} y={236} frame={frame} />
            <g transform={`translate(${70 - (1 - walk) * 110} 236) scale(2)`}>
              <Psychologist x={0} y={0} frame={frame * (frame < 26 ? 1.6 : 0.4)} />
            </g>
            <Instructor x={316} y={236} mood={frame >= objectAt ? "scold" : "calm"} frame={frame} s={2.1} />
            <Speech x={102} y={138} w={148} lines={["KHEN NHIỀU", "HƠN ĐI!"]} fill={colors.white} scale={pop(adviseAt) * gone} tail={-24} />
            <Speech x={312} y={138} w={128} lines={["KHÔNG", "ĐƯỢC!"]} fill="#FCA5A5" scale={pop(objectAt) * gone} tail={6} />
            {/* the results he points at */}
            {[["Khen", "9 → 5 ▼"], ["Mắng", "3 → 7 ▲"]].map(([label, text], i) => {
              const s = pop(proofAt + i * 10);
              return s > 0.01 ? (
                <g key={label} transform={`translate(${194 + Math.sin(frame * 0.1 + i) * 2} ${274 + i * 40}) scale(${s}) rotate(${i ? 1.5 : -1.5})`}>
                  <rect x={-76} y={-17} width={152} height={34} rx={7} fill={i ? green : "#FCA5A5"} stroke={ink} strokeWidth={2.6} />
                  <Label x={-66} y={6} text={label!} size={16} anchor="start" />
                  <Label x={28} y={7} text={text!} size={19} />
                </g>
              ) : null;
            })}
            <Speech x={222} y={128} w={262} lines={["PHẢI MẮNG", "MỚI GIỎI!"]} fill={red} color={colors.white} size={35} scale={since >= 0 ? 1.4 - 0.4 * Math.min(1.1, pop(slamAt)) : 0} tail={84} />
          </g>
        </Panel>
      </Stage>
      <Sfx name="pop" delay={adviseAt} volume={0.4} />
      <Sfx name="pop" delay={objectAt} volume={0.45} />
      <Sfx name="tick" delay={proofAt} volume={0.5} />
      <Sfx name="tick" delay={proofAt + 10} volume={0.5} />
      <Sfx name="thud" delay={slamAt} volume={0.8} />
    </>
  );
};

// A speech bubble standing on its tail, which points down at `tail`.
export const Speech = ({ x, y, w, lines, fill, scale, tail, size = 20, color = ink }: {
  x: number; y: number; w: number; lines: string[]; fill: string; scale: number; tail: number; size?: number; color?: string;
}) => {
  const h = lines.length * size * 1.2 + 14;
  return scale > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d={`M${tail - 12} -4 L${tail} 20 L${tail + 12} -4 Z`} fill={fill} stroke={ink} strokeWidth={3} strokeLinejoin="round" />
      <rect x={-w / 2} y={-h} width={w} height={h} rx={12} fill={fill} stroke={ink} strokeWidth={3} />
      <path d={`M${tail - 9} -3 L${tail + 9} -3 L${tail + 9} 1 L${tail - 9} 1 Z`} fill={fill} />
      {lines.map((text, i) => (
        <Label key={i} x={0} y={-h + 7 + size * (0.92 + i * 1.2)} text={text} size={size} fill={color} />
      ))}
    </g>
  ) : null;
};

// --- tosses ----------------------------------------------------------------

const random = (seed: number) => {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

// Two tosses each for ten people, luck alone: every toss is an independent
// 2-D normal draw. The seed gives a typical run (the best three all get worse,
// the worst three all better: the likeliest outcome) that stays on the floor.
const THROWERS = 10;
const tosses = (() => {
  const next = random(46);
  const normal = () => Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next());
  return [0, 1].map(() => Array.from({ length: THROWERS }, () => [normal(), normal()] as const));
})();
const distance = tosses.map((round) => round.map(([x, y]) => Math.hypot(x, y)));
const order = distance[0]!.map((_, i) => i).sort((a, b) => distance[0]![a]! - distance[0]![b]!);
const best = order.slice(0, 3);
const worst = order.slice(-3);

const TARGET = { x: 110, y: 232, sx: 44, sy: 39 };
const CHART = { x: 222, y: 104, w: 166, h: 236, c: [262, 350] as const, top: 158, scale: 70 };
const seat = (i: number) => 24 + i * 38.5;
const chartY = (d: number) => CHART.top + d * CHART.scale;

export const Tosses = ({ shot, durationInFrames, unit, cue }: Props<"tosses">) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (phrase: string | undefined, share: number) => cue(phrase) ?? Math.round(durationInFrames * share);
  const drawAt = at(shot.draw_at, 0.08);
  const rounds = [at(shot.first_at, 0.2), at(shot.second_at, 0.3)];
  rounds[1] = Math.max(rounds[1]!, rounds[0]! + 24);
  const bestAt = at(shot.best_at, 0.45);
  const worstAt = at(shot.worst_at, 0.65);
  const aloneAt = at(shot.alone_at, 0.85);

  const drawn = interpolate(frame, [drawAt, drawAt + 34], [0, 1], clamp);
  const turned = interpolate(frame, [rounds[0]! - 22, rounds[0]! - 8], [0, 1], clamp);
  const alone = spring({ frame: frame - aloneAt, fps, config: { damping: 11, stiffness: 150 } });
  const lit = (i: number) => (best.includes(i) && frame >= bestAt ? green : worst.includes(i) && frame >= worstAt ? red : undefined);
  const some = frame >= bestAt;
  const landing = (round: number, i: number) => rounds[round]! + i * 2 + 15;

  // The psychologist walks in, goes round with the chalk, and steps out.
  const walkOut = interpolate(frame, [drawAt + 38, drawAt + 60], [0, 1], clamp);
  const chalkAngle = drawn * Math.PI * 2 - Math.PI / 2;
  const chalk: Point = [TARGET.x + 88 * Math.cos(chalkAngle), TARGET.y + 78 * Math.sin(chalkAngle)];
  const man: Point = drawn > 0 ? [chalk[0] + 16 - walkOut * 230, chalk[1] - 26] : [interpolate(frame, [0, 20], [-30, TARGET.x + 16], { ...clamp, easing: ease }), TARGET.y - 104];

  return (
    <>
      <Stage unit={unit}>
        <Panel id="tosses-room" x={0} y={0} w={W - 6} h={H - 6} fill="#FDE68A">
          {/* the wall with a window, clouds passing; then floorboards */}
          <rect width={W} height={78} fill="#CFFAFE" />
          {[42, 200, 352].map((x, i) => (
            <g key={x}>
              <rect x={x - 30} y={6} width={60} height={40} rx={3} fill="#7DD3FC" stroke={ink} strokeWidth={2.4} />
              <Cloud x={x + ((frame * 0.12 + i * 17) % 24) - 12} y={27} s={0.42} />
              <line x1={x} y1={6} x2={x} y2={46} stroke={ink} strokeWidth={2} />
            </g>
          ))}
          <rect y={78} width={W} height={6} fill="#B45309" stroke={ink} strokeWidth={2} />
          {[128, 172, 216, 260, 304].map((y) => (
            <line key={y} x1={0} y1={y} x2={W} y2={y} stroke="#D97706" strokeWidth={1.4} opacity={0.6} />
          ))}
          {/* the chalk target */}
          {[2, 1.35, 0.7].map((r, i) => (
            <ellipse key={r} cx={TARGET.x} cy={TARGET.y} rx={r * TARGET.sx} ry={r * TARGET.sy} pathLength={1} transform={`rotate(-90 ${TARGET.x} ${TARGET.y}) translate(0 0)`}
              fill={drawn >= 1 && i === 2 ? "#FDBA74" : "none"} stroke={colors.white} strokeWidth={4.5} strokeDasharray={`${Math.max(0, Math.min(1, drawn * 1.6 - i * 0.3))} 1`} opacity={drawn > 0 ? 1 : 0} />
          ))}
          {drawn >= 1 && <circle cx={TARGET.x} cy={TARGET.y} r={4} fill={red} stroke={ink} strokeWidth={1.4} />}
          <Throwers frame={frame} turned={turned} rounds={rounds} lit={lit} />
          {/* the coins: hollow rings for the first toss, full for the second */}
          {[0, 1].map((round) =>
            tosses[round]!.map(([dx, dy], i) => {
              const start = rounds[round]! + i * 2;
              if (frame < start) return null;
              const t = interpolate(frame, [start, start + 15], [0, 1], clamp);
              const x = seat(i) + (TARGET.x + dx * TARGET.sx - seat(i)) * t;
              const y = 76 + (TARGET.y + dy * TARGET.sy - 76) * t - Math.sin(t * Math.PI) * 46;
              const color = lit(i);
              const old = round === 0 && frame >= rounds[1]! ? 1 : 0;
              const faded = some && !color ? 0.22 : 1;
              const flip = t < 1 ? Math.abs(Math.cos(frame * 0.9 + i)) : 1;
              const from: Point = [TARGET.x + tosses[0]![i]![0] * TARGET.sx, TARGET.y + tosses[0]![i]![1] * TARGET.sy];
              const grow = round && color ? interpolate(frame, [(color === green ? bestAt : worstAt) + 8, (color === green ? bestAt : worstAt) + 26], [0, 1], clamp) : 0;
              return (
                <g key={`${round}-${i}`} opacity={faded}>
                  {grow > 0 && <line x1={from[0]} y1={from[1]} x2={from[0] + (x - from[0]) * grow} y2={from[1] + (y - from[1]) * grow} stroke={ink} strokeWidth={2.6} strokeDasharray="5 3" />}
                  <ellipse cx={x} cy={y} rx={old ? 5.5 : 7.5} ry={(old ? 5.5 : 7.5) * Math.max(0.2, flip)} fill={old ? (color ?? "#FEF3C7") : (color ?? gold)} fillOpacity={old ? 0.45 : 1} stroke={ink} strokeWidth={2} />
                </g>
              );
            }),
          )}
          {walkOut < 1 && <Psychologist x={man[0]} y={man[1]} frame={frame} drawing={drawn > 0 && drawn < 1 ? chalk : undefined} />}
          <Chart frame={frame} fps={fps} landing={landing} lit={lit} bestAt={bestAt} worstAt={worstAt} some={some} />
          {alone > 0.01 && (
            <g>
              <rect x={2} y={90} width={216} height={256} fill="#FDE68A" opacity={0.86 * Math.min(1, alone)} />
              <Shrugger x={TARGET.x} y={TARGET.y + 26} s={alone} frame={frame} />
              {["KHEN", "MẮNG"].map((text, i) => {
                const pop = spring({ frame: frame - aloneAt - 8 - i * 9, fps, config: { damping: 9, stiffness: 200 } });
                const cross = interpolate(frame, [aloneAt + 20 + i * 9, aloneAt + 28 + i * 9], [0, 1], clamp);
                const x = 62 + i * 100;
                return (
                  <g key={text}>
                    <Tag x={x} y={146} w={88} h={38} text={text} size={24} fill={i ? "#FCA5A5" : green} scale={pop} tilt={i ? 4 : -4} />
                    {cross > 0 && <line x1={x - 40} y1={164} x2={x - 40 + 80 * cross} y2={164 - 36 * cross} stroke={red} strokeWidth={7} strokeLinecap="round" />}
                  </g>
                );
              })}
            </g>
          )}
        </Panel>
      </Stage>
      <Sfx name="tick" delay={drawAt} volume={0.4} />
      {rounds.map((f, i) => (
        <Sfx key={i} name="whoosh" delay={f} volume={0.35} />
      ))}
      {rounds.flatMap((f, r) => [0, 3, 6, 9].map((i) => <Sfx key={`${r}-${i}`} name="tick" delay={f + i * 2 + 15} volume={0.5} />))}
      <Sfx name="pop" delay={bestAt} volume={0.4} />
      <Sfx name="pop" delay={worstAt} volume={0.4} />
      <Sfx name="pop" delay={aloneAt + 8} volume={0.4} />
    </>
  );
};

// Ten instructors along the wall: facing us, then backs turned; an arm swings
// up as each coin leaves.
const Throwers = ({ frame, turned, rounds, lit }: { frame: number; turned: number; rounds: number[]; lit: (i: number) => string | undefined }) => (
  <>
    {Array.from({ length: THROWERS }, (_, i) => {
      const back = turned > 0.5;
      const squeeze = Math.max(0.12, Math.abs(1 - 2 * turned));
      const swing = Math.max(...rounds.map((f) => Math.max(0, 1 - Math.abs(frame - f - i * 2) / 9)));
      const bob = Math.sin(frame * (0.1 + (i % 3) * 0.02) + i) * 1.2;
      const color = lit(i);
      return (
        <g key={i} transform={`translate(${seat(i)} ${62 + bob - swing * 4 - (color ? 3 : 0)}) scale(${squeeze} 1)`} stroke={ink} strokeWidth={2} strokeLinejoin="round">
          <line x1={12} y1={18} x2={16 + swing * 2} y2={30 - swing * 34} stroke={ink} strokeWidth={8} strokeLinecap="round" />
          <line x1={12} y1={18} x2={16 + swing * 2} y2={30 - swing * 34} stroke="#65A30D" strokeWidth={4.6} strokeLinecap="round" />
          <path d="M-14 40 L-12 15 Q0 8 12 15 L14 40 Z" fill={color ?? "#65A30D"} />
          <circle r={10} fill={back ? "#3F2A1D" : SKIN[i % SKIN.length]} />
          <path d="M-11.5 -3 Q-11 -15 0 -15 Q11 -15 11.5 -3 Z" fill="#365314" />
          {back ? (
            <path d="M-9 4 Q0 9 9 4 L8 8 Q0 12 -8 8 Z" fill={SKIN[i % SKIN.length]} strokeWidth={1.2} />
          ) : (
            <>
              <path d="M-12 -3 Q0 -7 12 -3 L11 -1 Q0 -4 -11 -1 Z" fill={ink} strokeWidth={1} />
              <circle cx={-3.5} cy={1.5} r={1.4} fill={ink} stroke="none" />
              <circle cx={3.5} cy={1.5} r={1.4} fill={ink} stroke="none" />
              <path d={i % 2 ? "M-3 6 L3 6" : "M-3 5.5 Q0 8 3 5.5"} fill="none" strokeWidth={1.5} />
            </>
          )}
        </g>
      );
    })}
  </>
);

const Psychologist = ({ x, y, frame, drawing }: { x: number; y: number; frame: number; drawing?: Point }) => (
  <g stroke={ink} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round">
    {drawing && <line x1={x - 6} y1={y + 16} x2={drawing[0]} y2={drawing[1]} strokeWidth={8} />}
    {drawing && <line x1={x - 6} y1={y + 16} x2={drawing[0]} y2={drawing[1]} stroke={colors.sky} strokeWidth={4.4} />}
    <g transform={`translate(${x} ${y + Math.sin(frame * 0.4) * 1.4})`}>
      <path d="M-15 42 L-13 14 Q0 7 13 14 L15 42 Z" fill={colors.sky} />
      <path d="M-4 11 L0 18 L4 11 Z" fill={colors.white} strokeWidth={1.4} />
      <circle r={12} fill={SKIN[0]} />
      <path d="M-12 -2 Q-14 -14 0 -14 Q14 -14 12 -2 Q8 -9 0 -8 Q-8 -9 -12 -2 Z" fill="#6B7280" />
      <circle cx={-4.6} cy={1} r={3.6} fill={colors.white} strokeWidth={1.6} />
      <circle cx={4.6} cy={1} r={3.6} fill={colors.white} strokeWidth={1.6} />
      <circle cx={-4.6} cy={1.4} r={1.2} fill={ink} stroke="none" />
      <circle cx={4.6} cy={1.4} r={1.2} fill={ink} stroke="none" />
      <path d="M-3.5 7 Q0 9.5 3.5 7" fill="none" strokeWidth={1.7} />
    </g>
    {drawing && <rect x={drawing[0] - 3} y={drawing[1] - 5} width={6} height={9} rx={2} fill={colors.white} strokeWidth={1.4} />}
  </g>
);

// The blackboard: how far each coin landed, near at the top; a line joins a
// person's two tosses once their group is lit.
const Chart = ({ frame, fps, landing, lit, bestAt, worstAt, some }: {
  frame: number; fps: number; landing: (round: number, i: number) => number; lit: (i: number) => string | undefined; bestAt: number; worstAt: number; some: boolean;
}) => (
  <g>
    <rect x={CHART.x + 4} y={CHART.y + 4} width={CHART.w} height={CHART.h} rx={8} fill={ink} />
    <rect x={CHART.x} y={CHART.y} width={CHART.w} height={CHART.h} rx={8} fill="#B45309" stroke={ink} strokeWidth={3} />
    <rect x={CHART.x + 6} y={CHART.y + 6} width={CHART.w - 12} height={CHART.h - 12} rx={4} fill="#14532D" stroke={ink} strokeWidth={2} />
    {CHART.c.map((x, i) => (
      <g key={x}>
        <Label x={x} y={CHART.y + 26} text={`LẦN ${i + 1}`} size={15} fill={colors.white} />
        <line x1={x} y1={CHART.top - 10} x2={x} y2={chartY(2.1)} stroke={colors.white} strokeWidth={1.6} opacity={0.5} />
      </g>
    ))}
    <Label x={306} y={CHART.top - 6} text="GẦN" size={12} fill={colors.main} />
    <Label x={306} y={chartY(2.1) + 16} text="XA" size={12} fill={colors.main} />
    {[...order].sort((a, b) => Number(Boolean(lit(a))) - Number(Boolean(lit(b)))).map((i) => {
      const color = lit(i);
      const y = [chartY(distance[0]![i]!), chartY(distance[1]![i]!)] as const;
      const start = (color === green ? bestAt : worstAt) + 8;
      const grow = color ? interpolate(frame, [start, start + 18], [0, 1], { ...clamp, easing: smooth }) : 0;
      return (
        <g key={i} opacity={some && !color ? 0.3 : 1}>
          {grow > 0 && <line x1={CHART.c[0]} y1={y[0]} x2={CHART.c[0] + (CHART.c[1] - CHART.c[0]) * grow} y2={y[0] + (y[1] - y[0]) * grow} stroke={color} strokeWidth={4} strokeLinecap="round" />}
          {[0, 1].map((round) => {
            const pop = spring({ frame: frame - landing(round, i), fps, config: { damping: 9, stiffness: 220 } });
            const hit = color && (round === 0 || grow >= 1) ? 1.35 : 1;
            return pop > 0.01 ? <circle key={round} cx={CHART.c[round]} cy={y[round]} r={5.4 * pop * hit} fill={color ?? gold} stroke={ink} strokeWidth={1.8} /> : null;
          })}
        </g>
      );
    })}
  </g>
);

const Shrugger = ({ x, y, s, frame }: { x: number; y: number; s: number; frame: number }) => {
  const lift = Math.max(0, Math.sin(frame * 0.18)) * 7;
  return (
    <g transform={`translate(${x} ${y - lift * 0.4}) scale(${s})`} stroke={ink} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
      {[-1, 1].map((side) => (
        <path key={side} d={`M${side * 44} 6 L${side * 62} ${14 - lift} L${side * 74} ${-8 - lift}`} fill="none" strokeWidth={5} />
      ))}
      <line x1={-16} y1={44} x2={-18} y2={66} strokeWidth={5} />
      <line x1={16} y1={44} x2={18} y2={66} strokeWidth={5} />
      <circle r={48} fill={gold} />
      <circle r={39} fill="none" stroke="#CA8A04" strokeWidth={3} />
      <circle cx={-14} cy={-7} r={4.6} fill={ink} />
      <circle cx={14} cy={-7} r={4.6} fill={ink} />
      <path d={`M-22 ${-20 - lift * 0.4} Q-14 ${-25 - lift * 0.4} -7 -20 M7 -20 Q14 ${-25 - lift * 0.4} 22 ${-20 - lift * 0.4}`} fill="none" />
      <path d="M-10 15 Q0 10 10 15" fill="none" />
    </g>
  );
};

// --- form ------------------------------------------------------------------

const FORM = { mid: 176, reach: 88, x0: 52, x1: 338 };

export const Form = ({ shot, durationInFrames, unit, cue }: Props<"form">) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = shot.flights.length;
  const spot = (i: number): Point => [FORM.x0 + ((FORM.x1 - FORM.x0) * i) / (n - 1), FORM.mid - shot.flights[i]! * FORM.reach];
  const high = shot.flights.indexOf(Math.max(...shot.flights));
  const low = shot.flights.indexOf(Math.min(...shot.flights));
  const highAt = cue(shot.high_at);
  const lowAt = cue(shot.low_at);
  const skillAt = cue(shot.skill_at);
  const luckAt = cue(shot.luck_at);
  const nameAt = cue(shot.name_at);
  const homeAt = cue(shot.home_at);

  // When each flight is reached: on its cue, the rest spread between them.
  const known = new Map<number, number>([[0, 0]]);
  if (luckAt !== undefined && high > 1) known.set(1, luckAt);
  if (highAt !== undefined) known.set(high, highAt);
  const fallAt = cue(shot.fall_at);
  if (fallAt !== undefined) known.set(high + 1, fallAt);
  if (lowAt !== undefined) known.set(low, lowAt);
  const riseAt = cue(shot.rise_at);
  if (riseAt !== undefined) known.set(low + 1, riseAt);
  const times: number[] = [];
  for (let i = 0; i < n; i++) {
    const before = [...known.keys()].filter((k) => k <= i).sort((a, b) => b - a)[0]!;
    const after = [...known.keys()].filter((k) => k >= i).sort((a, b) => a - b)[0] ?? n;
    const from = known.get(before)!;
    const to = known.get(after) ?? durationInFrames;
    times.push(after === before ? from : from + ((to - from) * (i - before)) / (after - before));
  }
  // The plane leaves for flight i a little before its cue and is there a
  // little after; it hovers at each one while the clouds stream past.
  const MOVE = 26;
  const position = (f: number): Point => {
    let i = 0;
    while (i + 1 < n && f >= times[i + 1]! - 8) i++;
    if (i === 0) return spot(0);
    const t = smooth(interpolate(f, [times[i]! - 8, times[i]! - 8 + MOVE], [0, 1], clamp));
    const [ax, ay] = spot(i - 1);
    const [bx, by] = spot(i);
    return [ax + (bx - ax) * t, ay + (by - ay) * t];
  };
  const bob = Math.sin(frame * 0.16) * 2.6;
  const [x, y] = position(frame);
  const [px, py] = position(frame - 2);
  const angle = Math.max(-42, Math.min(42, (Math.atan2(y - py, Math.max(4, x - px)) * 180) / Math.PI)) + Math.sin(frame * 0.12) * 2;
  const trail: Point[] = [[-10, FORM.mid]];
  for (let f = 0; f <= frame; f += 1) {
    const p = position(f);
    const last = trail.at(-1)!;
    if (Math.hypot(p[0] - last[0], p[1] - last[1]) > 1.5) trail.push(p);
  }
  trail.push([x - 14, y + bob * 0.5]);

  const pop = (at: number | undefined, delay = 0) => (at === undefined ? 0 : spring({ frame: frame - at - delay, fps, config: { damping: 9, stiffness: 190 } }));
  const until = (at: number | undefined) => (at === undefined ? 1 : interpolate(frame, [at - 8, at + 4], [1, 0], clamp));
  const lucky = pop(highAt) * until(fallAt);
  const unlucky = pop(lowAt) * until(riseAt);
  const [hx, hy] = spot(high);
  const [lx, ly] = spot(low);
  const name = pop(nameAt);
  const back = Math.max(fallAt !== undefined && frame > fallAt ? 1 - (frame - fallAt) / 40 : 0, riseAt !== undefined && frame > riseAt ? 1 - (frame - riseAt) / 40 : 0, homeAt !== undefined && frame > homeAt ? 0.7 : 0, skillAt !== undefined && frame > skillAt ? 1 - (frame - skillAt) / 40 : 0);
  const lineColor = shot.dusk ? "#FEF08A" : colors.main;

  return (
    <>
      <Stage unit={unit}>
        <Panel id="form-sky" x={0} y={0} w={W - 6} h={H - 6} fill={shot.dusk ? "#FDBA74" : "#BAE6FD"}>
          {shot.dusk && (
            <>
              <rect width={W} height={110} fill="#C4B5FD" />
              <rect y={80} width={W} height={60} fill="#FBCFE8" />
              <circle cx={300} cy={290 + frame * 0.05} r={52} fill={gold} stroke={ink} strokeWidth={2.6} />
            </>
          )}
          <Sky frame={frame} width={W} speed={2.2} rows={[{ y: 78, s: 0.9, from: 60 }, { y: 232, s: 0.7, from: 250 }, { y: 128, s: 0.55, from: 380 }, { y: 262, s: 0.95, from: 420 }]} />
          <Hills frame={frame} dusk={shot.dusk} />
          {/* the usual level */}
          <line x1={0} y1={FORM.mid} x2={W} y2={FORM.mid} stroke={ink} strokeWidth={7 + back * 4} strokeDasharray="14 9" strokeDashoffset={frame * 1.6} />
          <line x1={0} y1={FORM.mid} x2={W} y2={FORM.mid} stroke={lineColor} strokeWidth={3.4 + back * 4} strokeDasharray="14 9" strokeDashoffset={frame * 1.6} />
          <Smoke points={trail} />
          {shot.flights.map((_, i) => {
            const s = spring({ frame: frame - times[i]! - 16, fps, config: { damping: 9, stiffness: 220 } });
            const [cx, cy] = spot(i);
            return i > 0 && s > 0.01 ? <circle key={i} cx={cx} cy={cy} r={6.5 * s} fill={i === high ? green : i === low && lowAt !== undefined ? red : colors.main} stroke={ink} strokeWidth={2.2} /> : null;
          })}
          {/* the gust under the lucky flight */}
          {lucky > 0.01 &&
            [-24, 0, 24].map((dx, i) => {
              const rise = (frame * 1.6 + i * 14) % 40;
              return (
                <g key={dx} transform={`translate(${hx + dx} ${hy + 66 - rise})`} opacity={lucky * (1 - Math.abs(rise - 20) / 24)}>
                  <path d="M0 16 L0 -8 M-7 0 L0 -9 L7 0" fill="none" stroke={ink} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M0 16 L0 -8 M-7 0 L0 -9 L7 0" fill="none" stroke={green} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
                </g>
              );
            })}
          {/* the rain cloud over the unlucky one */}
          {unlucky > 0.01 && (
            <g opacity={Math.min(1, unlucky)}>
              {Array.from({ length: 9 }, (_, i) => {
                const fall = (frame * 3 + i * 13) % 46;
                return <line key={i} x1={lx - 32 + i * 8 - fall * 0.1} y1={ly - 50 + fall} x2={lx - 33 + i * 8 - fall * 0.1} y2={ly - 42 + fall} stroke="#2563EB" strokeWidth={2.6} strokeLinecap="round" />;
              })}
              <Cloud x={lx} y={ly - 58} s={1.25 * unlucky} fill="#94A3B8" />
            </g>
          )}
          <Trainer x={x} y={y + bob} angle={angle} frame={frame} s={1.25} fill={shot.you ? "#C4B5FD" : colors.orange} />
          {shot.you && <Tag x={x - 2} y={y + bob - 34} w={52} h={24} text="BẠN" size={16} fill={colors.orange} />}
          {!shot.dusk && (
            <>
              <Tag x={hx + 74} y={hy - 12} w={76} h={32} text="KHEN!" size={20} fill={green} scale={pop(highAt, 14) * (0.75 + 0.25 * until(fallAt))} tilt={-4} />
              <Tag x={hx - 62} y={hy + 28} w={52} h={26} text="HÊN" size={17} fill={colors.main} scale={lucky} tilt={-5} />
              <Tag x={lx - 80} y={ly + 4} w={80} h={32} text="MẮNG!" size={20} fill="#FCA5A5" scale={pop(lowAt, 14) * (0.75 + 0.25 * until(riseAt))} tilt={4} />
              <Tag x={lx} y={ly - 58} w={44} h={24} text="XUI" size={16} fill={colors.white} scale={unlucky} />
            </>
          )}
          {!shot.dusk && <Tag x={60} y={FORM.mid + 32} w={96} h={24} text="THỰC LỰC" size={15} fill={colors.main} scale={pop(skillAt, 6)} />}
          {shot.dusk && <Tag x={82} y={FORM.mid + 28} w={144} h={26} text="MỨC CỦA BẠN" size={17} fill={colors.main} scale={pop(fallAt)} />}
          {homeAt !== undefined &&
            [0, 1, 2, 3, 4].map((i) => {
              const t = frame - homeAt - i * 9;
              return t > 0 ? (
                <text key={i} x={x - 26 + i * 12} y={y - 48 - t * 1.4} fontSize={26} fill={red} stroke={ink} strokeWidth={1.2} opacity={interpolate(t, [0, 6, 50, 64], [0, 1, 1, 0], clamp)} transform={`rotate(${Math.sin(t * 0.15 + i) * 9} ${x - 20 + i * 12} ${y - 48 - t * 1.4})`}>♥</text>
              ) : null;
            })}
          {/* what a flight is made of */}
          {skillAt !== undefined && (
            <g>
              <Label x={16} y={33} text="LẦN BAY =" size={17} anchor="start" />
              <Tag x={174} y={27} w={106} h={30} text="THỰC LỰC" size={18} fill={colors.main} scale={pop(skillAt)} tilt={-2} />
              {luckAt !== undefined && frame >= luckAt && <Label x={242} y={34} text="+" size={22} />}
              <Tag x={306} y={27} w={98} h={30} text="HÊN XUI" size={18} fill={colors.white} scale={pop(luckAt, 3)} tilt={2 + Math.sin(frame * 0.3) * 3} />
            </g>
          )}
          <Tag x={W / 2 - 3} y={312} w={318} h={38} text="HỒI QUY VỀ TRUNG BÌNH" size={24} fill={colors.orange} scale={name > 0 ? 1.6 - 0.6 * Math.min(1.05, name) : 0} tilt={-2} />
        </Panel>
      </Stage>
      {highAt !== undefined && <Sfx name="whoosh" delay={highAt} volume={0.4} />}
      {fallAt !== undefined && <Sfx name="whoosh" delay={fallAt} volume={0.3} />}
      {lowAt !== undefined && <Sfx name="thud" delay={lowAt + 8} volume={0.45} />}
      {riseAt !== undefined && <Sfx name="whoosh" delay={riseAt} volume={0.3} />}
      {skillAt !== undefined && <Sfx name="pop" delay={skillAt} volume={0.4} />}
      {luckAt !== undefined && <Sfx name="pop" delay={luckAt} volume={0.4} />}
      {homeAt !== undefined && <Sfx name="chime" delay={homeAt} volume={0.35} />}
    </>
  );
};

const Hills = ({ frame, dusk }: { frame: number; dusk: boolean }) => {
  const near = (frame * 1.6) % 200;
  const far = (frame * 0.7) % 200;
  const wave = (y: number, h: number) => `M0 ${y} ${Array.from({ length: 7 }, (_, i) => `Q${i * 100 + 50} ${y + (i % 2 ? h : -h)} ${(i + 1) * 100} ${y}`).join(" ")} L700 360 L0 360 Z`;
  return (
    <g stroke={ink} strokeWidth={2.4}>
      <path transform={`translate(${-far} 0)`} d={wave(300, 22)} fill={dusk ? "#FB923C" : "#BBF7D0"} />
      <path transform={`translate(${-near} 0)`} d={wave(328, 14)} fill={dusk ? "#A16207" : grass} />
    </g>
  );
};

// --- retest ----------------------------------------------------------------

const ROOM = { w: 188, seats: [[38, 178], [94, 178], [150, 178], [66, 246], [122, 246]] as const };
const mean = (marks: number[]) => marks.reduce((s, m) => s + m, 0) / marks.length;

export const Retest = ({ shot, durationInFrames, unit, cue }: Props<"retest">) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (phrase: string | undefined, share: number) => cue(phrase) ?? Math.round(durationInFrames * share);
  const beforeAt = at(shot.before_at, 0.05);
  const scoldAt = at(shot.scold_at, 0.15);
  const leftAt = at(shot.left_at, 0.3);
  const compareAt = at(shot.compare_at, 0.55);
  const rightAt = at(shot.right_at, 0.8);
  const sameAt = at(shot.same_at, 0.9);
  const same = spring({ frame: frame - sameAt, fps, config: { damping: 8, stiffness: 210 } });
  const open = interpolate(frame, [compareAt - 4, compareAt + 14], [0, 1], { ...clamp, easing: smooth });
  return (
    <>
      <Stage unit={unit}>
        <Group side={0} title="BỊ MẮNG" before={shot.before} after={shot.left} beforeAt={beforeAt} afterAt={leftAt} scoldAt={scoldAt} open={1} />
        <Group side={1} title="KHÔNG BỊ MẮNG" before={shot.before} after={shot.right} beforeAt={compareAt + 10} afterAt={rightAt} open={open} />
        {same > 0.01 && (
          <g transform={`translate(197 306) scale(${same})`}>
            <circle r={25} cx={3} cy={3} fill={ink} />
            <circle r={25} fill={colors.main} stroke={ink} strokeWidth={3} />
            <Label x={0} y={13} text="=" size={38} />
          </g>
        )}
      </Stage>
      <Sfx name="pop" delay={beforeAt} volume={0.4} />
      <Sfx name="thud" delay={scoldAt} volume={0.45} />
      <Sfx name="tick" delay={leftAt} volume={0.6} />
      <Sfx name="whoosh" delay={compareAt} volume={0.35} />
      <Sfx name="tick" delay={rightAt} volume={0.6} />
    </>
  );
};

const Group = ({ side, title, before, after, beforeAt, afterAt, scoldAt, open }: {
  side: number; title: string; before: number[]; after: number[]; beforeAt: number; afterAt: number; scoldAt?: number; open: number;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scolding = scoldAt !== undefined && frame >= scoldAt && frame < afterAt - 6;
  const bubble = scoldAt === undefined ? 0 : spring({ frame: frame - scoldAt, fps, config: { damping: 8, stiffness: 220 } }) * interpolate(frame, [afterAt - 8, afterAt], [1, 0], clamp);
  const shown = interpolate(frame, [beforeAt, beforeAt + 14], [0, 1], { ...clamp, easing: ease });
  const risen = interpolate(frame, [afterAt + 4, afterAt + 28], [0, 1], { ...clamp, easing: ease });
  const average = shown * (mean(before) + (mean(after) - mean(before)) * risen);
  const left = side ? 34 : 12; // room for the "=" between the panels
  return (
    <Panel id={`retest-${side}`} x={side * (ROOM.w + 14)} y={0} w={ROOM.w} h={H - 6} fill={side ? "#E0F2FE" : "#FFEDD5"}>
      <rect width={ROOM.w} height={30} fill={side ? colors.sky : "#FCA5A5"} stroke={ink} strokeWidth={2.4} />
      <Label x={ROOM.w / 2 + (side ? 0 : 14)} y={21} text={title} size={16} />
      {/* the blackboard, and the teacher in front of it */}
      <rect x={16} y={40} width={ROOM.w - 32} height={62} rx={5} fill="#14532D" stroke={ink} strokeWidth={2.6} />
      {[0, 1, 2].map((i) => (
        <line key={i} x1={26} y1={54 + i * 13} x2={60 - i * 7} y2={54 + i * 13} stroke={colors.white} strokeWidth={2} opacity={0.6} strokeLinecap="round" />
      ))}
      <rect y={128} width={ROOM.w} height={150} fill="#FDE68A" stroke={ink} strokeWidth={2} />
      <Teacher x={42} y={88} angry={scolding} frame={frame + side * 30} />
      {bubble > 0.01 && (
        <g transform={`translate(66 82) scale(${bubble}) rotate(${Math.sin(frame * 0.9) * 2})`}>
          <path d="M8 -8 L-6 6 L8 6 Z" fill={red} stroke={ink} strokeWidth={2.4} strokeLinejoin="round" />
          <rect x={6} y={-32} width={98} height={46} rx={9} fill={red} stroke={ink} strokeWidth={2.6} />
          <Label x={55} y={-13} text="HỌC HÀNH" size={15} fill={colors.white} />
          <Label x={55} y={6} text="THẾ À!" size={17} fill={colors.white} />
        </g>
      )}
      {side === 1 && open > 0.9 && (
        <g transform="translate(104 72)">
          <rect x={-30} y={-15} width={74} height={28} rx={9} fill={colors.white} stroke={ink} strokeWidth={2.4} />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={-11 + i * 18} cy={-1 - Math.max(0, Math.sin(frame * 0.2 - i * 0.8)) * 4} r={3.6} fill={ink} />
          ))}
        </g>
      )}
      {ROOM.seats.map(([x, y], i) => (
        <Pupil key={i} x={x} y={y} index={i + side * 2} frame={frame} fps={fps} before={before[i]!} after={after[i]!} beforeAt={beforeAt + i * 3} afterAt={afterAt + i * 4} scolded={scolding} />
      ))}
      {/* the group's average */}
      <rect y={278} width={ROOM.w} height={80} fill={colors.white} stroke={ink} strokeWidth={2.4} />
      <Label x={left} y={298} text="Điểm trung bình" size={13} anchor="start" />
      <rect x={left} y={308} width={84} height={22} rx={5} fill="#E5E7EB" stroke={ink} strokeWidth={2.2} />
      <rect x={left} y={308} width={84 * (average / 10)} height={22} rx={5} fill={risen > 0.5 ? green : "#FCA5A5"} stroke={ink} strokeWidth={2.2} />
      {shown > 0 && <Label x={left + 111} y={327} text={average.toFixed(1).replace(".", ",")} size={23} />}
      {open < 1 && (
        <g transform={`translate(${open * ROOM.w} 0)`}>
          <rect width={ROOM.w} height={H} fill="#94A3B8" />
          {Array.from({ length: 8 }, (_, i) => (
            <rect key={i} x={i * 24} width={12} height={H} fill="#64748B" />
          ))}
          <text x={ROOM.w / 2} y={210 + Math.sin(frame * 0.12) * 5} textAnchor="middle" fontSize={100} fontWeight={900} fill={colors.main} stroke={ink} strokeWidth={5} paintOrder="stroke">?</text>
        </g>
      )}
    </Panel>
  );
};

const Teacher = ({ x, y, angry, frame }: { x: number; y: number; angry: boolean; frame: number }) => (
  <g transform={`translate(${x + (angry ? Math.sin(frame * 1.2) * 1.8 : 0)} ${y + Math.sin(frame * 0.1)})`} stroke={ink} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round">
    <path d="M-18 44 L-15 16 Q0 8 15 16 L18 44 Z" fill="#A78BFA" />
    <circle cy={-13} r={7} fill="#4B5563" />
    <path d="M-13 4 Q-16 -14 0 -14 Q16 -14 13 4 Z" fill="#4B5563" />
    <circle r={11.5} cy={1} fill={angry ? "#FCA5A5" : SKIN[0]} />
    <path d="M-11 -3 Q0 -13 11 -3 Q4 -7 0 -7 Q-4 -7 -11 -3 Z" fill="#4B5563" strokeWidth={1.4} />
    <circle cx={-4} cy={1.5} r={1.5} fill={ink} stroke="none" />
    <circle cx={4} cy={1.5} r={1.5} fill={ink} stroke="none" />
    {angry && <path d="M-7 -3 L-2 -1 M7 -3 L2 -1" strokeWidth={1.8} />}
    {angry ? <ellipse cy={7.5} rx={3.6} ry={2.8} fill="#7F1D1D" strokeWidth={1.4} /> : <path d="M-3 7 L3 7" fill="none" strokeWidth={1.7} />}
  </g>
);

const Pupil = ({ x, y, index, frame, fps, before, after, beforeAt, afterAt, scolded }: {
  x: number; y: number; index: number; frame: number; fps: number; before: number; after: number; beforeAt: number; afterAt: number; scolded: boolean;
}) => {
  const sheet = spring({ frame: frame - beforeAt, fps, config: { damping: 10, stiffness: 200 } });
  const flip = interpolate(frame, [afterAt, afterAt + 12], [0, 1], clamp);
  const mark = flip > 0.5 ? after : before;
  const glad = flip > 0.5;
  const hop = glad ? Math.abs(Math.sin((frame - afterAt) * 0.2 + index)) * 4 * interpolate(frame, [afterAt, afterAt + 60], [1, 0.25], clamp) : 0;
  const shiver = scolded ? Math.sin(frame * 1.5 + index) * 1.2 : 0;
  const hair = ["#111111", "#7C2D12", "#3F2A1D", "#111111", "#7C2D12"][index % 5];
  return (
    <g transform={`translate(${x + shiver} ${y + (scolded ? 4 : 0) - hop + Math.sin(frame * 0.1 + index) * 0.8})`} stroke={ink} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round">
      <path d="M-14 24 L-12 12 Q0 6 12 12 L14 24 Z" fill={colors.white} />
      <path d="M-4 9 L0 18 L4 9 Z" fill={red} strokeWidth={1.2} />
      {index % 2 === 1 && <path d="M-11 -2 Q-19 4 -14 12 M11 -2 Q19 4 14 12" fill="none" stroke={hair} strokeWidth={5} />}
      <circle r={10.5} fill={SKIN[index % SKIN.length]} />
      <path d="M-10.5 0 Q-12 -12 0 -12 Q12 -12 10.5 0 Q5 -7 -2 -6 Q-8 -6 -10.5 0 Z" fill={hair} />
      <circle cx={-3.6} cy={2} r={1.4} fill={ink} stroke="none" />
      <circle cx={3.6} cy={2} r={1.4} fill={ink} stroke="none" />
      <path d={glad ? "M-3.5 5.5 Q0 9 3.5 5.5" : "M-3 7.5 Q0 5 3 7.5"} fill="none" strokeWidth={1.6} />
      <rect x={-20} y={22} width={40} height={8} rx={2} fill="#D97706" />
      {/* the test paper, held up */}
      {sheet > 0.01 && (
        <g transform={`translate(0 -29) scale(${sheet * Math.max(0.08, Math.abs(1 - 2 * flip))} ${sheet})`}>
          <rect x={-13} y={-15} width={26} height={28} rx={2.5} fill={glad ? "#DCFCE7" : colors.white} />
          <text y={8} textAnchor="middle" fontSize={21} fontWeight={900} fill={glad ? "#15803D" : red} stroke="none">{mark}</text>
        </g>
      )}
    </g>
  );
};
