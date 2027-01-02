// A gold shop hires a guard (schema.ts "gold-hook", "gold-teach", "gold-test",
// "gold-quiz", "gold-heist", "gold-files", "gold-head", "gold-proof",
// "gold-term", "gold-catch", "gold-real"): algorithmic bias as one story. A
// robot judge learns from the boss's old decisions, and the boss only ever
// hired people in a necktie: so it turns away a champion and hires a thief.
import type { ReactNode } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { colors } from "../theme";
import { Label, Panel, Speech, Stage, Tag } from "./Cadets";
import { Head, type Mood, noise, Person, usePopAt } from "./Insurance";
import { Mark, Rays, Sign } from "./Prophet";
import { type Props, Sfx } from "./Shot";

const ink = colors.ink;
const red = "#EF4444";
const green = "#4ADE80";
const gold = "#FACC15";
const pink = "#FCA5A5";
const night = "#1E1B4B";
const violet = "#A78BFA";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const smooth = (t: number) => t * t * (3 - 2 * t);
const NEVER = 1e9;
const PW = 394;
const PH = 346;
const FLOOR = 262;

export const useAt = (cue: Props<"gold-hook">["cue"]) => (phrase?: string) => cue(phrase) ?? NEVER;
export const Boom = ({ name, at, volume = 0.45 }: { name: string; at: number; volume?: number }) => (at < NEVER / 2 ? <Sfx name={name} delay={Math.max(0, at)} volume={volume} /> : null);
// 0 to 1 over `length` frames from `at`.
export const over = (frame: number, at: number, length: number) => smooth(interpolate(frame, [at, at + length], [0, 1], clamp));
// A shake that starts at `at` and dies out.
export const quake = (frame: number, at: number, size = 6, length = 16) => (frame >= at ? Math.sin((frame - at) * 2.4) * size * Math.max(0, 1 - (frame - at) / length) : 0);

// --- the necktie and the people ----------------------------------------------------

// A necktie hanging from its knot at (x, y), 34 long at scale 1.
const Tie = ({ x = 0, y = 0, s = 1, tilt = 0, fill = red }: { x?: number; y?: number; s?: number; tilt?: number; fill?: string }) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`} stroke={ink} strokeWidth={2} strokeLinejoin="round">
      <path d="M-3.4 5 L-7 27 L0 35 L7 27 L3.4 5 Z" fill={fill} />
      <path d="M-6 14 L4.6 9 M-7 23 L6 17" stroke={colors.white} strokeWidth={2.2} />
      <path d="M-5 -2 H5 L3.4 6 H-3.4 Z" fill={fill} />
    </g>
  ) : null;

type Figure = { x: number; y: number; s?: number; mood?: Mood; step?: number; raise?: number };

// On a figure drawn by Person: its collar is at (0, -33).
const Worn = ({ x, y, s = 1, step = 0, children }: Figure & { children: ReactNode }) => <g transform={`translate(${x} ${y - Math.abs(Math.sin(step)) * 2}) scale(${s})`}>{children}</g>;

// Chị Bình in a white suit and a black belt; `tie` 0 to 1 puts a necktie on
// her, `cap` the guard's cap.
const Champ = ({ tie = 0, cap = 0, ...figure }: Figure & { tie?: number; cap?: number }) => (
  <>
    <Person look="binh" color={colors.white} {...figure} />
    <Worn {...figure}>
      <g stroke={ink} strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round">
        <path d="M-5 -34 L2 -21 M5 -34 L-1 -25" fill="none" />
        <path d="M-10.6 -20 H10.6" strokeWidth={5} /><path d="M0 -20 L-4 -11 M0 -20 L4 -10" strokeWidth={3.4} />
      </g>
      <Tie y={-33} s={tie * 0.72} />
      {cap > 0 && (
        <g transform={`translate(0 ${-54 - (1 - cap) * 60})`} stroke={ink} strokeWidth={2} strokeLinejoin="round">
          <path d="M-12 2 Q-13 -11 0 -11 Q13 -11 12 2 Z" fill="#1D4ED8" /><path d="M-14 2 Q0 -3 14 2 L12 5 Q0 1 -12 5 Z" fill={ink} /><circle cy={-5} r={2.6} fill={gold} strokeWidth={1.2} />
        </g>
      )}
    </Worn>
  </>
);

const Thief = ({ tie = true, ...figure }: Figure & { tie?: boolean }) => (
  <>
    <Person look="thief" {...figure} />
    {tie && <Worn {...figure}><Tie y={-33} s={0.72} /></Worn>}
  </>
);

const Cup = ({ x, y, s = 1, tilt = 0 }: { x: number; y: number; s?: number; tilt?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`} stroke={ink} strokeWidth={2.2} strokeLinejoin="round">
    <path d="M-12 -32 Q-24 -32 -20 -22 Q-17 -15 -8 -16 M12 -32 Q24 -32 20 -22 Q17 -15 8 -16" fill="none" strokeWidth={3.4} />
    <path d="M-13 -36 H13 Q13 -14 3 -11 V-5 H9 V0 H-9 V-5 H-3 V-11 Q-13 -14 -13 -36 Z" fill={gold} />
    <path d="M-7 -31 Q-7 -22 -4 -18" fill="none" stroke={colors.white} strokeWidth={2.6} />
  </g>
);

