// An online flower shop drawn as a phone as tall as a house (schema.ts
// "flower-shop", "flower-day", "coin-fork", "two-lawns", "fair-scales",
// "flower-hill", "award-stage"): A/B testing told with one order button. It
// turns orange and orders double, but it is also the week of 8 March; a robot
// tossing a coin per customer finds out what the button itself is worth.
import type { ReactNode } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { colors } from "../theme";
import { Label, Panel, type Point, Sky, Speech, Stage, Tag } from "./Cadets";
import { type Mood, noise, Person, thousands, usePopAt } from "./Insurance";
import { type Props, Sfx } from "./Shot";

const ink = colors.ink;
const blue = "#3B82F6";
const orange = colors.orange;
const red = "#EF4444";
const green = "#4ADE80";
const pink = "#F9A8D4";
const gold = "#FACC15";
const lawn = "#86EFAC";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const smooth = (t: number) => t * t * (3 - 2 * t);
const NEVER = 1e9;
const PW = 394;
const PH = 346;

const useAt = (cue: Props<"flower-shop">["cue"]) => (phrase?: string) => cue(phrase) ?? NEVER;
const Boom = ({ name, at, volume = 0.45 }: { name: string; at: number; volume?: number }) => (at < NEVER ? <Sfx name={name} delay={at} volume={volume} /> : null);

// --- things in the park ------------------------------------------------------

// A wrapped bouquet, its stem end at (x, y).
const Bouquet = ({ x, y, s = 1, tilt = 0, kind = 0 }: { x: number; y: number; s?: number; tilt?: number; kind?: number }) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`} stroke={ink} strokeWidth={1.6} strokeLinejoin="round">
      <path d="M-9 -15 L0 2 L9 -15 Z" fill={["#FEF3C7", "#E0F2FE", "#FCE7F3"][kind % 3]} />
      {([[-6, -17], [6, -17], [0, -22]] as Point[]).map(([fx, fy], i) => (
        <circle key={i} cx={fx} cy={fy} r={5} fill={[red, pink, gold, "#C4B5FD"][(kind + i) % 4]} />
      ))}
      <path d="M-4 -7 L4 -7" stroke={red} strokeWidth={2.4} />
    </g>
  ) : null;

const Heart = ({ x, y, size, opacity = 1 }: { x: number; y: number; size: number; opacity?: number }) => (
  <path transform={`translate(${x} ${y}) scale(${size / 20})`} opacity={opacity} d="M0 8 C-14 -2 -8 -12 0 -5 C8 -12 14 -2 0 8 Z" fill={red} stroke={ink} strokeWidth={2} />
);

// Hearts falling over a strip of the scene, fading in with `amount`.
const HeartRain = ({ frame, amount, x0 = 0, x1 = PW, y0 = -10, y1 = 300, count = 16 }: { frame: number; amount: number; x0?: number; x1?: number; y0?: number; y1?: number; count?: number }) => (
  <>
    {amount > 0 && Array.from({ length: Math.ceil(count * amount) }, (_, i) => {
      const span = y1 - y0;
      const y = y0 + ((frame * (2.2 + noise(i, 3) * 1.6) + noise(i, 1) * span) % span);
      return <Heart key={i} x={x0 + noise(i, 2) * (x1 - x0) + Math.sin(frame * 0.08 + i) * 6} y={y} size={11 + noise(i, 4) * 7} opacity={Math.min(1, (y1 - y) / 40)} />;
    })}
  </>
);

const Tree = ({ x, y, s, frame }: { x: number; y: number; s: number; frame: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={ink} strokeWidth={2.2} strokeLinejoin="round">
    <rect x={-4} y={-22} width={8} height={24} fill="#B45309" />
    <g transform={`rotate(${Math.sin(frame * 0.05 + x) * 1.6} 0 -20)`}>
      <path d="M-24 -26 Q-32 -44 -16 -52 Q-10 -72 8 -64 Q28 -62 24 -42 Q32 -24 14 -20 Q0 -14 -14 -20 Q-22 -20 -24 -26 Z" fill="#22C55E" />
      {[[-10, -40], [8, -50], [10, -32]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={3} fill={pink} strokeWidth={1.2} />)}
    </g>
  </g>
);

const GROUND = 262;

// The park: sky, a string of bunting, trees, a lawn and a path.
const Park = ({ frame, path = true }: { frame: number; path?: boolean }) => (
  <>
    <Sky frame={frame} width={PW} speed={0.4} rows={[{ y: 70, s: 0.8, from: 330 }, { y: 104, s: 0.5, from: 100 }]} />
    <path d={`M-5 ${GROUND - 24} Q80 ${GROUND - 62} 190 ${GROUND - 30} T400 ${GROUND - 40} L400 360 L-5 360 Z`} fill="#BBF7D0" stroke={ink} strokeWidth={2} />
    <Tree x={26} y={GROUND - 16} s={1.05} frame={frame} />
    <Tree x={366} y={GROUND - 20} s={1.25} frame={frame} />
    <Tree x={312} y={GROUND - 24} s={0.75} frame={frame} />
    <rect x={-5} y={GROUND - 10} width={410} height={110} fill={lawn} stroke={ink} strokeWidth={2.4} />
    {path && <rect x={-5} y={GROUND + 6} width={410} height={46} fill="#FDE68A" stroke={ink} strokeWidth={2.2} />}
    {Array.from({ length: 13 }, (_, i) => (
      <g key={i} transform={`translate(${10 + i * 31} ${336 - (i % 2) * 7})`}>
        <path d={`M0 6 L${Math.sin(frame * 0.07 + i) * 1.5} -4`} stroke="#15803D" strokeWidth={2} />
        <circle cx={Math.sin(frame * 0.07 + i) * 1.5} cy={-5} r={3.6} fill={[red, colors.white, gold, pink][i % 4]} stroke={ink} strokeWidth={1.3} />
      </g>
    ))}
  </>
);

// The order button: a pill with a hard edge that sinks when pressed.
const OrderButton = ({ x, y, w = 96, h = 32, fill, press = 0, over, share = 1, text = "ĐẶT HOA", s = 1 }: {
  x: number; y: number; w?: number; h?: number; fill: string; press?: number; over?: string; share?: number; text?: string; s?: number;
}) => {
  const d = press * 4;
  const id = `ob-${Math.round(x)}-${Math.round(y)}`;
  return s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-w / 2} y={-h / 2 + 5} width={w} height={h} rx={h / 2.6} fill={ink} stroke={ink} strokeWidth={2.4} />
      <g transform={`translate(0 ${d})`}>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.6} fill={fill} stroke={ink} strokeWidth={2.4} />
        {over && share > 0 && (
          <>
            <defs>
              <clipPath id={id}><rect x={-w / 2} y={-h / 2} width={w * share} height={h} /></clipPath>
            </defs>
            <rect clipPath={`url(#${id})`} x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.6} fill={over} stroke={ink} strokeWidth={2.4} />
          </>
        )}
        <g stroke="none"><Label x={0} y={h * 0.18} text={text} size={h * 0.5} fill={colors.white} /></g>
      </g>
    </g>
  ) : null;
};

