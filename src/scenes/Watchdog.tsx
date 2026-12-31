// The app's guard (schema.ts "watch-hook", "watch-rule", "watch-market",
// "watch-steal", "watch-gate", "watch-dial", "watch-dog", "watch-term",
// "watch-catch", "watch-ask"): anomaly detection as one story. A guard with a
// clock for a head locks everyone at 3 a.m., so he stops a florist and lets a
// thief through at 3 p.m.; a dog that remembers each person's own habits knows
// that 3 p.m. is when Bác Cường naps.
import type { ReactNode } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { colors } from "../theme";
import { Cloud, Label, Panel, Speech, Stage, Tag } from "./Cadets";
import { Bike, Head, type Mood, noise, Person, usePopAt } from "./Insurance";
import { Bill, Mark, Rays, Sign } from "./Prophet";
import { type Props, Sfx } from "./Shot";

const ink = colors.ink;
const red = "#EF4444";
const green = "#4ADE80";
const gold = "#FACC15";
const pink = "#FCA5A5";
const wood = "#D6A06A";
const night = "#1E1B4B";
const day = "#BAE6FD";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const smooth = (t: number) => t * t * (3 - 2 * t);
const NEVER = 1e9;
const PW = 394;
const PH = 346;

const useAt = (cue: Props<"watch-hook">["cue"]) => (phrase?: string) => cue(phrase) ?? NEVER;
const Boom = ({ name, at, volume = 0.45 }: { name: string; at: number; volume?: number }) => (at < NEVER ? <Sfx name={name} delay={Math.max(0, at)} volume={volume} /> : null);
// 0 to 1 over `length` frames from `at`.
const over = (frame: number, at: number, length: number) => smooth(interpolate(frame, [at, at + length], [0, 1], clamp));
// A shake that starts at `at` and dies out.
const quake = (frame: number, at: number, size = 6, length = 16) => (frame >= at ? Math.sin((frame - at) * 2.4) * size * Math.max(0, 1 - (frame - at) / length) : 0);

// --- the guard and his barrier --------------------------------------------------

// The old rule: a guard whose head is a clock, feet on (x, y), about 100 tall.
// `hour` (0 to 24) turns the hands.
const ClockGuard = ({ x, y, s = 1, hour, frame, stop = 0 }: { x: number; y: number; s?: number; hour: number; frame: number; stop?: number }) => {
  const dark = hour < 6 || hour >= 18;
  return (
    <g transform={`translate(${x} ${y + Math.sin(frame * 0.12)}) scale(${s})`} stroke={ink} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round">
      <path d="M-7 -18 V-2 M7 -18 V-2" strokeWidth={7} />
      <g transform={`rotate(${30 + stop * 100} -14 -44)`}><rect x={-18} y={-46} width={8} height={22} rx={4} fill="#1D4ED8" /><circle cx={-14} cy={-22} r={4.6} fill={colors.white} /></g>
      <g transform="rotate(-18 14 -44)"><rect x={10} y={-46} width={8} height={22} rx={4} fill="#1D4ED8" /><circle cx={14} cy={-22} r={4.6} fill={colors.white} /></g>
      <path d="M-15 -14 L-14 -47 Q0 -52 14 -47 L15 -14 Z" fill="#2563EB" />
      <path d="M-15 -24 H15" strokeWidth={4} />
      {[-40, -32].map((by) => <circle key={by} cy={by} r={1.9} fill={gold} strokeWidth={1} />)}
      <circle cy={-70} r={22} fill={dark ? "#C7D2FE" : "#FEF9C3"} />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 -19 V-16" transform={`translate(0 -70) rotate(${i * 30})`} strokeWidth={i % 3 ? 1.2 : 2.6} />)}
      <path d="M0 0 V-10" transform={`translate(0 -70) rotate(${hour * 30})`} strokeWidth={4} />
      <path d="M0 0 V-15" transform={`translate(0 -70) rotate(${hour * 360})`} strokeWidth={2.4} />
      <circle cy={-70} r={2.8} fill={red} strokeWidth={1.4} />
      <path d="M-19 -84 Q-18 -101 0 -101 Q18 -101 19 -84 Z" fill="#1D4ED8" />
      <path d="M-22 -84 Q0 -91 22 -84 L19 -79 Q0 -85 -19 -79 Z" fill={ink} />
      <circle cy={-93} r={3.6} fill={gold} strokeWidth={1.4} />
    </g>
  );
};

// A striped arm reaching left from its post on (x, y); `up` (0 to 1) lifts it.
const Barrier = ({ x, y, length, up, lamp }: { x: number; y: number; length: number; up: number; lamp: "red" | "green" }) => (
  <g stroke={ink} strokeWidth={2.6} strokeLinejoin="round">
    <rect x={x - 9} y={y - 62} width={18} height={62} rx={3} fill="#475569" />
    <circle cx={x} cy={y - 72} r={15} fill={lamp === "red" ? red : green} opacity={0.35} stroke="none" />
    <circle cx={x} cy={y - 72} r={9} fill={lamp === "red" ? red : green} />
    <g transform={`translate(${x} ${y - 46}) rotate(${up * 76})`}>
      <rect x={-length} y={-6} width={length + 14} height={12} rx={4} fill={colors.white} />
      {Array.from({ length: Math.floor(length / 28) }, (_, i) => <path key={i} d={`M${-length + 10 + i * 28} -6 h13 l-6 12 h-13 Z`} fill={red} strokeWidth={1.4} />)}
      <circle r={5} fill={gold} />
    </g>
  </g>
);

// --- the dog ----------------------------------------------------------------------

type DogMood = "calm" | "happy" | "bark" | "puzzled";

// The dog's head about (0, 0), 44 wide.
const DogHead = ({ mood, frame }: { mood: DogMood; frame: number }) => {
  const bark = mood === "bark" ? Math.abs(Math.sin(frame * 0.55)) : 0;
  const ear = mood === "bark" ? -26 - bark * 14 : Math.sin(frame * 0.15) * 4;
  const blink = frame % 74 < 4;
  return (
    <g transform={`rotate(${mood === "puzzled" ? 16 + Math.sin(frame * 0.1) * 5 : 0}) translate(0 ${-bark * 3})`} stroke={ink} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round">
      {[-1, 1].map((d) => <path key={d} transform={`scale(${d} 1) rotate(${ear} 14 -10)`} d="M13 -13 Q29 -9 25 12 Q15 15 12 1 Z" fill="#B45309" />)}
      <circle r={18} fill="#F59E0B" />
      <ellipse cy={8} rx={11.5} ry={8 + bark * 3} fill={colors.white} />
      {mood === "bark" ? <ellipse cy={13} rx={6} ry={2 + bark * 5} fill="#7F1D1D" strokeWidth={1.6} /> : <path d="M-6 9 Q-3 13 0 9 Q3 13 6 9" fill="none" strokeWidth={1.8} />}
      {mood === "happy" && <path d="M-3.5 11.5 V17 Q0 21 3.5 17 V11.5 Z" fill="#FB7185" strokeWidth={1.4} />}
      <ellipse cy={3.4} rx={4} ry={2.9} fill={ink} />
      {[-7.5, 7.5].map((ex) => (mood === "happy" || blink ? <path key={ex} d={`M${ex - 3} -3 q3 -4 6 0`} fill="none" /> : <circle key={ex} cx={ex} cy={-3.5} r={2.6} fill={ink} strokeWidth={0} />))}
      {mood === "bark" && <path d="M-12 -10 L-4 -7 M12 -10 L4 -7" strokeWidth={2.6} />}
      <path d="M-15 -11 Q-14 -26 0 -26 Q14 -26 15 -11 Z" fill="#1D4ED8" />
      <path d="M-18 -11 Q0 -17 18 -11 L15 -7 Q0 -12 -15 -7 Z" fill={ink} />
      <circle cy={-19} r={3} fill={gold} strokeWidth={1.2} />
    </g>
  );
};

// Sitting on (x, y), about 82 tall at scale 1; `trot` moves its paws.
const Dog = ({ x, y, s = 1, mood, frame, trot = 0 }: { x: number; y: number; s?: number; mood: DogMood; frame: number; trot?: number }) => {
  const wag = Math.sin(frame * (mood === "happy" ? 0.9 : 0.2)) * (mood === "happy" ? 32 : 8);
  return (
    <g transform={`translate(${x} ${y - Math.abs(Math.sin(trot)) * 6 - (mood === "bark" ? Math.abs(Math.sin(frame * 0.55)) * 4 : 0)}) scale(${s})`} stroke={ink} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round">
      <path transform={`rotate(${wag} 14 -8)`} d="M12 -4 Q34 -6 33 -30 Q24 -28 22 -17 Q18 -11 12 -12 Z" fill="#F59E0B" />
      <path d="M-17 0 Q-20 -30 -9 -40 H9 Q20 -30 17 0 Z" fill="#F59E0B" />
      <path d="M-7 -4 Q-10 -30 0 -34 Q10 -30 7 -4 Z" fill={colors.white} strokeWidth={1.4} />
      {[-10, 10].map((px, i) => <ellipse key={px} cx={px} cy={-3 - Math.max(0, Math.sin(trot + i * Math.PI)) * 5} rx={7.5} ry={4.6} fill={colors.white} />)}
      <path d="M-11 -37 Q0 -31 11 -37" fill="none" stroke={ink} strokeWidth={7} /><path d="M-11 -37 Q0 -31 11 -37" fill="none" stroke={red} strokeWidth={4} />
      <g transform="translate(0 -54)"><DogHead mood={mood} frame={frame} /></g>
      <circle cy={-31} r={3.6} fill={gold} strokeWidth={1.4} />
    </g>
  );
};