const Sack = ({ x, y, s = 1, tilt = 0 }: { x: number; y: number; s?: number; tilt?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`} stroke={ink} strokeWidth={2.4} strokeLinejoin="round">
    <path d="M-9 -44 Q-32 -18 -24 0 H24 Q32 -18 9 -44 L15 -55 H-15 Z" fill="#A16207" />
    <path d="M-10 -44 H10" strokeWidth={4.6} />
    <circle cy={-19} r={10} fill={gold} />
  </g>
);

export const Confetti = ({ frame, at, x, y }: { frame: number; at: number; x: number; y: number }) =>
  frame >= at ? (
    <>
      {Array.from({ length: 34 }, (_, i) => {
        const t = frame - at;
        const a = noise(i, 1) * Math.PI * 2;
        const v = 3 + noise(i, 2) * 6;
        return <rect key={i} x={-4} y={-2.6} width={8} height={5.2} fill={[gold, red, colors.sky, green, violet][i % 5]} stroke={ink} strokeWidth={1} opacity={Math.max(0, Math.min(1, (70 - t) / 16))}
          transform={`translate(${x + Math.cos(a) * v * Math.min(t, 24)} ${y + Math.sin(a) * v * Math.min(t, 24) * 0.8 - 20 + t * t * 0.045}) rotate(${t * 14 + i * 40})`} />;
      })}
    </>
  ) : null;

// --- the robot judge ----------------------------------------------------------------

// Standing on (x, y), about 150 tall, arms 180 wide; `no` and `yes` (0 to 1)
// lift its red and its green paddle. `eyes`: where it looks, or ties for eyes.
const Judge = ({ x, y, s = 1, frame, no = 0, yes = 0, look = [0, 0], ties = false, glad = false }: {
  x: number; y: number; s?: number; frame: number; no?: number; yes?: number; look?: readonly [number, number]; ties?: boolean; glad?: boolean;
}) => {
  const lamp = yes > 0.5 && no > 0.5 ? gold : yes > 0.5 ? green : no > 0.5 ? red : colors.sky;
  const blink = frame % 80 < 4;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={ink} strokeWidth={2.6} strokeLinejoin="round" strokeLinecap="round">
      {([[-1, no, red, false], [1, yes, green, true]] as const).map(([d, up, fill, ok]) => {
        const turn = d * (150 - 124 * up + Math.sin(frame * 0.12 + d) * 3);
        return (
          <g key={d} transform={`translate(${d * 33} -60) rotate(${turn})`}>
            <path d="M0 0 V-32" strokeWidth={9} /><path d="M0 0 V-32" stroke="#CBD5E1" strokeWidth={4.4} />
            <g transform={`translate(0 -49) rotate(${-turn})`}><circle r={20} fill={fill} /><circle r={15} fill={colors.white} strokeWidth={1.6} /><Mark x={0} y={0} s={0.62} ok={ok} /></g>
          </g>
        );
      })}
      {[-19, 19].map((wx) => <circle key={wx} cx={wx} cy={-7} r={7} fill="#374151" />)}
      <path d="M-34 -76 H34 L30 -12 H-30 Z" fill={violet} />
      <rect x={-20} y={-60} width={40} height={8} rx={4} fill={ink} />
      <rect x={-17} y={-42} width={34} height={20} rx={4} fill={colors.white} strokeWidth={2} />
      <path d={`M-12 -28 L${-6} ${-34 + Math.sin(frame * 0.3) * 3} L0 ${-31 - Math.sin(frame * 0.3) * 4} L6 ${-35 + Math.sin(frame * 0.3) * 3} L12 -29`} fill="none" stroke={red} strokeWidth={2} />
      <path d="M0 -134 V-146" strokeWidth={4} /><circle cy={-150} r={14 + Math.sin(frame * 0.3) * 2} fill={lamp} opacity={0.35} stroke="none" /><circle cy={-150} r={7} fill={lamp} />
      <rect x={-44} y={-134} width={88} height={56} rx={12} fill={violet} />
      <rect x={-36} y={-127} width={72} height={42} rx={8} fill="#312E81" strokeWidth={2} />
      {[-16, 16].map((ex) => (ties ? <Tie key={ex} x={ex} y={-121} s={0.72} tilt={Math.sin(frame * 0.3) * 8} /> : (
        <g key={ex} transform={`translate(${ex + look[0] * 6} ${-110 + look[1] * 5})`} stroke="none">
          {glad ? <path d="M-7 3 Q0 -8 7 3" fill="none" stroke="#A5F3FC" strokeWidth={4.4} /> : <rect x={-6} y={blink ? -1 : -8} width={12} height={blink ? 3 : 16} rx={blink ? 1.5 : 5} fill="#A5F3FC" />}
        </g>
      )))}
      <path d={glad ? "M-8 -95 Q0 -89 8 -95" : "M-6 -93 H6"} fill="none" stroke="#A5F3FC" strokeWidth={3} />
    </g>
  );
};

// --- the shop -----------------------------------------------------------------------

const Ring = ({ gem }: { gem: string }) => <><circle cy={-8} r={7.5} fill="none" stroke={ink} strokeWidth={6} /><circle cy={-8} r={7.5} fill="none" stroke={gold} strokeWidth={3} /><path d="M-5 -19 H5 L0 -12 Z" fill={gem} strokeWidth={1.6} /></>;
const Bar = () => <><path d="M-13 0 L-9 -11 H9 L13 0 Z" fill={gold} /><path d="M-7 -8 H3" stroke={colors.white} strokeWidth={2} /></>;
const Chain = () => <><path d="M-11 -20 Q0 6 11 -20" fill="none" stroke={ink} strokeWidth={5.4} strokeDasharray="1 5" /><path d="M-11 -20 Q0 6 11 -20" fill="none" stroke={gold} strokeWidth={3.6} /><circle cy={-5} r={4.6} fill={red} strokeWidth={1.6} /></>;
const Piece = ({ i, x, y, s = 1, tilt = 0 }: { i: number; x: number; y: number; s?: number; tilt?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`} stroke={ink} strokeWidth={2} strokeLinejoin="round">{i % 3 === 0 ? <Bar /> : i % 3 === 1 ? <Ring gem={[colors.sky, red, green][i % 2]!} /> : <Chain />}</g>
);

const Twinkle = ({ x, y, t }: { x: number; y: number; t: number }) => {
  const s = Math.max(0, Math.sin(t));
  return s > 0.05 ? <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 -9 L2.2 -2.2 L9 0 L2.2 2.2 L0 9 L-2.2 2.2 L-9 0 L-2.2 -2.2 Z" fill={colors.white} stroke={ink} strokeWidth={1.2} /> : null;
};

// Where the pieces stand: three glass cabinets of two shelves.
const SPOTS = [0, 1, 2].flatMap((c) => [0, 1].flatMap((r) => [0, 1, 2].map((k) => [30 + c * 130 + k * 36, 148 + r * 46] as const)));

// The back wall, its cabinets and the carpet; `gone` (0 to 18) pieces have left.
const Shop = ({ frame, gone = 0, sign = true }: { frame: number; gone?: number; sign?: boolean }) => (
  <>
    {Array.from({ length: 9 }, (_, i) => <rect key={i} x={i * 48 - 8} y={0} width={24} height={FLOOR} fill="#FDE68A" />)}
    {[0, 1, 2].map((c) => (
      <g key={c} stroke={ink} strokeWidth={2.4}>
        <rect x={8 + c * 130} y={108} width={118} height={96} rx={4} fill="#7F1D1D" />
        <rect x={8 + c * 130} y={148} width={118} height={6} fill="#D6A06A" /><rect x={8 + c * 130} y={194} width={118} height={10} fill="#D6A06A" />
      </g>
    ))}
    {SPOTS.map(([x, y], i) => i >= gone && <Piece key={i} i={i} x={x} y={y} s={0.98} />)}
    {[0, 1, 2].map((c) => <path key={c} d={`M${22 + c * 130} 198 L${62 + c * 130} 112 M${36 + c * 130} 198 L${76 + c * 130} 112`} stroke={colors.white} strokeWidth={4} opacity={0.3} />)}
    {SPOTS.map(([x, y], i) => i >= gone && i % 2 === 0 && <Twinkle key={i} x={x + 8} y={y - 16} t={frame * 0.11 + i * 1.7} />)}
    <rect x={-5} y={204} width={404} height={FLOOR - 204} fill="#FBBF24" stroke={ink} strokeWidth={2.4} />
    {[26, 92, 158, 224, 290, 356].map((x) => <rect key={x} x={x - 22} y={214} width={44} height={38} rx={3} fill="none" stroke={ink} strokeWidth={1.6} />)}
    <rect x={-5} y={FLOOR} width={410} height={100} fill="#FECACA" stroke={ink} strokeWidth={2.6} />
    <path d="M30 346 L70 264 H324 L364 346 Z" fill="#DC2626" stroke={ink} strokeWidth={2.2} /><path d="M46 346 L82 264 M348 346 L312 264" stroke={gold} strokeWidth={4} />
    {sign && <Sign x={197} y={36} w={250} h={50} text="TIỆM VÀNG" size={34} fill={red} color={gold} scale={1} tilt={0} />}
  </>
);

// --- gold-hook ------------------------------------------------------------------------