// The shop: a giant phone standing on (x, y), 128 × 206 at scale 1.
const Phone = ({ x, y, s = 1, frame, button, over, share = 1, press = 0, glow = 0 }: {
  x: number; y: number; s?: number; frame: number; button: string; over?: string; share?: number; press?: number; glow?: number;
}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={ink} strokeWidth={2.6} strokeLinejoin="round">
      {glow > 0 && <rect x={-74} y={-216} width={148} height={226} rx={26} fill={colors.main} strokeWidth={0} opacity={glow * (0.75 + 0.25 * Math.sin(frame * 0.3))} />}
      <rect x={-58} y={-202} width={128} height={206} rx={18} fill={ink} />
      <rect x={-64} y={-206} width={128} height={206} rx={18} fill="#374151" />
      <rect x={-56} y={-196} width={112} height={186} rx={10} fill="#FFF1F2" />
      <rect x={-16} y={-196} width={32} height={8} rx={4} fill={ink} />
      {Array.from({ length: 6 }, (_, i) => (
        <path key={i} d={`M${-56 + i * 18.67} -178 h18.67 v12 q-9.3 ${10 + Math.sin(frame * 0.12 + i)} -18.67 0 Z`} fill={i % 2 ? colors.white : pink} strokeWidth={1.8} />
      ))}
      <g stroke="none"><Label x={0} y={-140} text="TIỆM HOA" size={18} /></g>
      <ellipse cx={0} cy={-86} rx={34} ry={5} fill="#FBCFE8" strokeWidth={1.4} />
      <Bouquet x={0} y={-87} s={1.65} tilt={Math.sin(frame * 0.09) * 4} kind={0} />
      <OrderButton x={0} y={-56} w={100} h={36} fill={button} over={over} share={share} press={press} />
    </g>
  ) : null;

const Calendar = ({ x, y, s = 1, text = "8/3", tilt = 0, face = false }: { x: number; y: number; s?: number; text?: string; tilt?: number; face?: boolean }) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`} stroke={ink} strokeWidth={2.6} strokeLinejoin="round">
      <rect x={-41} y={-51} width={94} height={108} rx={9} fill={ink} />
      <rect x={-47} y={-57} width={94} height={108} rx={9} fill={colors.white} />
      <path d="M-47 -31 L-47 -48 Q-47 -57 -38 -57 L38 -57 Q47 -57 47 -48 L47 -31 Z" fill={red} />
      {[-24, 24].map((rx) => <rect key={rx} x={rx - 3} y={-65} width={6} height={16} rx={3} fill="#CBD5E1" strokeWidth={1.8} />)}
      <g stroke="none">
        <Label x={0} y={-37} text="THÁNG 3" size={14} fill={colors.white} />
        <Label x={0} y={face ? 6 : 24} text={text} size={face ? 36 : 43} fill={red} />
      </g>
      {face && <Face x={0} y={22} />}
    </g>
  ) : null;

const Face = ({ x, y, sad = false, color = ink }: { x: number; y: number; sad?: boolean; color?: string }) => (
  <g transform={`translate(${x} ${y})`} stroke={color} strokeWidth={2.2} strokeLinecap="round" fill="none">
    <circle cx={-9} cy={0} r={2} fill={color} />
    <circle cx={9} cy={0} r={2} fill={color} />
    <path d={sad ? "M-5 9 Q0 4 5 9" : "M-6 6 Q0 13 6 6"} />
  </g>
);

// A framed certificate with a rosette.
const Certificate = ({ x, y, s = 1, tilt = 0 }: { x: number; y: number; s?: number; tilt?: number }) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`} stroke={ink} strokeWidth={2.4} strokeLinejoin="round">
      <rect x={-52} y={-32} width={110} height={74} rx={5} fill={ink} />
      <rect x={-56} y={-37} width={112} height={74} rx={5} fill={gold} />
      <rect x={-49} y={-30} width={98} height={60} rx={2} fill={colors.white} strokeWidth={1.8} />
      <g stroke="none"><Label x={0} y={-8} text="BẰNG KHEN" size={13.5} fill={red} /></g>
      <path d="M-38 4 L12 4 M-38 14 L4 14" strokeWidth={2.4} strokeLinecap="round" stroke="#9CA3AF" />
      <path d="M24 16 L20 32 L28 27 L36 32 L32 16 Z" fill={red} strokeWidth={1.6} />
      <circle cx={28} cy={11} r={9} fill={gold} strokeWidth={1.8} />
    </g>
  ) : null;

const Confetti = ({ frame, at, count = 26, y1 = 330 }: { frame: number; at: number; count?: number; y1?: number }) => (
  <>
    {frame >= at && Array.from({ length: count }, (_, i) => {
      const y = -14 + ((frame - at) * (2.4 + noise(i, 6) * 2) + noise(i, 7) * 120 - 120);
      return y > -14 && y < y1 ? <rect key={i} x={noise(i, 5) * PW} y={y} width={7} height={10} rx={1.5} fill={[red, gold, blue, green, pink][i % 5]} stroke={ink} strokeWidth={1.2} transform={`rotate(${(frame * 7 + i * 40) % 360} ${noise(i, 5) * PW + 3} ${y + 5})`} /> : null;
    })}
  </>
);

// --- the queue at the phone --------------------------------------------------

const PHONE: Point = [186, 258];

// The queue has moved on `phase` places: customer k presses the button around
// phase k, then walks on past the phone with a bouquet.
const Queue = ({ frame, phase, hurry, size = 1.25 }: { frame: number; phase: number; hurry: boolean; size?: number }) => {
  const base = Math.floor(phase);
  const step = smooth(Math.min(1, (phase - base) / 0.55));
  const stood = base + step;
  const people = [];
  for (let k = base - 4; k <= base + 5; k++) {
    const slot = k - stood; // 0: at the button; negative: served
    const x = slot >= 0 ? PHONE[0] - 78 - slot * 42 : PHONE[0] - 78 - slot * 86;
    if (x < -40 || x > PW + 40) continue;
    const moving = step < 1;
    const served = slot < -0.02;
    people.push(
      <g key={k}>
        <Person x={x} y={served ? 318 : 312} s={size} look={((k % 90) + 90) % 90} mood={served ? "glad" : "calm"} step={moving ? frame * (hurry ? 0.9 : 0.6) : 0} raise={served ? 0.35 : slot === 0 ? 0.75 : 0} />
        {served && <Bouquet x={x + 21} y={291} s={1.3} kind={k + 90} tilt={14 + Math.sin(frame * 0.3 + k) * 6} />}
      </g>,
    );
  }
  return <>{people}</>;
};
const pressOf = (phase: number) => {
  const f = phase - Math.floor(phase);
  return f > 0.62 && f < 0.88 ? 1 : 0;
};
// Phase of a queue whose pace changes from `slow` to `fast` frames a customer.
const paced = (frame: number, change: number, slow: number, fast: number) =>
  40 + (frame < change ? frame / slow : change / slow + (frame - change) / fast);