// Barking, as arcs flying out from (x, y) to both sides.
const Waves = ({ x, y, frame, s = 1 }: { x: number; y: number; frame: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" strokeLinecap="round">
    {[-1, 1].map((d) => [0, 1, 2].map((i) => {
      const t = ((frame + i * 6) % 18) / 18;
      const r = 26 + t * 46;
      return <path key={`${d}${i}`} d={`M${d * r} ${-r * 0.5} Q${d * r * 1.35} 0 ${d * r} ${r * 0.5}`} stroke={red} strokeWidth={5} opacity={1 - t} />;
    }))}
  </g>
);

// --- the people -------------------------------------------------------------------

const CuongHead = ({ mood = "calm", asleep = false }: { mood?: Mood; asleep?: boolean }) => (
  <g stroke={ink} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round">
    <circle r={11.4} fill="#F5C9A0" />
    {[-1, 1].map((d) => <path key={d} d={`M${d * 7} -9.5 Q${d * 15} -7 ${d * 12} 3 Q${d * 9} 0 ${d * 9.5} -4 Z`} fill="#E5E7EB" strokeWidth={1.5} />)}
    {[-4.8, 4.8].map((ex) => (
      <g key={ex}>
        <circle cx={ex} r={4} fill={colors.white} strokeWidth={1.6} />
        {asleep ? <path d={`M${ex - 2.2} 0 q2.2 2.4 4.4 0`} fill="none" strokeWidth={1.5} /> : <circle cx={ex} cy={0.4} r={mood === "shock" ? 1 : 1.7} fill={ink} strokeWidth={0} />}
      </g>
    ))}
    <path d="M-6 6.6 Q0 2.4 6 6.6 Q3 8.6 0 7 Q-3 8.6 -6 6.6 Z" fill="#E5E7EB" strokeWidth={1.4} />
    {mood === "glad" ? <path d="M-3.4 8.6 Q0 12 3.4 8.6" fill="none" strokeWidth={1.6} /> : mood === "shock" ? <circle cy={9.4} r={1.6} fill="#7F1D1D" strokeWidth={1.2} /> : null}
  </g>
);

// Bác Cường in striped pyjamas, feet on (x, y).
const Cuong = ({ x, y, s = 1, mood = "calm", raise = 0, step = 0 }: { x: number; y: number; s?: number; mood?: Mood; raise?: number; step?: number }) => (
  <>
    <Person x={x} y={y} s={s} look={1} color="#A5F3FC" raise={raise} step={step} />
    <g transform={`translate(${x} ${y - Math.abs(Math.sin(step)) * 2}) scale(${s})`}>
      {[-5, 0, 5].map((sx) => <path key={sx} d={`M${sx} -33 V-13`} stroke="#0891B2" strokeWidth={1.4} />)}
      <g transform="translate(0 -44)"><circle r={13.6} cy={-1} fill="#F5C9A0" /><circle r={13.6} cy={-1} fill="none" stroke={ink} strokeWidth={0} /><g transform="scale(1.22)"><CuongHead mood={mood} /></g></g>
    </g>
  </>
);

const Zzz = ({ x, y, frame, s = 1 }: { x: number; y: number; frame: number; s?: number }) => (
  <>
    {[0, 1, 2].map((i) => {
      const t = ((frame + i * 16) % 48) / 48;
      return <g key={i} transform={`translate(${x + t * 34 * s + Math.sin(t * 9) * 4} ${y - t * 62 * s}) scale(${(0.5 + t * 0.7) * s})`} opacity={t < 0.8 ? 1 : (1 - t) * 5}><text textAnchor="middle" fontSize={30} fontWeight={900} fill={colors.white} stroke={ink} strokeWidth={5} paintOrder="stroke">Z</text></g>;
    })}
  </>
);

// The money sack, on (x, y).
const Sack = ({ x, y, s = 1, tilt = 0 }: { x: number; y: number; s?: number; tilt?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`} stroke={ink} strokeWidth={2.4} strokeLinejoin="round">
    <path d="M-10 -52 Q-36 -20 -26 0 H26 Q36 -20 10 -52 L17 -64 H-17 Z" fill="#A16207" />
    <path d="M-11 -52 H11" strokeWidth={4.6} />
    <g stroke="none"><Label x={0} y={-22} text="50" size={22} fill={colors.white} /><Label x={0} y={-8} text="TRIỆU" size={12.5} fill={colors.white} /></g>
  </g>
);

const Padlock = ({ x, y, s = 1, shut = 1 }: { x: number; y: number; s?: number; shut?: number }) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round">
      <g transform={`translate(0 ${(1 - shut) * -10})`} fill="none"><path d="M-13 0 V-14 Q-13 -29 0 -29 Q13 -29 13 -14 V0" stroke={ink} strokeWidth={11} /><path d="M-13 0 V-14 Q-13 -29 0 -29 Q13 -29 13 -14 V0" stroke="#CBD5E1" strokeWidth={5.6} /></g>
      <rect x={-23} y={-6} width={46} height={36} rx={7} fill={red} stroke={ink} strokeWidth={3} />
      <circle cy={8} r={5} fill={ink} /><path d="M0 9 V20" stroke={ink} strokeWidth={5} strokeLinecap="round" />
    </g>
  ) : null;

// A phone standing on its centre (x, y), 62 by 104; `children` on its screen.
const Phone = ({ x, y, s = 1, tilt = 0, fill = "#F1F5F9", children }: { x: number; y: number; s?: number; tilt?: number; fill?: string; children?: ReactNode }) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
      <rect x={-31} y={-52} width={62} height={104} rx={10} fill="#334155" stroke={ink} strokeWidth={3} />
      <rect x={-25} y={-43} width={50} height={84} rx={4} fill={fill} stroke={ink} strokeWidth={1.8} />
      {children}
    </g>
  ) : null;

const FLOWERS = ["#FB7185", gold, "#F472B6", colors.white, "#C4B5FD", colors.orange];
const Flower = ({ x, y, r, color, turn = 0 }: { x: number; y: number; r: number; color: string; turn?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`} stroke={ink} strokeWidth={1.4}>
    {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cy={-r * 0.72} rx={r * 0.52} ry={r * 0.66} transform={`rotate(${a})`} fill={color} />)}
    <circle r={r * 0.42} fill={color === gold ? colors.orange : gold} />
  </g>
);
// Flowers on their stems, gathered at (x, y).
const Bunch = ({ x, y, s = 1, frame, seed = 0, count = 7 }: { x: number; y: number; s?: number; frame: number; seed?: number; count?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {Array.from({ length: count }, (_, i) => {
      const a = (i / (count - 1) - 0.5) * 1.7 + Math.sin(frame * 0.09 + i + seed) * 0.05;
      const l = 32 + noise(i, seed) * 18;
      return (
        <g key={i}>
          <path d={`M0 0 L${Math.sin(a) * l} ${-Math.cos(a) * l}`} stroke="#15803D" strokeWidth={2.6} />
          <Flower x={Math.sin(a) * l} y={-Math.cos(a) * l} r={10} color={FLOWERS[(i + seed) % FLOWERS.length]!} turn={i * 40} />
        </g>
      );
    })}
  </g>
);
const Bucket = ({ x, y, s = 1, frame, seed }: { x: number; y: number; s?: number; frame: number; seed: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Bunch x={0} y={-22} frame={frame} seed={seed} />
    <path d="M-17 -28 H17 L13 0 H-13 Z" fill={[colors.sky, green, colors.orange][seed % 3]} stroke={ink} strokeWidth={2.4} strokeLinejoin="round" />
  </g>
);

// Lamps on a wire across the top, `w` wide.
const Lamps = ({ w, y, frame }: { w: number; y: number; frame: number }) => (
  <>
    <path d={`M-5 ${y - 10} Q${w / 4} ${y + 12} ${w / 2} ${y - 4} T${w + 5} ${y - 10}`} fill="none" stroke={ink} strokeWidth={2.4} />
    {Array.from({ length: Math.round(w / 48) }, (_, i) => {
      const lx = 24 + i * 48;
      return (
        <g key={i} transform={`translate(${lx} ${y + 2 + Math.sin(i * 2.2) * 4}) rotate(${Math.sin(frame * 0.09 + i) * 8})`}>
          <circle cy={9} r={17 + Math.sin(frame * 0.2 + i * 2) * 2} fill={gold} opacity={0.28} />
          <path d="M-4 0 H4 V4 H-4 Z" fill={ink} /><circle cy={10} r={7} fill="#FEF08A" stroke={ink} strokeWidth={2} />
        </g>
      );
    })}
  </>
);
const Stars = ({ frame, count = 16, h = 120, opacity = 1 }: { frame: number; count?: number; h?: number; opacity?: number }) => (
  <g opacity={opacity}>{Array.from({ length: count }, (_, i) => <circle key={i} cx={noise(i, 1) * PW} cy={6 + noise(i, 2) * h} r={1.1 + Math.abs(Math.sin(frame * 0.07 + i)) * 1.1} fill="#FEF9C3" />)}</g>
);
const Moon = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => <path transform={`translate(${x} ${y}) scale(${s})`} d="M6 -18 A19 19 0 1 0 18 8 A15 15 0 0 1 6 -18 Z" fill="#FEF08A" stroke={ink} strokeWidth={2.4} strokeLinejoin="round" />;
const Sun = ({ x, y, s = 1, frame }: { x: number; y: number; s?: number; frame: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={ink} strokeWidth={2.4} strokeLinecap="round">
    {Array.from({ length: 8 }, (_, i) => <path key={i} d="M0 -23 V-30" transform={`rotate(${i * 45 + frame * 0.8})`} strokeWidth={4} />)}
    <circle r={18} fill={gold} />
  </g>
);

// --- watch-hook ----------------------------------------------------------------

export const WatchHook = ({ shot, unit, cue }: Props<"watch-hook">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const lockAt = at(shot.lock_at);
  const thiefAt = at(shot.thief_at);
  const passAt = at(shot.pass_at);
  const locked = frame >= lockAt;
  const shake = quake(frame, lockAt, 6);
  const drop = interpolate(frame, [lockAt - 5, lockAt], [0, 1], clamp);
  const wake = over(frame, thiefAt - 8, 10);
  const up = over(frame, passAt - 3, 9);
  const walk = over(frame, thiefAt - 4, 20);
  const off = Math.max(0, frame - passAt - 4) * 1.5;
  const W = 191;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="watch-hook-l" x={0} y={0} w={W} h={PH} fill={locked ? "#7F1D1D" : night}>
          <g transform={`translate(${shake} 0)`}>
            <Stars frame={frame} h={60} />
            <Lamps w={W} y={74} frame={frame} />
            <rect x={-10} y={270} width={220} height={90} fill="#475569" stroke={ink} strokeWidth={2.6} />
            <Bucket x={26} y={286} s={1.15} frame={frame} seed={1} />
            <Bucket x={168} y={286} s={1.15} frame={frame} seed={2} />
            <Person x={78} y={336} s={2.5} look="binh" mood={locked ? "shock" : "glad"} raise={locked ? 0.9 : 0.35} />
            <Phone x={134} y={196 + Math.sin(frame * 0.15) * 2} s={1.05} tilt={6} fill={locked ? pink : "#DCFCE7"}>
              {!locked && <g transform={`scale(${1 + 0.06 * Math.sin(frame * 0.4)})`}><rect x={-20} y={-10} width={40} height={22} rx={5} fill={green} stroke={ink} strokeWidth={2} /><Label x={0} y={5} text="TRẢ" size={14} /></g>}
            </Phone>
            {drop > 0 && <Padlock x={134} y={192 - (1 - drop) * 190} s={1.45 + 0.25 * Math.max(0, 1 - Math.abs(frame - lockAt) / 8)} shut={drop} />}
          </g>
          <Sign x={96} y={34} w={164} h={46} text={locked ? "KHÓA!" : "3H SÁNG"} size={locked ? 38 : 29} fill={locked ? red : "#C7D2FE"} color={locked ? colors.white : ink} scale={locked ? pop(lockAt) : pop(4)} />
        </Panel>
        <Panel id="watch-hook-r" x={203} y={0} w={W} h={PH} fill={day}>
          <Sun x={38} y={92} s={1.1} frame={frame} />
          <Cloud x={((frame * 0.5) % 260) - 30} y={126} s={0.8} />
          <rect x={-10} y={270} width={220} height={90} fill="#94A3B8" stroke={ink} strokeWidth={2.6} />
          <ClockGuard x={156} y={290} s={1.25} hour={15} frame={frame} />
          <Barrier x={122} y={300} length={114} up={up} lamp={frame >= passAt ? "green" : "red"} />
          {walk > 0 && (
            <g transform={`translate(${-60 + walk * 122 + Math.min(off, 34)} 0)`}>
              <Sack x={-30} y={322} s={1.05} tilt={-8 + Math.sin(frame * 0.5) * 4} />
              <Person x={28} y={338} s={2.3} look="thief" step={walk < 1 || frame > passAt ? frame * 0.55 : 0} raise={frame >= passAt ? 0.8 : 0.2} />
            </g>
          )}
          <rect width={W} height={PH} fill="#0F172A" opacity={0.86 * (1 - wake)} />
          {wake < 0.5 && <Label x={95} y={200} text="?" size={110} fill="#475569" />}
          <Sign x={96} y={34} w={172} h={46} text="CHO QUA!" size={28} fill={green} scale={pop(passAt)} tilt={2} />
        </Panel>
      </Stage>
      <Boom name="pop" at={3} />
      <Boom name="thud" at={lockAt} volume={0.9} />
      <Boom name="whoosh" at={thiefAt - 8} volume={0.3} />
      <Boom name="ding" at={passAt} volume={0.5} />
    </>
  );
};

// --- watch-rule ----------------------------------------------------------------

export const WatchRule = ({ shot, unit, cue }: Props<"watch-rule">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const ruleAt = at(shot.rule_at);
  const lockAt = at(shot.lock_at);
  const sleepAt = at(shot.sleep_at);
  const thiefAt = at(shot.thief_at);
  const shake = quake(frame, lockAt, 5);
  const up = 1 - interpolate(frame, [lockAt - 5, lockAt], [0, 1], clamp);
  const creep = over(frame, thiefAt - 14, 26);
  const caught = frame >= thiefAt + 12;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="watch-rule" x={0} y={0} w={PW} h={PH} fill={night}>
          <g transform={`translate(0 ${shake})`}>
            <Stars frame={frame} h={110} />
            <Moon x={354} y={106} s={1.1} />
            {/* the town, its windows going dark one by one */}
            {[[-6, 62, 118], [56, 54, 154], [110, 66, 128], [176, 52, 162], [228, 60, 136], [288, 56, 158], [344, 60, 142]].map(([x, w, top], i) => (
              <g key={i} stroke={ink} strokeWidth={2.4}>
                <rect x={x} y={top} width={w} height={280 - top!} fill={["#475569", "#4C1D95", "#334155", "#581C87"][i % 4]} />
                <path d={`M${x! - 3} ${top} h${w! + 6}`} strokeWidth={6} strokeLinecap="round" />
                {[0, 1, 2].map((r) => [0.28, 0.72].map((c, k) => {
                  const lit = frame < sleepAt - 6 + noise(i * 7 + r, k) * 20;
                  return <rect key={`${r}${k}`} x={x! + w! * c - 7} y={top! + 13 + r * 30} width={14} height={18} fill={lit ? gold : "#0F172A"} strokeWidth={1.8} />;
                }))}
              </g>
            ))}
            <rect x={-10} y={272} width={420} height={90} fill="#475569" stroke={ink} strokeWidth={2.6} />
            {frame >= sleepAt && [[60, 150], [205, 156], [315, 152]].map(([x, y], i) => <Zzz key={i} x={x!} y={y!} frame={frame + i * 9} s={0.8} />)}
            <ClockGuard x={312} y={316} s={1.95} hour={3} frame={frame} stop={frame >= lockAt ? 1 : 0} />
            <Barrier x={246} y={318} length={226} up={up} lamp={up > 0.5 ? "green" : "red"} />
            {creep > 0 && <Person x={-40 + creep * 128 - (caught ? Math.min(12, (frame - thiefAt - 12) * 2) : 0)} y={338} s={2.1} look="thief" step={creep < 1 ? frame * 0.45 : 0} raise={caught ? 0.95 : 0.3 + 0.1 * Math.sin(frame * 0.4)} />}
          </g>
          {/* his one rule */}
          <g transform={`translate(${160} ${42 - (1 - pop(4)) * 90}) rotate(${Math.sin(frame * 0.08) * 1.5})`}>
            <path d="M-110 -60 V-30 M110 -60 V-30" stroke={ink} strokeWidth={4} />
            <Sign x={0} y={4} w={294} h={62} text={frame >= lockAt ? "3H SÁNG = KHÓA!" : frame >= ruleAt ? "3H SÁNG = ?" : "LUẬT SỐ 1"} size={frame >= ruleAt ? 28 : 38} fill={frame >= lockAt ? pink : colors.white} scale={1 + 0.1 * Math.max(0, 1 - Math.abs(frame - lockAt - 3) / 6)} tilt={0} />
          </g>
          <Speech x={104} y={206} w={116} lines={["CHẾT RỒI!"]} fill={colors.white} scale={pop(thiefAt + 14)} tail={-14} size={19} />
        </Panel>
      </Stage>
      <Boom name="pop" at={4} />
      <Boom name="tick" at={ruleAt} volume={0.6} />
      <Boom name="thud" at={lockAt} volume={0.9} />
      <Boom name="boing" at={thiefAt < NEVER ? thiefAt + 12 : NEVER} volume={0.4} />
    </>
  );
};

// --- watch-market --------------------------------------------------------------

export const WatchMarket = ({ shot, unit, cue }: Props<"watch-market">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const yearsAt = at(shot.years_at);
  const lockAt = at(shot.lock_at);
  const stuckAt = at(shot.stuck_at);
  const locked = frame >= lockAt;
  const stuck = over(frame, stuckAt - 4, 14);
  const shake = quake(frame, lockAt, 6);
  const drop = interpolate(frame, [lockAt - 5, lockAt], [0, 1], clamp);
  const year = Math.floor(interpolate(frame, [yearsAt - 4, yearsAt + 38], [1, 10], clamp));
  const flip = frame >= yearsAt - 4 && year < 10 ? Math.abs(Math.sin(frame * 0.7)) : 1;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="watch-market" x={0} y={0} w={PW} h={PH} fill={night}>
          <g transform={`translate(${shake} 0)`}>
            <Stars frame={frame} h={70} />
            {/* the stalls */}
            {[[-20, 0], [118, 1], [256, 2]].map(([x, i]) => (
              <g key={i} stroke={ink} strokeWidth={2.4} strokeLinejoin="round">
                <rect x={x! + 6} y={134} width={118} height={92} fill="#78350F" />
                {Array.from({ length: 5 }, (_, k) => <path key={k} d={`M${x! + k * 26} 112 h26 v18 q-13 ${11 + Math.sin(frame * 0.1 + k) * 2} -26 0 Z`} fill={k % 2 ? colors.white : [red, "#22C55E", colors.orange][i!]} />)}
              </g>
            ))}
            {[8, 44, 80, 146, 182, 218, 284, 320, 356].map((x, i) => <Bucket key={x} x={x} y={228} s={0.92} frame={frame} seed={i} />)}
            <Lamps w={PW} y={88} frame={frame} />
            <rect x={-10} y={228} width={420} height={130} fill="#475569" stroke={ink} strokeWidth={2.6} />
            {/* scooters loaded with flowers */}
            {[0, 1].map((i) => {
              const x = ((frame * (2.6 + i * 0.9) + i * 260) % 560) - 80;
              return <g key={i}><Bike x={x} y={256 + i * 6} s={1.25} color={[colors.sky, green][i]!} spin={frame * 26} rider={<g transform="translate(-2 -8) scale(0.72)"><Person x={0} y={0} look={5 + i} /></g>} /><Bunch x={x - 18} y={234 + i * 6} s={0.8} frame={frame} seed={i + 3} /></g>;
            })}
            <Person x={338} y={336} s={2.15} look={3} color="#16A34A" mood={locked ? "sad" : "glad"} raise={0.45 + 0.05 * Math.sin(frame * 0.3)} />
            <Person x={146} y={340} s={2.3} look="binh" mood={stuck > 0.5 ? "sad" : locked ? "shock" : "glad"} raise={locked ? 0.2 : 0.12} />
            <Bunch x={118} y={336} s={1.1} frame={frame} seed={2} count={9} />
            {stuck > 0 && [[84, 350, 5], [190, 350, 3], [46, 354, 1], [216, 356, 4], [146, 362, 0]].map(([x, y, seed], i) => <Bunch key={i} x={x!} y={y! + (1 - stuck) * 90} s={1.25} frame={frame} seed={seed!} count={8} />)}
            <Phone x={242} y={250} s={0.95} tilt={-5 + shake} fill={locked ? pink : "#DCFCE7"}>
              {!locked && <g transform={`scale(${1 + 0.06 * Math.sin(frame * 0.4)})`}><rect x={-20} y={-10} width={40} height={22} rx={5} fill={green} stroke={ink} strokeWidth={2} /><Label x={0} y={5} text="TRẢ" size={14} /></g>}
            </Phone>
            {drop > 0 && <Padlock x={242} y={246 - (1 - drop) * 220} s={1.45} shut={drop} />}
          </g>
          <Sign x={197} y={38} w={locked ? 256 : 288} h={54} text={locked ? "BỊ KHÓA!" : frame >= yearsAt - 4 ? `NĂM THỨ ${year}: 3H SÁNG` : "CHỢ HOA ĐÊM"} size={locked ? 40 : frame >= yearsAt - 4 ? 22.5 : 34} fill={locked ? red : colors.main} color={locked ? colors.white : ink} scale={locked ? pop(lockAt) : pop(4) * (0.75 + 0.25 * flip)} />
          <Speech x={312} y={196} w={146} lines={["TIỀN ĐÂU CHỊ?"]} fill={colors.white} scale={pop(stuckAt)} tail={26} size={16.5} />
        </Panel>
      </Stage>
      <Boom name="pop" at={4} />
      {yearsAt < NEVER && [0, 1, 2, 3, 4].map((i) => <Boom key={i} name="tick" at={yearsAt + i * 8} />)}
      <Boom name="thud" at={lockAt} volume={0.9} />
      <Boom name="pop" at={stuckAt} />
    </>
  );
};

