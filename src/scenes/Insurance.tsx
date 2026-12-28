// A scooter insurance stall (schema.ts "stall", "fleet", "bumpy", "fund",
// "flood", "pullback"): the law of large numbers as Dũng's little business.
// One customer is a gamble; a lot of a hundred still jumps about; pull back to
// a million and every year looks the same, until a flood hits everyone at once.
import type { ReactNode } from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { colors } from "../theme";
import { Cloud, Label, line, Panel, type Point, Sky, Speech, Stage, Tag } from "./Cadets";
import { type Props, Sfx } from "./Shot";

const ink = colors.ink;
const red = "#EF4444";
const green = "#4ADE80";
const pink = "#FCA5A5";
const gold = "#FACC15";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const smooth = (t: number) => t * t * (3 - 2 * t);
const NEVER = 1e9;
const SKIN = ["#FCD9B8", "#F5C9A0", "#E8B48A", "#FFE0C2"];
const PAINT = [colors.orange, colors.sky, "#A7F3D0", "#C4B5FD", colors.main, "#FBCFE8"];
// The panel every shot is drawn on.
const PW = 394;
const PH = 346;

export const thousands = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

// A seeded number in [0, 1) for a pair of indexes.
export const noise = (a: number, b = 0) => {
  const v = Math.sin(a * 127.1 + b * 311.7 + 7.3) * 43758.5453;
  return v - Math.floor(v);
};

export const usePopAt = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (at: number) => (frame < at ? 0 : spring({ frame: frame - at, fps, config: { damping: 10, stiffness: 190 } }));
};

// A scooter from the side, nose to the right, standing on (x, y).
export const Bike = ({ x, y, s = 1, color, angle = 0, spin = 0, rider }: {
  x: number; y: number; s?: number; color: string; angle?: number; spin?: number; rider?: ReactNode;
}) => (
  <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${s})`} stroke={ink} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round">
    {[-13, 14].map((wx) => (
      <g key={wx} transform={`translate(${wx} -6.5) rotate(${spin})`}>
        <circle r={6.2} fill="#374151" />
        <circle r={2.4} fill={colors.white} strokeWidth={1.2} />
        {spin !== 0 && <line x1={-5} x2={5} stroke={colors.white} strokeWidth={1} />}
      </g>
    ))}
    <path d="M12 -22 L9 -30 L4 -31" fill="none" strokeWidth={2.6} />
    <path d="M-20 -12 Q-19 -21 -7 -21 L0 -19 L3 -10 L9 -10 L10 -25 L16 -25 L19 -9 L9 -5 L-13 -6 Z" fill={color} />
    <path d="M-19 -19 Q-10 -25 1 -20 L0 -17 L-18 -16.5 Z" fill={ink} strokeWidth={1.2} />
    <circle cx={15.5} cy={-21} r={2.6} fill={gold} strokeWidth={1.4} />
    {rider}
  </g>
);

type Look = "dung" | "binh" | "an" | "sep" | "thief" | number;
export type Mood = "calm" | "glad" | "shock" | "sad";

export const Head = ({ look, mood }: { look: Look; mood: Mood }) => {
  const skin = typeof look === "number" ? SKIN[look % SKIN.length] : look === "thief" ? SKIN[1] : SKIN[0];
  const hair = typeof look === "number" ? ["#111111", "#7C2D12", "#3F2A1D"][look % 3] : "#111111";
  return (
    <g stroke={ink} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round">
      {look === "binh" && <circle cy={-13} r={5.5} fill={hair} />}
      <circle r={11} fill={skin} />
      {look === "thief" ? (
        <>
          <path d="M-11.5 -1 Q-12 -13 0 -13 Q12 -13 11.5 -1 Z" fill="#1F2937" />
          <rect x={-11} y={-2} width={22} height={7} rx={3} fill="#1F2937" />
          <circle cx={-4} cy={1.5} r={2.2} fill={colors.white} strokeWidth={0.8} />
          <circle cx={4} cy={1.5} r={2.2} fill={colors.white} strokeWidth={0.8} />
          <path d="M-3 8 Q1 10 4 7" fill="none" strokeWidth={1.6} />
        </>
      ) : (
        <>
          <path d={look === "an" ? "M-11 1 Q-14 -10 -8 -12 L-6 -17 L-2 -12.5 L2 -17.5 L4.5 -12.5 Q14 -11 11 1 Q8 -6 0 -5.5 Q-8 -6 -11 1 Z" : look === "sep" ? "M-11 -1 Q-13 -13 2 -13 Q13 -12 11 -2 Q7 -8 -2 -7.5 Q-8 -7 -11 -1 Z" : look === "dung" ? "M-11 0 Q-13 -13 2 -13 Q13 -12 11 0 Q8 -7 -2 -6 Q-9 -5 -11 0 Z" : "M-11 1 Q-13 -12 0 -12 Q13 -12 11 1 Q7 -6 0 -6 Q-7 -6 -11 1 Z"} fill={hair} strokeWidth={1.6} />
          {look === "sep" && <path d="M-7 -3.5 L-2 -2 M7 -3.5 L2 -2" fill="none" strokeWidth={2} />}
          {look === "dung" && <path d="M-12 1 Q-14 -16 0 -16 Q14 -16 12 1" fill="none" stroke={colors.orange} strokeWidth={3} />}
          {look === "dung" && [-12, 12].map((x) => <rect key={x} x={x - 2.5} y={-3} width={5} height={8} rx={2} fill={colors.orange} strokeWidth={1.4} />)}
          <circle cx={-4} cy={1} r={mood === "shock" ? 2.2 : 1.5} fill={mood === "shock" ? colors.white : ink} strokeWidth={mood === "shock" ? 1.4 : 0} />
          <circle cx={4} cy={1} r={mood === "shock" ? 2.2 : 1.5} fill={mood === "shock" ? colors.white : ink} strokeWidth={mood === "shock" ? 1.4 : 0} />
          {mood === "shock" ? <ellipse cy={6.8} rx={2.8} ry={2.4} fill="#7F1D1D" strokeWidth={1.2} /> : <path d={mood === "glad" ? "M-4 5 Q0 10 4 5" : mood === "sad" ? "M-4 8 Q0 3.5 4 8" : "M-3 6 Q0 7.5 3 6"} fill="none" strokeWidth={1.7} />}
        </>
      )}
    </g>
  );
};

// A figure from the front, feet on (x, y). `step` swings the legs, `raise`
// lifts the arms (0 to 1).
export const Person = ({ x, y, s = 1, look, mood = "calm", step = 0, raise = 0, color }: {
  x: number; y: number; s?: number; look: Look; mood?: Mood; step?: number; raise?: number; color?: string;
}) => {
  const swing = Math.sin(step) * 5;
  const body = color ?? (look === "dung" ? colors.sky : look === "binh" ? colors.orange : look === "an" ? "#60A5FA" : look === "sep" ? "#334155" : look === "thief" ? "#374151" : PAINT[(look * 5 + 1) % PAINT.length]!);
  return (
    <g transform={`translate(${x} ${y - Math.abs(Math.sin(step)) * 2}) scale(${s})`} stroke={ink} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round">
      <path d={`M-5 -14 L${-5 + swing} -1 M5 -14 L${5 - swing} -1`} fill="none" strokeWidth={5} />
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(${side * 9} -31) rotate(${side * (-20 - 130 * raise)})`}>
          <rect x={-3} y={0} width={6} height={15} rx={3} fill={body} />
          <circle cy={16} r={3} fill={SKIN[0]} strokeWidth={1.4} />
        </g>
      ))}
      <path d="M-11 -12 L-9.5 -33 Q0 -38 9.5 -33 L11 -12 Z" fill={body} />
      {look === "sep" && <path d="M-5 -35 L0 -27 L5 -35 Z" fill={colors.white} strokeWidth={1.4} />}
      {look === "sep" && <path d="M-2 -33 L2 -33 L3 -19 L0 -15 L-3 -19 Z" fill={red} strokeWidth={1.4} />}
      {look === "thief" && [-28, -20].map((sy) => <line key={sy} x1={-9.5} x2={9.5} y1={sy} y2={sy} stroke={colors.white} strokeWidth={3} strokeLinecap="butt" />)}
      <g transform="translate(0 -44)">
        <Head look={look} mood={mood} />
      </g>
    </g>
  );
};