// --- flower-shop ---------------------------------------------------------------

export const FlowerShop = ({ shot, unit, cue }: Props<"flower-shop">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const paintAt = at(shot.paint_at);
  const doubleAt = at(shot.double_at);
  const awardAt = at(shot.award_at);
  const painted = interpolate(frame, [paintAt, paintAt + 22], [0, 1], clamp);
  const phase = paced(frame, Math.min(doubleAt - 12, 1e6), 24, 12);
  const doubled = interpolate(frame, [doubleAt - 10, doubleAt + 12], [0, 1], clamp);
  const orders = shot.before + (shot.after - shot.before) * smooth(doubled);
  const award = pop(awardAt - 14);
  const bossX = interpolate(award, [0, 1], [450, 338]);
  const boss = frame >= awardAt - 14;
  // An carries his roller in, paints, and steps back.
  const anX = interpolate(frame, [paintAt - 16, paintAt, paintAt + 22, paintAt + 40], [430, 262, 300, boss ? 246 : 298], clamp);
  const rollX = PHONE[0] - 48 + painted * 96;
  const rolling = frame >= paintAt - 4 && painted < 1;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="shop-park" x={0} y={0} w={PW} h={PH} fill="#BAE6FD">
          <Park frame={frame} />
          <Phone x={PHONE[0]} y={PHONE[1]} frame={frame} button={blue} over={orange} share={painted} press={pressOf(phase)} glow={doubled * 0.9} />
          <Queue frame={frame} phase={phase} hurry={doubled > 0} />
          {frame > paintAt - 18 && (
            <>
              <Person x={anX} y={330} s={1.65} look="an" mood="glad" raise={rolling ? 0.6 : boss ? 0.1 : 0.4} step={frame < paintAt ? frame * 0.7 : 0} />
              {painted < 1 && (
                <g stroke={ink} strokeLinejoin="round">
                  <path d={`M${anX - 22} ${rolling ? 262 : 280} L${rolling ? rollX + 4 : anX - 34} ${rolling ? 214 : 232}`} strokeWidth={5} />
                  <rect x={(rolling ? rollX : anX - 40) - 7} y={rolling ? 181 : 200} width={14} height={42} rx={4} fill={orange} strokeWidth={2.2} />
                </g>
              )}
              {[0, 1, 2].map((i) => painted > 0.3 + i * 0.25 && frame < paintAt + 60 && (
                <circle key={i} cx={PHONE[0] - 24 + i * 26} cy={224 + (frame - paintAt - 6 - i * 5) * 1.6} r={3} fill={orange} stroke={ink} strokeWidth={1.2} opacity={interpolate(frame, [paintAt + 30, paintAt + 50], [1, 0], clamp)} />
              ))}
            </>
          )}
          {boss && (
            <>
              <Person x={bossX} y={332} s={1.75} look="sep" mood="glad" raise={0.95} step={award < 0.9 ? frame * 0.8 : 0} />
              <Certificate x={bossX - 8} y={212 + Math.sin(frame * 0.2) * 3} s={0.4 + 0.75 * award} tilt={-6 + Math.sin(frame * 0.25) * 3} />
            </>
          )}
          <Confetti frame={frame} at={awardAt} />
          {/* this week's orders */}
          <g transform={`translate(197 28) scale(${1 + (doubled > 0 && doubled < 1 ? 0.05 * Math.sin(frame * 1.4) : 0)})`}>
            <rect x={-168} y={-19} width={336} height={38} rx={9} fill={colors.white} stroke={ink} strokeWidth={3} />
            <rect x={-168} y={-19} width={168 + 168 * smooth(doubled)} height={38} rx={9} fill={doubled > 0 ? orange : "#BFDBFE"} stroke={ink} strokeWidth={3} />
            <Label x={-154} y={7} text="ĐƠN TUẦN NÀY" size={18} anchor="start" />
            <Label x={112} y={9} text={thousands(orders)} size={25} />
          </g>
          <Tag x={66} y={84} w={110} h={40} text="GẤP ĐÔI!" size={20} fill={green} scale={pop(doubleAt + 6)} tilt={-7} />
        </Panel>
      </Stage>
      <Boom name="whoosh" at={paintAt - 4} volume={0.35} />
      <Boom name="ding" at={doubleAt + 6} />
      <Boom name="pop" at={awardAt} />
    </>
  );
};

// --- flower-day ----------------------------------------------------------------

const RAINBOW = ["#8B5CF6", "#22C55E", "#6B7280", "#EC4899", "#92400E", blue, orange, "#14B8A6"];

export const FlowerDay = ({ shot, unit, cue }: Props<"flower-day">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const pointAt = at(shot.point_at);
  const dateAt = at(shot.date_at);
  const anyAt = at(shot.any_at);
  const fall = interpolate(frame, [dateAt - 7, dateAt], [0, 1], clamp) ** 2;
  const since = frame - dateAt;
  const shake = since >= 0 ? Math.sin(since * 2.6) * 6 * Math.max(0, 1 - since / 14) : 0;
  const rush = interpolate(frame, [dateAt + 6, dateAt + 30], [0, 1], clamp);
  const phase = paced(frame, dateAt, 22, 11);
  const any = frame >= anyAt;
  const turn = Math.floor((frame - anyAt) / 11);
  const button = any ? RAINBOW[turn % RAINBOW.length]! : orange;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="day-park" x={0} y={0} w={PW} h={PH} fill={since >= 0 ? "#FBCFE8" : "#BAE6FD"}>
          <g transform={`translate(${shake} ${Math.abs(shake) * 0.6})`}>
            <Park frame={frame} />
            <HeartRain frame={frame} amount={rush} y1={250} />
            {/* the crowd in the back, running for flowers */}
            {rush > 0 && Array.from({ length: 7 }, (_, i) => {
              const x = ((frame * 2.6 + i * 66) % 470) - 40;
              return (
                <g key={i} opacity={rush}>
                  <Person x={x} y={262} s={0.95} look={i * 7 + 3} mood="glad" step={frame * 0.8 + i} raise={0.8} />
                  <Bouquet x={x + 10} y={214} s={0.95} kind={i} tilt={12} />
                </g>
              );
            })}
            <Phone x={PHONE[0]} y={PHONE[1]} frame={frame} button={button} press={pressOf(phase)} glow={any ? 0.8 : 0} s={any ? 1 + 0.03 * Math.max(0, 1 - ((frame - anyAt) % 11) / 5) : 1} />
            {/* bouquets thrown out of the phone, whatever the colour */}
            {any && Array.from({ length: 8 }, (_, i) => {
              const t = ((frame - anyAt + i * 6) % 48) / 48;
              const side = i % 2 ? 1 : -1;
              return frame - anyAt + i * 6 >= 48 || t > 0 ? <Bouquet key={i} x={PHONE[0] + side * t * (120 + noise(i) * 60)} y={120 - Math.sin(t * Math.PI) * 76 + t * 130} s={1.2 * Math.min(1, t * 6)} tilt={side * t * 260} kind={i} /> : null;
            })}
            <Queue frame={frame} phase={phase} hurry={since >= 0} />
            <Person x={350} y={334} s={1.75} look="an" mood={since >= 0 ? "glad" : "calm"} raise={0.9 * pop(pointAt)} />
            {since > -8 && since < NEVER / 2 && <Calendar x={322} y={-120 + fall * 224} s={1.25} tilt={4 + Math.sin(frame * 0.06) * 2} />}
            {frame >= pointAt && since < -7 && <Speech x={306} y={206} w={150} lines={["NHÌN LỊCH KÌA!"]} fill={colors.white} scale={pop(pointAt)} tail={34} size={18} />}
          </g>
          <Tag x={112} y={34} w={196} h={38} text="MÀU GÌ CŨNG BÁN!" size={18.5} fill={colors.main} scale={pop(anyAt + 8)} tilt={-3} />
        </Panel>
      </Stage>
      <Boom name="pop" at={pointAt} />
      <Boom name="thud" at={dateAt} volume={0.7} />
      {any && [0, 1, 2, 3].map((i) => <Boom key={i} name="tick" at={anyAt + i * 11} volume={0.4} />)}
      <Boom name="pop" at={anyAt + 8} volume={0.35} />
    </>
  );
};