// --- the alley -----------------------------------------------------------------

const HX = [40, 250] as const; // where the hammock is tied
const HY = 172;

// A wall with three windows (`open` 0 to 1, startled neighbours), two trees.
const Alley = ({ frame, open = 0 }: { frame: number; open?: number }) => (
  <>
    <Sun x={356} y={40} s={0.95} frame={frame} />
    <Cloud x={((frame * 0.4 + 80) % 480) - 40} y={40} s={0.8} />
    <rect x={-10} y={76} width={420} height={206} fill="#FED7AA" stroke={ink} strokeWidth={2.6} />
    <path d="M-10 76 H410" stroke={red} strokeWidth={9} /><path d="M-10 71 H410 M-10 81 H410" stroke={ink} strokeWidth={2.4} />
    {[96, 196, 326].map((x, i) => (
      <g key={x} stroke={ink} strokeWidth={2.4} strokeLinejoin="round">
        <rect x={x - 23} y={96} width={46} height={50} fill="#7C2D12" />
        {open > 0 && <g transform={`translate(${x} ${130 + (1 - open) * 34 + Math.sin(frame * 0.6 + i) * 1.5}) scale(1.35)`} opacity={open}><Head look={i + 2} mood="shock" /></g>}
        {[-1, 1].map((d) => <path key={d} d={`M${x + d * 23} 96 L${x + d * (23 - 23 * (1 - open * 1.6))} ${96 - open * 4} V${146 + open * 4} L${x + d * 23} 146 Z`} fill="#5EEAD4" />)}
        <rect x={x - 27} y={145} width={54} height={6} fill={wood} />
      </g>
    ))}
    <rect x={-10} y={280} width={420} height={80} fill="#E7E5E4" stroke={ink} strokeWidth={2.6} />
    <path d="M60 280 L40 350 M170 280 L166 350 M290 280 L304 350 M-10 312 H410" stroke="#A8A29E" strokeWidth={2} />
    {HX.map((x, i) => (
      <g key={x} stroke={ink} strokeWidth={2.6} strokeLinejoin="round">
        <path d={`M${x - 8} 300 Q${x - 3} 200 ${x - 7} 70 H${x + 7} Q${x + 5} 200 ${x + 9} 300 Z`} fill="#92400E" />
        {[0, 1, 2].map((k) => <circle key={k} cx={x + [-20, 18, 0][k]! + Math.sin(frame * 0.05 + k + i) * 2} cy={[66, 62, 42][k]} r={24} fill={["#22C55E", "#16A34A", "#4ADE80"][k]} />)}
      </g>
    ))}
  </>
);