export const GoldHook = ({ shot, unit, cue }: Props<"gold-hook">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const noAt = at(shot.no_at);
  const outAt = at(shot.out_at);
  const thiefAt = at(shot.thief_at);
  const yesAt = at(shot.yes_at);
  const shake = quake(frame, noAt, 5) + quake(frame, outAt, 6);
  const fly = interpolate(frame, [outAt, outAt + 16], [0, 1], clamp);
  const punch = interpolate(frame, [outAt - 3, outAt + 2, outAt + 12, outAt + 20], [0, 1, 1, 0], clamp);
  const walk = over(frame, thiefAt - 4, 22);
  const hired = frame >= yesAt;
  const no = over(frame, noAt - 3, 6) * (1 - over(frame, thiefAt - 6, 8));
  return (
    <>
      <Stage unit={unit}>
        <Panel id="gold-hook" x={0} y={0} w={PW} h={PH} fill="#FEF3C7">
          <g transform={`translate(${shake} 0)`}>
            <Shop frame={frame} sign={frame >= thiefAt && !hired} />
            {hired && <Rays x={110} y={220} frame={frame} fill={green} opacity={0.45} />}
            <Judge x={286} y={322} s={1.32} frame={frame} no={no} yes={over(frame, yesAt - 3, 6)} look={[-1, 0.2]} glad={hired} />
            {/* the spring glove */}
            {punch > 0 && (
              <g transform={`translate(232 268)`} stroke={ink} strokeWidth={2.6} strokeLinejoin="round">
                <path d={`M0 0 ${Array.from({ length: 7 }, (_, i) => `L${-(i + 1) * 13 * punch} ${i % 2 ? 9 : -9}`).join(" ")}`} fill="none" strokeWidth={4} />
                <g transform={`translate(${-102 * punch} 0)`}><path d="M6 -14 Q-26 -22 -28 0 Q-26 20 6 14 Z" fill={red} /><path d="M-10 -17 Q-18 -27 -2 -26 Q6 -22 4 -14" fill={red} /><rect x={4} y={-12} width={11} height={24} rx={3} fill={colors.white} /></g>
              </g>
            )}
            {fly < 1 && (
              <g transform={`translate(${-250 * fly} ${-150 * fly}) rotate(${-420 * fly} 100 260)`}>
                <Champ x={100} y={328 - Math.abs(Math.sin(frame * 0.2)) * (frame < noAt ? 5 : 0)} s={2.35} mood={frame >= noAt ? "shock" : "glad"} raise={frame >= noAt ? 0.15 : 0.95} />
                {frame < noAt && <Cup x={146} y={224 - Math.abs(Math.sin(frame * 0.2)) * 5} s={1.15} tilt={8} />}
                {frame < noAt && <Tag x={92} y={150} w={124} h={30} text="VÔ ĐỊCH" size={22} fill={gold} scale={pop(8)} tilt={-4} />}
              </g>
            )}
            {walk > 0 && (
              <g transform={`translate(${-170 + walk * 170} 0)`}>
                <Sack x={52} y={330} s={1.35} tilt={Math.sin(frame * 0.4) * 5} />
                <Thief x={118} y={330 - (hired ? Math.abs(Math.sin(frame * 0.3)) * 8 : 0)} s={2.35} step={walk < 1 ? frame * 0.55 : 0} raise={hired ? 0.9 : 0.25} />
              </g>
            )}
            <Confetti frame={frame} at={yesAt} x={130} y={190} />
          </g>
          {frame < noAt ? <Sign x={197} y={40} w={300} h={54} text="TUYỂN BẢO VỆ" size={34} fill={gold} scale={pop(3)} /> : hired ? <Sign x={197} y={44} w={230} h={68} text="NHẬN!" size={52} fill={green} scale={pop(yesAt)} tilt={2} /> : frame < thiefAt ? <Sign x={197} y={44} w={220} h={68} text="LOẠI!" size={52} fill={red} color={colors.white} scale={pop(noAt)} /> : null}
        </Panel>
      </Stage>
      <Boom name="pop" at={3} />
      <Boom name="stamp" at={noAt} volume={0.7} />
      <Boom name="thud" at={outAt} volume={0.8} />
      <Boom name="ding" at={yesAt} volume={0.5} />
    </>
  );
};

// --- gold-teach -------------------------------------------------------------------------