// A banknote, its amount written on it.
const Note = ({ x, y, text, fill = green, s = 1, tilt = 0, w = 42 }: { x: number; y: number; text: string; fill?: string; s?: number; tilt?: number; w?: number }) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
      <rect x={-w / 2} y={-10} width={w} height={20} rx={3} fill={fill} stroke={ink} strokeWidth={2} />
      <Label x={0} y={5} text={text} size={14} />
    </g>
  ) : null;

const GROUND = 288;

// A row of tube houses, a street lamp, the pavement and the road. `night` and
// `storm` (0 to 1) darken the sky; windows and lamp light up.
const Town = ({ frame, night = 0, storm = 0 }: { frame: number; night?: number; storm?: number }) => {
  const dark = Math.max(night, storm * 0.55);
  return (
    <>
      <Sky frame={frame} width={PW} speed={0.35 + storm} rows={[{ y: 62, s: 0.8, from: 300 }, { y: 84, s: 0.55, from: 120 }]} />
      {[[196, 62, 132], [256, 50, 158], [304, 54, 120], [356, 60, 146], [-10, 48, 150]].map(([x, w, top], i) => (
        <g key={x} stroke={ink} strokeWidth={2.2}>
          <rect x={x} y={top} width={w} height={GROUND - top!} fill={["#FECACA", "#FEF08A", "#BBF7D0", "#DDD6FE", "#FED7AA"][i]} />
          <path d={`M${x! - 3} ${top} L${x! + w! + 3} ${top}`} strokeWidth={6} strokeLinecap="round" />
          {[0, 1, 2].map((r) => [0.28, 0.72].map((c) => (
            <rect key={`${r}${c}`} x={x! + w! * c - 6} y={top! + 14 + r * 30} width={12} height={16} fill={dark > 0.3 && noise(i * 9 + r, c * 10) > 0.35 ? gold : "#E0F2FE"} strokeWidth={1.6} />
          )))}
        </g>
      ))}
      <rect width={PW} height={PH} fill="#1E1B4B" opacity={dark * 0.6} />
      <g opacity={night}>
        <circle cx={352} cy={76} r={13} fill="#FEF9C3" stroke={ink} strokeWidth={2} />
        {[[210, 70], [250, 90], [300, 66], [330, 104]].map(([x, y], i) => (
          <circle key={x} cx={x} cy={y} r={1.4 + Math.sin(frame * 0.2 + i) * 0.6} fill="#FEF9C3" />
        ))}
      </g>
      <rect x={-5} y={GROUND - 8} width={410} height={22} fill={dark > 0.4 ? "#94A3B8" : "#E7E5E4"} stroke={ink} strokeWidth={2.4} />
      <rect x={-5} y={GROUND + 14} width={410} height={60} fill={dark > 0.4 ? "#334155" : "#64748B"} stroke={ink} strokeWidth={2.4} />
      {Array.from({ length: 6 }, (_, i) => (
        <rect key={i} x={i * 72 + 12} y={GROUND + 34} width={34} height={4} fill={colors.white} />
      ))}
      {/* the traffic, until the storm */}
      {storm < 0.4 && [0, 1].map((i) => {
        const x = ((frame * (2.3 + i * 0.9) + 90 + i * 260) % 620) - 80;
        return (
          <g key={i} opacity={1 - storm * 2.5}>
            <Bike x={x} y={GROUND + 44 + i * 12} s={1.05} color={PAINT[3 + i]!} spin={frame * 26}
              rider={<g transform="translate(-6 -8) scale(0.72)"><Person x={0} y={0} look={5 + i} /></g>} />
          </g>
        );
      })}
    </>
  );
};

// Dũng's stall: a striped awning, a sign, Dũng at the counter with his cash
// box. `shutter` (0 to 1) rolls a metal shutter down over it.
const Booth = ({ frame, mood, shutter = 0, dung = true }: { frame: number; mood: Mood; shutter?: number; dung?: boolean }) => (
  <g stroke={ink} strokeWidth={2.4} strokeLinejoin="round">
    <rect x={18} y={138} width={148} height={GROUND - 138} fill="#FFEDD5" />
    {dung && <Person x={112} y={266 + Math.sin(frame * 0.12) * 1.2} s={1.35} look="dung" mood={mood} raise={mood === "shock" ? 0.9 : mood === "glad" ? 0.6 + 0.2 * Math.sin(frame * 0.4) : 0} />}
    <rect x={14} y={236} width={156} height={GROUND - 236} fill={colors.main} />
    {[44, 74, 104, 134].map((x) => <line key={x} x1={x} x2={x} y1={246} y2={GROUND} strokeWidth={1.4} />)}
    <rect x={32} y={214} width={42} height={23} rx={3} fill="#94A3B8" />
    <rect x={44} y={211} width={18} height={4} fill={ink} />
    {shutter > 0 && (
      <g>
        <rect x={20} y={138} width={144} height={(GROUND - 138) * shutter} fill="#CBD5E1" />
        {Array.from({ length: Math.floor(shutter * 13) }, (_, i) => <line key={i} x1={20} x2={164} y1={148 + i * 11} y2={148 + i * 11} strokeWidth={1.4} />)}
      </g>
    )}
    {Array.from({ length: 6 }, (_, i) => (
      <path key={i} d={`M${10 + i * 27.3} 122 L${10 + (i + 1) * 27.3} 122 L${10 + (i + 1) * 27.3} 144 Q${10 + (i + 0.5) * 27.3} ${154 + Math.sin(frame * 0.12 + i) * 1.6} ${10 + i * 27.3} 144 Z`} fill={i % 2 ? colors.white : red} />
    ))}
    <rect x={8} y={94} width={168} height={30} rx={5} fill={colors.white} />
    <g stroke="none"><Label x={92} y={116} text="BẢO HIỂM XE" size={20} /></g>
  </g>
);