// The hammock between the trees: Bác Cường asleep, or `rolled` round the thief.
const Hammock = ({ frame, who, shake = 0, spin = 0 }: { frame: number; who: "cuong" | "thief" | "empty"; shake?: number; spin?: number }) => {
  const cx = (HX[0] + HX[1]) / 2;
  const sway = Math.sin(frame * 0.09) * 3 + shake;
  const breath = Math.sin(frame * 0.13) * 3;
  if (who === "thief") {
    const roll = Math.abs(Math.cos(spin));
    return (
      <g transform={`translate(${sway} 0)`} stroke={ink} strokeWidth={2.6} strokeLinejoin="round" strokeLinecap="round">
        <path d={`M${HX[0]} ${HY} L${cx - 62} ${HY + 42} M${HX[1]} ${HY} L${cx + 62} ${HY + 42}`} strokeWidth={4} />
        <g transform={`translate(${cx} ${HY + 48}) scale(1 ${0.7 + 0.3 * roll})`}>
          <g transform="translate(58 0) rotate(90)"><path d={`M-9 6 L${-9 + Math.sin(frame * 0.7) * 5} -22 M9 6 L${9 - Math.sin(frame * 0.7) * 5} -22`} strokeWidth={10} stroke={ink} /></g>
          <path d="M-44 -24 Q0 -36 46 -22 Q60 0 46 22 Q0 36 -44 24 Q-54 0 -44 -24 Z" fill={red} />
          {[-28, -10, 8, 26].map((sx) => <path key={sx} d={`M${sx + 10} -27 Q${sx - 14} 0 ${sx + 6} 27`} fill="none" stroke={colors.white} strokeWidth={6} />)}
          <path d="M-44 -24 Q0 -36 46 -22 Q60 0 46 22 Q0 36 -44 24 Q-54 0 -44 -24 Z" fill="none" />
          <g transform={`translate(-64 -6) rotate(${-24 + Math.sin(frame * 0.5) * 9}) scale(2)`}><Head look="thief" mood="calm" /></g>
        </g>
      </g>
    );
  }
  return (
    <g transform={`translate(${sway} 0)`} stroke={ink} strokeWidth={2.6} strokeLinejoin="round" strokeLinecap="round">
      <path d={`M${HX[0]} ${HY} L${cx - 74} ${HY + 32} M${HX[1]} ${HY} L${cx + 74} ${HY + 32}`} strokeWidth={4} />
      {who === "cuong" && (
        <>
          <path d={`M${cx - 44} ${HY + 60} Q${cx - 30} ${HY + 14 - breath} ${cx + 8} ${HY + 16 - breath} Q${cx + 40} ${HY + 22} ${cx + 66} ${HY + 44} L${cx + 40} ${HY + 72} Z`} fill="#A5F3FC" />
          {[-20, -4, 12, 28].map((sx) => <path key={sx} d={`M${cx + sx} ${HY + 24 - breath * 0.6} V${HY + 66}`} stroke="#0891B2" strokeWidth={2} />)}
          <ellipse cx={cx + 72} cy={HY + 26} rx={8} ry={13} fill="#F5C9A0" transform={`rotate(24 ${cx + 72} ${HY + 26})`} />
          <g transform={`translate(${cx - 56} ${HY + 24 + breath * 0.3}) rotate(-34) scale(2.15)`}><CuongHead asleep /></g>
        </>
      )}
      <path d={`M${cx - 76} ${HY + 30} Q${cx - 34} ${HY + 62} ${cx} ${HY + 60} Q${cx + 36} ${HY + 62} ${cx + 76} ${HY + 30} Q${cx + 46} ${HY + 98} ${cx} ${HY + 98} Q${cx - 46} ${HY + 98} ${cx - 76} ${HY + 30} Z`} fill={red} />
      {[-44, -22, 0, 22, 44].map((sx) => <path key={sx} d={`M${cx + sx * 0.92} ${HY + 61 - Math.abs(sx) * 0.1} L${cx + sx * 0.72} ${HY + 95 - Math.abs(sx) * 0.12}`} stroke={colors.white} strokeWidth={6} strokeLinecap="butt" />)}
    </g>
  );
};