// One old file, its centre at (x, y), 44 by 56: a face, and the boss's stamp.
const File = ({ x, y, s = 1, tilt = 0, hired, look, tie = 1, hot = 0 }: { x: number; y: number; s?: number; tilt?: number; hired: boolean; look: number; tie?: number; hot?: number }) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`} strokeLinejoin="round">
      <rect x={-20} y={-27} width={46} height={58} rx={4} fill={ink} />
      <rect x={-23} y={-29} width={46} height={58} rx={4} fill={hot > 0 ? "#FEF08A" : colors.white} stroke={ink} strokeWidth={2.2} />
      <path d="M-15 24 Q-15 8 0 8 Q15 8 15 24 Z" fill={["#93C5FD", "#FDBA74", "#A7F3D0", "#DDD6FE"][look % 4]} stroke={ink} strokeWidth={1.8} />
      <g transform="translate(0 -5) scale(0.95)"><Head look={look} mood="calm" /></g>
      {hired && <Tie y={9} s={(0.42 + 0.34 * hot) * tie} fill={hot > 0 ? red : "#64748B"} />}
      <g transform="translate(16 -21)"><circle r={8} fill={hired ? green : pink} stroke={ink} strokeWidth={1.6} /><Mark x={0} y={0} s={0.3} ok={hired} /></g>
    </g>
  ) : null;

export const GoldTeach = ({ shot, durationInFrames, unit, cue }: Props<"gold-teach">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const fairAt = at(shot.fair_at);
  const oldAt = at(shot.old_at);
  const noAt = at(shot.no_at);
  const doneAt = Math.min(at(shot.done_at), durationInFrames - 20);
  const done = frame >= doneAt;
  const gap = 6;
  const count = Math.max(1, Math.floor((doneAt - 18 - oldAt) / gap));
  const fed = interpolate(frame, [oldAt + 12, doneAt], [0, 1], clamp);
  return (
    <>
      <Stage unit={unit}>
        <Panel id="gold-teach" x={0} y={0} w={PW} h={PH} fill="#FEF3C7">
          <Shop frame={frame} sign={frame < oldAt} />
          {done && <Rays x={282} y={200} frame={frame} fill={gold} opacity={0.5} />}
          <Judge x={282} y={306} s={1.36} frame={frame} look={done ? [0, 0] : frame > oldAt ? [Math.sin(frame * 0.7), Math.cos(frame * 0.7)] : [-1, 0]} glad={done} yes={done ? 0.9 : 0} no={done ? 0.9 : 0} />
          {/* the pile of files, shrinking */}
          {Array.from({ length: Math.ceil(12 * (1 - fed)) }, (_, i) => <rect key={i} x={118 + Math.sin(i * 2.3) * 3} y={318 - i * 8} width={62} height={9} rx={2} fill={i % 3 === 1 ? pink : i % 3 ? "#FDE68A" : colors.white} stroke={ink} strokeWidth={1.8} />)}
          <Person x={70} y={328} s={2.3} look="sep" mood={done ? "glad" : "calm"} raise={frame >= oldAt && !done ? 0.45 + 0.35 * Math.sin((frame * Math.PI * 2) / (gap * 2)) : done ? 0.7 : 0.1} />
          {Array.from({ length: count }, (_, i) => {
            const t = interpolate(frame, [oldAt + i * gap, oldAt + i * gap + 18], [0, 1], clamp);
            return t > 0 && t < 1 ? <File key={i} x={110 + t * 172} y={232 - Math.sin(t * Math.PI) * 92 - t * 4} s={1.35 - t * 0.75} tilt={-20 + t * 200 * (i % 2 ? 1 : -1)} hired={oldAt + i * gap < noAt - 4} look={i} /> : null;
          })}
          <g transform="translate(282 326)">
            <rect x={-84} y={-11} width={168} height={24} rx={8} fill={colors.white} stroke={ink} strokeWidth={2.6} />
            <rect x={-81} y={-8} width={162 * fed} height={18} rx={6} fill={green} />
            <Label x={0} y={6} text={done ? "100%" : `ĐANG HỌC ${Math.round(fed * 100)}%`} size={15} />
          </g>
          {frame < oldAt && <Speech x={138} y={176} w={248} lines={["MÁY THÌ", "ĐÂU CÓ THIÊN VỊ!"]} fill={colors.white} scale={pop(fairAt - 14)} tail={-60} size={23} />}
          {frame >= oldAt && !done && <Sign x={130} y={42} w={226} h={54} text={frame >= noAt ? "ĐÃ LOẠI AI" : "ĐÃ NHẬN AI"} size={30} fill={frame >= noAt ? pink : green} scale={pop(frame >= noAt ? noAt : oldAt)} />}
          <Sign x={197} y={44} w={276} h={62} text="HỌC XONG!" size={39} fill={gold} scale={pop(doneAt)} />
        </Panel>
      </Stage>
      <Boom name="pop" at={fairAt - 14} />
      {oldAt < NEVER && Array.from({ length: Math.min(10, count) }, (_, i) => <Boom key={i} name="tick" at={oldAt + i * gap * 2} volume={0.4} />)}
      <Boom name="ding" at={doneAt} />
    </>
  );
};

// --- gold-test ----------------------------------------------------------------------------

export const GoldTest = ({ shot, unit, cue }: Props<"gold-test">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const chopAt = at(shot.chop_at);
  const noAt = at(shot.no_at);
  const manAt = at(shot.man_at);
  const yesAt = at(shot.yes_at);
  const since = frame - chopAt;
  const broken = since >= 0;
  const exit = over(frame, manAt - 16, 14);
  const enter = over(frame, manAt - 2, 26);
  const hired = frame >= yesAt;
  const shake = quake(frame, chopAt, 8) + quake(frame, noAt, 4);
  return (
    <>
      <Stage unit={unit}>
        <Panel id="gold-test" x={0} y={0} w={PW} h={PH} fill="#FEF3C7">
          <g transform={`translate(${shake} ${Math.abs(shake) * 0.4})`}>
            <Shop frame={frame} sign={(!broken && frame < noAt) || (frame >= manAt - 8 && !hired)} />
            {hired && <Rays x={110} y={220} frame={frame} fill={green} opacity={0.45} />}
            <Judge x={304} y={322} s={1.22} frame={frame} no={over(frame, noAt - 3, 6) * (1 - over(frame, manAt - 4, 8))} yes={over(frame, yesAt - 3, 6)} look={[-1, 0.3]} glad={hired} />
            {exit < 1 && (
              <g transform={`translate(${-290 * exit} 0)`}>
                <Champ x={82} y={322 - (broken ? 0 : 6 + 6 * Math.sin(frame * 0.25))} s={2.3} mood={frame >= noAt ? "sad" : broken ? "glad" : "calm"} raise={broken ? Math.min(0.28, since * 0.1) : 1} />
                {/* ten bricks across two blocks, snapped in the middle */}
                {[126, 196].map((x) => <rect key={x} x={x - 9} y={306} width={18} height={26} fill="#94A3B8" stroke={ink} strokeWidth={2.2} />)}
                {Array.from({ length: 10 }, (_, i) => [-1, 1].map((d) => {
                  const t = Math.max(0, since - (9 - i) * 0.7);
                  const fall = Math.min(1, t / 9);
                  const rest = 330 - (i % 5) * 9;
                  const y = 300 - i * 9.4;
                  return (
                    <g key={`${i}${d}`} transform={`translate(${161 + d * (21 + fall * (4 + (i % 3) * 9))} ${y + (Math.max(y, rest) - y) * fall * fall - Math.sin(fall * Math.PI) * 22}) rotate(${d * fall * (20 + noise(i, d) * 50)})`}>
                      <rect x={-21} y={-4.6} width={42} height={9.2} rx={1.5} fill={i % 2 ? "#F97316" : "#EA580C"} stroke={ink} strokeWidth={1.8} />
                    </g>
                  );
                }))}
                {broken && since < 22 && Array.from({ length: 16 }, (_, i) => {
                  const a = noise(i, 4) * Math.PI;
                  return <path key={i} d="M-4 3 L0 -5 L5 3 Z" fill="#F97316" stroke={ink} strokeWidth={1.2} transform={`translate(${161 + Math.cos(a) * since * 7} ${250 - Math.sin(a) * since * 6 + since * since * 0.32}) rotate(${since * 20})`} />;
                })}
              </g>
            )}
            {enter > 0 && <Thief x={-50 + enter * 172} y={324 - (hired ? Math.abs(Math.sin(frame * 0.3)) * 8 : 0)} s={2.4} step={enter < 1 ? frame * 0.45 : 0} raise={hired ? 0.9 : 0.1 + 0.05 * Math.sin(frame * 0.2)} />}
            {enter > 0.6 && !hired && [0, 1].map((i) => { const t = ((frame + i * 14) % 28) / 28; return <text key={i} x={150 + t * 26} y={196 - t * 46} fontSize={26} fontWeight={900} opacity={1 - t}>♪</text>; })}
            <Confetti frame={frame} at={yesAt} x={124} y={190} />
          </g>
          {broken && frame < noAt && <Sign x={130} y={44} w={212} h={60} text="10 VIÊN!" size={42} fill={gold} scale={pop(chopAt)} />}
          {frame >= noAt && frame < manAt - 8 && <Sign x={197} y={46} w={230} h={68} text="LOẠI!" size={52} fill={red} color={colors.white} scale={pop(noAt)} />}
          <Sign x={197} y={46} w={230} h={68} text="NHẬN!" size={52} fill={green} scale={pop(yesAt)} tilt={2} />
        </Panel>
      </Stage>
      <Boom name="impact" at={chopAt} volume={0.55} />
      <Boom name="stamp" at={noAt} volume={0.7} />
      <Boom name="whoosh" at={manAt - 16} volume={0.3} />
      <Boom name="ding" at={yesAt} />
    </>
  );
};

// --- gold-quiz ------------------------------------------------------------------------------

export const GoldQuiz = ({ shot, durationInFrames, unit }: Props<"gold-quiz">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const start = Math.max(6, durationInFrames - shot.seconds * 30);
  const left = Math.min(shot.seconds, Math.max(1, Math.ceil((durationInFrames - frame) / 30)));
  const beat = frame < start ? 99 : (frame - start) % 30;
  const sweep = Math.sin(frame * 0.055 - 1);
  const ring = 2 * Math.PI * 30;
  return (
    <>
      <Stage unit={unit}>
        {[0, 1].map((i) => (
          <Panel key={i} id={`gold-quiz-${i}`} x={i * 203} y={64} w={191} h={PH - 64} fill={i ? "#BBF7D0" : "#FECACA"}>
            <g opacity={0.6}><Rays x={95} y={160} frame={i ? frame : -frame} fill={i ? "#86EFAC" : pink} /></g>
            <rect x={-5} y={246} width={204} height={50} fill="#DC2626" stroke={ink} strokeWidth={2.4} />
            {i ? <Thief x={95} y={262 + Math.sin(frame * 0.16) * 1.5} s={3.1} raise={0.05} /> : <Champ x={95} y={262 + Math.sin(frame * 0.16 + 1) * 1.5} s={3.1} mood="sad" raise={0.05} />}
            <Tag x={42} y={24} w={70} h={28} text={i ? "NHẬN" : "LOẠI"} size={19} fill={i ? green : red} color={i ? ink : colors.white} tilt={-5} />
          </Panel>
        ))}
        {/* the glass, passing over both */}
        <g transform={`translate(${197 + sweep * 112} ${190 + Math.sin(frame * 0.13) * 46})`} fill="none" strokeLinecap="round">
          <path d="M26 26 L52 52" stroke={ink} strokeWidth={15} /><path d="M27 27 L51 51" stroke={colors.orange} strokeWidth={8} />
          <circle r={35} fill={colors.white} fillOpacity={0.28} stroke={ink} strokeWidth={9} /><circle r={35} stroke="#CBD5E1" strokeWidth={4} />
        </g>
        <Sign x={197} y={30} w={372} h={52} text="ÔNG NÀY CÓ GÌ HƠN?" size={30} scale={pop(0)} tilt={-1} />
        <g transform={`translate(197 300) scale(${pop(start) * (1 + 0.14 * Math.max(0, 1 - beat / 8))})`}>
          <circle r={38} fill={colors.white} stroke={ink} strokeWidth={4} />
          <circle r={30} fill="none" stroke={colors.orange} strokeWidth={9} strokeDasharray={`${ring * interpolate(frame, [start, durationInFrames], [1, 0], clamp)} ${ring}`} transform="rotate(-90)" />
          <Label x={0} y={13} text={`${left}`} size={37} />
        </g>
      </Stage>
      <Boom name="pop" at={0} />
      {Array.from({ length: shot.seconds }, (_, i) => <Boom key={i} name="tick" at={start + i * 30} volume={0.7} />)}
    </>
  );
};

// --- gold-heist -------------------------------------------------------------------------------

const Keys = ({ x, y, s = 1, tilt = 0 }: { x: number; y: number; s?: number; tilt?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
    {[[ink, 7], [gold, 3.4]].map(([c, w]) => <path key={c} d="M0 0 m-9 0 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 M6 8 L16 30 M12 21 L19 18 M15 28 L22 25 M-5 9 L-9 32 M-8 24 L-15 23" stroke={c as string} strokeWidth={w as number} />)}
  </g>
);

export const GoldHeist = ({ shot, unit, cue }: Props<"gold-heist">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const keyAt = at(shot.key_at);
  const mornAt = at(shot.morning_at);
  const emptyAt = at(shot.empty_at);
  const morning = frame >= mornAt;
  const toss = interpolate(frame, [keyAt - 6, keyAt + 10], [0, 1], clamp);
  const nightAt = keyAt + 16;
  const dark = over(frame, nightAt - 4, 8) * (1 - over(frame, mornAt - 4, 8));
  const span = Math.max(20, mornAt - nightAt - 12);
  const gone = interpolate(frame, [nightAt + 4, nightAt + 4 + span * 0.75], [0, 18], clamp);
  const flee = over(frame, nightAt + 4 + span * 0.72, 14);
  const walk = over(frame, mornAt, 18);
  const shock = frame >= emptyAt;
  const swell = 1.1 + gone * 0.045;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="gold-heist" x={0} y={0} w={PW} h={PH} fill="#FEF3C7">
          <g transform={`translate(${quake(frame, emptyAt, 6)} 0)`}>
            <Shop frame={frame} gone={morning ? 18 : gone} sign={!morning} />
            <rect width={PW} height={PH} fill={night} opacity={dark * 0.72} />
            {morning && (
              <>
                {[60, 170, 280].map((x, i) => <path key={x} d={`M${x} 0 L${x + 60} 0 L${x + 130} 346 L${x + 20} 346 Z`} fill={colors.white} opacity={0.22 + 0.06 * Math.sin(frame * 0.1 + i)} />)}
                <g stroke={ink} strokeWidth={1.6} fill="none">
                  <path d="M268 108 Q286 128 312 130 M268 126 Q282 130 290 108 M268 108 L304 146" />
                  <path d={`M330 108 V${150 + Math.sin(frame * 0.12) * 12}`} />
                  <g transform={`translate(330 ${156 + Math.sin(frame * 0.12) * 12})`}><circle r={7} fill={ink} /><path d="M-5 -2 L-14 -8 M-6 2 L-15 4 M5 -2 L14 -8 M6 2 L15 4" strokeWidth={2} /></g>
                </g>
              </>
            )}
            {!morning && <Judge x={312} y={320} s={1.15} frame={frame} look={[-1, 0]} glad yes={0.8 * (1 - dark)} />}
            {!morning && flee < 1 && (
              <g transform={`translate(${-230 * flee} 0)`}>
                {/* the gold flies into his sack */}
                {SPOTS.map(([x, y], i) => {
                  const t = Math.max(0, gone - i) / 3.2;
                  return t > 0 && t < 1 ? <Piece key={i} i={i} x={x + (62 - x) * t} y={y + (262 - y) * t - Math.sin(t * Math.PI) * 50} s={1.15 - t * 0.5} tilt={t * 400} /> : null;
                })}
                {toss >= 1 && <Sack x={62} y={334} s={swell * (1 + 0.05 * Math.sin(frame * 0.9))} tilt={Math.sin(frame * 0.5) * 4} />}
                <Thief x={138} y={332} s={2.3} step={flee > 0 ? frame * 0.7 : 0} raise={toss < 1 ? 0.7 : 0.3 + 0.2 * Math.sin(frame * 0.5)} />
                {toss >= 1 && <Keys x={176} y={262} s={1.1} tilt={Math.sin(frame * 0.4) * 18} />}
              </g>
            )}
            {!morning && toss < 1 && <Keys x={276 - toss * 98} y={236 - Math.sin(toss * Math.PI) * 80 + toss * 22} s={1.7 - toss * 0.5} tilt={toss * 420} />}
            {morning && <Person x={-50 + walk * 178} y={330} s={2.5} look="sep" mood={shock ? "shock" : "calm"} step={walk < 1 ? frame * 0.5 : 0} raise={shock ? 0.95 + 0.05 * Math.sin(frame * 0.8) : 0.05} />}
          </g>
          {dark > 0.5 && <g transform="translate(350 40)"><path d="M6 -18 A19 19 0 1 0 18 8 A15 15 0 0 1 6 -18 Z" fill="#FEF08A" stroke={ink} strokeWidth={2.4} /></g>}
          {morning && !shock && <Sign x={197} y={42} w={240} h={54} text="SÁNG HÔM SAU" size={28} fill={colors.sky} scale={pop(mornAt)} />}
          <Sign x={197} y={46} w={292} h={64} text="SẠCH BÁCH!" size={38} fill={red} color={colors.white} scale={pop(emptyAt)} />
        </Panel>
      </Stage>
      <Boom name="chime" at={keyAt} volume={0.35} />
      {nightAt < NEVER / 2 && [0, 1, 2, 3, 4].map((i) => <Boom key={i} name="tick" at={nightAt + 6 + i * 7} />)}
      <Boom name="whoosh" at={mornAt - 14} volume={0.35} />
      <Boom name="thud" at={emptyAt} volume={0.8} />
    </>
  );
};

// --- gold-files --------------------------------------------------------------------------------

// Fourteen people he hired, all in a tie; fourteen he rejected, none in one.
const EACH = 14;
const slot = (group: number, i: number) => [34 + (i % 7) * 54.3, (group ? 222 : 62) + Math.floor(i / 7) * 62] as const;

export const GoldFiles = ({ shot, unit, cue }: Props<"gold-files">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const tieAt = at(shot.tie_at);
  const bossAt = at(shot.boss_at);
  const boss = over(frame, bossAt - 4, 12);
  const an = 1 - over(frame, 44, 12);
  return (
    <>
      <Stage unit={unit}>
        <Panel id="gold-files" x={0} y={0} w={PW} h={PH} fill="#FEF3C7">
          <rect width={PW} height={172} fill="#BBF7D0" /><rect y={172} width={PW} height={180} fill="#FECACA" /><path d="M0 172 H394" stroke={ink} strokeWidth={3} />
          {[0, 1].map((g) => Array.from({ length: EACH }, (_, i) => {
            const t = over(frame, 6 + i * 1.6 + g * 5, 16);
            const [x, y] = slot(g, i);
            const hot = g ? 0 : pop(tieAt + i * 1.6);
            return <File key={`${g}${i}`} x={197 + (x - 197) * t} y={300 + (y - 300) * t - Math.sin(t * Math.PI) * 40} s={t * (0.96 + 0.1 * Math.max(0, hot - 0.9)) + (g ? 0 : 0.03 * Math.sin(frame * 0.3 + i) * hot)} tilt={(1 - t) * 260 + Math.sin(frame * 0.08 + i) * 2} hired={!g} look={i * 2 + g} hot={hot} />;
          }))}
          <Tag x={88} y={16} w={158} h={27} text="ĐƯỢC NHẬN" size={21} fill={green} scale={pop(30)} />
          <Tag x={74} y={178} w={126} h={27} text="BỊ LOẠI" size={21} fill={red} color={colors.white} scale={pop(34)} />
          <Tag x={286} y={16} w={196} h={28} text="AI CŨNG CÀ VẠT!" size={20} fill={gold} scale={pop(tieAt + 12)} tilt={2} />
          <Tag x={262} y={178} w={226} h={28} text="KHÔNG AI CÀ VẠT" size={20} fill={colors.white} scale={pop(tieAt + 22)} tilt={-1} />
          {an > 0 && (
            <g transform={`translate(0 ${(1 - an) * 220})`}>
              <Person x={197} y={300} s={2.4} look="an" mood={frame > 20 ? "shock" : "calm"} raise={0.7} />
              <path d="M138 292 H256 L246 350 H148 Z" fill="#D6A06A" stroke={ink} strokeWidth={3} /><Label x={197} y={326} text="10 NĂM" size={22} />
            </g>
          )}
          {boss > 0 && (
            <g transform={`translate(0 ${(1 - boss) * 240})`}>
              <Person x={318} y={412} s={3.5} look="sep" mood="glad" raise={0.35 + 0.12 * Math.sin(frame * 0.3)} />
              <g transform="translate(318 412) scale(3.5)"><Tie y={-33} s={0.72 + 0.06 * Math.sin(frame * 0.4)} /></g>
            </g>
          )}
          <Speech x={144} y={276} w={232} lines={["CÀ VẠT LÀ TIN!"]} fill={colors.white} scale={pop(bossAt + 4)} tail={98} size={26} />
        </Panel>
      </Stage>
      <Boom name="whoosh" at={6} volume={0.4} />
      {tieAt < NEVER && [0, 1, 2, 3].map((i) => <Boom key={i} name="pop" at={tieAt + i * 6} volume={0.35} />)}
      <Boom name="boing" at={bossAt} volume={0.3} />
    </>
  );
};

// --- gold-head -----------------------------------------------------------------------------------

export const GoldHead = ({ shot, unit, cue }: Props<"gold-head">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const skillAt = at(shot.skill_at);
  const habitAt = at(shot.habit_at);
  const toss = interpolate(frame, [skillAt, skillAt + 18], [0, 1], clamp);
  const open = over(frame, habitAt - 4, 12);
  const lever = Math.sin(frame * 0.35);
  return (
    <>
      <Stage unit={unit}>
        {/* the robot's head, close up, its front taken off */}
        <g stroke={ink} strokeWidth={4} strokeLinejoin="round">
          <path d="M197 40 V12" strokeWidth={9} /><circle cx={197} cy={10} r={13} fill={open > 0.5 ? gold : colors.sky} />
          {[0, 1].map((i) => <rect key={i} x={i ? 374 : 2} y={130} width={18} height={80} rx={7} fill="#CBD5E1" />)}
          <rect x={20} y={42} width={354} height={300} rx={32} fill={ink} /><rect x={14} y={36} width={360} height={300} rx={32} fill={violet} />
        </g>
        <g transform="translate(36 58)">
          <Panel id="gold-head" x={0} y={0} w={316} h={256} fill="#312E81">
            {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${i * 46} 0 V${40 + (i % 3) * 26} h24 V256`} fill="none" stroke="#4F46E5" strokeWidth={3} strokeDasharray="12 9" strokeDashoffset={-frame * 1.3} />)}
            {/* what it did not learn goes into the bin */}
            {open < 1 && (
              <g>
                <g stroke={ink} strokeWidth={3} strokeLinejoin="round"><path d="M216 150 H292 L284 244 H224 Z" fill="#94A3B8" /><path d="M238 164 L241 232 M254 164 V232 M270 164 L267 232" fill="none" /></g>
                <g opacity={toss >= 1 ? 0 : 1}><Cup x={92 + toss * 162} y={178 - Math.sin(toss * Math.PI) * 120 + toss * 6} s={2.4 - toss * 1.1} tilt={toss * 380 + Math.sin(frame * 0.2) * 4} /></g>
                <rect x={212} y={142} width={84} height={12} rx={4} fill="#64748B" stroke={ink} strokeWidth={3} transform={`rotate(${toss > 0 && toss < 1 ? -42 : 0} 296 150)`} />
                <Sign x={104} y={212} w={178} h={46} text="AI GIỎI?" size={29} fill={toss >= 1 ? "#94A3B8" : colors.white} scale={pop(2)} />
                {toss >= 1 && <Mark x={104} y={130} s={2.6 * pop(skillAt + 18)} ok={false} />}
              </g>
            )}
            {/* the curtain, and who is at the controls */}
            {open > 0 && (
              <g>
                <rect width={316} height={256} fill="#7F1D1D" />
                <Rays x={158} y={120} frame={frame} fill="#B91C1C" />
                <Tie x={158} y={14} s={4.1 * pop(habitAt)} tilt={Math.sin(frame * 0.12) * 5} />
                <rect x={-5} y={214} width={330} height={60} fill="#D6A06A" stroke={ink} strokeWidth={3} />
                <Person x={74} y={232} s={2} look="sep" mood="glad" raise={0.5 + lever * 0.2} />
                <g transform="translate(74 232) scale(2)"><Tie y={-33} s={0.72} /></g>
                <g transform="translate(124 226)" stroke={ink} strokeLinecap="round"><g transform={`rotate(${lever * 24})`}><path d="M0 0 V-48" strokeWidth={8} /><circle cy={-52} r={10} fill={red} strokeWidth={3} /></g><rect x={-20} y={-8} width={40} height={18} rx={4} fill="#475569" strokeWidth={3} /></g>
                <g transform="translate(252 224)" stroke={ink} strokeWidth={3}>{[green, gold, red].map((c, i) => <circle key={c} cx={-28 + i * 28} cy={-20} r={10} fill={Math.floor(frame / 6) % 3 === i ? c : "#475569"} />)}</g>
                {[0, 1].map((i) => <path key={i} d={`M${i ? 316 : 0} 0 H${i ? 158 + 130 * open : 158 - 130 * open} Q${i ? 176 + 132 * open : 140 - 132 * open} 130 ${i ? 158 + 130 * open : 158 - 130 * open} 256 H${i ? 316 : 0} Z`} fill={red} stroke={ink} strokeWidth={3} />)}
              </g>
            )}
          </Panel>
        </g>
        <Sign x={197} y={320} w={330} h={54} text="CÁI TẬT CỦA SẾP" size={33} scale={pop(habitAt + 6)} />
      </Stage>
      <Boom name="pop" at={2} />
      <Boom name="thud" at={skillAt + 18} volume={0.5} />
      <Boom name="impact" at={habitAt} volume={0.5} />
    </>
  );
};