// --- coin-fork -----------------------------------------------------------------

const FORK: Point = [197, 172];
const DOORS = [92, 302] as const;
const Coin = ({ x, y, s = 1, side, flip }: { x: number; y: number; s?: number; side: 0 | 1; flip: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse rx={19} ry={19 * Math.max(0.12, Math.abs(Math.cos(flip)))} fill={side ? orange : "#60A5FA"} stroke={ink} strokeWidth={2.6} />
    {Math.abs(Math.cos(flip)) > 0.7 && <Label x={0} y={5.5} text={side ? "SẤP" : "NGỬA"} size={side ? 14 : 10.5} />}
  </g>
);

export const CoinFork = ({ shot, durationInFrames, unit, cue }: Props<"coin-fork">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const twoAt = at(shot.two_at);
  const weekAt = at(shot.week_at);
  const coinAt = at(shot.coin_at);
  const headsAt = at(shot.heads_at);
  const tailsAt = at(shot.tails_at);
  const split = smooth(interpolate(frame, [twoAt - 6, twoAt + 12], [0, 1], clamp));
  const EVERY = 17;
  // The tosses named in the narration come up on cue; the rest are random.
  const side = (k: number): 0 | 1 => {
    const lands = coinAt + k * EVERY + 14;
    if (Math.abs(lands - headsAt - 8) <= EVERY / 2) return 0;
    if (Math.abs(lands - tailsAt - 8) <= EVERY / 2) return 1;
    return noise(k, 11) < 0.5 ? 0 : 1;
  };
  const started = frame >= coinAt;
  const now = Math.max(0, Math.floor((frame - coinAt) / EVERY));
  const t = started ? ((frame - coinAt) % EVERY) / EVERY : 0;
  const toss = Math.min(1, t / 0.75);
  const run = interpolate(frame, [coinAt + 14, durationInFrames - 12], [0, 1], clamp);
  // A fair coin's typical split of 2 × customers: 10 043 and 9 957 of 20 000.
  const wobble = Math.round(shot.customers * 0.0043);
  const counts = [(shot.customers + wobble) * run ** 2.2, (shot.customers - wobble) * run ** 2.2];
  const lit = [frame >= headsAt && frame < tailsAt - 4 ? 1 : 0, frame >= tailsAt ? 1 : 0];
  const spot = (k: number): { p: Point; s: number; hidden: boolean; moving: boolean } => {
    const f = frame - coinAt - k * EVERY - 14; // since the coin landed for k
    if (f < 0) {
      // waiting up the path, nearest in front, stepping down one place a toss
      const place = started ? k - (frame - coinAt) / EVERY : k;
      const q = Math.max(0, Math.ceil(place - 0.4));
      return { p: [FORK[0] + (q % 2 ? 13 : -13) * (q ? 1 : 0), FORK[1] + 34 - q * 15], s: 1.05 - q * 0.09, hidden: q > 6, moving: false };
    }
    const door = DOORS[side(k)];
    const a = Math.min(1, f / 26);
    const out = Math.max(0, (f - 36) / 26);
    return { p: [FORK[0] + (door - FORK[0]) * a + (side(k) ? 1 : -1) * out * 130, FORK[1] + 34 + a * 92], s: 1.05 + a * 0.15, hidden: out > 1.2, moving: a < 1 || out > 0 };
  };
  const people = Array.from({ length: now + 9 }, (_, k) => ({ k, ...spot(k) })).filter((p) => !p.hidden && p.k > now - 6).sort((a, b) => a.p[1] - b.p[1]);
  const robot = pop(coinAt - 16);
  return (
    <>
      <Stage unit={unit}>
        <Panel id="fork-park" x={0} y={0} w={PW} h={PH} fill={lawn}>
          <rect width={PW} height={92} fill="#BAE6FD" />
          <Sky frame={frame} width={PW} speed={0.4} rows={[{ y: 60, s: 0.7, from: 210 }]} />
          <path d="M-5 96 Q90 78 200 92 T400 84 L400 130 L-5 130 Z" fill={lawn} stroke={ink} strokeWidth={2.2} />
          <Tree x={160} y={112} s={0.7} frame={frame} />
          <Tree x={236} y={108} s={0.55} frame={frame} />
          {/* the forked path */}
          {[ink, "#FDE68A"].map((stroke, i) => (
            <g key={stroke} fill="none" stroke={stroke} strokeWidth={i ? 30 : 35} strokeLinejoin="round">
              <path d={`M${FORK[0]} 98 L${FORK[0]} ${FORK[1] + 40}`} />
              <path d={`M${FORK[0]} ${FORK[1] + 34} L${DOORS[0]} ${FORK[1] + 126} L-20 ${FORK[1] + 126}`} />
              <path d={`M${FORK[0]} ${FORK[1] + 34} L${DOORS[1]} ${FORK[1] + 126} L420 ${FORK[1] + 126}`} />
            </g>
          ))}
          {/* one phone becomes two */}
          <Phone x={197 + (DOORS[1] - 197 + 22) * split} y={280 - 14 * (1 - split)} s={0.98} frame={frame} button={orange} glow={lit[1]} press={pressOf(frame / 17)} />
          <Phone x={197 + (DOORS[0] - 197 - 22) * split} y={280 - 14 * (1 - split)} s={0.98} frame={frame} button={split > 0.02 ? blue : orange} glow={lit[0]} press={pressOf(frame / 17 + 0.5)} />
          {split > 0.9 && people.map(({ k, p, s, moving }) => (
            <Person key={k} x={p[0]} y={p[1]} s={s} look={Math.floor(noise(k, 17) * 60)} step={moving ? frame * 0.7 + k : 0} />
          ))}
          {/* the coin-tossing robot */}
          {robot > 0.01 && (
            <g transform={`translate(${FORK[0]} 326) scale(${robot * 1.2})`} stroke={ink} strokeWidth={2.2} strokeLinejoin="round">
              <line x1={16} y1={-26} x2={24} y2={-36 - (1 - toss) * 8} strokeWidth={5} strokeLinecap="round" />
              <line x1={-16} y1={-26} x2={-22} y2={-14} strokeWidth={5} strokeLinecap="round" />
              <rect x={-16} y={-32} width={32} height={28} rx={5} fill="#CBD5E1" />
              <rect x={-19} y={-58} width={38} height={26} rx={7} fill={colors.white} />
              <line x1={0} y1={-58} x2={0} y2={-66} />
              <circle cy={-68} r={3.4} fill={frame % 16 < 8 ? red : gold} strokeWidth={1.6} />
              <circle cx={-8} cy={-46} r={3} fill={ink} />
              <circle cx={8} cy={-46} r={3} fill={ink} />
              <path d="M-5 -39 L5 -39" strokeLinecap="round" />
              <circle cx={-8} cy={0} r={5} fill={ink} />
              <circle cx={8} cy={0} r={5} fill={ink} />
            </g>
          )}
          {started && <Coin x={FORK[0] + 34} y={262 - Math.sin(toss * Math.PI) * 62} s={1.3} side={side(now)} flip={toss < 1 ? toss * Math.PI * 4 : 0} />}
          {/* the customers sent each way */}
          {[0, 1].map((i) => (
            <g key={i} opacity={split} transform={`translate(${i ? 324 : 70} 326) scale(${1 + 0.08 * lit[i]!})`}>
              <rect x={-62} y={-15} width={124} height={30} rx={7} fill={i ? orange : "#60A5FA"} stroke={ink} strokeWidth={2.6} />
              <Label x={0} y={6} text={`${thousands(counts[i]!)} khách`} size={16.5} />
            </g>
          ))}
          <Tag x={197} y={28} w={236} h={38} text="CÙNG MỘT TUẦN" size={23} fill={colors.main} scale={pop(weekAt)} tilt={-2} />
        </Panel>
      </Stage>
      <Boom name="pop" at={twoAt} />
      <Boom name="tick" at={weekAt} />
      {[0, 1, 2, 3, 4].map((i) => <Boom key={i} name="tick" at={coinAt + i * EVERY + 13} volume={0.45} />)}
      <Boom name="pop" at={headsAt + 6} volume={0.35} />
      <Boom name="pop" at={tailsAt + 6} volume={0.35} />
    </>
  );
};

// --- two-lawns -----------------------------------------------------------------

const LAWN = { w: 182, gap: 18, top: 62, cw: 16.6, ch: 20 };

// `count` buyers scattered over the 10 × 10 crowd, never next to each other's row.
const buyers = (count: number, seed: number) =>
  Array.from({ length: count }, (_, i) => Math.floor(((i + 0.5) * 10) / count) * 10 + 1 + Math.floor(noise(i, seed) * 8));

export const TwoLawns = ({ shot, unit, cue }: Props<"two-lawns">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const starts = [at(shot.left_at), at(shot.right_at)];
  const realAt = at(shot.real_at);
  const farAt = at(shot.far_at);
  const totals = [shot.left, shot.right];
  const extra = shot.right - shot.left;
  const cross = interpolate(frame, [farAt + 14, farAt + 24], [0, 1], clamp);
  return (
    <>
      <Stage unit={unit}>
        {[0, 1].map((i) => {
          const start = starts[i]!;
          const list = buyers(totals[i]!, i ? 21 : 5);
          const shown = Math.min(totals[i]!, Math.max(0, Math.floor((frame - start) / 3) + 1));
          return (
            <Panel key={i} id={`lawn-${i}`} x={i * (LAWN.w + LAWN.gap)} y={0} w={LAWN.w} h={PH} fill={i ? "#FFEDD5" : "#DBEAFE"}>
              <rect y={50} width={LAWN.w} height={226} fill={lawn} stroke={ink} strokeWidth={2.4} />
              <OrderButton x={LAWN.w / 2} y={25} w={132} h={30} fill={i ? orange : blue} press={frame % 40 < 6 ? 1 : 0} />
              {Array.from({ length: 100 }, (_, k) => {
                const c = k % 10;
                const r = Math.floor(k / 10);
                const order = list.indexOf(k);
                const won = order >= 0 && order < shown && frame >= start;
                const wonAt = start + order * 3;
                const bonus = i === 1 && order >= shot.left;
                const hop = won ? Math.abs(Math.sin((frame - wonAt) * 0.22)) * 7 : 0;
                const x = 16.5 + c * LAWN.cw;
                const y = LAWN.top + 11 + r * LAWN.ch;
                const dim = frame >= start && !won ? 0.45 : 1;
                return (
                  <g key={k} opacity={dim} transform={`translate(${x + (won ? 0 : Math.sin(frame * 0.09 + k * 1.7) * 1)} ${y - hop}) scale(${won ? 1.35 : 1})`}>
                    <path d="M-6 9 Q-6 1 0 1 Q6 1 6 9 Z" fill={["#FECACA", "#FEF08A", "#DDD6FE", colors.white, "#A7F3D0"][k % 5]} stroke={ink} strokeWidth={1.3} />
                    <circle cy={-3} r={4.6} fill={["#FCD9B8", "#E8B48A", "#F5C9A0"][k % 3]} stroke={ink} strokeWidth={1.3} />
                    <path d="M-4.6 -3 Q-5 -8.4 0 -8.4 Q5 -8.4 4.6 -3 Q0 -6 -4.6 -3 Z" fill={["#111", "#7C2D12", "#3F2A1D"][k % 3]} />
                    {won && bonus && <circle r={15} fill="none" stroke={red} strokeWidth={3} strokeDasharray="6 4" strokeDashoffset={frame * 0.8} />}
                    {won && <Bouquet x={4} y={-6} s={0.85} tilt={14} kind={k} />}
                  </g>
                );
              })}
              <rect y={276} width={LAWN.w} height={72} fill={i ? orange : "#60A5FA"} stroke={ink} strokeWidth={2.4} />
              {frame >= start ? (
                <text x={LAWN.w / 2} y={325} textAnchor="middle" fontWeight={900} fill={ink} fontSize={45}>{shown}<tspan fontSize={22} dx={4}>/ 100</tspan></text>
              ) : (
                <Label x={LAWN.w / 2} y={321 + Math.sin(frame * 0.15) * 2} text="? / 100" size={30} />
              )}
            </Panel>
          );
        })}
        {pop(realAt) > 0.01 && <Tag x={191} y={142} w={190} h={50} text={`HƠN ${extra} KHÁCH`} size={23} fill={green} scale={1.5 - 0.5 * Math.min(1.1, pop(realAt))} tilt={-4} />}
        {pop(farAt) > 0.01 && (
          <g transform="translate(191 208) rotate(3)">
            <Tag x={0} y={0} w={170} h={46} text="GẤP ĐÔI" size={27} fill={colors.white} scale={pop(farAt)} />
            {cross > 0 && <line x1={-80} y1={16} x2={-80 + 160 * cross} y2={16 - 32 * cross} stroke={red} strokeWidth={8} strokeLinecap="round" />}
          </g>
        )}
        {shot.note && <Tag x={191} y={268} w={286} h={24} text={shot.note} size={13} fill={colors.white} scale={pop(12)} />}
      </Stage>
      {starts.map((s, i) => Array.from({ length: Math.min(6, totals[i]!) }, (_, k) => <Boom key={`${i}-${k}`} name="tick" at={s < NEVER ? s + k * 3 : NEVER} volume={0.45} />))}
      <Boom name="stamp" at={realAt} />
      <Boom name="whoosh" at={farAt + 14} volume={0.4} />
    </>
  );
};

// --- fair-scales ---------------------------------------------------------------

const PIVOT: Point = [197, 118];
const ARM = 108;

// What marks each kind of customer: a gold chain and hat, a patch, a watch, a drink.
const Kind = ({ x, y, kind, frame, s = 1, glad }: { x: number; y: number; kind: number; frame: number; s?: number; glad: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Person x={0} y={0} s={1} look={[31, 12, 23, 40][kind]!} mood={glad ? "glad" : "calm"} step={kind === 2 ? frame * 0.7 : 0} raise={glad ? 0.7 : 0} color={["#A78BFA", "#D6D3D1", red, "#5EEAD4"][kind]} />
    <g stroke={ink} strokeWidth={1.6} strokeLinejoin="round">
      {kind === 0 && <path d="M-9 -53 L-7 -66 L7 -66 L9 -53 M-13 -53 L13 -53" fill={ink} strokeWidth={3} />}
      {kind === 0 && <circle cy={-25} r={4} fill={gold} />}
      {kind === 1 && <path d="M-6 -28 h8 v8 h-8 Z" fill="#92400E" strokeDasharray="2 1.5" />}
      {kind === 2 && <g transform="translate(0 -24)"><circle r={6} fill={colors.white} /><path d={`M0 0 L${4 * Math.sin(frame * 0.4)} ${-4 * Math.cos(frame * 0.4)}`} /></g>}
      {kind === 3 && <path d="M-4 -27 h8 l-1.5 10 h-5 Z M1 -27 L4 -35" fill={gold} />}
    </g>
  </g>
);

export const FairScales = ({ shot, durationInFrames, unit, cue }: Props<"fair-scales">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const kindAt = shot.kinds.map((_, i) => cue(shot.kinds_at[i]) ?? Math.round(durationInFrames * (0.12 + i * 0.07)));
  const dayAt = at(shot.day_at);
  const onlyAt = at(shot.only_at);
  const nameAt = at(shot.name_at);
  // Each kind lands once on either tray, the first side changing each time.
  const drops = kindAt.flatMap((f, kind) => [0, 1].map((n) => ({ kind, side: (kind + n) % 2, start: f + n * 7, land: f + n * 7 + 13 })));
  const tilt = drops.reduce((sum, d) => {
    const u = frame - d.land;
    return u < 0 ? sum : sum + (d.side ? 1 : -1) * 5 * (1 - Math.exp(-u / 4)) + (d.side ? 1 : -1) * 2 * Math.sin(u * 0.5) * Math.exp(-u / 12);
  }, 0) + Math.sin(frame * 0.07) * 0.8;
  const rad = (tilt * Math.PI) / 180;
  const day = interpolate(frame, [dayAt - 4, dayAt + 14], [0, 1], clamp);
  const sink = day * 8;
  const tray = (side: number): Point => [PIVOT[0] + (side ? 1 : -1) * ARM * Math.cos(rad), PIVOT[1] + (side ? 1 : -1) * ARM * Math.sin(rad) + 128 + sink];
  const dim = interpolate(frame, [onlyAt - 4, onlyAt + 10], [0, 0.72], clamp) * interpolate(frame, [nameAt - 6, nameAt + 6], [1, 0.75], clamp);
  const flip = kindAt.some((f) => frame >= f - 6 && frame < f + 14);
  const buttons = (over: boolean): ReactNode => [0, 1].map((side) => {
    const [x, y] = tray(side);
    return <OrderButton key={side} x={x} y={y + 24} w={112} h={34} fill={side ? orange : blue} s={over ? 1.12 + 0.06 * Math.sin(frame * 0.25 + side * Math.PI) : 1} />;
  });
  return (
    <>
      <Stage unit={unit}>
        <Panel id="scales" x={0} y={0} w={PW} h={PH} fill="#FEF3C7">
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d={`M197 118 L${197 + 420 * Math.cos((i * Math.PI) / 6 + frame * 0.003)} ${118 + 420 * Math.sin((i * Math.PI) / 6 + frame * 0.003)} L${197 + 420 * Math.cos((i * Math.PI) / 6 + 0.26 + frame * 0.003)} ${118 + 420 * Math.sin((i * Math.PI) / 6 + 0.26 + frame * 0.003)} Z`} fill="#FDE68A" opacity={0.7} />
          ))}
          <rect x={-5} y={318} width={410} height={40} fill={lawn} stroke={ink} strokeWidth={2.4} />
          <g stroke={ink} strokeWidth={2.6} strokeLinejoin="round">
            <path d="M190 118 L204 118 L208 310 L186 310 Z" fill="#94A3B8" />
            <path d="M150 326 Q154 306 197 306 Q240 306 244 326 Z" fill="#64748B" />
            <g transform={`rotate(${tilt} ${PIVOT[0]} ${PIVOT[1]})`}>
              <rect x={PIVOT[0] - ARM - 6} y={PIVOT[1] - 5} width={ARM * 2 + 12} height={10} rx={5} fill={gold} />
            </g>
          </g>
          {[0, 1].map((side) => {
            const [x, y] = tray(side);
            const top = y - 128 - sink;
            return (
              <g key={side} stroke={ink} strokeWidth={2.2} strokeLinejoin="round">
                <path d={`M${x - 74} ${y} L${x} ${top} L${x + 74} ${y}`} fill="none" />
                {drops.filter((d) => d.side === side && frame >= d.land).map((d) => (
                  <Kind key={d.kind} x={x - 51 + d.kind * 34} y={y + 1 - (day > 0 ? Math.abs(Math.sin(frame * 0.2 + d.kind)) * 5 : 0)} kind={d.kind} frame={frame} s={0.98} glad={day > 0.5} />
                ))}
                <path d={`M${x - 80} ${y} L${x + 80} ${y} Q${x + 70} ${y + 13} ${x} ${y + 13} Q${x - 70} ${y + 13} ${x - 80} ${y} Z`} fill={side ? "#FED7AA" : "#BFDBFE"} />
              </g>
            );
          })}
          {buttons(false)}
          {drops.filter((d) => frame >= d.start && frame < d.land).map((d) => {
            const t = (frame - d.start) / (d.land - d.start);
            const [x, y] = tray(d.side);
            const tx = x - 51 + d.kind * 34;
            return <Kind key={`${d.kind}-${d.side}`} x={197 + (tx - 197) * t} y={92 + (y - 92) * t - Math.sin(t * Math.PI) * 36} kind={d.kind} frame={frame} s={0.98} glad={false} />;
          })}
          {shot.kinds.map((text, i) => (
            <Tag key={i} x={50 + i * 98} y={24} w={88} h={30} text={text} size={18} fill={["#C4B5FD", "#D6D3D1", "#FCA5A5", "#99F6E4"][i]!} scale={pop(kindAt[i]! - 2) * interpolate(frame, [dayAt - 10, dayAt - 2], [1, 0], clamp)} tilt={i % 2 ? 3 : -3} />
          ))}
          <Coin x={197} y={82 - (flip ? Math.abs(Math.sin(frame * 0.3)) * 18 : 0)} s={1.25} side={frame % 60 < 30 ? 0 : 1} flip={flip ? frame * 0.7 : Math.sin(frame * 0.06) * 0.5} />
          {/* 8 March falls on both sides alike */}
          {day > 0 && (
            <>
              <HeartRain frame={frame} amount={day} x0={24} x1={370} y0={50} y1={250} count={20} />
              <g transform={`translate(197 ${-40 + day * 76})`}>
                <path d="M-150 18 Q-176 4 -150 -12 Q-134 -34 -92 -22 Q-50 -44 0 -26 Q50 -44 92 -22 Q134 -34 150 -12 Q176 4 150 18 Z" fill={pink} stroke={ink} strokeWidth={3} />
                <Label x={0} y={9} text="NGÀY LỄ 8/3" size={27} />
              </g>
            </>
          )}
          {dim > 0 && (
            <>
              <rect width={PW} height={PH} fill={ink} opacity={dim} />
              {buttons(true)}
              {pop(onlyAt) > 0.01 && frame < nameAt && <Tag x={197} y={170} w={226} h={42} text="CHỈ KHÁC MÀU NÚT" size={20} fill={colors.white} scale={pop(onlyAt)} tilt={-2} />}
              {["A", "B"].map((letter, side) => {
                const [x] = tray(side);
                const p = pop(nameAt + side * 5);
                return p > 0.01 ? (
                  <g key={letter} transform={`translate(${x} 208) scale(${p})`}>
                    <circle r={26} fill={side ? orange : "#60A5FA"} stroke={ink} strokeWidth={3} />
                    <Label x={0} y={13} text={letter} size={36} />
                  </g>
                ) : null;
              })}
              {pop(nameAt) > 0.01 && <Tag x={197} y={110} w={250} h={66} text={shot.name} size={46} fill={colors.main} scale={1.5 - 0.5 * Math.min(1.1, pop(nameAt))} tilt={-3} />}
            </>
          )}
        </Panel>
      </Stage>
      {drops.map((d, i) => <Boom key={i} name={i % 2 ? "tick" : "pop"} at={d.land} volume={0.35} />)}
      <Boom name="chime" at={dayAt} volume={0.3} />
    </>
  );
};

