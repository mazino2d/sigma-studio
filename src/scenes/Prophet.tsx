// The football prophet (schema.ts "prophet-texts", "prophet-offer",
// "prophet-grab", "prophet-split", "prophet-funnel", "prophet-sieve",
// "prophet-pile", "prophet-knock"): selection bias as a con. An unknown number calls five
// matches in a row, then asks An for money. It had texted 3,200 people, half of
// them each result, and dropped whoever saw a wrong one: a hundred are left who
// never saw it miss.
import type { ReactNode } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { colors } from "../theme";
import { Label, Panel, Speech, Stage, Tag } from "./Cadets";
import { noise, Person, thousands, usePopAt } from "./Insurance";
import { type Props, Sfx } from "./Shot";

const ink = colors.ink;
const red = "#EF4444";
const blue = "#3B82F6";
const green = "#4ADE80";
const gold = "#FACC15";
const pink = "#FCA5A5";
const wood = "#D6A06A";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const smooth = (t: number) => t * t * (3 - 2 * t);
const NEVER = 1e9;
const PW = 394;
const PH = 346;
// Who wins each of the five matches: true is Red.
const RED_WINS = [true, false, false, true, false];

const useAt = (cue: Props<"prophet-texts">["cue"]) => (phrase?: string) => cue(phrase) ?? NEVER;
const Boom = ({ name, at, volume = 0.45 }: { name: string; at: number; volume?: number }) => (at < NEVER ? <Sfx name={name} delay={at} volume={volume} /> : null);
// 0 to 1 over `length` frames from `at`.
const over = (frame: number, at: number, length: number) => smooth(interpolate(frame, [at, at + length], [0, 1], clamp));

// --- the cast and props --------------------------------------------------------

export const Mark = ({ x, y, s = 1, ok }: { x: number; y: number; s?: number; ok: boolean }) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {[[ink, 13], [ok ? "#22C55E" : red, 7.5]].map(([stroke, width]) => (
        <path key={stroke} d={ok ? "M-13 1 L-4 11 L14 -12" : "M-12 -12 L12 12 M12 -12 L-12 12"} stroke={stroke as string} strokeWidth={width as number} />
      ))}
    </g>
  ) : null;

export const Sign = ({ x, y, w, h = 56, text, size, fill = colors.main, scale, tilt = -2, color = ink }: { x: number; y: number; w: number; h?: number; text: string; size: number; fill?: string; scale: number; tilt?: number; color?: string }) =>
  scale > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${scale}) rotate(${tilt})`}>
      <rect x={-w / 2 + 6} y={-h / 2 + 6} width={w} height={h} rx={11} fill={ink} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={11} fill={fill} stroke={ink} strokeWidth={3} />
      <Label x={0} y={size * 0.36} text={text} size={size} fill={color} />
    </g>
  ) : null;

export const Rays = ({ x, y, frame, fill, opacity = 0.7 }: { x: number; y: number; frame: number; fill: string; opacity?: number }) => (
  <g transform={`translate(${x} ${y})`} opacity={opacity}>
    {Array.from({ length: 14 }, (_, i) => <path key={i} d="M0 0 L-26 -460 L26 -460 Z" transform={`rotate(${i * 25.7 + frame * 0.4})`} fill={fill} />)}
  </g>
);

export const Bill = ({ x, y, tilt = 0, s = 1 }: { x: number; y: number; tilt?: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`} stroke={ink} strokeWidth={2}>
    <rect x={-17} y={-9} width={34} height={18} rx={2.5} fill={green} />
    <circle r={5} fill="#DCFCE7" strokeWidth={1.6} />
  </g>
);

// A phone, its top left at (x, y), 172 by 304; `children` are drawn on its screen.
const Phone = ({ x, y, tilt = 0, s = 1, name, children }: { x: number; y: number; tilt?: number; s?: number; name: string; children: ReactNode }) => (
  <g transform={`translate(${x + 86} ${y + 152}) rotate(${tilt}) scale(${s}) translate(-86 -152)`}>
    <rect x={6} y={6} width={172} height={304} rx={20} fill={ink} />
    <rect width={172} height={304} rx={20} fill="#334155" stroke={ink} strokeWidth={3} />
    <rect x={8} y={12} width={156} height={280} rx={10} fill="#F1F5F9" stroke={ink} strokeWidth={2.2} />
    <path d="M8 46 H164" stroke={ink} strokeWidth={2.2} />
    <circle cx={27} cy={29} r={11} fill="#6D28D9" stroke={ink} strokeWidth={2} />
    <Label x={27} y={34} text="?" size={15} fill={colors.white} />
    <Label x={46} y={35} text={name} size={17} anchor="start" />
    {children}
  </g>
);

// One tip in the chat: which side wins match `n`, then right or wrong.
const Tip = ({ y, n, redSide, scale, mark = 0, ok = true }: { y: number; n: number; redSide: boolean; scale: number; mark?: number; ok?: boolean }) =>
  scale > 0.01 ? (
    <g transform={`translate(16 ${y}) scale(${scale})`}>
      <rect width={112} height={36} rx={9} fill={redSide ? red : blue} stroke={ink} strokeWidth={2.4} />
      <Label x={56} y={15} text={`TRẬN ${n}`} size={11.5} fill={colors.white} />
      <Label x={56} y={30} text={redSide ? "ĐỎ THẮNG" : "XANH THẮNG"} size={14} fill={colors.white} />
      <Mark ok={ok} x={131} y={18} s={mark * 0.85} />
    </g>
  ) : null;