export const WatchSteal = ({ shot, unit, cue }: Props<"watch-steal">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const stealAt = at(shot.steal_at);
  const come = over(frame, 0, Math.max(6, stealAt - 1));
  const leave = over(frame, stealAt + 10, 30);
  const has = frame >= stealAt;
  const x = 420 - come * 90 + leave * 24;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="watch-steal" x={0} y={0} w={PW} h={PH} fill={day}>
          <Alley frame={frame} />
          <Hammock frame={frame} who="cuong" />
          <Zzz x={104} y={166} frame={frame} s={1.15} />
          <g stroke={ink} strokeWidth={2.6} strokeLinejoin="round"><path d="M240 296 L234 332 M282 296 L288 332" strokeWidth={6} /><rect x={228} y={286} width={66} height={11} rx={4} fill="#3B82F6" /></g>
          <Person x={x} y={338} s={2.5} look="thief" step={!has || leave > 0 ? frame * 0.35 : 0} raise={has ? 0.85 : 0.4} />
          <Phone x={has ? x - 52 : 260} y={has ? 206 : 262} s={has ? 0.62 * (0.8 + 0.2 * pop(stealAt)) : 0.44} tilt={has ? -10 : 0} fill={green} />
          <Sign x={197} y={36} w={260} h={50} text="CHÔM ĐIỆN THOẠI!" size={23.5} fill={pink} scale={pop(stealAt + 4)} />
        </Panel>
      </Stage>
      <Boom name="whoosh" at={stealAt} volume={0.4} />
      <Boom name="pop" at={stealAt < NEVER ? stealAt + 4 : NEVER} />
    </>
  );
};

// --- watch-gate ----------------------------------------------------------------

export const WatchGate = ({ shot, durationInFrames, unit, cue }: Props<"watch-gate">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const dayAt = at(shot.day_at);
  const openAt = at(shot.open_at);
  // The night runs out while the thief waits.
  const t = over(frame, 8, Math.max(10, dayAt - 2));
  const hour = 3 + t * 12;
  const light = smooth(interpolate(hour, [4, 8], [0, 1], clamp));
  const up = over(frame, openAt - 2, 9);
  const walk = interpolate(frame, [openAt + 4, Math.max(openAt + 24, Math.min(durationInFrames, openAt + 46))], [0, 1], clamp);
  const going = walk > 0;
  const tx = 62 + walk * 330;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="watch-gate" x={0} y={0} w={PW} h={PH} fill={night}>
          <rect width={PW} height={PH} fill={day} opacity={light} />
          <Stars frame={frame} opacity={1 - light} h={150} />
          <g transform={`rotate(${interpolate(hour, [3, 8], [0, 80], clamp)} 197 330)`} opacity={1 - light}><Moon x={150} y={120} s={1.3} /></g>
          <g transform={`rotate(${interpolate(hour, [4, 15], [-80, 6], clamp)} 197 330)`} opacity={light}><Sun x={150} y={122} s={1.3} frame={frame} /></g>
          <Cloud x={((frame * 1.4) % 480) - 40} y={150} s={0.9} />
          <rect x={-10} y={272} width={420} height={90} fill={light > 0.5 ? "#94A3B8" : "#475569"} stroke={ink} strokeWidth={2.6} />
          {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={i * 72 + 8} y={322} width={36} height={5} fill={colors.white} />)}
          <ClockGuard x={312} y={304} s={1.9} hour={hour} frame={frame} stop={up > 0.5 ? 0 : 1} />
          <Barrier x={250} y={310} length={144} up={up} lamp={up > 0.4 ? "green" : "red"} />
          <Person x={tx} y={340} s={2.25} look="thief" step={going ? frame * 0.6 : 0} raise={going ? 0.85 : 0.18 + 0.12 * Math.max(0, Math.sin(frame * 0.25))} />
          {!going && <Phone x={tx + 46} y={268} s={0.5} tilt={8 + Math.sin(frame * 0.3) * 3} fill={frame >= dayAt ? green : "#C7D2FE"} />}
          {going && <Sack x={tx - 44} y={330} s={1.05} tilt={-10 + Math.sin(frame * 0.6) * 5} />}
          <Sign x={112} y={42} w={196} h={58} text={`${Math.floor(hour) > 12 ? Math.floor(hour) - 12 : Math.floor(hour)} GIỜ ${hour < 11 ? "SÁNG" : hour < 13 ? "TRƯA" : "CHIỀU"}`} size={27} fill={light > 0.5 ? colors.main : "#C7D2FE"} scale={pop(2) * (1 + 0.12 * Math.max(0, 1 - Math.abs(frame - dayAt - 3) / 7))} />
          <Speech x={300} y={88} w={156} lines={["BAN NGÀY MÀ!"]} fill={colors.white} scale={pop(openAt - 4)} tail={12} size={18.5} />
        </Panel>
      </Stage>
      {dayAt < NEVER && Array.from({ length: Math.max(0, Math.floor(dayAt / 9)) }, (_, i) => <Boom key={i} name="tick" at={8 + i * 9} volume={0.35} />)}
      <Boom name="ding" at={openAt} />
      <Boom name="whoosh" at={openAt < NEVER ? openAt + 4 : NEVER} volume={0.3} />
    </>
  );
};

// --- the 24-hour dial -------------------------------------------------------------

// Where an hour sits: midnight on top, clockwise, noon at the bottom.
const spot = (hour: number, radius: number) => [Math.sin((hour / 12) * Math.PI) * radius, -Math.cos((hour / 12) * Math.PI) * radius] as const;
const wedge = (from: number, to: number, inner: number, outer: number) => {
  const [a, b, c, d] = [spot(from, outer), spot(to, outer), spot(to, inner), spot(from, inner)];
  const big = to - from > 12 ? 1 : 0;
  return `M${a[0]} ${a[1]} A${outer} ${outer} 0 ${big} 1 ${b[0]} ${b[1]} L${c[0]} ${c[1]} A${inner} ${inner} 0 ${big} 0 ${d[0]} ${d[1]} Z`;
};
const Dial = ({ x, y, r, s = 1, children }: { x: number; y: number; r: number; s?: number; children?: ReactNode }) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={6} cy={6} r={r} fill={ink} />
      <circle r={r} fill="#FEF9C3" stroke={ink} strokeWidth={3} />
      <path d={wedge(18, 30, r * 0.5, r)} fill="#4338CA" stroke={ink} strokeWidth={2} />
      {Array.from({ length: 24 }, (_, i) => <path key={i} d={`M0 ${-r} V${-r + (i % 6 ? r * 0.05 : r * 0.11)}`} transform={`rotate(${i * 15})`} stroke={i > 6 && i < 18 ? ink : colors.white} strokeWidth={i % 6 ? 1.4 : 3} />)}
      {children}
      <circle r={r * 0.5} fill={colors.white} stroke={ink} strokeWidth={2.6} />
    </g>
  ) : null;