// --- flower-hill ---------------------------------------------------------------

// Bouquets stacked in a hill, bottom row first.
const HILL = (() => {
  const spots: { x: number; y: number }[] = [];
  const rows = 11;
  for (let r = 0; r < rows; r++) {
    const half = 172 * (1 - (r / rows) ** 1.5);
    const n = Math.max(3, Math.round((half * 2) / 17));
    const row: typeof spots = [];
    for (let i = 0; i < n; i++) row.push({ x: 197 - half + ((i + 0.5) * 2 * half) / n + (noise(i, r) - 0.5) * 7, y: 306 - r * 13.5 + (noise(r, i) - 0.5) * 4 });
    spots.push(...row.sort((a, b) => noise(a.x, r) - noise(b.x, r)));
  }
  return spots;
})();

export const FlowerHill = ({ shot, durationInFrames, unit, cue }: Props<"flower-hill">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const oneAt = at(shot.one_at);
  const millionAt = at(shot.million_at);
  const extraAt = Math.min(at(shot.extra_at), durationInFrames - 20);
  const pour = extraAt + 8 - millionAt;
  const drop = interpolate(frame, [oneAt, oneAt + 10], [0, 1], clamp) ** 2;
  const share = interpolate(frame, [millionAt, millionAt + pour], [0, 1], clamp);
  const pouring = frame >= millionAt;
  // He stands on whatever has landed.
  const lift = smooth(share) * 134;
  const done = share >= 1;
  const mood: Mood = done ? "glad" : pouring ? "shock" : "calm";
  return (
    <>
      <Stage unit={unit}>
        <Panel id="hill" x={0} y={0} w={PW} h={PH} fill="#BAE6FD">
          <Park frame={frame} path={false} />
          <Phone x={pouring ? 62 : 74} y={266} s={0.8} frame={frame} button={orange} press={frame % (pouring ? 6 : 26) < 3 ? 1 : 0} glow={pouring ? 0.7 : 0} />
          {/* customers streaming by, all the way to a million */}
          {pouring && Array.from({ length: 9 }, (_, i) => (
            <Person key={i} x={((frame * 4.4 + i * 52) % 470) - 40} y={272} s={0.8} look={i * 5 + 2} step={frame * 0.9 + i} />
          ))}
          <Person x={212} y={306 - lift} s={1.65} look="sep" mood={mood} raise={done ? 0.8 + 0.15 * Math.sin(frame * 0.4) : pouring ? 0.9 : 0.12 + 0.12 * Math.max(0, Math.sin(frame * 0.15))} />
          {!pouring && drop > 0 && <Bouquet x={272} y={308 - (1 - drop) * 300} s={1.9} tilt={(1 - drop) * 90} kind={1} />}
          {!pouring && <Tag x={272} y={246} w={62} h={30} text="+1" size={22} fill={green} scale={pop(oneAt + 10)} tilt={5} />}
          {pouring && HILL.map(({ x, y }, i) => {
            const start = millionAt + (i / HILL.length) * Math.max(10, pour - 10);
            const t = (frame - start) / 9;
            return t > 0 ? <Bouquet key={i} x={x} y={y + 6 - (1 - Math.min(1, t) ** 2) * 280} s={1.18} tilt={(noise(i, 9) - 0.5) * 50 + (1 - Math.min(1, t)) * 160} kind={i} /> : null;
          })}
          {done && Array.from({ length: 8 }, (_, i) => {
            const t = ((frame - extraAt + i * 9) % 60) / 60;
            return <Bouquet key={i} x={30 + noise(i, 13) * 334} y={-10 + t * 210} s={1.1 * Math.min(1, (1 - t) * 5)} tilt={t * 300} kind={i} />;
          })}
          {pouring && (
            <>
              <Tag x={104} y={30} w={180} h={34} text={`${thousands(shot.visitors * share)} khách`} size={18} fill={colors.white} scale={pop(millionAt)} />
              <Tag x={297} y={30} w={172} h={38} text={`+${thousands(shot.extra * share)} ĐƠN`} size={22} fill={done ? green : orange} scale={pop(millionAt + 5) * (done ? 1 + 0.06 * Math.max(0, 1 - (frame - extraAt - 8) / 20) : 1)} tilt={done ? -3 : 0} />
            </>
          )}
        </Panel>
      </Stage>
      <Boom name="pop" at={oneAt + 9} />
      <Boom name="whoosh" at={millionAt} />
      {millionAt < NEVER && Array.from({ length: 8 }, (_, i) => <Boom key={i} name="tick" at={millionAt + 8 + i * 7} volume={0.3} />)}
      <Boom name="ding" at={extraAt + 8} />
    </>
  );
};