// --- stall -----------------------------------------------------------------

export const Stall = ({ shot, unit, cue }: Props<"stall">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = (phrase?: string) => cue(phrase) ?? NEVER;
  const payAt = at(shot.pay_at);
  const safeAt = at(shot.safe_at);
  const stealAt = at(shot.steal_at);
  const claimAt = Math.max(at(shot.claim_at), stealAt + 30);
  const shutAt = at(shot.shut_at);

  const pay = smooth(interpolate(frame, [payAt, payAt + 18], [0, 1], clamp));
  const night = interpolate(frame, [stealAt - 8, stealAt, claimAt - 6, claimAt + 4], [0, 1, 1, 0], clamp);
  const sneak = interpolate(frame, [stealAt - 4, stealAt + 10], [0, 1], clamp);
  const ride = interpolate(frame, [stealAt + 12, stealAt + 34], [0, 1], clamp) ** 2;
  const claimed = frame >= claimAt;
  const drop = interpolate(frame, [claimAt, claimAt + 9], [0, 1], clamp) ** 2;
  const land = frame - claimAt - 9;
  const squash = land >= 0 ? Math.sin(land * 0.9) * 6 * Math.max(0, 1 - land / 14) : 0;
  const drained = interpolate(frame, [claimAt, claimAt + 26], [0, 1], clamp);
  const money = frame < payAt + 18 ? 0 : 0.5 - 30 * drained;
  const missing = frame >= stealAt + 24 && !claimed;
  const shock = claimed;
  const glad = frame >= safeAt && frame < stealAt - 10;
  const shut = interpolate(frame, [shutAt - 4, shutAt + 8], [0, 0.42], clamp) + (frame > shutAt + 8 ? Math.sin(frame * 0.8) * 0.015 : 0);
  const till = money === 0 ? "0 đ" : money > 0 ? "+500K" : `−${(-money).toFixed(1).replace(".", ",")} TRIỆU`;
  const bob = Math.sin(frame * 0.12) * 1.5;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="stall-street" x={0} y={0} w={PW} h={PH} fill="#BAE6FD">
          <Town frame={frame} night={night} />
          <Booth frame={frame} mood={shock ? "shock" : glad ? "glad" : "calm"} shutter={frame >= shutAt - 4 ? shut : 0} />
          <Person x={218} y={GROUND + 4 + bob * 0.4 - (glad ? Math.abs(Math.sin(frame * 0.25)) * 7 : 0)} s={1.55} look="binh" mood={missing ? "shock" : claimed || glad ? "glad" : "calm"} raise={missing ? 0.95 : claimed || glad ? 0.7 : pay > 0 && pay < 1 ? 0.5 : 0} />
          {/* her scooter, the thief who takes it, and the new one */}
          {ride < 1 && (
            <Bike x={312 + ride * 170} y={GROUND + 6} s={1.85} color={colors.orange} spin={ride * 900} angle={ride > 0 ? -7 : 0}
              rider={ride > 0 ? <g transform="translate(-6 -8) scale(0.62)"><Person x={0} y={0} look="thief" /></g> : undefined} />
          )}
          {sneak > 0 && ride === 0 && <Person x={412 - sneak * 98} y={GROUND + 4} s={1.3} look="thief" step={frame * 0.8} />}
          {claimed && (
            <g transform={`translate(312 ${GROUND + 6}) scale(${1 + squash * 0.012} ${1 - squash * 0.02})`}>
              <Bike x={0} y={-260 * (1 - drop)} s={1.95} color={green} />
            </g>
          )}
          <Tag x={314} y={196} w={112} h={32} text="30 TRIỆU" size={21} fill={colors.main} scale={pop(claimAt + 10)} tilt={-4} />
          {missing && <Speech x={262} y={194} w={104} lines={["XE TÔI!"]} fill={colors.white} scale={pop(stealAt + 24)} tail={-26} size={21} />}
          {/* money: her note goes in, a stream of notes goes out */}
          {pay > 0 && pay < 1 && <Note x={226 - pay * 172} y={228 - Math.sin(pay * Math.PI) * 60 - pay * 14} text="500K" tilt={pay * -340} s={1.15} />}
          {Array.from({ length: 9 }, (_, i) => {
            const t = interpolate(frame, [claimAt + i * 2.5, claimAt + i * 2.5 + 18], [0, 1], clamp);
            return t > 0 && t < 1 ? <Note key={i} x={54 + t * 256} y={212 - Math.sin(t * Math.PI) * (70 + i * 5) + t * 30} text="" w={26} tilt={t * 300 + i * 40} s={0.9} /> : null;
          })}
          {/* what is left in Dũng's till */}
          <g transform={`translate(197 34) scale(${1 + (claimed ? 0.08 * Math.max(0, 1 - (frame - claimAt) / 30) * Math.sin(frame * 1.2) : 0)})`}>
            <rect x={-176} y={-22} width={352} height={44} rx={9} fill={money < 0 ? red : money > 0 ? green : colors.white} stroke={ink} strokeWidth={3} />
            <Label x={-162} y={7} text="KÉT CỦA DŨNG" size={18} anchor="start" fill={money < 0 ? colors.white : ink} />
            <Label x={82} y={9} text={till} size={24} fill={money < 0 ? colors.white : ink} />
          </g>
          <Tag x={92} y={180} w={128} h={34} text="LỜI 500K!" size={22} fill={green} scale={pop(safeAt) * interpolate(frame, [stealAt - 8, stealAt - 2], [1, 0], clamp)} tilt={-4} />
          <Tag x={92} y={212} w={140} h={36} text="SẬP TIỆM?" size={23} fill={red} color={colors.white} scale={pop(shutAt + 6)} tilt={-5} />
        </Panel>
      </Stage>
      {payAt < NEVER && <Sfx name="pop" delay={payAt + 16} volume={0.4} />}
      {safeAt < NEVER && <Sfx name="ding" delay={safeAt} volume={0.35} />}
      {stealAt < NEVER && <Sfx name="whoosh" delay={stealAt + 12} volume={0.5} />}
      {claimAt < NEVER && <Sfx name="thud" delay={claimAt + 9} volume={0.6} />}
      {shutAt < NEVER && <Sfx name="stamp" delay={shutAt + 6} volume={0.5} />}
    </>
  );
};

// --- the city, seen from further and further away ---------------------------