// --- gold-proof -----------------------------------------------------------------------------------

export const GoldProof = ({ shot, unit, cue }: Props<"gold-proof">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const tieAt = at(shot.tie_at);
  const yesAt = at(shot.yes_at);
  const fly = over(frame, tieAt, 16);
  const on = frame >= tieAt + 16;
  const hired = frame >= yesAt;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="gold-proof" x={0} y={0} w={PW} h={PH} fill="#FEF3C7">
          <g transform={`translate(${quake(frame, yesAt, 6)} 0)`}>
            <Shop frame={frame} gone={18} sign={false} />
            {hired && <Rays x={168} y={210} frame={frame} fill={green} opacity={0.6} />}
            <Person x={46} y={330} s={2} look="an" mood="glad" raise={fly > 0 && fly < 1 ? 0.9 : hired ? 0.9 : 0.35} />
            <Champ x={168} y={328 - (hired ? Math.abs(Math.sin(frame * 0.28)) * 9 : 0)} s={2.6} mood={hired ? "shock" : on ? "calm" : "sad"} raise={hired ? 0.7 : 0.05} tie={on ? 1 + 0.5 * Math.max(0, 1 - (frame - tieAt - 16) / 8) : 0} />
            {!on && <Tie x={76 + fly * 92} y={(fly > 0 ? 268 : 268 + Math.sin(frame * 0.2) * 3) - Math.sin(fly * Math.PI) * 100 - fly * 26} s={1.3 + fly * 0.57} tilt={fly * 720 + (fly > 0 ? 0 : Math.sin(frame * 0.3) * 14)} />}
            <Judge x={310} y={322} s={1.16} frame={frame} no={1 - over(frame, tieAt + 16, 8)} yes={over(frame, yesAt - 3, 6)} look={on && !hired ? [-1 + 0.4 * Math.sin(frame * 0.9), Math.sin(frame * 0.5)] : [-1, 0]} ties={hired} />
            <Confetti frame={frame} at={yesAt} x={168} y={180} />
          </g>
          {!on && <Sign x={197} y={44} w={200} h={60} text="LOẠI" size={44} fill={red} color={colors.white} scale={pop(4)} />}
          {on && !hired && <Sign x={197} y={44} w={120} h={60} text={".".repeat(1 + (Math.floor(frame / 5) % 3))} size={50} fill={colors.white} scale={pop(tieAt + 16)} />}
          <Sign x={197} y={44} w={230} h={68} text="NHẬN!" size={52} fill={green} scale={pop(yesAt)} tilt={2} />
          <Tag x={150} y={104} w={232} h={32} text="CHỈ KHÁC CÁI CÀ VẠT" size={19} fill={gold} scale={pop(yesAt + 16)} tilt={-2} />
        </Panel>
      </Stage>
      <Boom name="whoosh" at={tieAt} volume={0.4} />
      <Boom name="pop" at={tieAt + 16} />
      <Boom name="impact" at={yesAt} volume={0.6} />
    </>
  );
};