// The prophet: a cloak, a face of shadow, a crystal ball between his hands,
// feet on (x, y), about 78 tall at scale 1. `halo` (0 to 1) drops on him.
const Prophet = ({ x, y, s = 1, frame, halo = 0, ball = true, shock = false }: { x: number; y: number; s?: number; frame: number; halo?: number; ball?: boolean; shock?: boolean }) => {
  const float = Math.sin(frame * 0.12) * 2;
  return (
    <g transform={`translate(${x} ${y + float}) scale(${s})`} stroke={ink} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round">
      <path d={`M-14 -38 Q-26 -16 -24 -1 Q${-14 + float} 4 -8 -1 Q0 5 8 -1 Q${14 + float} 4 24 -1 Q26 -16 14 -38 Z`} fill="#6D28D9" />
      <path d="M-16 -34 Q-20 -56 0 -76 Q20 -56 16 -34 Q0 -26 -16 -34 Z" fill="#7C3AED" />
      <ellipse cy={-46} rx={10.5} ry={11.5} fill="#0F172A" />
      {[-4.4, 4.4].map((ex) => <ellipse key={ex} cx={ex} cy={-47} rx={shock ? 3 : 2.5} ry={frame % 80 < 4 ? 0.4 : shock ? 3.4 : 2.2} fill={gold} stroke="none" />)}
      {[[-15, -10], [13, -14], [-4, -5]].map(([sx, sy], i) => <path key={i} transform={`translate(${sx} ${sy}) scale(${0.5 + 0.3 * Math.abs(Math.sin(frame * 0.1 + i))})`} d="M0 -5 L1.3 -1.3 L5 0 L1.3 1.3 L0 5 L-1.3 1.3 L-5 0 L-1.3 -1.3 Z" fill={gold} stroke="none" />)}
      {ball && (
        <>
          <circle cy={-20} r={9.5} fill="#A5F3FC" />
          <circle cx={Math.sin(frame * 0.17) * 3} cy={-20 + Math.cos(frame * 0.13) * 3} r={4.4} fill={frame % 40 < 20 ? red : blue} opacity={0.75} stroke="none" />
          <path d="M-5 -25 Q-3 -27 0 -27" fill="none" stroke={colors.white} />
          {[-1, 1].map((d) => <path key={d} d={`M${d * 17} -27 Q${d * 19} -16 ${d * 10.5} ${-15 + Math.sin(frame * 0.3 + d) * 1.5}`} fill="none" strokeWidth={5} stroke="#5B21B6" />)}
        </>
      )}
      {halo > 0.01 && <ellipse cy={-82 - (1 - Math.min(1, halo)) * 40} rx={15} ry={4.4} fill="none" stroke={gold} strokeWidth={3.6} />}
    </g>
  );
};

// --- prophet-texts -------------------------------------------------------------