// Nested tens: at z = 0 a lot of 100 scooters fills the view, at 1 a district
// of 100 lots, at 2 a city of 100 districts (a million scooters); at −1 one
// scooter (when the lot is 10 × 10). Each picture is one tile, a tenth as
// wide, of the next, so pulling back never cuts.
const TILE = 4;
const World = ({ id, w, h, cols, z, frame, gone, stolenShare = 0, year = 0 }: {
  id: string; w: number; h: number; cols: number; z: number; frame: number; gone?: (i: number) => number; stolenShare?: number; year?: number;
}) => {
  const rows = 100 / cols;
  const fx = (TILE * w) / 9;
  const fy = (TILE * h) / 9;
  const layer = (depth: number) => {
    const k = 10 ** (depth - z);
    return `translate(${fx * (1 - k)} ${fy * (1 - k)}) scale(${k})`;
  };
  const cw = w / cols;
  const ch = h / rows;
  const s = Math.min(cw / 42, ch / 44);
  const tiles = Array.from({ length: 100 }, (_, i) => [i % 10, Math.floor(i / 10)] as const);
  const tint = ["#FED7AA", "#BAE6FD", "#BBF7D0", "#DDD6FE", "#FEF08A", "#FBCFE8"];
  return (
    <g>
      <defs>
        {/* a lot's scooters and a district's lots, as textures */}
        <pattern id={`${id}-lot`} width={w / 10 / cols} height={h / 10 / rows} patternUnits="userSpaceOnUse">
          <rect x={w / 10 / cols * 0.22} y={h / 10 / rows * 0.25} width={w / 10 / cols * 0.56} height={h / 10 / rows * 0.5} rx={0.3} fill={ink} opacity={0.72} />
        </pattern>
        <pattern id={`${id}-district`} width={w / 100} height={h / 100} patternUnits="userSpaceOnUse">
          <rect x={w / 1000} y={h / 1000} width={w / 125} height={h / 125} fill={ink} opacity={0.2} />
        </pattern>
      </defs>
      {z > 1 && (
        <g transform={layer(2)}>
          <rect width={w} height={h} fill="#64748B" />
          {tiles.map(([c, r], i) => (
            <g key={i}>
              <rect x={(c * w) / 10 + 1} y={(r * h) / 10 + 1} width={w / 10 - 2} height={h / 10 - 2} rx={1.5} fill={tint[(c * 5 + r * 3 + (i >> 4)) % 6]} />
              <rect x={(c * w) / 10 + 1} y={(r * h) / 10 + 1} width={w / 10 - 2} height={h / 10 - 2} rx={1.5} fill={`url(#${id}-district)`} />
            </g>
          ))}
        </g>
      )}
      {z > 0 && z < 2 && (
        <g transform={layer(1)}>
          <rect width={w} height={h} fill={tint[(TILE * 8 + 2) % 6]} />
          {tiles.map(([c, r], i) => (
            <g key={i}>
              <rect x={(c * w) / 10 + 0.8} y={(r * h) / 10 + 0.8} width={w / 10 - 1.6} height={h / 10 - 1.6} rx={1} fill={colors.white} stroke={ink} strokeWidth={0.5} />
              <rect x={(c * w) / 10 + 0.8} y={(r * h) / 10 + 0.8} width={w / 10 - 1.6} height={h / 10 - 1.6} rx={1} fill={`url(#${id}-lot)`} />
            </g>
          ))}
        </g>
      )}
      {z < 1 && (
        <g transform={layer(0)}>
          <rect width={w} height={h} fill="#E7E5E4" />
          {Array.from({ length: cols + 1 }, (_, c) => Array.from({ length: rows }, (_, r) => (
            <line key={`${c}-${r}`} x1={c * cw} x2={c * cw} y1={r * ch + ch * 0.12} y2={r * ch + ch * 0.92} stroke={colors.white} strokeWidth={cw * 0.05} />
          )))}
          {Array.from({ length: 100 }, (_, i) => {
            const c = i % cols;
            const r = Math.floor(i / cols);
            const away = gone?.(i) ?? 0;
            const x = c * cw + cw / 2;
            const y = r * ch + ch * 0.86;
            return (
              <g key={i}>
                {away > 0 && <ellipse cx={x} cy={y - ch * 0.3} rx={cw * 0.46} ry={ch * 0.42} fill={pink} stroke={red} strokeWidth={2} />}
                {away < 1 && <Bike x={x + away ** 2 * 60} y={y - away ** 1.5 * h * 1.1} s={s * (1 + away * 1.1)} angle={away * -25} color={away > 0 ? red : PAINT[(i * 7 + r) % PAINT.length]!} />}
              </g>
            );
          })}
        </g>
      )}
      {/* far out: headlights on the avenues, and red specks for the stolen */}
      {z >= 1.95 && (
        <g>
          {Array.from({ length: 22 }, (_, i) => {
            const along = (noise(i, 1) + frame * (0.0015 + noise(i, 2) * 0.002)) % 1;
            const lane = 1 + Math.floor(noise(i, 3) * 9);
            return i % 2 ? <circle key={i} cx={along * w} cy={(lane * h) / 10} r={1.7} fill={gold} stroke={ink} strokeWidth={0.6} /> : <circle key={i} cx={(lane * w) / 10} cy={(1 - along) * h} r={1.7} fill={colors.white} stroke={ink} strokeWidth={0.6} />;
          })}
          {stolenShare > 0 && Array.from({ length: 100 }, (_, i) => (
            <circle key={i} cx={(i % 10 + 0.12 + 0.76 * noise(i, year + 5)) * (w / 10)} cy={(Math.floor(i / 10) + 0.15 + 0.7 * noise(i, year + 60)) * (h / 10)} r={2.6 * stolenShare} fill={red} stroke={ink} strokeWidth={0.7} />
          ))}
        </g>
      )}
    </g>
  );
};

// --- fleet -----------------------------------------------------------------

const VIEW = 188;
const LEDGER = { base: 326, slot: 41, left: 62, scale: 27 };