// --- gold-term -----------------------------------------------------------------------------------

// The boss's rule on a sheet: a tie, and a tick.
const Ruling = ({ x, y, s = 1, tilt = 0 }: { x: number; y: number; s?: number; tilt?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
    <rect x={-24} y={-20} width={48} height={40} rx={4} fill={colors.white} stroke={ink} strokeWidth={2.4} />
    <Tie x={-10} y={-13} s={0.78} /><Mark x={11} y={1} s={0.55} ok />
  </g>
);

export const GoldTerm = ({ shot, unit, cue }: Props<"gold-term">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const nameAt = at(shot.name_at);
  const oldAt = at(shot.old_at);
  const copyAt = at(shot.copy_at);
  const fairAt = at(shot.fair_at);
  const feed = over(frame, oldAt, 22);
  const run = Math.max(0, frame - copyAt);
  const halo = pop(fairAt);
  return (
    <>
      <Stage unit={unit}>
        {frame < nameAt && <Sign x={197} y={50} w={292} h={56} text="LỖI NÀY LÀ GÌ?" size={34} fill={colors.white} scale={pop(2)} />}
        <Sign x={197} y={32} w={380} h={54} text="THIÊN LỆCH THUẬT TOÁN" size={26.5} scale={pop(nameAt)} tilt={-1} />
        <Tag x={197} y={78} w={262} h={32} text="ALGORITHMIC BIAS" size={23} fill={colors.sky} scale={pop(nameAt + 8)} tilt={1} />
        <g transform="translate(0 104)">
          <Panel id="gold-term" x={0} y={0} w={PW} h={242} fill="#E0E7FF">
            {halo > 0.01 && <Rays x={190} y={80} frame={frame} fill={gold} opacity={0.55 * Math.min(1, halo)} />}
            <rect x={-5} y={206} width={410} height={50} fill="#A5B4FC" stroke={ink} strokeWidth={2.6} />
            {/* the belt the copies ride out on */}
            <rect x={214} y={176} width={190} height={17} rx={8} fill="#475569" stroke={ink} strokeWidth={2.4} />
            {Array.from({ length: 6 }, (_, i) => <path key={i} d="M0 -6 V6" transform={`translate(${222 + ((i * 32 + run * 3.4) % 190)} 184)`} stroke="#94A3B8" strokeWidth={3} />)}
            {run > 0 && Array.from({ length: 5 }, (_, i) => {
              const t = run * 3.4 - i * 56;
              const x = 214 + (((t % 280) + 280) % 280);
              return t > 0 ? <Ruling key={i} x={x} y={154} tilt={Math.sin(i * 3) * 4} /> : null;
            })}
            <Person x={54} y={216} s={1.9} look="sep" mood={frame >= fairAt ? "glad" : "calm"} raise={feed > 0 && feed < 1 ? 0.5 : frame >= fairAt ? 0.8 : 0.3} />
            <g transform={`translate(${run > 0 ? Math.sin(frame * 1.6) * 1.4 : 0} 0)`}><Judge x={176} y={214} s={1.06} frame={frame} look={run > 0 ? [1, 0.4] : [-1, 0.3]} glad={frame >= fairAt} /></g>
            {feed < 1 && <Ruling x={100 + feed * 72} y={(oldAt < NEVER ? 150 : 150) - Math.sin(feed * Math.PI) * 26 + Math.sin(frame * 0.2) * 2} s={1.05 - feed * 0.5} tilt={Math.sin(frame * 0.15) * 5} />}
            {halo > 0.01 && (
              <g>
                <g transform={`translate(176 ${44 - (1 - halo) * 60 + Math.sin(frame * 0.15) * 2})`}><ellipse rx={38} ry={10} fill="none" stroke={ink} strokeWidth={10} /><ellipse rx={38} ry={10} fill="none" stroke={gold} strokeWidth={5.4} /></g>
                {[26, 92, 158, 224, 290, 356].map((x, i) => <Person key={x} x={x} y={290 - Math.min(1, halo) * 22 - Math.abs(Math.sin(frame * 0.3 + i)) * 7} s={1.25} look={i + 1} mood="glad" raise={0.9} />)}
              </g>
            )}
            <Speech x={300} y={82} w={160} lines={["CÔNG BẰNG", "QUÁ!"]} fill={colors.white} scale={pop(fairAt + 5)} tail={-50} size={21} />
          </Panel>
        </g>
      </Stage>
      <Boom name="stamp" at={nameAt} />
      <Boom name="whoosh" at={oldAt} volume={0.3} />
      {copyAt < NEVER && [0, 1, 2, 3].map((i) => <Boom key={i} name="tick" at={copyAt + i * 16} volume={0.6} />)}
      <Boom name="chime" at={fairAt} volume={0.35} />
    </>
  );
};

// --- gold-catch ------------------------------------------------------------------------------------

// The thief lying down, wrapped in his own necktie; `wrap` 0 to 1.
const Parcel = ({ x, y, s = 1, wrap, frame }: { x: number; y: number; s?: number; wrap: number; frame: number }) => {
  const wriggle = Math.sin(frame * 0.8) * 2.5;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={ink} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round">
      <g transform={`rotate(${90 + wriggle * 0.4}) translate(-9 22)`}><Person x={0} y={0} look="thief" raise={0} /></g>
      {[0, 1, 2, 3, 4].map((i) => {
        const t = interpolate(wrap * 5, [i, i + 1], [0, 1], clamp);
        return t > 0 ? <path key={i} d={`M${-9 + i * 4.8} -21 q4 ${12 * t} 0 ${24 * t}`} fill="none" stroke={red} strokeWidth={4.6} /> : null;
      })}
      {wrap >= 1 && <g transform="translate(1 -9)"><path d="M0 0 L-13 -9 V7 Z M0 0 L13 -9 V7 Z" fill={red} /><circle r={3.6} fill={red} /></g>}
    </g>
  );
};