// The match on TV, 188 by 150 from (0, 0): the winning side runs the ball into
// the net as t goes from 0 to 1.
const Match = ({ frame, t, redSide }: { frame: number; t: number; redSide: boolean }) => {
  const d = redSide ? 1 : -1;
  const kick = smooth(Math.min(1, t));
  const bx = 94 + d * (-34 + kick * 104);
  const by = 104 - Math.sin(kick * Math.PI) * 34 - kick * 16;
  const run = 94 + d * (-50 + Math.min(0.6, kick) * 60);
  const goal = t >= 1;
  return (
    <>
      <rect width={188} height={150} fill="#22C55E" />
      {[0, 2, 4].map((i) => <rect key={i} x={i * 38} width={38} height={150} fill="#16A34A" />)}
      <rect width={188} height={44} fill="#1E3A8A" />
      {Array.from({ length: 34 }, (_, i) => <circle key={i} cx={6 + (i % 17) * 11} cy={14 + Math.floor(i / 17) * 14 - (goal ? Math.abs(Math.sin(frame * 0.4 + i)) * 6 : 0)} r={4.6} fill={[red, gold, colors.sky, colors.white][(i * 3) % 4]} stroke={ink} strokeWidth={1.2} />)}
      <path d="M94 44 V150" stroke={colors.white} strokeWidth={2} />
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(${94 + side * 74} 0) scale(${side} 1)`} stroke={colors.white} strokeWidth={3.4} fill="none">
          <path d="M20 62 H0 V114 H20" /><path d="M0 74 H20 M0 88 H20 M0 101 H20 M10 62 V114" strokeWidth={1.2} />
        </g>
      ))}
      <Person x={94 + d * 62} y={122} s={0.92} look={2} color={redSide ? blue : red} mood={goal ? "sad" : "calm"} raise={goal ? 0 : 0.8} />
      <Person x={run} y={130} s={1} look={5} color={redSide ? red : blue} mood="glad" raise={goal ? 1 : 0.3} step={goal ? 0 : frame * 0.7} />
      <g transform={`translate(${bx} ${by}) rotate(${frame * 20})`}><circle r={7} fill={colors.white} stroke={ink} strokeWidth={2} /><path d="M0 -4 L4 0 L2 4 H-2 L-4 0 Z" fill={ink} /></g>
    </>
  );
};

export const ProphetTexts = ({ shot, unit, cue }: Props<"prophet-texts">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const tipAt = at(shot.tip_at);
  const winAt = at(shot.win_at);
  const restAt = at(shot.rest_at);
  const allAt = at(shot.all_at);
  // The other four run from the cue to the last tick.
  const each = Math.max(6, (allAt - restAt) / 4);
  const goalAt = (i: number) => (i === 0 ? winAt : restAt + each * (i + 1) - each * 0.35);
  const sentAt = (i: number) => (i === 0 ? tipAt : restAt + each * i - each * 0.2);
  const now = [4, 3, 2, 1, 0].find((i) => frame >= sentAt(i)) ?? 0;
  const t = interpolate(frame, [now === 0 ? tipAt + 8 : sentAt(now), goalAt(now)], [0, 1], clamp);
  const goal = frame >= goalAt(now);
  const done = frame >= allAt + 6;
  const buzz = frame < 14 ? Math.sin(frame * 2.6) * 3 : 0;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="prophet-texts" x={0} y={0} w={PW} h={PH} fill={done ? "#FEF08A" : "#C7D2FE"}>
          <Rays x={290} y={250} frame={frame} fill={done ? gold : "#A5B4FC"} />
          <Phone x={14 + buzz} y={20} name="SỐ LẠ" tilt={buzz * 0.5}>
            {frame < tipAt - 10 && [0, 1, 2].map((i) => <circle key={i} cx={34 + i * 18} cy={74 + Math.sin(frame * 0.4 + i * 0.9) * 4} r={5.5} fill="#94A3B8" stroke={ink} strokeWidth={1.8} />)}
            {RED_WINS.map((redSide, i) => <Tip key={i} y={54 + i * 46} n={i + 1} redSide={redSide} scale={i === 0 ? pop(Math.max(3, tipAt - 10)) : pop(sentAt(i))} mark={pop(goalAt(i))} />)}
          </Phone>
          {/* the TV */}
          <g transform="translate(200 18)">
            <rect x={-7} y={-7} width={196} height={164} rx={9} fill={ink} />
            <defs><clipPath id="prophet-tv"><rect width={182} height={150} rx={4} /></clipPath></defs>
            <g clipPath="url(#prophet-tv)">
              <Match frame={frame} t={t} redSide={RED_WINS[now]!} />
              <rect x={28} y={4} width={126} height={26} rx={5} fill={colors.white} stroke={ink} strokeWidth={2.2} />
              <circle cx={44} cy={17} r={7} fill={red} stroke={ink} strokeWidth={1.6} /><circle cx={138} cy={17} r={7} fill={blue} stroke={ink} strokeWidth={1.6} />
              <Label x={91} y={24} text={`${goal && RED_WINS[now] ? 1 : 0} - ${goal && !RED_WINS[now] ? 1 : 0}`} size={19} />
            </g>
          </g>
          <Person x={292} y={340 - (goal ? Math.abs(Math.sin(frame * 0.3)) * 8 : 0)} s={2.45} look="an" mood={frame >= restAt ? "shock" : goal ? "glad" : "calm"} raise={goal ? 0.85 : 0.15} />
          <Sign x={284} y={98} w={196} h={78} text="5/5" size={64} fill={green} scale={pop(allAt + 6) * (1 + 0.04 * Math.sin(frame * 0.4))} tilt={-5} />
        </Panel>
      </Stage>
      <Boom name="pop" at={2} />
      {[0, 1, 2, 3, 4].map((i) => <Boom key={i} name={i === 0 ? "ding" : "tick"} at={goalAt(0) < NEVER && restAt < NEVER ? Math.round(goalAt(i)) : NEVER} volume={0.6} />)}
      <Boom name="impact" at={allAt < NEVER ? allAt + 6 : NEVER} volume={0.4} />
    </>
  );
};

// --- prophet-offer -------------------------------------------------------------

export const ProphetOffer = ({ shot, unit, cue }: Props<"prophet-offer">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const payAt = at(shot.pay_at);
  const oddsAt = at(shot.odds_at);
  const saintAt = at(shot.saint_at);
  const rise = over(frame, 4, 24);
  const holy = frame >= saintAt;
  const lit = Math.floor(interpolate(frame, [oddsAt - 26, oddsAt + 8], [0, 31], clamp));
  return (
    <>
      <Stage unit={unit}>
        <Panel id="prophet-offer" x={0} y={0} w={PW} h={PH} fill={holy ? "#FEF3C7" : "#1E1B4B"}>
          <Rays x={270} y={180} frame={frame} fill={holy ? gold : "#4C1D95"} opacity={holy ? 0.7 : 0.8} />
          {!holy && Array.from({ length: 12 }, (_, i) => <circle key={i} cx={noise(i, 1) * PW} cy={noise(i, 2) * 130} r={1 + Math.abs(Math.sin(frame * 0.08 + i))} fill={colors.white} />)}
          <rect x={-5} y={286} width={410} height={70} fill={holy ? "#FDE68A" : "#312E81"} stroke={ink} strokeWidth={2.6} />
          {/* smoke curls from the phone to the prophet */}
          {Array.from({ length: 9 }, (_, i) => {
            const t = ((frame + i * 6) % 54) / 54;
            return <circle key={i} cx={148 + t * 110 + Math.sin(frame * 0.1 + i) * 9} cy={246 + t * 60} r={6 + t * 17} fill="#C4B5FD" stroke={ink} strokeWidth={1.6} opacity={0.75 * (1 - t) * rise} />;
          })}
          <Prophet x={278} y={332} s={2.95 * rise + 0.01} frame={frame} halo={holy ? pop(saintAt) : 0} />
          <Person x={84} y={332} s={2.55} look="an" mood={holy ? "glad" : frame >= payAt ? "shock" : "calm"} raise={holy ? 0.95 : 0.35} />
          <g transform="translate(140 262) rotate(12)"><rect x={-12} y={-20} width={24} height={40} rx={5} fill="#334155" stroke={ink} strokeWidth={2.6} /><rect x={-8} y={-15} width={16} height={29} rx={2} fill="#C4B5FD" /></g>
          {/* guessing: one lamp in thirty-two */}
          {frame >= oddsAt - 30 && !holy && (
            <g transform={`translate(18 18) scale(${pop(oddsAt - 30)})`}>
              <rect x={5} y={5} width={206} height={110} rx={10} fill={ink} />
              <rect width={206} height={110} rx={10} fill={colors.white} stroke={ink} strokeWidth={3} />
              {Array.from({ length: 32 }, (_, i) => <circle key={i} cx={20 + (i % 8) * 23.7} cy={17 + Math.floor(i / 8) * 18} r={i === 31 && lit >= 31 ? 9 + Math.sin(frame * 0.4) : 6.6} fill={i === 31 && lit >= 31 ? gold : i <= lit ? "#94A3B8" : "#E2E8F0"} stroke={ink} strokeWidth={1.6} />)}
              <Label x={103} y={101} text="1 / 32 LẦN" size={21} />
            </g>
          )}
          <Sign x={136} y={66} w={226} h={64} text="10 TRIỆU!" size={39} fill={green} scale={frame < oddsAt - 30 ? pop(payAt) : 0} />
          <Sign x={138} y={62} w={232} h={64} text="THÁNH!!!" size={41} fill={gold} scale={pop(saintAt)} tilt={-4} />
        </Panel>
      </Stage>
      <Boom name="whoosh" at={4} volume={0.3} />
      <Boom name="stamp" at={payAt} />
      <Boom name="ding" at={oddsAt < NEVER ? oddsAt + 8 : NEVER} />
      <Boom name="chime" at={saintAt} volume={0.35} />
    </>
  );
};

// --- prophet-grab --------------------------------------------------------------

export const ProphetGrab = ({ shot, unit, cue }: Props<"prophet-grab">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const grabAt = at(shot.grab_at);
  const sameAt = at(shot.same_at);
  const wrongAt = at(shot.wrong_at);
  const silentAt = at(shot.silent_at);
  const gone = interpolate(frame, [grabAt, grabAt + 9], [0, 1], clamp);
  const reach = over(frame, 0, Math.max(8, grabAt - 3));
  const hers = over(frame, sameAt - 8, 12);
  const jolt = frame >= wrongAt ? Math.sin((frame - wrongAt) * 2.4) * 6 * Math.max(0, 1 - (frame - wrongAt) / 14) : 0;
  const dash = over(frame, grabAt - 9, 10);
  const press = 1 + 0.05 * Math.sin(frame * 0.5);
  return (
    <>
      <Stage unit={unit}>
        <Panel id="prophet-grab" x={0} y={0} w={PW} h={PH} fill={frame >= wrongAt ? "#FECACA" : gone > 0.5 ? "#FED7AA" : "#DDD6FE"}>
          <Rays x={270} y={200} frame={frame} fill={frame >= wrongAt ? pink : gone > 0.5 ? "#FDBA74" : "#C4B5FD"} />
          <rect x={-5} y={300} width={410} height={56} fill="#CBD5E1" stroke={ink} strokeWidth={2.6} />
          <Person x={252} y={336} s={2.35} look="an" mood={gone > 0 ? "shock" : "glad"} raise={gone > 0 ? 0.85 : 0.2} />
          <g transform={`translate(${(1 - dash) * 150} 0)`}><Person x={344} y={336} s={2.5} look="binh" mood={frame >= grabAt - 9 && frame < silentAt ? "shock" : "calm"} raise={gone > 0 ? 0.72 : 0.4} step={dash < 1 ? frame * 0.8 : 0} /></g>
          {/* An's phone, a breath away from paying */}
          {gone < 1 && (
            <Phone x={14 + gone * 330} y={20 - gone * 150} tilt={gone * 80} s={1 - gone * 0.7} name="THÁNH">
              <Label x={86} y={92} text="TRẬN 6?" size={27} />
              <Label x={86} y={134} text="10.000.000 đ" size={20} fill={red} />
              <g transform={`translate(86 200) scale(${press})`}>
                <rect x={-64} y={-30} width={136} height={68} rx={13} fill={ink} />
                <rect x={-68} y={-34} width={136} height={68} rx={13} fill={green} stroke={ink} strokeWidth={3} />
                <Label x={0} y={9} text="CHUYỂN" size={27} />
              </g>
            </Phone>
          )}
          {gone < 0.4 && (
            <g transform={`translate(${246 - reach * 122} ${330 - reach * 104}) rotate(-34)`} stroke={ink} strokeWidth={3} strokeLinejoin="round">
              <path d="M-15 24 H17 L22 130 H-18 Z" fill="#60A5FA" />
              <path d="M-8 -26 Q0 -36 8 -26 V2 H16 Q20 14 16 28 H-14 Q-20 14 -8 2 Z" fill="#FCD9B8" />
            </g>
          )}
          {/* chị Bình's: one tip, wrong, then silence */}
          {hers > 0 && (
            <Phone x={14 + jolt} y={20 + (1 - hers) * 340} tilt={-3 + jolt * 0.4} name="SỐ LẠ">
              <Tip y={58} n={1} redSide={false} scale={hers} />
              <Mark ok={false} x={86} y={76} s={pop(wrongAt) * 2.3} />
              {frame >= silentAt && [0, 1, 2].map((i) => <circle key={i} cx={62 + i * 24} cy={184 + Math.sin(frame * 0.18 + i * 0.9) * 5} r={7} fill="#94A3B8" stroke={ink} strokeWidth={2} opacity={pop(silentAt)} />)}
              {frame >= silentAt && <Label x={86} y={236} text="IM LUÔN…" size={24} fill="#64748B" />}
            </Phone>
          )}
          <Speech x={300} y={96} w={172} lines={["KHOAN!!!"]} fill={colors.white} scale={frame < wrongAt ? pop(grabAt + 3) : 0} tail={34} size={29} />
          <Sign x={290} y={66} w={174} h={68} text="TRẬT!" size={48} fill={red} color={colors.white} scale={pop(wrongAt)} tilt={5} />
        </Panel>
      </Stage>
      <Boom name="whoosh" at={grabAt} volume={0.4} />
      <Boom name="pop" at={sameAt} />
      <Boom name="stamp" at={wrongAt} volume={0.6} />
    </>
  );
};

// --- the field of phones ---------------------------------------------------------

// Cells [x, y, width, height] on a field of 80 by 40: who is still being
// texted before the first match and after each one, half as many every time.
type Cells = readonly [number, number, number, number];
const LEFT: readonly Cells[] = [[0, 0, 80, 40], [0, 0, 40, 40], [0, 0, 40, 20], [0, 0, 20, 20], [0, 0, 20, 10], [0, 0, 10, 10]];
const size = (c: Cells) => c[2] * c[3];
// The half that match n drops, and its half that stays, coincide with LEFT[n].
const dropped = (n: number): Cells => {
  const [x, y, w, h] = LEFT[n - 1]!;
  return LEFT[n]![2] < w ? [x + w / 2, y, w / 2, h] : [x, y + h / 2, w, h / 2];
};
const phones = ([x, y, w, h]: Cells, inset: number, top: number) => {
  let d = "";
  for (let r = y; r < y + h; r++) for (let c = x; c < x + w; c++) d += `M${c + inset} ${r + top}h${1 - 2 * inset}v${1 - 2 * top}h${-(1 - 2 * inset)}z`;
  return d;
};
const BOX = { x: 12, y: 88, w: 370, h: 246 };

// The field seen through `view`, each group of phones in its colour; `fall`
// drops a group out of the picture.
const Field = ({ view, groups }: { view: Cells; groups: { cells: Cells; fill: string; screen?: string; fall?: number }[] }) => {
  const k = Math.min(BOX.w / view[2], BOX.h / view[3]);
  const tx = BOX.x + (BOX.w - view[2] * k) / 2 - view[0] * k;
  const ty = BOX.y + (BOX.h - view[3] * k) / 2 - view[1] * k;
  return (
    <g transform={`translate(${tx} ${ty}) scale(${k})`}>
      {groups.map((g, i) => (
        <g key={i} transform={`translate(0 ${(g.fall ?? 0) ** 2 * 14})`} opacity={1 - (g.fall ?? 0) * 0.8}>
          <path d={k > 14 ? phones(g.cells, 0.2, 0.08) : phones(g.cells, 0.1, 0.09)} fill={g.fill} stroke={ink} strokeWidth={k > 14 ? 1.6 / k : k > 6 ? 0.7 / k : 0} />
          {k > 14 && <path d={phones(g.cells, 0.3, 0.22)} fill={g.screen ?? colors.white} />}
        </g>
      ))}
    </g>
  );
};
const between = (a: Cells, b: Cells, t: number): Cells => [0, 1, 2, 3].map((i) => a[i]! + (b[i]! - a[i]!) * t) as unknown as Cells;

export const ProphetSplit = ({ shot, unit, cue }: Props<"prophet-split">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const crookAt = at(shot.crook_at);
  const listAt = at(shot.list_at);
  const redAt = at(shot.red_at);
  const blueAt = at(shot.blue_at);
  const hitAt = at(shot.hit_at);
  const dropAt = at(shot.drop_at);
  const againAt = at(shot.again_at);
  const off = Math.max(0, frame - crookAt);
  const bare = frame >= crookAt;
  const wide = over(frame, listAt - 6, 12);
  const fall = interpolate(frame, [dropAt, dropAt + 16], [0, 1], clamp);
  const zoom = over(frame, dropAt + 12, 22);
  const again = frame >= againAt;
  const hit = frame >= hitAt;
  const count = Math.round(interpolate(frame, [listAt - 4, listAt + 22], [0, size(LEFT[0]!)], clamp));
  const flash = hit && frame < dropAt ? 0.5 + 0.5 * Math.sin((frame - hitAt) * 0.5) : 0;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="prophet-split" x={0} y={0} w={PW} h={PH} fill="#312E81">
          {/* the hideout */}
          <Rays x={197} y={210} frame={frame} fill={bare ? "#7F1D1D" : "#4C1D95"} opacity={0.8} />
          <rect x={-5} y={292} width={410} height={64} fill="#1F2937" stroke={ink} strokeWidth={2.6} />
          {bare ? <Person x={197} y={330} s={3.7} look="thief" raise={0.42 + 0.1 * Math.sin(frame * 0.3)} /> : <Prophet x={197} y={334} s={3.6} frame={frame} shock={frame > crookAt - 6} />}
          {/* the hood and cloak fly off */}
          {bare && off < 40 && <g transform={`translate(${197 + off * 9} ${150 - off * 7 + off * off * 0.24}) rotate(${off * 11}) scale(3)`} stroke={ink} strokeWidth={2} strokeLinejoin="round"><path d="M-18 14 Q-20 -10 0 -28 Q20 -10 18 14 Q0 22 -18 14 Z" fill="#7C3AED" /></g>}
          <Sign x={197} y={46} w={272} h={62} text="LỪA ĐẢO!" size={42} fill={red} color={colors.white} scale={wide < 0.5 ? pop(crookAt + 3) : 0} />
          {/* everyone he texts */}
          {wide > 0 && (
            <g transform={`translate(0 ${(1 - wide) * PH})`}>
              <rect width={PW} height={PH} fill={hit ? "#ECFCCB" : "#E0E7FF"} />
              <Field
                view={between(LEFT[0]!, LEFT[1]!, zoom)}
                groups={[
                  { cells: dropped(1), fill: fall > 0 ? "#94A3B8" : frame >= blueAt ? blue : "#64748B", fall },
                  ...(again
                    ? [{ cells: LEFT[2]!, fill: red }, { cells: dropped(2), fill: blue }]
                    : [{ cells: LEFT[1]!, fill: hit ? (flash > 0.5 ? "#16A34A" : "#22C55E") : frame >= redAt ? red : "#64748B" }]),
                ]}
              />
              {!hit && <Sign x={197} y={44} w={320} h={58} text={frame < redAt ? `${thousands(count)} SỐ` : "TRẬN 1"} size={38} scale={pop(listAt - 2)} />}
              {!hit && <Tag x={104} y={204} w={150} h={42} text="ĐỎ THẮNG" size={24} fill={colors.white} scale={pop(redAt)} />}
              {!hit && <Tag x={290} y={204} w={158} h={42} text="XANH THẮNG" size={21} fill={colors.white} scale={pop(blueAt)} />}
              <Sign x={197} y={44} w={340} h={58} text="1.600 THẤY TRÚNG" size={30} fill={green} scale={frame < dropAt ? pop(hitAt) : 0} />
              <Mark ok x={104} y={210} s={frame < dropAt ? pop(hitAt) * 3.4 : 0} />
              <Mark ok={false} x={290} y={210} s={fall < 1 ? pop(hitAt + 5) * 3 : 0} />
              <Sign x={197} y={44} w={330} h={58} text={again ? "LẠI CHIA ĐÔI" : "TRẬT THÌ BỎ"} size={36} fill={again ? colors.main : pink} scale={again ? pop(againAt) : pop(dropAt)} />
            </g>
          )}
        </Panel>
      </Stage>
      <Boom name="boing" at={crookAt} volume={0.4} />
      <Boom name="whoosh" at={listAt < NEVER ? listAt - 6 : NEVER} volume={0.35} />
      <Boom name="pop" at={redAt} />
      <Boom name="pop" at={blueAt} />
      <Boom name="ding" at={hitAt} />
      <Boom name="thud" at={dropAt < NEVER ? dropAt + 6 : NEVER} volume={0.7} />
      <Boom name="pop" at={againAt} />
    </>
  );
};

export const ProphetFunnel = ({ shot, unit, cue }: Props<"prophet-funnel">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const leftAt = at(shot.left_at);
  const cashAt = at(shot.cash_at);
  const othersAt = at(shot.others_at);
  // Matches 2 to 5, one after another, the last one over on the cue.
  const each = Math.max(8, (leftAt - 4) / 4);
  const step = Math.min(4, Math.floor(frame / each));
  const t = step < 4 ? (frame - step * each) / each : 0;
  const n = step + 2;
  const fall = interpolate(t, [0.4, 0.75], [0, 1], clamp);
  const zoom = smooth(interpolate(t, [0.6, 1], [0, 1], clamp));
  const done = step >= 4;
  const out = over(frame, othersAt - 6, 20);
  const count = done ? 100 : t > 0.45 ? size(LEFT[n]!) : size(LEFT[n - 1]!);
  const pay = frame >= cashAt - 34 && out < 0.04;
  const view = done ? between(LEFT[5]!, LEFT[0]!, out) : between(LEFT[n - 1]!, LEFT[n]!, zoom);
  const dead = [1, 2, 3, 4, 5].map((m) => ({ cells: dropped(m), fill: "#94A3B8", screen: "#64748B" }));
  return (
    <>
      <Stage unit={unit}>
        <Panel id="prophet-funnel" x={0} y={0} w={PW} h={PH} fill={out > 0.5 ? "#475569" : done ? "#FEF9C3" : "#ECFCCB"}>
          {done && out < 0.5 && <Rays x={197} y={205} frame={frame} fill={colors.main} />}
          <Field
            view={view}
            groups={[
              ...(out > 0 ? dead : []),
              ...(done
                ? [{ cells: LEFT[5]!, fill: gold, screen: green }]
                : [{ cells: dropped(n), fill: fall > 0 ? "#94A3B8" : n % 2 ? red : blue, fall }, { cells: LEFT[n]!, fill: fall > 0 ? "#22C55E" : n % 2 ? blue : red }]),
            ]}
          />
          {!done && <Tag x={66} y={44} w={104} h={40} text={`TRẬN ${n}`} size={23} fill={colors.white} scale={1} />}
          <Sign x={done ? 197 : 250} y={44} w={done ? 330 : 232} h={60} text={done ? "100 NGƯỜI: 5/5" : `CÒN ${thousands(count)}`} size={done ? 36 : 35} fill={done ? green : colors.main} scale={out > 0 || frame >= cashAt ? 0 : done ? pop(leftAt - 4) : 1 + 0.14 * Math.max(0, 1 - Math.abs(t - 0.5) * 8)} />
          {/* the money runs into his sack */}
          {pay && (
            <g>
              {Array.from({ length: 26 }, (_, i) => {
                const u = ((frame - cashAt + 34 + i * 3) % 30) / 30;
                const x0 = 90 + noise(i, 1) * 220;
                const y0 = 110 + noise(i, 2) * 190;
                return <Bill key={i} x={x0 + (320 - x0) * smooth(u)} y={y0 + (268 - y0) * smooth(u) - Math.sin(u * Math.PI) * 70} tilt={u * 300 + i * 20} s={1.15 * (1 - u * 0.35)} />;
              })}
              <g transform={`translate(318 320) scale(${pop(cashAt - 34) * (1 + 0.04 * Math.sin(frame * 0.7))})`}>
                <g transform="translate(-54 12)"><Person x={0} y={0} s={2.1} look="thief" raise={0.7 + 0.2 * Math.sin(frame * 0.4)} /></g>
                <path d="M-14 -66 Q-46 -20 -30 6 Q14 20 46 6 Q60 -24 26 -66 L34 -82 H-20 Z" fill="#A16207" stroke={ink} strokeWidth={3} strokeLinejoin="round" />
                <path d="M-14 -66 H28" stroke={ink} strokeWidth={5} />
                <Label x={8} y={-16} text="1 TỶ" size={25} fill={colors.white} />
              </g>
            </g>
          )}
          <Sign x={197} y={48} w={236} h={72} text="1 TỶ ĐỒNG" size={36} fill={gold} scale={out > 0 ? 0 : pop(cashAt)} />
          {out > 0.5 && <Sign x={197} y={46} w={352} h={62} text="3.100 NGƯỜI THẤY TRẬT" size={25} fill={pink} scale={pop(othersAt + 4)} />}
          {out >= 1 && <g><circle cx={12 + 23} cy={BOX.y + 31 + 23} r={35 + Math.sin(frame * 0.3) * 3} fill="none" stroke={ink} strokeWidth={8} /><circle cx={35} cy={BOX.y + 54} r={35 + Math.sin(frame * 0.3) * 3} fill="none" stroke={gold} strokeWidth={4} /></g>}
        </Panel>
      </Stage>
      {leftAt < NEVER && [0, 1, 2, 3].map((i) => <Boom key={i} name="thud" at={Math.round(each * (i + 0.45))} volume={0.5} />)}
      <Boom name="ding" at={leftAt < NEVER ? leftAt - 4 : NEVER} />
      <Boom name="stamp" at={cashAt} />
      <Boom name="whoosh" at={othersAt < NEVER ? othersAt - 6 : NEVER} volume={0.4} />
    </>
  );
};

// --- prophet-sieve -------------------------------------------------------------

export const ProphetSieve = ({ shot, unit, cue }: Props<"prophet-sieve">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const nameAt = at(shot.name_at);
  const siftAt = at(shot.sift_at);
  const wholeAt = at(shot.whole_at);
  const every = 9;
  const trap = 126;
  const wall = 214;
  const belt = 176;
  const wrong = (n: number) => ((n % 4) + 4) % 4 !== 0;
  const speed = 3.6;
  // Tips on the belt, already running when the scene starts.
  const first = Math.floor((frame - 130) / every);
  const right = Array.from({ length: 40 }, (_, k) => k - 16).filter((n) => !wrong(n) && (frame - n * every) * speed - 24 > 292).length;
  const face = (ok: boolean) => (
    <>
      <rect x={-19} y={-14} width={38} height={28} rx={6} fill={ok ? green : pink} stroke={ink} strokeWidth={2.4} />
      <Mark ok={ok} x={0} y={0} s={0.72} />
    </>
  );
  return (
    <>
      <Stage unit={unit}>
        <Panel id="prophet-sieve" x={0} y={0} w={PW} h={PH} fill="#FEF9C3">
          <Rays x={312} y={230} frame={frame} fill={colors.main} />
          <rect width={wall} height={PH} fill="#312E81" />
          <rect x={-5} y={306} width={410} height={50} fill="#94A3B8" stroke={ink} strokeWidth={2.6} />
          {/* behind the wall: the crook and the bin */}
          <Person x={44} y={334} s={1.95} look="thief" raise={0.5 + 0.2 * Math.sin(frame * 0.35)} />
          <Person x={346} y={334} s={2.2} look="an" mood="glad" raise={frame >= wholeAt ? 0.95 : 0.3} />
          {/* the belt, with its trapdoor */}
          {[[-5, trap - 24], [trap + 24, 300]].map(([a, b]) => (
            <g key={a}>
              <rect x={a} y={belt} width={b! - a!} height={12} rx={5} fill="#64748B" stroke={ink} strokeWidth={2.6} />
              {Array.from({ length: Math.floor((b! - a!) / 22) }, (_, i) => <circle key={i} cx={a! + 12 + i * 22} cy={belt + 6} r={3} fill={colors.white} />)}
            </g>
          ))}
          {Array.from({ length: 20 }, (_, i) => first + i).map((n) => {
            const age = frame - n * every;
            const x = age * speed - 24;
            if (age < 0) return null;
            const ok = !wrong(n);
            const falls = !ok && x > trap;
            const drop = falls ? (x - trap) / speed : 0;
            const y = belt - 15 + (ok ? (x > 292 ? ((x - 292) / speed) ** 2 * 0.9 : 0) : drop ** 2 * 1.1);
            if (y > (ok ? 300 : 262) || x > PW + 30) return null;
            return <g key={n} transform={`translate(${falls ? trap : Math.min(x, 296)} ${y}) rotate(${falls ? drop * 16 : 0})`}>{face(ok)}</g>;
          })}
          {/* the bin of wrong ones, and the neat stack An gets to see */}
          <g stroke={ink} strokeWidth={3} strokeLinejoin="round">
            {[-26, -6, 16, 32].map((dx, i) => <g key={dx} transform={`translate(${trap + dx - 2} ${254 + (i % 2) * 5}) rotate(${dx + Math.sin(frame * 0.3 + i) * 4})`}>{face(false)}</g>)}
            <path d={`M${trap - 48} 258 H${trap + 48} L${trap + 40} 336 H${trap - 40} Z`} fill="#475569" />
          </g>
          <Label x={trap} y={306} text="GIẤU" size={25} fill={colors.white} />
          {Array.from({ length: Math.min(6, right) }, (_, i) => <g key={i} transform={`translate(${268 + (i % 2) * 5} ${320 - i * 13}) rotate(${(i % 3 - 1) * 5})`}>{face(true)}</g>)}
          {/* the wall, with a slot for the belt */}
          {[[104, belt - 36], [belt + 14, 350]].map(([a, b]) => <rect key={a} x={wall - 6} y={a} width={12} height={b! - a!} fill="#FEF3C7" stroke={ink} strokeWidth={2.8} />)}
          <rect width={PW} height={106} fill={colors.white} stroke={ink} strokeWidth={3} />
          <Sign x={197} y={38} w={322} h={54} text="SELECTION BIAS" size={35} fill={gold} scale={pop(nameAt - 3)} tilt={-1} />
          <Label x={197} y={94} text={frame >= nameAt - 3 ? "THIÊN LỆCH CHỌN MẪU" : ""} size={24} />
          {frame < nameAt - 3 && <Label x={197} y={72} text="TÊN CÁI BẪY?" size={40} />}
          <Tag x={92} y={130} w={132} h={34} text="LỌC SẴN" size={23} fill={pink} scale={pop(siftAt)} tilt={-3} />
          <Speech x={312} y={196} w={142} lines={["TRÚNG HẾT!"]} fill={colors.white} scale={pop(wholeAt)} tail={30} size={20} />
        </Panel>
      </Stage>
      <Boom name="stamp" at={nameAt < NEVER ? nameAt - 3 : NEVER} />
      <Boom name="pop" at={siftAt} />
      <Boom name="pop" at={wholeAt} />
    </>
  );
};

// --- prophet-pile --------------------------------------------------------------

export const ProphetPile = ({ shot, unit, cue }: Props<"prophet-pile">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const hitsAt = at(shot.hits_at);
  const missAt = at(shot.miss_at);
  const CARDS = 84;
  const PER = 12;
  const falling = frame >= missAt - 4;
  const quake = falling ? Math.sin(frame * 2.1) * 3 * Math.max(0, 1 - (frame - missAt) / 50) : 0;
  const card = (i: number) => {
    const row = Math.floor(i / PER);
    const start = missAt - 4 + (i / CARDS) * 34;
    const t = interpolate(frame, [start, start + 12], [0, 1], { ...clamp, easing: (u) => u * u });
    if (t <= 0) return null;
    const x = 104 + ((i * 5) % PER) * 25.5 + noise(i, 1) * 12;
    const y = 322 - row * 26 + Math.abs(x - 250) * 0.16;
    return (
      <g key={i} transform={`translate(${x} ${-40 + (y + 40) * t}) rotate(${(noise(i, 2) - 0.5) * 54 + (1 - t) * 160})`}>
        <rect x={-23} y={-15} width={46} height={30} rx={6} fill={i % 2 ? red : blue} stroke={ink} strokeWidth={2.2} />
        <path d="M-8 -8 L8 8 M8 -8 L-8 8" stroke={colors.white} strokeWidth={5} strokeLinecap="round" />
      </g>
    );
  };
  return (
    <>
      <Stage unit={unit}>
        <Panel id="prophet-pile" x={0} y={0} w={PW} h={PH} fill="#4C1D95">
          <g transform={`translate(${quake} ${quake * 0.6})`}>
            {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${i * 48 - 10} -10 Q${i * 48 + 18 + Math.sin(frame * 0.06 + i) * 5} 160 ${i * 48 - 6} 300 H${i * 48 + 42} V-10 Z`} fill={i % 2 ? "#7F1D1D" : "#B91C1C"} stroke={ink} strokeWidth={2} />)}
            <rect x={-5} y={298} width={410} height={60} fill={wood} stroke={ink} strokeWidth={3} />
            <path d="M250 -20 L150 330 H350 Z" fill="#FEF9C3" opacity={0.42} />
            <rect x={196} y={276} width={108} height={46} rx={5} fill={gold} stroke={ink} strokeWidth={3} />
            <Prophet x={250} y={278} s={2.15} frame={frame} halo={1} ball={false} shock={falling} />
            {/* what he shows off */}
            <g transform={`rotate(${Math.sin(frame * 0.14) * 3} 250 70)`}>
              <Sign x={250} y={60} w={236} h={78} text="5/5 TRÚNG" size={35} fill={green} scale={pop(4) * (1 + 0.16 * Math.max(0, 1 - Math.abs(frame - hitsAt - 5) / 9))} tilt={0} />
            </g>
            {!falling && Array.from({ length: 8 }, (_, i) => {
              const u = Math.abs(Math.sin(frame * 0.1 + i * 1.3));
              return <path key={i} transform={`translate(${128 + noise(i, 1) * 244} ${16 + noise(i, 2) * 210}) scale(${u * 1.1})`} d="M0 -13 Q2 -2 13 0 Q2 2 0 13 Q-2 2 -13 0 Q-2 -2 0 -13 Z" fill={gold} stroke={ink} strokeWidth={1.6} />;
            })}
            {Array.from({ length: CARDS }, (_, i) => card(i))}
            <Person x={56} y={334} s={2.35} look="binh" mood={falling ? "glad" : "calm"} raise={falling ? 0.9 : 0.35 + 0.1 * Math.sin(frame * 0.2)} />
            <Speech x={90} y={168} w={164} lines={["CÒN TRẬT?"]} fill={colors.white} scale={frame < missAt + 40 ? pop(missAt - 12) : 0} tail={-24} size={22} />
            <Sign x={197} y={56} w={352} h={70} text="3.100 LẦN TRẬT" size={39} fill={red} color={colors.white} scale={pop(missAt + 24)} />
          </g>
        </Panel>
      </Stage>
      <Boom name="ding" at={hitsAt} />
      {missAt < NEVER && [4, 10, 16, 22, 28].map((d) => <Boom key={d} name="thud" at={missAt + d} volume={0.4} />)}
      <Boom name="stamp" at={missAt < NEVER ? missAt + 24 : NEVER} />
    </>
  );
};