export const Fleet = ({ shot, durationInFrames, unit, cue }: Props<"fleet">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = (phrase: string | undefined, share: number) => cue(phrase) ?? Math.round(durationInFrames * share);
  const smallAt = at(shot.small_at, 0.25);
  const smallEnd = Math.max(smallAt + 16, at(shot.small_end_at, 0.55));
  const zoomAt = at(shot.zoom_at, 0.6);
  const bigAt = Math.max(zoomAt + 24, at(shot.big_at, 0.7));
  const bigEnd = Math.max(bigAt + 16, at(shot.big_end_at, 0.88));
  const stampAt = at(shot.stamp_at, 0.92);
  const years = shot.small.length;

  const z = 2 * smooth(interpolate(frame, [zoomAt, bigAt - 4], [0, 1], clamp));
  const big = frame >= zoomAt + 10;
  const [from, to] = big ? [bigAt, bigEnd] : [smallAt, smallEnd];
  const step = (to - from) / years;
  const progress = (frame - from) / step;
  const year = Math.max(-1, Math.min(years - 1, Math.floor(progress)));
  const within = progress - year; // how far into this year
  const running = progress >= 0 && progress < years + 0.6;

  // The year's stolen scooters: seeded places in the lot.
  const taken = !big && year >= 0 && running ? Array.from({ length: shot.small[year]! }, (_, k) => 20 + Math.floor(noise(year + 1, k + 3) * 80)) : [];
  const gone = (i: number) => {
    const k = taken.indexOf(i);
    if (k >= 0) return interpolate(within, [0.02 + k * 0.08, 0.75 + k * 0.08], [0.02, 1], clamp);
    return 0;
  };
  const parked = interpolate(frame, [0, Math.max(20, smallAt * 0.8)], [0, 1], clamp);
  const values = big ? shot.big.map((v) => v / 10000) : shot.small;
  const lineY = LEDGER.base - shot.break_even * LEDGER.scale;
  const bars = big ? pop(zoomAt + 10) : 1;
  const losing = !big && year >= 0 && values[year]! > shot.break_even;
  const count = 10 ** (2 + 2 * z);
  const customers = z >= 2 ? "1.000.000" : z <= 0 ? "100" : thousands(Number(count.toPrecision(2)));
  return (
    <>
      <Stage unit={unit}>
        <Panel id="fleet" x={0} y={0} w={PW} h={PH} fill={colors.white}>
          <svg width={PW} height={VIEW} viewBox={`0 0 ${PW} ${VIEW}`}>
            <World id="fleet" w={PW} h={VIEW} cols={20} z={z} frame={frame} gone={gone} stolenShare={big && year >= 0 ? interpolate(within, [0, 0.25], [0.3, 1], clamp) : 0} year={year} />
            {/* the lot fills up, one column after another, a scooter riding in */}
            {parked < 1 && <rect x={parked * PW} width={PW} height={VIEW} fill="#E7E5E4" />}
            {parked < 1 && <Bike x={parked * PW} y={120} s={1.5} color={colors.main} spin={frame * 30} />}
          </svg>
          <line x1={0} x2={PW} y1={VIEW} y2={VIEW} stroke={ink} strokeWidth={3.4} />
          <Tag x={118} y={22} w={z > 0 ? 212 : 150} h={32} text={`${customers} KHÁCH`} size={21} fill={colors.main} scale={pop(8)} />
          <Tag x={330} y={22} w={96} h={32} text={`NĂM ${Math.max(1, year + 1)}`} size={20} fill={colors.white} scale={running ? 1 : 0} />

          {/* Dũng's ledger */}
          <Label x={LEDGER.left} y={212} text={big ? "NGHÌN XE MẤT MỖI NĂM (TRÊN 1 TRIỆU)" : "SỐ XE MẤT MỖI NĂM (TRÊN 100)"} size={14.5} anchor="start" />
          <line x1={LEDGER.left - 4} x2={PW - 6} y1={LEDGER.base} y2={LEDGER.base} stroke={ink} strokeWidth={3} />
          {values.map((v, i) => {
            const t = progress - i;
            if (t < 0) return null;
            const grow = interpolate(t, [0, 0.55], [0, 1], { ...clamp, easing: smooth });
            const x = LEDGER.left + i * LEDGER.slot + 3;
            const height = v * LEDGER.scale * grow;
            const loss = v > shot.break_even;
            return (
              <g key={`${big}-${i}`} opacity={bars}>
                <rect x={x} y={LEDGER.base - height} width={LEDGER.slot - 8} height={height} fill={loss && grow > 0.6 ? red : green} stroke={ink} strokeWidth={2.2} />
                <Label x={x + LEDGER.slot / 2 - 4} y={LEDGER.base - height - 4} text={big ? (shot.big[i]! / 1000).toFixed(1).replace(".", ",") : `${v}`} size={17} />
                {loss && t > 0.5 && <Label x={x + LEDGER.slot / 2 - 4} y={LEDGER.base - 8} text="LỖ" size={17} fill={colors.white} />}
              </g>
            );
          })}
          <line x1={LEDGER.left - 4} x2={PW - 4} y1={lineY} y2={lineY} stroke={red} strokeWidth={2.6} strokeDasharray="7 5" />
          <Label x={31} y={lineY - 8} text="HOÀ" size={13} fill="#B91C1C" />
          <Label x={31} y={lineY + 5} text="VỐN" size={13} fill="#B91C1C" />
          <g transform={`translate(${31 + (losing ? Math.sin(frame * 1.4) * 1.5 : 0)} ${322 + Math.sin(frame * 0.15)})`}>
            <Head look="dung" mood={losing ? "shock" : big && year >= 2 ? "glad" : "calm"} />
          </g>
          {shot.stamp && <Tag x={226} y={246} w={250} h={36} text={shot.stamp} size={23} fill={colors.main} scale={frame >= stampAt ? 1.5 - 0.5 * Math.min(1.1, pop(stampAt)) : 0} tilt={-3} />}
        </Panel>
      </Stage>
      {shot.small.map((v, i) => (
        <Sfx key={i} name={v > shot.break_even ? "thud" : "tick"} delay={Math.round(smallAt + (i * (smallEnd - smallAt)) / years)} volume={0.35} />
      ))}
      <Sfx name="whoosh" delay={zoomAt} volume={0.5} />
      {shot.big.map((_, i) => (
        <Sfx key={i} name="tick" delay={Math.round(bigAt + (i * (bigEnd - bigAt)) / years)} volume={0.35} />
      ))}
      {shot.stamp && <Sfx name="stamp" delay={stampAt} volume={0.5} />}
    </>
  );
};

// --- bumpy -----------------------------------------------------------------

const ROAD = { left: 26, right: 366, base: 268, scale: 52 };