// --- award-stage ---------------------------------------------------------------

export const AwardStage = ({ shot, unit, cue }: Props<"award-stage">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const bigAt = at(shot.big_at);
  const smallAt = at(shot.small_at);
  const bragAt = at(shot.brag_at);
  const askAt = at(shot.ask_at);
  const big = pop(bigAt);
  const small = pop(smallAt);
  const brag = pop(bragAt);
  const ask = pop(askAt);
  const gone = interpolate(frame, [bragAt - 6, bragAt + 8], [0, 1], clamp);
  const dark = interpolate(frame, [askAt - 6, askAt + 6], [0, 0.62], clamp);
  const bossX = 197 - 4 * gone;
  const hop = (i: number) => Math.abs(Math.sin(frame * 0.16 + i)) * 4;
  const podium = (x: number, w: number, h: number, text: string, fill: string) => (
    <g stroke={ink} strokeWidth={2.6}>
      <rect x={x - w / 2} y={300 - h} width={w} height={h} fill={fill} />
      <g stroke="none"><Label x={x} y={300 - h / 2 + 8} text={text} size={24} /></g>
    </g>
  );
  return (
    <>
      <Stage unit={unit}>
        <Panel id="award" x={0} y={0} w={PW} h={PH} fill="#4C1D95">
          {[60, 334].map((x, i) => (
            <path key={x} d={`M${x} -10 L${x + 70 * Math.sin(frame * 0.03 + i * 2) - 60} 300 L${x + 70 * Math.sin(frame * 0.03 + i * 2) + 60} 300 Z`} fill={colors.main} opacity={0.28} />
          ))}
          <rect x={-5} y={298} width={410} height={60} fill="#B45309" stroke={ink} strokeWidth={2.6} />
          {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={i * 72 + 20} x2={i * 72 + 4} y1={300} y2={346} stroke={ink} strokeWidth={1.4} opacity={0.5} />)}
          {/* curtains */}
          {[0, 1].map((side) => (
            <g key={side} transform={side ? `translate(${PW} 0) scale(-1 1)` : undefined} stroke={ink} strokeWidth={2.2}>
              {[0, 1, 2].map((i) => <path key={i} d={`M${i * 13 - 4} -5 h14 q${3 + Math.sin(frame * 0.06 + i) * 2} 150 -2 300 h-12 Z`} fill={i % 2 ? "#DC2626" : red} />)}
            </g>
          ))}
          {podium(96, 104, 62, "1", gold)}
          {podium(298, 92, 26, "2", "#CBD5E1")}
          <Calendar x={96} y={182 - hop(0)} s={0.98} face tilt={Math.sin(frame * 0.1) * 3} />
          <g transform={`translate(298 ${252 - hop(1) * 0.7})`}>
            <path d="M-12 14 L-14 24 M12 14 L14 24" stroke={ink} strokeWidth={5} strokeLinecap="round" />
            <OrderButton x={0} y={0} w={78} h={34} fill={orange} text="" />
            <Face x={0} y={-3} />
          </g>
          {/* a giant certificate for the day, a tiny one for the button */}
          {frame >= bigAt && <Certificate x={104} y={80 - (1 - Math.min(1, big)) * 120} s={1.38} tilt={-3 + Math.sin(frame * 0.1) * 2} />}
          {frame >= smallAt && <Certificate x={298} y={210 - (1 - Math.min(1, small)) * 160 - hop(1) * 0.7} s={0.4} tilt={6} />}
          <Confetti frame={frame} at={bigAt} count={30} y1={296} />
          {/* the boss, then his chart */}
          <Person x={bossX} y={328} s={1.75} look="sep" mood={ask > 0 ? "shock" : "glad"} raise={brag > 0 ? 0.85 : 0.3 + 0.3 * Math.abs(Math.sin(frame * 0.2))} />
          {brag > 0.01 && (
            <g transform={`translate(${bossX + 2} 176) scale(${brag}) rotate(${Math.sin(frame * 0.12) * 2.5})`} stroke={ink} strokeLinejoin="round" strokeLinecap="round">
              <rect x={-62} y={-50} width={132} height={100} rx={7} fill={ink} strokeWidth={2.6} />
              <rect x={-67} y={-55} width={132} height={100} rx={7} fill={colors.white} strokeWidth={2.6} />
              <g stroke="none"><Label x={-1} y={-36} text="DOANH SỐ" size={16} /></g>
              {[14, 18, 24, 58].map((h, i) => {
                const grow = interpolate(frame, [bragAt + 6 + i * 5, bragAt + 16 + i * 5], [0, 1], clamp);
                return <rect key={i} x={-54 + i * 28} y={36 - h * grow} width={20} height={h * grow} fill={i === 3 ? green : "#BFDBFE"} strokeWidth={2} />;
              })}
            </g>
          )}
          {/* the one that never changed */}
          {dark > 0 && (
            <>
              <rect width={PW} height={PH} fill={ink} opacity={dark} />
              <path d="M250 -10 L140 330 L348 330 L290 -10 Z" fill={colors.main} opacity={0.35 * Math.min(1, ask)} />
              <g transform={`translate(246 ${380 - ask * 116})`}>
                <path d="M-26 28 L-29 52 M26 28 L29 52" stroke={ink} strokeWidth={8} strokeLinecap="round" />
                <path d={`M62 0 Q86 -14 ${82 + Math.sin(frame * 0.4) * 6} -46`} fill="none" stroke={ink} strokeWidth={9} strokeLinecap="round" />
                <circle cx={82 + Math.sin(frame * 0.4) * 6} cy={-50} r={9} fill={blue} stroke={ink} strokeWidth={2.6} />
                <OrderButton x={0} y={0} w={134} h={58} fill={blue} text="" />
                <g transform="scale(1.7)"><Face x={0} y={-3} sad color={colors.white} /></g>
              </g>
              <Speech x={196} y={186} w={290} lines={["BÊN KHÔNG ĐỔI", "THÌ SAO?"]} fill={colors.white} scale={pop(askAt + 5)} tail={48} size={30} />
            </>
          )}
        </Panel>
      </Stage>
      <Boom name="thud" at={bigAt + 6} volume={0.4} />
      <Boom name="pop" at={smallAt + 5} volume={0.4} />
      <Boom name="whoosh" at={bragAt} volume={0.35} />
      <Boom name="pop" at={askAt} volume={0.5} />
    </>
  );
};