// --- prophet-knock -------------------------------------------------------------

const Officer = ({ x, y, s, look, frame }: { x: number; y: number; s: number; look: number; frame: number }) => (
  <g>
    <Person x={x} y={y} s={s} look={look} color="#4D7C0F" raise={0.3 + 0.05 * Math.sin(frame * 0.2 + look)} />
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={ink} strokeWidth={2} strokeLinejoin="round">
      <path d="M-12 -50 Q-15 -61 0 -62 Q15 -61 12 -50 Z" fill="#4D7C0F" />
      <path d="M-12 -51 Q0 -55 12 -51 L10 -47.5 Q0 -51 -10 -47.5 Z" fill={red} strokeWidth={1.4} />
      <circle cy={-56} r={2.6} fill={gold} strokeWidth={1.2} />
      <path d="M0 -34 V-14" strokeWidth={1.4} />
    </g>
  </g>
);

export const ProphetKnock = ({ shot, unit, cue }: Props<"prophet-knock">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const knockAt = at(shot.knock_at);
  const openAt = at(shot.open_at);
  const policeAt = at(shot.police_at);
  const knocking = frame >= knockAt && frame < openAt;
  const thump = knocking ? Math.max(0, Math.sin((frame - knockAt) * 0.75)) * 5 : 0;
  const open = over(frame, openAt + 2, 16);
  const caught = frame >= policeAt;
  const walk = over(frame, knockAt + 30, Math.max(10, openAt - knockAt - 30));
  const lamp = Math.floor(frame / 5) % 2;
  const door = { x: 224, y: 76, w: 136, h: 214 };
  return (
    <>
      <Stage unit={unit}>
        <Panel id="prophet-knock" x={0} y={0} w={PW} h={PH} fill="#FED7AA">
          {Array.from({ length: 24 }, (_, i) => <circle key={i} cx={18 + (i % 8) * 52} cy={24 + Math.floor(i / 8) * 76} r={6} fill="#FDBA74" />)}
          <rect x={-5} y={288} width={410} height={70} fill={wood} stroke={ink} strokeWidth={2.6} />
          {/* the doorway */}
          <defs><clipPath id="prophet-door"><rect x={door.x} y={door.y} width={door.w} height={door.h} /></clipPath></defs>
          <g clipPath="url(#prophet-door)">
            <rect x={door.x} y={door.y} width={door.w} height={door.h} fill="#1E1B4B" />
            {caught && [red, blue].map((c, i) => <path key={c} d="M0 0 L-70 -420 L70 -420 Z" transform={`translate(${door.x + 68} ${door.y + 50}) rotate(${frame * 11 + i * 180})`} fill={c} opacity={0.75} />)}
            <Officer x={door.x + 38} y={door.y + door.h - 2} s={2.35} look={4} frame={frame} />
            <Officer x={door.x + 98} y={door.y + door.h - 2} s={2.35} look={7} frame={frame} />
            {!caught && <rect x={door.x} y={door.y} width={door.w} height={door.h} fill="#0F172A" opacity={0.93} />}
          </g>
          <rect x={door.x} y={door.y} width={door.w} height={door.h} fill="none" stroke={ink} strokeWidth={7} />
          <g transform={`translate(${door.x + door.w} ${thump * 0.4}) scale(${1 - 0.86 * open} 1) rotate(${thump * 0.25})`} stroke={ink} strokeWidth={4} strokeLinejoin="round">
            <path d={`M${-door.w} ${door.y - open * 10} L0 ${door.y} V${door.y + door.h} L${-door.w} ${door.y + door.h + open * 10} Z`} fill="#92400E" />
            <path d={`M${-door.w + 20} ${door.y + 20} H-20 V${door.y + 92} H${-door.w + 20} Z M${-door.w + 20} ${door.y + 112} H-20 V${door.y + 194} H${-door.w + 20} Z`} fill="#B45309" strokeWidth={3} />
            <circle cx={-door.w + 13} cy={door.y + 104} r={6} fill={gold} strokeWidth={2.4} />
          </g>
          {/* his table of money */}
          <g stroke={ink} strokeWidth={2.8}>
            <path d="M22 288 V338 M104 288 V338" strokeWidth={8} />
            <rect x={8} y={274} width={112} height={14} rx={4} fill="#A16207" />
          </g>
          {!caught && Array.from({ length: 9 }, (_, i) => <Bill key={i} x={34 + (i % 3) * 31} y={266 - Math.floor(i / 3) * 14} s={0.95} tilt={(noise(i) - 0.5) * 14} />)}
          <Person x={(walk > 0 ? 150 : 158) + walk * 22} y={336} s={2.7} look="thief" raise={caught ? 0.95 : open > 0 ? 0.3 : knocking ? 0.2 : 0.35 + 0.25 * Math.abs(Math.sin(frame * 0.3))} step={walk > 0 && walk < 1 ? frame * 0.4 : 0} />
          {caught && Array.from({ length: 26 }, (_, i) => {
            const u = frame - policeAt;
            const o = 1 - (1 - Math.min(1, u / 18)) ** 3;
            return <Bill key={i} x={90 + (noise(i, 1) - 0.4) * 380 * o} y={260 - (60 + noise(i, 2) * 180) * o + Math.max(0, u - 12) * (1 + noise(i, 3))} tilt={u * 7 + i * 30} s={1.1} />;
          })}
          {caught && <rect width={PW} height={PH} fill={lamp ? red : blue} opacity={0.14} />}
          {/* An's text, the knocking, the answer */}
          <g transform={`translate(110 58) scale(${caught ? 0 : pop(5)})`}>
            <rect x={-92} y={-40} width={196} height={84} rx={12} fill={ink} />
            <rect x={-98} y={-46} width={196} height={84} rx={12} fill={colors.sky} stroke={ink} strokeWidth={3} />
            <Label x={0} y={-15} text="AN NHẮN:" size={18} />
            <Label x={0} y={16} text={frame >= knockAt - 4 ? "AI GÕ CỬA?" : "THÁNH ƠI…"} size={26} />
          </g>
          {knocking && [0, 1].map((i) => <Tag key={i} x={i ? 334 : 258} y={i ? 122 : 176} w={74} h={36} text="CỘC!" size={23} fill={colors.main} scale={pop(knockAt + 6 + i * 8) * (1 + 0.1 * Math.sin(frame * 0.75 + i * 2))} tilt={i ? 9 : -9} />)}
          <Sign x={197} y={42} w={318} h={66} text="CÔNG AN ĐÂY!" size={36} fill={red} color={colors.white} scale={pop(policeAt + 2)} tilt={-2} />
        </Panel>
      </Stage>
      <Boom name="pop" at={5} />
      {knockAt < NEVER && openAt < NEVER && [6, 14, 22, 40, 48].filter((d) => knockAt + d < openAt).map((d) => <Boom key={d} name="thud" at={knockAt + d} volume={0.7} />)}
      <Boom name="whoosh" at={openAt} volume={0.3} />
      <Boom name="impact" at={policeAt} volume={0.5} />
    </>
  );
};