export const Bumpy = ({ shot, durationInFrames, unit, cue }: Props<"bumpy">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = (phrase: string | undefined, share: number) => cue(phrase) ?? Math.round(durationInFrames * share);
  const smoothAt = at(shot.smooth_at, 0.5);
  const endAt = Math.max(smoothAt + 10, at(shot.end_at, 0.75)) + 12;
  const nameAt = at(shot.name_at, 0.88);
  const n = shot.rates.length;
  const X = (i: number) => ROAD.left + ((ROAD.right - ROAD.left) * i) / (n - 1);
  const Y = (rate: number) => ROAD.base - rate * ROAD.scale;
  const height = (x: number) => {
    const i = Math.max(0, Math.min(n - 1, ((x - ROAD.left) / (ROAD.right - ROAD.left)) * (n - 1)));
    const k = Math.min(n - 2, Math.floor(i));
    return Y(shot.rates[k]! + (shot.rates[k + 1]! - shot.rates[k]!) * (i - k));
  };
  const along = interpolate(frame, [4, smoothAt, endAt], [0, 0.6, 0.955], clamp);
  const x = ROAD.left + (ROAD.right - ROAD.left) * along;
  const back = height(x - 13);
  const front = height(x + 13);
  const rough = Math.min(1, Math.abs(front - back) / 14);
  const moving = frame < endAt;
  const angle = Math.max(-38, Math.min(38, (Math.atan2(front - back, 26) * 180) / Math.PI));
  const hop = moving ? rough * Math.abs(Math.sin(frame * 0.7)) * 9 : 0;
  const y = Math.min((back + front) / 2, height(x)) - hop;
  const seen: Point[] = shot.rates.map((r, i) => [X(i), Y(r)] as const).filter(([px]) => px <= x + 20);
  seen.push([Math.min(x + 20, ROAD.right), height(Math.min(x + 20, ROAD.right))]);
  const calm = along > 0.62;
  const last = seen.at(-1)!;
  const arrived = pop(endAt);
  return (
    <>
      <Stage unit={unit}>
        <Panel id="bumpy" x={0} y={0} w={PW} h={PH} fill="#BAE6FD">
          <circle cx={348} cy={40} r={20} fill={gold} stroke={ink} strokeWidth={2.4} />
          <Sky frame={frame} width={PW} speed={moving ? 1.6 : 0.6} rows={[{ y: 40, s: 0.8, from: 130 }, { y: 86, s: 0.6, from: 290 }, { y: 66, s: 0.5, from: 30 }]} />
          <path d={`M0 210 Q60 ${176} 130 206 T270 196 T400 204 L400 300 L0 300 Z`} fill="#D9F99D" stroke={ink} strokeWidth={1.6} />
          {/* the road so far, and the 1 % it settles on */}
          <path d={`${line(seen)} L${last[0].toFixed(1)} 302 L${ROAD.left} 302 Z`} fill="#86EFAC" />
          <path d={line(seen)} fill="none" stroke={ink} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
          <path d={line(seen)} fill="none" stroke="#64748B" strokeWidth={4.5} strokeLinejoin="round" strokeLinecap="round" />
          <line x1={0} x2={PW} y1={Y(1)} y2={Y(1)} stroke={red} strokeWidth={3} strokeDasharray="9 6" />
          <Tag x={32} y={Y(1) - 19} w={48} h={26} text="1%" size={19} fill={pink} scale={1} />
          <Label x={212} y={22} text="TỶ LỆ MẤT XE" size={15} anchor="start" />
          <path d="M202 25 L202 9 M197 14 L202 8 L207 14" fill="none" stroke={ink} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
          {/* dust */}
          {moving && [0, 1, 2].map((i) => {
            const t = ((frame + i * 4) % 12) / 12;
            return <circle key={i} cx={x - 26 - t * 18} cy={y - 4 - t * 10} r={2 + t * 5} fill={colors.white} stroke={ink} strokeWidth={1.4} opacity={1 - t} />;
          })}
          <Bike x={x} y={y - 4 + (moving ? 0 : Math.sin(frame * 0.5) * 0.7)} s={1.25} color={colors.orange} angle={angle} spin={frame * 28 + 1}
            rider={<g transform={`translate(-7 ${-9 - hop * 0.6}) scale(0.72)`}><Person x={0} y={0} look="dung" mood={calm ? "glad" : "shock"} raise={calm ? 0 : 0.8 * rough} /></g>} />
          <Speech x={Math.min(x + 6, 316)} y={y - 80} w={calm ? 104 : 100} lines={[calm ? "ÊM RU!" : "Á Á Á!"]} fill={calm ? green : colors.white} scale={calm ? arrived : frame > 40 && rough > 0.2 ? 1 : 0} tail={Math.max(-10, Math.min(34, x - 316))} size={20} />
          {/* the axis: how many customers so far */}
          <rect x={-4} y={300} width={404} height={60} fill={colors.white} stroke={ink} strokeWidth={2.6} />
          {["10", "100", "1.000", "10.000", "100.000", "1 triệu"].map((text, i) => {
            const px = ROAD.left + ((ROAD.right - ROAD.left) * i) / 5;
            return (
              <g key={text}>
                <line x1={px} x2={px} y1={296} y2={305} stroke={ink} strokeWidth={2.6} />
                <Label x={i === 5 ? px - 4 : px} y={319} text={text} size={14} fill={px <= x + 22 ? ink : "#9CA3AF"} />
              </g>
            );
          })}
          <Label x={PW / 2} y={338} text="SỐ KHÁCH" size={14} />
          {shot.name && <Tag x={204} y={52} w={250} h={48} text={shot.name} size={33} fill={colors.main} scale={frame >= nameAt ? 1.5 - 0.5 * Math.min(1.1, pop(nameAt)) : 0} tilt={-3} />}
        </Panel>
      </Stage>
      <Sfx name="whoosh" delay={4} volume={0.3} />
      <Sfx name="pop" delay={endAt} volume={0.4} />
    </>
  );
};

// --- fund ------------------------------------------------------------------

const JAR = { y: 186, h: 106, w: 112, c: [104, 292] as const };
const BEAT = 22; // frames between two customers

const Jar = ({ x, level, fill, children }: { x: number; level: number; fill: string; children?: ReactNode }) => {
  const h = (JAR.h - 12) * level;
  return (
    <g>
      <path d={`M${x - JAR.w / 2} ${JAR.y} L${x - JAR.w / 2} ${JAR.y + JAR.h - 12} Q${x - JAR.w / 2} ${JAR.y + JAR.h} ${x - JAR.w / 2 + 12} ${JAR.y + JAR.h} L${x + JAR.w / 2 - 12} ${JAR.y + JAR.h} Q${x + JAR.w / 2} ${JAR.y + JAR.h} ${x + JAR.w / 2} ${JAR.y + JAR.h - 12} L${x + JAR.w / 2} ${JAR.y}`} fill="#F0F9FF" stroke={ink} strokeWidth={3.4} strokeLinejoin="round" />
      <rect x={x - JAR.w / 2 + 6} y={JAR.y + JAR.h - 6 - h} width={JAR.w - 12} height={h} rx={5} fill={fill} stroke={ink} strokeWidth={h > 3 ? 2 : 0} />
      <rect x={x - JAR.w / 2 - 6} y={JAR.y - 8} width={JAR.w + 12} height={12} rx={5} fill="none" stroke={ink} strokeWidth={3} />
      {children}
    </g>
  );
};