// Thirty invented transfers of one person, all close to their usual hour.
const habit = (hour: number, spread: number, r: number, seed: number) =>
  Array.from({ length: 30 }, (_, i) => spot(hour + (noise(i, seed) + noise(i, seed + 1) - 1) * spread, r * (0.6 + 0.3 * noise(i, seed + 2))));

export const WatchDial = ({ shot, unit, cue }: Props<"watch-dial">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const hisAt = at(shot.his_at);
  const napAt = at(shot.nap_at);
  const oddAt = at(shot.odd_at);
  const whoAt = at(shot.who_at);
  const R = 118;
  const away = interpolate(frame, [hisAt - 6, hisAt + 10], [0, 1], clamp);
  const land = interpolate(frame, [oddAt - 6, oddAt + 3], [0, 1], { ...clamp, easing: (u) => u * u });
  const [ox, oy] = spot(15, R * 0.75);
  const odd = frame >= oddAt + 3;
  const who = pop(whoAt);
  const shake = quake(frame, oddAt + 3, 5);
  return (
    <>
      <Stage unit={unit}>
        <Panel id="watch-dial" x={0} y={0} w={PW} h={PH} fill={odd ? "#FECACA" : "#E0E7FF"}>
          <Rays x={197} y={206} frame={frame} fill={odd ? pink : "#C7D2FE"} />
          <Moon x={52} y={106} s={1.2} />
          <Sun x={350} y={306} s={1.05} frame={frame} />
          <g transform={`translate(${shake} ${shake * 0.5})`}>
            <Dial x={197} y={208} r={R} s={pop(0)}>
              {frame >= napAt && <path d={wedge(13, 13 + 3 * over(frame, napAt, 14) + 0.01, R * 0.5, R)} fill={pink} stroke={ink} strokeWidth={2.4} />}
              {/* everyone, at every hour of the day */}
              {away < 1 && Array.from({ length: 110 }, (_, i) => {
                const h = i % 5 === 0 ? noise(i, 31) * 24 : 7 + noise(i, 31) * 15;
                const [x, y] = spot(h, R * (0.57 + 0.36 * noise(i, 32)) + away * 260);
                const s = interpolate(frame, [i * 0.14, i * 0.14 + 7], [0, 1], clamp);
                return <circle key={i} cx={x} cy={y} r={4.6 * s} fill={["#60A5FA", green, colors.orange, "#C4B5FD"][i % 4]} stroke={ink} strokeWidth={1.4} />;
              })}
              {/* his, all in the morning */}
              {habit(8.2, 1.7, R, 5).map(([x, y], i) => {
                const t = interpolate(frame, [hisAt + 5 + i * 0.8, hisAt + 14 + i * 0.8], [0, 1], { ...clamp, easing: (u) => u * u });
                return t > 0 ? <circle key={i} cx={x} cy={y - (1 - t) * 220} r={5.4} fill={colors.orange} stroke={ink} strokeWidth={1.6} /> : null;
              })}
              {odd && [0, 1].map((i) => <circle key={i} cx={ox} cy={oy} r={8 + ((frame * 1.2 + i * 14) % 28)} fill="none" stroke={red} strokeWidth={4} opacity={1 - ((frame * 1.2 + i * 14) % 28) / 28} />)}
              {land > 0 && <circle cx={ox - (1 - land) * 160} cy={oy - (1 - land) * 60} r={9} fill={red} stroke={ink} strokeWidth={2.6} />}
            </Dial>
            {[[0, "0H"], [6, "6H"], [12, "12H"], [18, "18H"]].map(([h, text]) => {
              const [x, y] = spot(h as number, R + (h === 12 ? 4 : 2));
              return <Tag key={h} x={197 + x} y={208 + y} w={42} h={23} text={text as string} size={16} fill={colors.white} scale={pop(4)} />;
            })}
            {frame >= hisAt ? (
              <g transform={`translate(197 ${212 + Math.sin(frame * 0.12) * 1.5}) scale(${3.1 * pop(hisAt)}) rotate(${frame >= napAt ? -14 : 0})`}><CuongHead mood="glad" asleep={frame >= napAt} /></g>
            ) : (
              [[-26, -16, 3], [22, -20, 5], [-4, 20, 7], [32, 16, 4], [-34, 20, 2]].map(([x, y, look], i) => <g key={i} transform={`translate(${197 + x!} ${208 + y!}) scale(1.25)`}><Head look={look!} mood="glad" /></g>)
            )}
            {frame >= napAt && <Zzz x={224} y={176} frame={frame} s={0.95} />}
            <Tag x={78} y={246} w={112} h={34} text="NGỦ TRƯA" size={19} fill={pink} scale={frame >= whoAt ? 0 : pop(napAt + 6)} tilt={-5} />
            {/* the red dot, up close */}
            {who > 0.01 && (
              <g transform={`translate(${197 + ox - 14} ${208 + oy - 4}) scale(${who * (1 + 0.04 * Math.sin(frame * 0.4))})`}>
                <circle cx={6} cy={6} r={48} fill={ink} /><circle r={48} fill={red} stroke={ink} strokeWidth={4} />
                <g transform={`translate(${Math.sin(frame * 0.3) * 4} 4) scale(2.9)`}><Head look="thief" mood="calm" /></g>
              </g>
            )}
          </g>
          <Sign x={197} y={34} w={odd ? 300 : 286} h={50} text={who > 0.01 ? "AI BẤM VẬY?" : odd ? "3H CHIỀU: LẠ QUÁ!" : frame >= hisAt ? "BÁC CƯỜNG" : "NGƯỜI KHÁC"} size={odd && who < 0.01 ? 28 : 35} fill={odd ? red : colors.main} color={odd ? colors.white : ink} scale={who > 0.01 ? who : odd ? pop(oddAt + 3) : frame >= hisAt ? pop(hisAt) : pop(3)} />
        </Panel>
      </Stage>
      <Boom name="pop" at={2} />
      <Boom name="whoosh" at={hisAt} volume={0.3} />
      <Boom name="pop" at={napAt < NEVER ? napAt + 6 : NEVER} />
      <Boom name="thud" at={oddAt < NEVER ? oddAt + 3 : NEVER} volume={0.8} />
      <Boom name="impact" at={whoAt} volume={0.45} />
    </>
  );
};

// --- watch-dog -----------------------------------------------------------------

export const WatchDog = ({ shot, unit, cue }: Props<"watch-dog">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const dogAt = at(shot.dog_at);
  const habitAt = at(shot.habit_at);
  const wagAt = at(shot.wag_at);
  const barkAt = at(shot.bark_at);
  const push = over(frame, 6, Math.max(12, dogAt - 4));
  const trot = over(frame, dogAt - 16, 24);
  const wag = frame >= wagAt && frame < barkAt - 22;
  const bark = frame >= barkAt;
  const R = 74;
  const shake = bark ? Math.sin(frame * 2.2) * 2.5 : 0;
  const rows = [
    { x: 94, y: 94, start: habitAt - 4, dots: habit(3, 1.3, R, 11), color: "#F472B6", hour: 3, hit: wagAt - 14, fill: green },
    { x: 300, y: 94, start: habitAt + 6, dots: habit(8.2, 1.7, R, 5), color: colors.orange, hour: 15, hit: barkAt - 16, fill: red },
  ];
  return (
    <>
      <Stage unit={unit}>
        <Panel id="watch-dog" x={0} y={0} w={PW} h={PH} fill={bark ? "#FECACA" : wag ? "#DCFCE7" : "#FEF3C7"}>
          <g transform={`translate(${shake} ${-shake * 0.6})`}>
            <Rays x={197} y={270} frame={frame} fill={bark ? pink : wag ? "#86EFAC" : "#FDE68A"} />
            <rect x={-10} y={296} width={420} height={70} fill={wood} stroke={ink} strokeWidth={2.6} />
            {/* the old rule goes, on a trolley */}
            {push < 1 && (
              <g transform={`translate(${-push * 330} 0)`}>
                <Person x={292} y={330} s={2.6} look="an" mood="glad" raise={0.42} step={frame * 0.6} />
                <g transform={`rotate(${-6 + Math.sin(frame * 0.5) * 3} 200 316)`}><ClockGuard x={200} y={314} s={2.1} hour={3 + frame * 0.05} frame={frame} stop={1} /></g>
                <path d="M150 316 H258 L268 220" fill="none" stroke={ink} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
                {[166, 240].map((x) => <g key={x} transform={`translate(${x} 328) rotate(${-frame * 22})`} stroke={ink} strokeWidth={2.4}><circle r={9} fill="#64748B" /><path d="M-7 0 H7" stroke={colors.white} /></g>)}
              </g>
            )}
            {rows.map((d, k) => (
              <g key={k}>
                {d.start < NEVER && frame >= d.start && <path d={`M${197 + (k ? 30 : -30)} 210 L${d.x} ${d.y + R}`} stroke={ink} strokeWidth={3} strokeDasharray="4 8" strokeDashoffset={-frame * 0.6} strokeLinecap="round" />}
                <Dial x={d.x} y={d.y} r={R} s={pop(d.start)}>
                  {d.dots.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3.9 * interpolate(frame, [d.start + 5 + i * 0.7, d.start + 11 + i * 0.7], [0, 1], clamp)} fill={d.color} stroke={ink} strokeWidth={1.3} />)}
                  {frame >= d.hit && (() => {
                    const [x, y] = spot(d.hour, R * 0.75);
                    return (
                      <>
                        <circle cx={x} cy={y} r={8 + ((frame * 0.9) % 20)} fill="none" stroke={d.fill} strokeWidth={3.4} opacity={1 - ((frame * 0.9) % 20) / 20} />
                        <circle cx={x} cy={y} r={8.5 * pop(d.hit)} fill={d.fill} stroke={ink} strokeWidth={2.6} />
                      </>
                    );
                  })()}
                </Dial>
                {frame >= d.start && <g transform={`translate(${d.x} ${d.y + 3}) scale(${1.95 * pop(d.start)})`}>{k ? <CuongHead asleep={frame >= d.hit} /> : <Head look="binh" mood={frame >= d.hit ? "glad" : "calm"} />}</g>}
                <Tag x={d.x} y={d.y + R + 9} w={130} h={29} text={k ? "3H CHIỀU: LẠ!" : "3H SÁNG: OK"} size={16} fill={d.fill} scale={pop(d.hit + 4)} />
              </g>
            ))}
            <Dog x={197 + (1 - trot) * 250} y={336} s={1.72} mood={bark ? "bark" : wag || trot < 1 ? "happy" : "calm"} frame={frame} trot={trot > 0 && trot < 1 ? frame * 0.6 : 0} />
            {wag && Array.from({ length: 6 }, (_, i) => {
              const t = ((frame - wagAt + i * 7) % 42) / 42;
              return <text key={i} x={120 + i * 32 + Math.sin(t * 7 + i) * 5} y={270 - t * 80} fontSize={26} fontWeight={900} fill={red} stroke={ink} strokeWidth={3} paintOrder="stroke" opacity={frame - wagAt + i * 7 > 20 ? 1 - t : 0}>♥</text>;
            })}
            {bark && <Waves x={197} y={248} frame={frame} s={1.25} />}
            {bark && [[62, 274, -9], [330, 262, 8]].map(([x, y, tilt], i) => <Sign key={i} x={x!} y={y!} w={106} h={48} text="GÂU!" size={32} fill={gold} scale={pop(barkAt + i * 7) * (1 + 0.08 * Math.sin(frame * 0.6 + i * 2))} tilt={tilt!} />)}
          </g>
        </Panel>
      </Stage>
      <Boom name="whoosh" at={6} volume={0.3} />
      <Boom name="boing" at={dogAt} volume={0.35} />
      <Boom name="pop" at={habitAt} />
      <Boom name="ding" at={wagAt} />
      {barkAt < NEVER && [0, 7, 14].map((d) => <Boom key={d} name="stamp" at={barkAt + d} volume={0.5} />)}
    </>
  );
};