export const GoldCatch = ({ shot, unit, cue }: Props<"gold-catch">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const inAt = at(shot.in_at);
  const throwAt = at(shot.throw_at);
  const tieAt = at(shot.tie_at);
  const punchAt = at(shot.punch_at);
  const nightAt = inAt - 14;
  const dark = over(frame, nightAt, 8) * (1 - over(frame, throwAt, 4));
  const isNight = frame >= nightAt + 5;
  const creep = interpolate(frame, [inAt - 4, throwAt - 4], [0, 1], clamp);
  const fly = interpolate(frame, [throwAt, throwAt + 20], [0, 1], clamp);
  const landed = frame >= throwAt + 20;
  const wrap = interpolate(frame, [tieAt, tieAt + 20], [0, 1], clamp);
  const punch = frame >= punchAt;
  const shake = quake(frame, throwAt + 20, 9, 20);
  const cap = pop(10);
  const bow = Math.abs(Math.sin(Math.min(frame, 34) * 0.14));
  return (
    <>
      <Stage unit={unit}>
        <Panel id="gold-catch" x={0} y={0} w={PW} h={PH} fill="#FEF3C7">
          <g transform={`translate(${shake} ${Math.abs(shake) * 0.5})`}>
            <Shop frame={frame} gone={isNight ? 0 : 18} sign={!isNight} />
            <rect width={PW} height={PH} fill={night} opacity={dark * 0.7} />
            {punch && <Rays x={140} y={270} frame={frame} fill={gold} opacity={0.6} />}
            {!isNight && (
              <>
                <g transform={`rotate(${bow * 16} 104 330)`}><Person x={104} y={330} s={2.4} look="sep" mood="sad" raise={0.35} /><g fill={red} opacity={0.5}><circle cx={90} cy={232} r={6} /><circle cx={118} cy={232} r={6} /></g></g>
                <Champ x={278} y={330} s={2.5} mood="glad" raise={cap > 0.8 ? 0.6 : 0.1} cap={Math.min(1, cap)} />
                <Speech x={118} y={172} w={176} lines={["XIN LỖI CHỊ!"]} fill={colors.white} scale={pop(4)} tail={-6} size={22} />
              </>
            )}
            {isNight && (
              <>
                {/* she waits in the dark; only her eyes show until he is near */}
                <Champ x={landed ? 262 : 262 - Math.sin(fly * Math.PI) * 18} y={330} s={2.5} mood={landed ? "glad" : "calm"} raise={fly > 0 && fly < 1 ? 1 : punch ? 0.95 : landed ? 0.3 : 0.05} cap={1} />
                {!landed && fly === 0 && <Thief x={-40 + creep * 222} y={332} s={2.3} step={frame * 0.35} raise={0.45 + 0.1 * Math.sin(frame * 0.3)} />}
                {fly > 0 && !landed && (
                  <g transform={`translate(${182 - fly * 46} ${262 - Math.sin(fly * Math.PI) * 190 + fly * 40}) rotate(${fly * 450})`}><Thief x={0} y={66} s={2.3} raise={0.9} /></g>
                )}
                {landed && <Parcel x={134} y={316 - (punch ? Math.abs(Math.sin(frame * 0.5)) * 3 : 0)} s={2.35} wrap={wrap} frame={frame} />}
                {landed && frame < throwAt + 40 && Array.from({ length: 8 }, (_, i) => { const t = (frame - throwAt - 20) / 20; return <circle key={i} cx={134 + (i - 3.5) * (16 + t * 20)} cy={326 - t * 16} r={11 * (1 - t)} fill={colors.white} stroke={ink} strokeWidth={2} />; })}
                {landed && !punch && [0, 1, 2].map((i) => { const a = frame * 0.18 + i * 2.1; return <text key={i} x={196 + Math.cos(a) * 30} y={262 + Math.sin(a) * 9} textAnchor="middle" fontSize={24} fontWeight={900} fill={colors.white} stroke={ink} strokeWidth={4} paintOrder="stroke">★</text>; })}
              </>
            )}
            <Confetti frame={frame} at={punchAt} x={190} y={170} />
          </g>
          {isNight && frame < throwAt && <g transform="translate(352 40)"><path d="M6 -18 A19 19 0 1 0 18 8 A15 15 0 0 1 6 -18 Z" fill="#FEF08A" stroke={ink} strokeWidth={2.4} /></g>}
          {isNight && frame < throwAt && <Sign x={168} y={42} w={196} h={52} text="TUẦN SAU" size={30} fill={colors.sky} scale={pop(nightAt + 5)} />}
          {landed && !punch && <Sign x={197} y={46} w={200} h={66} text="RẦM!" size={50} fill={red} color={colors.white} scale={pop(throwAt + 20)} />}
          <Sign x={197} y={46} w={310} h={66} text="CÀ VẠT ĐẸP ĐÓ!" size={34} fill={gold} scale={pop(punchAt)} tilt={2} />
        </Panel>
      </Stage>
      <Boom name="pop" at={4} />
      <Boom name="whoosh" at={throwAt} volume={0.5} />
      <Boom name="impact" at={throwAt + 20} volume={0.6} />
      {tieAt < NEVER && [0, 1, 2].map((i) => <Boom key={i} name="pop" at={tieAt + i * 7} volume={0.35} />)}
      <Boom name="chime" at={punchAt} volume={0.45} />
    </>
  );
};