export const Fund = ({ shot, durationInFrames, unit, cue }: Props<"fund">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = (phrase: string | undefined, share: number) => cue(phrase) ?? Math.round(durationInFrames * share);
  const shareAt = at(shot.share_at, 0.25);
  const enoughAt = at(shot.enough_at, 0.4);
  const restAt = at(shot.rest_at, 0.6);
  const costsAt = shot.costs.map((_, i) => at(shot.costs_at[i], 0.75 + i * 0.08));
  const known = frame >= restAt;
  // Customer k reaches the counter at frame k·BEAT, and pays.
  const paying = Array.from({ length: 4 }, (_, i) => Math.floor(frame / BEAT) - i).filter((k) => k >= 0);
  const left = interpolate(frame, [0, enoughAt], [0.1, 0.78], clamp) + (frame > enoughAt ? 0.05 * Math.sin((frame - enoughAt) * 0.14) : 0);
  const right = interpolate(frame, [0, restAt, durationInFrames], [0.08, 0.45, 0.85], clamp);
  const pulse = (from: number) => 1 + 0.07 * Math.max(0, 1 - Math.max(0, frame - from) / 26) * (frame >= from ? Math.sin((frame - from) * 0.8) : 0);
  const costX = [193, 270, 353];
  const costW = [58, 88, 74];
  return (
    <>
      <Stage unit={unit}>
        <Panel id="fund" x={0} y={0} w={PW} h={PH} fill="#FEF3C7">
          {/* the queue passes along a balcony, Dũng's slot in the middle */}
          <rect x={-5} y={-5} width={410} height={98} fill="#BAE6FD" />
          <Cloud x={((frame * 0.4 + 60) % 470) - 40} y={22} s={0.6} />
          {Array.from({ length: 9 }, (_, i) => {
            const span = 9 * 52;
            const px = 198 + ((((i * 52 + (frame / BEAT) * 52) % span) + span) % span) - 234;
            const paid = px > 198;
            return (
              <g key={i}>
                <Person x={px} y={92} s={1.05} look={i + 1} mood="glad" step={frame * 0.28 + i} />
                {!paid && <Note x={px + 13} y={64} text="500K" s={0.72} tilt={-8} />}
              </g>
            );
          })}
          <rect x={-5} y={90} width={410} height={13} fill="#CBD5E1" stroke={ink} strokeWidth={2.4} />
          <path d="M160 103 L236 103 L220 128 L176 128 Z" fill={colors.orange} stroke={ink} strokeWidth={2.6} strokeLinejoin="round" />
          <Label x={198} y={121} text="CHIA" size={15} />
          {/* each note is cut in two on its way down */}
          {paying.map((k) => {
            const t = (frame - k * BEAT) / 34;
            if (t > 1) return null;
            const fall = 144 + t * t * 100;
            const apart = smooth(Math.min(1, t * 1.25));
            return (
              <g key={k}>
                <Note x={198 - apart * 94} y={fall} text={frame >= shareAt ? "300K" : ""} fill={green} s={1.05} tilt={-apart * 20} />
                <Note x={198 + apart * 94} y={fall} text={known ? "200K" : "?"} fill={gold} s={0.9} w={34} tilt={apart * 20} />
              </g>
            );
          })}
          <g transform={`translate(${JAR.c[0]} 240) scale(${pulse(shareAt)}) translate(${-JAR.c[0]} -240)`}>
            <Jar x={JAR.c[0]} level={Math.min(0.9, left)} fill={green}>
              <Label x={JAR.c[0]} y={234} text="ĐỀN XE" size={20} />
              {frame >= shareAt && <Label x={JAR.c[0]} y={268} text="300K" size={32} />}
            </Jar>
          </g>
          <g transform={`translate(${JAR.c[1]} 240) scale(${pulse(restAt)}) translate(${-JAR.c[1]} -240)`}>
            <Jar x={JAR.c[1]} level={right} fill={gold}>
              <Label x={JAR.c[1]} y={234} text={known ? "CÒN DƯ" : "?"} size={known ? 20 : 26} />
              {known && <Label x={JAR.c[1]} y={268} text="200K" size={32} />}
            </Jar>
          </g>
          <rect x={-5} y={296} width={410} height={60} fill="#E7E5E4" stroke={ink} strokeWidth={2.4} />
          {/* new scooters keep leaving the left jar */}
          {frame >= enoughAt && [0, 1, 2, 3, 4, 5, 6].map((i) => {
            const t = (frame - enoughAt - i * 30) / 46;
            if (t < 0 || t > 1) return null;
            return <Bike key={i} x={66 - t * 110} y={297} s={1.15 * Math.min(1, t * 5)} color={PAINT[i % PAINT.length]!} spin={-frame * 24} />;
          })}
          <Tag x={82} y={322} w={150} h={30} text="1% × 30 TRIỆU" size={18.5} fill={colors.white} scale={pop(shareAt + 6)} tilt={-1.5} />
          {shot.costs.map((text, i) => (
            <Tag key={text} x={costX[i]!} y={322 + Math.sin(frame * 0.12 + i)} w={costW[i]!} h={28} text={text} size={13.5} fill={i === 2 ? green : colors.main} scale={pop(costsAt[i]!)} tilt={i % 2 ? 1.5 : -1.5} />
          ))}
        </Panel>
      </Stage>
      <Sfx name="ding" delay={shareAt} volume={0.35} />
      <Sfx name="pop" delay={enoughAt} volume={0.4} />
      <Sfx name="ding" delay={restAt} volume={0.4} />
      {costsAt.map((c, i) => (
        <Sfx key={i} name="pop" delay={c} volume={0.35} />
      ))}
    </>
  );
};

// --- flood -----------------------------------------------------------------