// --- watch-term ----------------------------------------------------------------

export const WatchTerm = ({ shot, unit, cue }: Props<"watch-term">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const nameAt = at(shot.name_at);
  const oddAt = at(shot.odd_at);
  const selfAt = at(shot.self_at);
  const othersAt = at(shot.others_at);
  const card = (i: number) => 8 + i * 77;
  const odd = frame >= oddAt;
  // The glass goes over the days one by one, and stops on today.
  const glass = interpolate(frame, [10, Math.max(20, oddAt)], [0, 4], clamp);
  return (
    <>
      <Stage unit={unit}>
        <Panel id="watch-term" x={0} y={0} w={PW} h={PH} fill="#E0F2FE">
          <Rays x={197} y={280} frame={frame} fill="#BAE6FD" />
          <rect x={-10} y={300} width={420} height={60} fill={wood} stroke={ink} strokeWidth={2.6} />
          {["T2", "T3", "T4", "T5", "HÔM NAY"].map((text, i) => {
            const today = i === 4;
            const hot = today && odd;
            const hop = hot ? -Math.abs(Math.sin(frame * 0.25)) * 5 : Math.sin(frame * 0.1 + i) * 1.5;
            return (
              <g key={text} transform={`translate(${card(i) + 35} ${164 + hop}) scale(${Math.min(1.08, pop(4 + i * 3))}) translate(-35 -46)`}>
                <rect x={4} y={4} width={70} height={92} rx={8} fill={ink} />
                <rect width={70} height={92} rx={8} fill={hot ? red : colors.white} stroke={ink} strokeWidth={2.6} />
                <path d="M1 22 H69" stroke={ink} strokeWidth={2} />
                <Label x={35} y={17} text={text} size={today ? 12 : 16} fill={hot ? colors.white : ink} />
                <g transform={`translate(35 ${today ? 50 : 46}) scale(1.55)`}>{today ? <Head look="thief" mood="calm" /> : <CuongHead mood="glad" />}</g>
                <Label x={35} y={86} text={today ? "15H" : ["8H", "9H", "8H", "7H"][i]!} size={19} fill={hot ? colors.white : ink} />
              </g>
            );
          })}
          {!odd && (
            <g transform={`translate(${card(glass) + 35} ${164 + Math.sin(frame * 0.2) * 4})`} fill="none" strokeLinecap="round">
              <path d="M24 26 L46 52" stroke={ink} strokeWidth={14} /><path d="M24 26 L46 52" stroke={colors.orange} strokeWidth={8} />
              <circle r={36} fill={colors.white} opacity={0.25} /><circle r={36} stroke={ink} strokeWidth={9} /><circle r={36} stroke={gold} strokeWidth={4} />
            </g>
          )}
          {/* compared with his own days, not with the crowd */}
          {frame >= selfAt - 2 && <rect x={3} y={112} width={312} height={106} rx={12} fill="none" stroke="#16A34A" strokeWidth={6} strokeDasharray="14 9" strokeDashoffset={-frame * 0.8} opacity={pop(selfAt - 2)} />}
          <Tag x={158} y={222} w={178} h={32} text="CHÍNH BẠN" size={22} fill={green} scale={pop(selfAt)} />
          <g opacity={over(frame, 14, 12)}>
            {[[34, 322, 2], [78, 330, 3], [122, 322, 4], [276, 322, 5], [320, 330, 6], [362, 322, 7]].map(([x, y, look]) => <Person key={x} x={x!} y={y! + 12} s={1.3} look={look!} mood={frame >= othersAt ? "sad" : "calm"} />)}
          </g>
          {frame >= othersAt && [78, 320].map((x, i) => <Mark key={x} ok={false} x={x} y={300} s={2.3 * pop(othersAt + i * 5)} />)}
          <Dog x={199} y={340} s={1.12} mood={odd && frame < selfAt - 6 ? "bark" : frame >= selfAt ? "happy" : "calm"} frame={frame} />
          <rect width={PW} height={104} fill={colors.white} stroke={ink} strokeWidth={3} />
          <Sign x={197} y={36} w={356} h={52} text="ANOMALY DETECTION" size={27.5} fill={gold} scale={pop(nameAt - 3)} tilt={-1} />
          {frame < nameAt - 3 ? <Label x={197} y={68} text="CÁCH NÀY LÀ GÌ?" size={36} /> : <Label x={197} y={92} text="PHÁT HIỆN BẤT THƯỜNG" size={25} />}
        </Panel>
      </Stage>
      <Boom name="stamp" at={nameAt - 3 < NEVER - 3 ? nameAt - 3 : NEVER} />
      <Boom name="thud" at={oddAt} volume={0.7} />
      <Boom name="pop" at={selfAt} />
      <Boom name="pop" at={othersAt} />
    </>
  );
};

// --- watch-catch ---------------------------------------------------------------