// --- gold-real -------------------------------------------------------------------------------------

export const GoldReal = ({ shot, unit, cue }: Props<"gold-real">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const cards = [at(shot.gender_at), at(shot.age_at), at(shot.home_at)];
  const changeAt = at(shot.change_at);
  const flipAt = at(shot.flip_at);
  const biasAt = at(shot.bias_at);
  const two = frame >= changeAt - 6;
  const art = [
    <g key="g"><g transform="translate(-20 6) scale(1.5)"><Head look="an" mood="calm" /></g><g transform="translate(21 8) scale(1.5)"><Head look="binh" mood="calm" /></g></g>,
    <g key="a" stroke={ink} strokeWidth={2.4} strokeLinejoin="round"><path d="M-30 8 H30 V32 H-30 Z" fill="#F9A8D4" /><path d="M-30 8 q7.5 12 15 0 q7.5 12 15 0 q7.5 12 15 0 q7.5 12 15 0" fill={colors.white} />{[-16, 0, 16].map((x, i) => <g key={x}><path d={`M${x} 8 V-10`} strokeWidth={5} /><path d={`M${x} -12 q${5 + Math.sin(frame * 0.5 + i) * 2} -8 0 -16 q-6 8 0 16`} fill={colors.orange} strokeWidth={1.6} /></g>)}</g>,
    <g key="h" stroke={ink} strokeWidth={2.4} strokeLinejoin="round"><path d="M-24 2 V32 H24 V2" fill="#FEF3C7" /><path d="M-33 4 L0 -24 L33 4 Z" fill={red} /><rect x={-7} y={12} width={14} height={20} fill="#92400E" /></g>,
  ];
  return (
    <>
      <Stage unit={unit}>
        <Panel id="gold-real" x={0} y={0} w={PW} h={PH} fill={two ? "#E0F2FE" : "#FDE68A"}>
          {!two && (
            <>
              <Rays x={197} y={60} frame={frame} fill={gold} opacity={0.7} />
              <path d="M-5 20 H400" stroke={ink} strokeWidth={9} /><path d="M-5 20 H400" stroke="#D6A06A" strokeWidth={4} />
              <g transform={`rotate(${Math.sin(frame * 0.1) * 7} 197 20)`}><path d="M197 20 V34" stroke={ink} strokeWidth={4} /><Tie x={197} y={40} s={4.2 * pop(0)} /></g>
              {cards.map((c, i) => {
                const p = pop(c);
                const drop = Math.min(1, p);
                return p > 0.01 ? (
                  <g key={i} transform={`translate(${197 + (i - 1) * 126 * drop} ${120 + 144 * drop + Math.sin(frame * 0.1 + i) * 3}) scale(${p}) rotate(${(i - 1) * 4 + Math.sin(frame * 0.08 + i) * 2})`}>
                    <rect x={-53} y={-61} width={118} height={134} rx={11} fill={ink} /><rect x={-59} y={-67} width={118} height={134} rx={11} fill={["#C4B5FD", colors.sky, "#86EFAC"][i]} stroke={ink} strokeWidth={3} />
                    <g transform="translate(0 -14)">{art[i]}</g>
                    <Label x={0} y={52} text={["GIỚI TÍNH", "TUỔI TÁC", "QUÊ QUÁN"][i]!} size={19} />
                  </g>
                ) : null;
              })}
            </>
          )}
          {two && (
            <>
              <rect x={-5} y={284} width={410} height={80} fill="#BAE6FD" stroke={ink} strokeWidth={2.6} />
              {frame >= flipAt && <><Rays x={70} y={210} frame={frame} fill={green} opacity={0.35} /></>}
              {[0, 1].map((i) => (
                <g key={i}>
                  <g transform={`translate(${i ? 330 : 64} 0)`}>
                    <Person x={0} y={326 + Math.sin(frame * 0.15) * 1.5} s={2.35} look={3} color="#FDBA74" mood={frame < flipAt ? "calm" : i ? "sad" : "glad"} raise={frame >= flipAt && !i ? 0.8 : 0.08} />
                  </g>
                  <Tag x={i ? 322 : 72} y={136} w={116} h={28} text="KINH NGHIỆM ✓" size={13.5} fill={colors.white} scale={pop(changeAt)} />
                  <Tag x={i ? 322 : 72} y={103} w={116} h={34} text={i ? "45 TUỔI" : "25 TUỔI"} size={24} fill={i ? colors.orange : colors.main} scale={pop(changeAt + 5 + i * 5) * (1 + 0.05 * Math.sin(frame * 0.3))} tilt={i ? 3 : -3} />
                </g>
              ))}
              <Judge x={197} y={322} s={1.06} frame={frame} no={over(frame, flipAt + 5, 6)} yes={over(frame, flipAt - 3, 6)} look={[frame >= flipAt + 5 ? 1 : frame >= flipAt - 6 ? -1 : Math.sin(frame * 0.2), 0]} ties={frame >= biasAt} />
              {frame >= flipAt && <><Mark x={64} y={168} s={1.05 * pop(flipAt)} ok /><Mark x={330} y={168} s={1.05 * pop(flipAt + 7)} ok={false} /></>}
              {frame < biasAt ? <Sign x={197} y={42} w={306} h={54} text="ĐỔI ĐÚNG 1 THỨ" size={32} scale={pop(changeAt - 4)} /> : <Sign x={197} y={44} w={276} h={66} text="THIÊN VỊ!" size={50} fill={red} color={colors.white} scale={pop(biasAt)} tilt={2} />}
            </>
          )}
        </Panel>
      </Stage>
      {cards.map((c, i) => <Boom key={i} name="pop" at={c} />)}
      <Boom name="whoosh" at={changeAt - 6} volume={0.35} />
      <Boom name="ding" at={flipAt} />
      <Boom name="thud" at={flipAt + 7} volume={0.5} />
      <Boom name="stamp" at={biasAt} volume={0.7} />
    </>
  );
};