export const Flood = ({ shot, durationInFrames, unit, cue }: Props<"flood">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = (phrase: string | undefined, share: number) => cue(phrase) ?? Math.round(durationInFrames * share);
  const aloneAt = at(shot.alone_at, 0.25);
  const floodAt = at(shot.flood_at, 0.5);
  const shoutAt = at(shot.shout_at, 0.65);
  const emptyAt = at(shot.empty_at, 0.88);

  const storm = interpolate(frame, [floodAt - 16, floodAt + 14], [0, 1], clamp);
  const rise = smooth(interpolate(frame, [floodAt, shoutAt + 24], [0, 1], clamp));
  const water = PH + 6 - rise * 128; // the surface
  const wave = (x: number, k = 0) => Math.sin(x * 0.045 + frame * 0.13 + k) * 3.4;
  const surface = (dy: number, k: number) => `M-5 ${PH + 10} ${Array.from({ length: 42 }, (_, i) => `L${i * 10 - 5} ${(water + dy + wave(i * 10, k)).toFixed(1)}`).join(" ")} L410 ${PH + 10} Z`;
  // Lifted by the water once it reaches (x, ground).
  const lift = (x: number, ground: number, depth: number) => Math.min(0, water + depth + wave(x) - ground);
  const stolen = interpolate(frame, [aloneAt, aloneAt + 34], [0, 1], clamp);
  const flash = frame > floodAt && (frame - floodAt) % 58 < 3 ? 0.55 : 0;
  const roof = smooth(interpolate(frame, [floodAt + 10, floodAt + 26], [0, 1], clamp));
  return (
    <>
      <Stage unit={unit}>
        <Panel id="flood" x={0} y={0} w={PW} h={PH} fill="#BAE6FD">
          <Town frame={frame} storm={storm} />
          <Booth frame={frame} mood="calm" dung={roof < 0.5} />
          {roof >= 0.5 && <Person x={92} y={96} s={1.2} look="dung" mood="shock" raise={0.7 + 0.25 * Math.sin(frame * 0.5)} />}
          {[208, 262, 316, 370].map((x, i) => {
            const float = lift(x - 8, GROUND - 6, 24);
            const wet = float < 0;
            const shout = pop(shoutAt + i * 5);
            const sad = i === 1 && stolen > 0.3;
            return (
              <g key={x}>
                <Person x={x - 8} y={GROUND - 6 + float} s={1.05} look={i + 2} mood={wet || sad ? "shock" : "glad"} raise={wet ? 0.8 + 0.2 * Math.sin(frame * 0.4 + i) : sad ? 0.8 : 0} />
                {shout > 0.01 && <Speech x={x - 8} y={GROUND - 74 + float - (i % 2) * 30} w={58} lines={["ĐỀN!"]} fill={red} color={colors.white} scale={shout * (1 + 0.05 * Math.sin(frame * 0.6 + i))} tail={0} size={18} />}
              </g>
            );
          })}
          {rise > 0 && (
            <>
              <path d={surface(0, 0)} fill="#38BDF8" opacity={0.6} />
              <path d={surface(12, 2)} fill="#0284C7" opacity={0.6} />
              <path d={surface(0, 0)} fill="none" stroke={ink} strokeWidth={2.4} />
            </>
          )}
          {/* the scooters, afloat in front of their owners */}
          {[208, 262, 316, 370].map((x, i) => {
            const mine = i === 1 ? stolen : 0;
            const up = lift(x, GROUND + 22, 40);
            return mine < 1 ? (
              <Bike key={x} x={x + mine ** 2 * 230} y={GROUND + 22 + up - (mine > 0 ? 2 : 0)} s={1.12} color={PAINT[(i * 2) % PAINT.length]!} spin={mine * 1200} angle={up < 0 ? Math.sin(frame * 0.09 + i * 1.7) * 16 - 8 : 0}
                rider={mine > 0 ? <g transform="translate(-6 -8) scale(0.72)"><Person x={0} y={0} look="thief" /></g> : undefined} />
            ) : null;
          })}
          {storm > 0 && Array.from({ length: 46 }, (_, i) => {
            const x = noise(i, 1) * 440 - (frame * 2) % 440;
            const y = (noise(i, 2) * 380 + frame * 13) % 380 - 20;
            return <line key={i} x1={((x % 420) + 420) % 420} x2={(((x % 420) + 420) % 420) - 4} y1={y} y2={y + 15} stroke="#E0F2FE" strokeWidth={1.8} opacity={storm * 0.9} />;
          })}
          {storm > 0 && [40, 130, 226, 330].map((x, i) => (
            <Cloud key={x} x={x + Math.sin(frame * 0.05 + i) * 6} y={18 - (1 - storm) * 60} s={1.7} fill="#64748B" />
          ))}
          <rect width={PW} height={PH} fill={colors.white} opacity={flash} />
          <Tag x={250} y={150} w={208} h={34} text="1 NGƯỜI XUI, KỆ!" size={20} fill={colors.main} scale={pop(aloneAt + 20) * (1 - storm)} tilt={-2} />
          <Tag x={92} y={204} w={150} h={40} text="KÉT RỖNG!" size={25} fill={red} color={colors.white} scale={pop(emptyAt)} tilt={-5} />
        </Panel>
      </Stage>
      <Sfx name="whoosh" delay={aloneAt} volume={0.4} />
      <Sfx name="thud" delay={floodAt + 1} volume={0.7} />
      {[0, 1, 2, 3].map((i) => (
        <Sfx key={i} name="pop" delay={shoutAt + i * 5} volume={0.4} />
      ))}
      <Sfx name="stamp" delay={emptyAt} volume={0.5} />
    </>
  );
};

// --- pullback --------------------------------------------------------------

export const Pullback = ({ shot, durationInFrames, unit, cue }: Props<"pullback">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = (phrase: string | undefined, share: number) => cue(phrase) ?? Math.round(durationInFrames * share);
  const oneAt = at(shot.one_at, 0.25);
  const zoomAt = at(shot.zoom_at, 0.45);
  const sumAt = Math.max(zoomAt + 20, at(shot.sum_at, 0.7));
  const z = -1 + 3 * smooth(interpolate(frame, [zoomAt - 12, sumAt], [0, 1], clamp));
  const near = interpolate(z, [-1, -0.7], [1, 0], clamp);
  const flip = Math.cos(frame * 0.22);
  const sum = ["1.000.000", "× 1%", "= 10.000"];
  return (
    <>
      <Stage unit={unit}>
        <Panel id="pullback" x={0} y={0} w={PW} h={PH} fill="#E7E5E4">
          <World id="pullback" w={PW} h={PH} cols={10} z={z} frame={frame} stolenShare={interpolate(frame, [sumAt, sumAt + 10], [0, 1], clamp)} year={Math.floor(frame / 24)} />
          {near > 0 && (
            <g opacity={near}>
              {/* a thief keeps peeking in */}
              <Person x={446 - 74 * smooth(Math.abs(Math.sin(frame * 0.045)))} y={332} s={2.7} look="thief" />
              <g transform={`translate(74 ${66 - Math.abs(Math.sin(frame * 0.11)) * 14}) scale(${Math.max(0.08, Math.abs(flip))} 1)`}>
                <circle r={38} fill={flip > 0 ? green : pink} stroke={ink} strokeWidth={4} />
                <Label x={0} y={8} text={flip > 0 ? "CÒN" : "MẤT"} size={24} />
              </g>
              <Tag x={286} y={48} w={164} h={46} text="HÊN XUI" size={33} fill={colors.main} scale={pop(oneAt)} tilt={4} />
            </g>
          )}
          {frame >= sumAt && (
            <g transform={`translate(${PW / 2} 176) scale(${pop(sumAt)})`}>
              <rect x={-170} y={-68} width={340} height={136} rx={14} fill={ink} transform="translate(6 6)" />
              <rect x={-170} y={-68} width={340} height={136} rx={14} fill={colors.white} stroke={ink} strokeWidth={4} />
              <Label x={-46} y={-14} text={sum[0]!} size={39} />
              <g opacity={pop(sumAt + 9)}><Label x={114} y={-14} text={sum[1]!} size={34} fill="#B91C1C" /></g>
              <g transform={`translate(0 36) scale(${pop(sumAt + 18)})`}>
                <rect x={-140} y={-25} width={280} height={50} rx={9} fill={colors.main} stroke={ink} strokeWidth={3} />
                <Label x={0} y={13} text={`${sum[2]!} XE`} size={35} />
              </g>
            </g>
          )}
        </Panel>
      </Stage>
      <Sfx name="pop" delay={oneAt} volume={0.4} />
      <Sfx name="whoosh" delay={zoomAt - 12} volume={0.45} />
      <Sfx name="tick" delay={sumAt + 9} volume={0.4} />
      <Sfx name="stamp" delay={sumAt + 18} volume={0.45} />
    </>
  );
};