export const WatchCatch = ({ shot, unit, cue }: Props<"watch-catch">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const pressAt = at(shot.press_at);
  const barkAt = at(shot.bark_at);
  const upAt = at(shot.up_at);
  const wrapAt = at(shot.wrap_at);
  const come = over(frame, 0, Math.max(10, pressAt - 10));
  const bark = frame >= barkAt;
  const up = over(frame, upAt - 2, 16);
  const wrapped = frame >= wrapAt;
  const pull = over(frame, wrapAt - 9, 9);
  const since = frame - wrapAt;
  const spin = wrapped ? Math.max(0, 1 - since / 26) * since * 0.9 : 0;
  const shake = bark && !wrapped ? Math.sin(frame * 2.2) * 2.6 : quake(frame, wrapAt, 6);
  const tx = 430 - come * 120 - pull * 160;
  // He lands left of the hammock, then changes sides with the thief as he throws him in.
  const cx = 145 - up * 62 + pull * 247;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="watch-catch" x={0} y={0} w={PW} h={PH} fill={day}>
          <g transform={`translate(${shake} ${shake * 0.5})`}>
            <Alley frame={frame} open={over(frame, barkAt + 2, 9)} />
            {wrapped && Array.from({ length: 22 }, (_, i) => {
              const u = since - i * 0.8;
              if (u < 0) return null;
              const y = Math.min(300 + noise(i, 5) * 38, -20 + u * (4 + noise(i, 3) * 3));
              return <Bill key={i} x={20 + noise(i, 4) * 355 + (y < 300 ? Math.sin(u * 0.2 + i) * 9 : 0)} y={y} tilt={y < 300 ? u * 6 + i * 30 : i * 30} s={1.05} />;
            })}
            <Hammock frame={frame} who={wrapped ? "thief" : up > 0 ? "empty" : "cuong"} shake={bark && !wrapped ? Math.sin(frame * 1.7) * 6 : wrapped ? Math.sin(frame * 0.35) * 9 * Math.max(0.2, 1 - since / 60) : 0} spin={spin} />
            {!bark && <Zzz x={104} y={166} frame={frame} s={1.15} />}
            {!wrapped && (
              <>
                <Person x={tx} y={338 - Math.sin(pull * Math.PI) * 60} s={2.45} look="thief" step={come < 1 ? frame * 0.35 : 0} raise={bark ? 0.95 : 0.35} />
                <Phone x={tx - 62} y={236} s={0.95} tilt={bark ? Math.sin(frame * 1.6) * 9 : -6} fill={bark ? pink : "#DCFCE7"}>
                  {!bark && <g transform={`scale(${frame >= pressAt ? 0.85 : 1})`}><rect x={-23} y={-11} width={46} height={23} rx={5} fill={frame >= pressAt ? "#16A34A" : green} stroke={ink} strokeWidth={2} /><Label x={0} y={4} text="CHUYỂN" size={10.5} /></g>}
                </Phone>
              </>
            )}
            {/* the dog, out of the phone */}
            {bark && !wrapped && (
              <g transform={`translate(${tx - 62} ${214}) scale(${2.1 * pop(barkAt)})`}><DogHead mood="bark" frame={frame} /></g>
            )}
            {bark && !wrapped && <Waves x={tx - 62} y={216} frame={frame} s={1.35} />}
            {up > 0 && <Cuong x={wrapped ? 330 : cx} y={336 - Math.sin(up * Math.PI) * 90} s={2.35} mood={wrapped ? "glad" : "shock"} raise={wrapped ? 0.75 + 0.2 * Math.sin(frame * 0.4) : 0.8} />}
            {wrapped && <Dog x={246} y={338} s={1.12} mood="happy" frame={frame} />}
            {wrapped && since < 16 && <g opacity={1 - since / 16}>{Array.from({ length: 8 }, (_, i) => <circle key={i} cx={145 + Math.cos(i * 0.785) * (30 + since * 5)} cy={222 + Math.sin(i * 0.785) * (20 + since * 3)} r={15} fill={colors.white} stroke={ink} strokeWidth={2.2} />)}</g>}
          </g>
          <Sign x={146} y={42} w={226} h={54} text="GÂU! GÂU!" size={34} fill={gold} scale={wrapped ? 0 : pop(barkAt + 2) * (1 + 0.05 * Math.sin(frame * 0.6))} tilt={-4} />
          <Sign x={197} y={40} w={330} h={58} text="TRẢ LẠI 50 TRIỆU!" size={31} fill={green} scale={pop(wrapAt + 12)} />
        </Panel>
      </Stage>
      <Boom name="pop" at={pressAt} volume={0.6} />
      {barkAt < NEVER && [0, 7, 14, 24, 31].map((d) => <Boom key={d} name="stamp" at={barkAt + d} volume={0.5} />)}
      <Boom name="boing" at={upAt} volume={0.4} />
      <Boom name="whoosh" at={wrapAt < NEVER ? wrapAt - 8 : NEVER} volume={0.45} />
      <Boom name="impact" at={wrapAt} volume={0.5} />
    </>
  );
};

// --- watch-ask -----------------------------------------------------------------

const Noodles = ({ x, y, s = 1, frame }: { x: number; y: number; s?: number; frame: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={ink} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round">
    <path d={`M-4 ${-32 - (frame % 14) * 0.4} q4 -4 0 -8 M5 ${-33 - ((frame + 6) % 14) * 0.4} q4 -4 0 -8`} fill="none" stroke={colors.white} strokeWidth={2.6} />
    <path d="M-14 -28 H14 L10 0 H-10 Z" fill={red} /><path d="M-13 -20 H13 L11.6 -10 H-11.6 Z" fill={colors.white} />
    <ellipse cy={-28} rx={15} ry={4} fill={gold} />
  </g>
);

const Teddy = ({ x, y, s = 1, frame }: { x: number; y: number; s?: number; frame: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${Math.sin(frame * 0.12) * 3}) scale(${s})`} stroke={ink} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round">
    {[-1, 1].map((d) => <g key={d}><ellipse cx={d * 21} cy={-6} rx={11} ry={9} fill="#F9A8D4" /><ellipse cx={d * 26} cy={-36} rx={8} ry={13} transform={`rotate(${d * -40} ${d * 26} -36)`} fill="#F9A8D4" /><circle cx={d * 15} cy={-84} r={8.5} fill="#F9A8D4" /><circle cx={d * 15} cy={-84} r={4} fill="#FBCFE8" strokeWidth={1.2} /></g>)}
    <ellipse cy={-28} rx={25} ry={27} fill="#F9A8D4" /><ellipse cy={-24} rx={15} ry={17} fill="#FBCFE8" strokeWidth={1.4} />
    <circle cy={-68} r={21} fill="#F9A8D4" /><ellipse cy={-61} rx={10} ry={7.6} fill="#FBCFE8" strokeWidth={1.4} />
    <ellipse cy={-65} rx={3.2} ry={2.4} fill={ink} /><path d="M-4 -59 Q0 -55 4 -59" fill="none" strokeWidth={1.6} />
    {[-8, 8].map((ex) => <circle key={ex} cx={ex} cy={-72} r={2.4} fill={ink} strokeWidth={0} />)}
    <path d="M0 -46 L-13 -53 V-39 Z M0 -46 L13 -53 V-39 Z" fill={red} /><circle cy={-46} r={3.4} fill={red} />
  </g>
);

export const WatchAsk = ({ shot, unit, cue }: Props<"watch-ask">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const askAt = at(shot.ask_at);
  const whyAt = at(shot.why_at);
  const roll = over(frame, Math.max(14, askAt - 46), 26);
  const asked = frame >= askAt;
  const love = frame >= whyAt;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="watch-ask" x={0} y={0} w={PW} h={PH} fill={love ? "#FCE7F3" : "#FEF3C7"}>
          <Rays x={197} y={230} frame={frame} fill={love ? "#FBCFE8" : "#FDE68A"} />
          <rect x={-10} y={296} width={420} height={70} fill={wood} stroke={ink} strokeWidth={2.6} />
          {/* what he buys every day */}
          <g stroke={ink} strokeWidth={2.6}><rect x={10} y={74} width={374} height={9} fill="#A16207" /></g>
          {Array.from({ length: 7 }, (_, i) => <Noodles key={i} x={38 + i * 53} y={74} s={1.12 * pop(3 + i * 4)} frame={frame + i * 5} />)}
          <Tag x={197} y={96} w={206} h={32} text="MỌI NGÀY: 1 LY MÌ" size={19} fill={colors.white} scale={pop(10)} />
          <Teddy x={318 + (1 - roll) * 220} y={334} s={2.05} frame={frame} />
          <Person x={62} y={338} s={2.4} look="an" mood={love || roll < 0.5 ? "glad" : asked ? "shock" : "glad"} raise={love ? 0.85 + 0.1 * Math.sin(frame * 0.4) : 0.25} />
          {love && [-1, 1].map((d) => <text key={d} x={62 + d * 11} y={242} textAnchor="middle" fontSize={24 + 3 * Math.sin(frame * 0.5)} fontWeight={900} fill={red} stroke={ink} strokeWidth={3} paintOrder="stroke">♥</text>)}
          <Phone x={184} y={268} s={1.32} tilt={Math.sin(frame * 0.1) * 2} fill={love ? "#DCFCE7" : asked ? "#FDE68A" : day}>
            <g transform="translate(0 -12) scale(1.05)"><DogHead mood={love ? "happy" : asked || roll > 0.6 ? "puzzled" : "calm"} frame={frame} /></g>
            <g transform={`translate(0 28) scale(${pop(askAt + 10) * (love ? 1 + 0.08 * Math.sin(frame * 0.5) : 1)})`}><rect x={-22} y={-9} width={44} height={18} rx={5} fill={green} stroke={ink} strokeWidth={1.8} /><Label x={0} y={4} text="TÔI ĐÂY!" size={8.4} /></g>
          </Phone>
          <Speech x={180} y={180} w={218} lines={["CÓ PHẢI BẠN KHÔNG?"]} fill={colors.white} scale={pop(askAt)} tail={4} size={16.8} />
          {love && Array.from({ length: 8 }, (_, i) => {
            const t = ((frame - whyAt + i * 6) % 48) / 48;
            return <text key={i} x={110 + noise(i, 1) * 240} y={320 - t * 200} fontSize={20 + noise(i, 2) * 16} fontWeight={900} fill={red} stroke={ink} strokeWidth={3} paintOrder="stroke" opacity={frame - whyAt + i * 6 > 10 ? 1 - t : 0}>♥</text>;
          })}
        </Panel>
      </Stage>
      <Boom name="pop" at={10} />
      <Boom name="whoosh" at={askAt < NEVER ? askAt - 44 : NEVER} volume={0.3} />
      <Boom name="boing" at={askAt} volume={0.4} />
      <Boom name="ding" at={whyAt} />
    </>
  );
};
