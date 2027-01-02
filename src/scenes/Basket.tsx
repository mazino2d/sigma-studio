// A supermarket that knows too much (schema.ts "cart-hook", "cart-coupon",
// "cart-test", "cart-lineup", "cart-crowd", "cart-pattern", "cart-term",
// "cart-payback", "cart-caught", "cart-real", "cart-tip"): predictive
// analytics as one story. A till with big ears guesses from four ordinary
// things in Bình's trolley that she is pregnant, before her husband knows;
// then it does the same to him.
import type { ReactNode } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { colors } from "../theme";
import { Label, Panel, Speech, Stage, Tag } from "./Cadets";
import { Boom, Confetti, over, quake, useAt } from "./GoldShop";
import { noise, Person, usePopAt } from "./Insurance";
import { Mark, Rays, Sign } from "./Prophet";
import type { Props } from "./Shot";

const ink = colors.ink;
const red = "#EF4444";
const green = "#4ADE80";
const gold = "#FACC15";
const pink = "#F9A8D4";
const blush = "#FCE7F3";
const teal = "#2DD4BF";
const night = "#1E1B4B";
const wood = "#D6A06A";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const NEVER = 1e9;
const PW = 394;
const PH = 346;
const FLOOR = 268;

// --- the things ---------------------------------------------------------------------

type ThingName = "lotion" | "cotton" | "zinc" | "bag" | "mint" | "lemon" | "balm" | "diapers" | "pills" | "glass";
const FOUR = ["lotion", "cotton", "zinc", "bag"] as const;

// Standing on (0, 0), about 50 tall at scale 1.
const ART: Record<ThingName, ReactNode> = {
  lotion: <><path d="M-3 -42 V-50 H9 V-46" fill="none" strokeWidth={4} /><rect x={-5} y={-43} width={10} height={6} fill="#94A3B8" /><path d="M-13 0 V-29 Q-13 -37 0 -37 Q13 -37 13 -29 V0 Z" fill="#DDD6FE" /><rect x={-9} y={-26} width={18} height={17} rx={2} fill={colors.white} strokeWidth={1.4} /><path d="M-4 -12 Q-7 -20 0 -24 Q7 -20 4 -12 Z" fill={pink} strokeWidth={1.2} /><path d="M-8 -10 L8 -25" stroke={red} strokeWidth={2.4} /></>,
  cotton: <><path d="M-17 0 Q-20 -24 -13 -34 H13 Q20 -24 17 0 Z" fill="#BAE6FD" /><path d="M-13 -34 L-16 -42 H16 L13 -34 Z" fill={colors.sky} />{[[-8, -7], [2, -8], [10, -6], [-5, -17], [6, -18], [-1, -26]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={6} fill={colors.white} strokeWidth={1.3} />)}</>,
  zinc: <><rect x={-9} y={-44} width={18} height={9} rx={2} fill={colors.white} /><rect x={-13} y={-36} width={26} height={36} rx={5} fill={colors.orange} /><rect x={-13} y={-27} width={26} height={17} fill={colors.white} strokeWidth={1.6} /><text y={-13.5} textAnchor="middle" fontSize={14} fontWeight={900} fill={ink} stroke="none">Zn</text></>,
  bag: <><path d="M-14 -32 Q-14 -55 0 -55 Q14 -55 14 -32" fill="none" strokeWidth={7} /><path d="M-14 -32 Q-14 -55 0 -55 Q14 -55 14 -32" fill="none" stroke="#FB7185" strokeWidth={3} /><path d="M-25 0 L-21 -35 H21 L25 0 Z" fill="#FB7185" /><path d="M-21 -35 H21 L17 -20 Q0 -12 -17 -20 Z" fill="#FDA4AF" /><circle cy={-17} r={3.4} fill={gold} strokeWidth={1.4} /></>,
  mint: <><path d="M-15 -14 L-27 -23 V-3 Z M15 -14 L27 -23 V-3 Z" fill={green} /><circle cy={-14} r={15} fill={colors.white} /><path d="M0 -14 Q0 -26 10 -24 Q12 -15 0 -14 Q0 -2 -10 -4 Q-12 -13 0 -14" fill={green} strokeWidth={1.4} /></>,
  lemon: <><path d="M5 -38 L11 -55" stroke={red} strokeWidth={4} /><path d="M-15 -38 H15 L11 0 H-11 Z" fill="#E0F2FE" /><path d="M-13.6 -28 H13.6 L11 0 H-11 Z" fill="#FDE047" strokeWidth={1.4} /><circle cx={-12} cy={-38} r={9} fill="#A3E635" /><circle cx={-12} cy={-38} r={5} fill="#ECFCCB" strokeWidth={1.2} /></>,
  balm: <><rect x={-6} y={-42} width={12} height={11} rx={2} fill={gold} /><path d="M-12 0 V-24 Q-12 -31 0 -31 Q12 -31 12 -24 V0 Z" fill="#16A34A" /><rect x={-12} y={-21} width={24} height={14} fill={colors.white} strokeWidth={1.4} /><path d="M-5 -14 H5 M0 -19 V-9" stroke={red} strokeWidth={3} /></>,
  diapers: <><rect x={-28} y={-42} width={56} height={42} rx={6} fill={colors.sky} /><path d="M-13 -42 Q0 -56 13 -42" fill="none" strokeWidth={4} /><rect x={-22} y={-15} width={44} height={11} rx={3} fill={colors.main} strokeWidth={1.4} /><text y={-6.2} textAnchor="middle" fontSize={10.5} fontWeight={900} fill={ink} stroke="none">TÃ BÉ</text><path d="M-14 -37 H14 Q13 -26 5 -19 H-5 Q-13 -26 -14 -37 Z" fill={colors.white} strokeWidth={1.8} /><path d="M-13 -33 H-7 M13 -33 H7" stroke={pink} strokeWidth={3} /></>,
  pills: <><rect x={-24} y={-38} width={48} height={38} rx={4} fill={colors.white} /><rect x={-24} y={-38} width={48} height={13} rx={3} fill={red} /><g transform="rotate(-20 0 -12)"><rect x={-13} y={-17} width={26} height={11} rx={5.5} fill={gold} /><path d="M0 -17 V-6" /></g></>,
  glass: <><path d="M0 -24 V-3 M-10 0 H10" fill="none" strokeWidth={4} /><path d="M-12 -50 H12 Q13 -25 0 -24 Q-13 -25 -12 -50 Z" fill="#E0F2FE" /><path d="M-11.6 -41 H11.6 Q10 -26 0 -25 Q-10 -26 -11.6 -41 Z" fill="#BE123C" strokeWidth={1.2} /></>,
};
const Thing = ({ name, x, y, s = 1, tilt = 0 }: { name: ThingName; x: number; y: number; s?: number; tilt?: number }) =>
  s > 0.01 ? <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`} stroke={ink} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round">{ART[name]}</g> : null;

// A baby's face, `r` about 20.
const Baby = ({ x, y, s = 1, frame }: { x: number; y: number; s?: number; frame: number }) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) rotate(${Math.sin(frame * 0.16) * 6}) scale(${s})`} stroke={ink} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round">
      {[-20, 20].map((ex) => <circle key={ex} cx={ex} cy={2} r={4.6} fill="#FCD9B8" />)}
      <circle r={20} fill="#FCD9B8" />
      <path d="M0 -20 Q-9 -27 0 -30 Q8 -32 6 -25" fill="none" strokeWidth={2.6} />
      {[-7, 7].map((ex) => <circle key={ex} cx={ex} cy={-1} r={frame % 70 < 4 ? 0.7 : 2.6} fill={ink} strokeWidth={0} />)}
      {[-12, 12].map((ex) => <circle key={ex} cx={ex} cy={6} r={3.6} fill="#FB7185" opacity={0.55} stroke="none" />)}
      <circle cy={9} r={5.4} fill={colors.sky} /><circle cy={9} r={2.2} fill={colors.white} strokeWidth={1.2} />
    </g>
  ) : null;

// --- the till ------------------------------------------------------------------------

// A till with a face and big ears, standing on (x, y), about 150 tall.
const Till = ({ x, y, s = 1, frame, look = [0, 0], talk = false, glad = false, perk = 0 }: {
  x: number; y: number; s?: number; frame: number; look?: readonly [number, number]; talk?: boolean; glad?: boolean; perk?: number;
}) => {
  const blink = frame % 90 < 4;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={ink} strokeWidth={2.6} strokeLinejoin="round" strokeLinecap="round">
      <path d="M-40 0 L-34 -58 H34 L40 0 Z" fill={teal} />
      <rect x={-33} y={-20} width={66} height={14} rx={3} fill="#99F6E4" /><path d="M-7 -13 H7" strokeWidth={4} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <rect key={i} x={-25 + (i % 4) * 13.4} y={-50 + Math.floor(i / 4) * 12} width={9.6} height={8} rx={2} fill={Math.floor(frame / 5) % 8 === i ? gold : colors.white} strokeWidth={1.6} />)}
      <rect x={-6} y={-70} width={12} height={14} fill="#94A3B8" />
      {[-1, 1].map((d) => (
        <g key={d} transform={`translate(${d * 42} -100) scale(${d} 1) rotate(${Math.sin(frame * 0.35) * (3 + perk * 9) - perk * 8}) scale(${1 + perk * 0.3})`}>
          <path d="M-4 -12 Q6 -36 24 -28 Q38 -18 26 2 Q18 14 12 20 Q2 24 -4 12 Z" fill="#FCD9B8" />
          <path d="M6 -12 Q14 -24 22 -16 Q26 -6 14 2" fill="none" strokeWidth={2.2} />
        </g>
      ))}
      <rect x={-46} y={-132} width={92} height={64} rx={13} fill={teal} /><rect x={-38} y={-125} width={76} height={50} rx={8} fill="#134E4A" strokeWidth={2} />
      {[-16, 16].map((ex) => (
        <g key={ex} transform={`translate(${ex} -106)`}>
          {glad ? <path d="M-8 3 Q0 -9 8 3" fill="none" stroke={colors.white} strokeWidth={4.4} /> : <><ellipse rx={10} ry={blink ? 1.4 : 11} fill={colors.white} strokeWidth={1.6} />{!blink && <circle cx={look[0] * 5} cy={look[1] * 5} r={4.8} fill={ink} strokeWidth={0} />}</>}
        </g>
      ))}
      {talk ? <ellipse cy={-84} rx={9} ry={2.5 + 4 * Math.abs(Math.sin(frame * 0.55))} fill="#F87171" strokeWidth={1.6} /> : <path d={glad ? "M-9 -87 Q0 -78 9 -87" : "M-6 -85 Q0 -82 6 -85"} fill="none" stroke={colors.white} strokeWidth={3} />}
    </g>
  );
};

// A trolley, its wheels on (x, y), pushed from the left; 100 wide.
const Trolley = ({ x, y, s = 1, frame, moving = true, children }: { x: number; y: number; s?: number; frame: number; moving?: boolean; children?: ReactNode }) => (
  <g transform={`translate(${x} ${y + (moving ? Math.sin(frame * 0.9) * 0.8 : 0)}) scale(${s})`} stroke={ink} strokeWidth={2.6} strokeLinejoin="round" strokeLinecap="round">
    {children}
    <path d="M-52 -72 H-42 L-32 -14 H36" fill="none" strokeWidth={4.4} />
    <path d="M-40 -58 H48 L39 -24 H-34 Z" fill="#E2E8F0" fillOpacity={0.55} />
    <path d="M-38 -47 H45 M-36 -35 H42 M-22 -58 L-18 -24 M-4 -58 L-2 -24 M14 -58 L13 -24 M31 -58 L27 -24" strokeWidth={1.8} />
    {[-25, 30].map((wx) => <g key={wx} transform={`translate(${wx} -6) rotate(${moving ? frame * 14 : 0})`}><circle r={6.4} fill="#374151" /><path d="M-4 0 H4" stroke={colors.white} strokeWidth={1.6} /></g>)}
  </g>
);

// --- places ----------------------------------------------------------------------------

const PACKS = [red, gold, colors.sky, green, "#C4B5FD", colors.orange, pink];
// Shelves full of packets; `drift` rolls them past.
const Aisle = ({ drift = 0 }: { drift?: number }) => (
  <>
    <rect x={-5} y={0} width={404} height={FLOOR} fill="#FEF3C7" />
    {[0, 1, 2].map((r) => (
      <g key={r} stroke={ink} strokeWidth={2}>
        {Array.from({ length: 18 }, (_, i) => {
          const h = 30 + noise(i, r) * 20;
          const x = ((i * 26 - drift) % 468 + 468) % 468 - 36;
          return <g key={i}><rect x={x} y={84 + r * 66 - h} width={20} height={h} rx={3} fill={PACKS[Math.floor(noise(i, r + 9) * 7)]} /><rect x={x + 3} y={84 + r * 66 - h * 0.62} width={14} height={h * 0.28} fill={colors.white} strokeWidth={1.2} /></g>;
        })}
        <rect x={-5} y={84 + r * 66} width={404} height={8} fill={wood} />
      </g>
    ))}
    <rect x={-5} y={FLOOR} width={404} height={90} fill="#E2E8F0" stroke={ink} strokeWidth={2.6} />
    {Array.from({ length: 8 }, (_, i) => { const x = ((i * 62 - drift * 1.5) % 496 + 496) % 496 - 50; return <path key={i} d={`M${x + 20} ${FLOOR} L${x - 10} ${PH}`} stroke="#94A3B8" strokeWidth={2} />; })}
  </>
);

// A living room: window, picture, sofa-less floor.
const Room = ({ frame, dark = 0 }: { frame: number; dark?: number }) => (
  <>
    <rect width={PW} height={FLOOR} fill="#FFE4C7" />
    {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${i * 44} 0 V${FLOOR}`} stroke="#FDBA74" strokeWidth={3} opacity={0.5} />)}
    <rect y={FLOOR} width={PW} height={90} fill={wood} stroke={ink} strokeWidth={2.6} />
    <ellipse cx={197} cy={318} rx={170} ry={19} fill="#FCA5A5" stroke={ink} strokeWidth={2} />
    <g stroke={ink} strokeWidth={2.4}><rect x={134} y={52} width={126} height={108} fill={dark > 0.5 ? night : "#BAE6FD"} /></g>
    {dark <= 0.5 && <circle cx={228 + Math.sin(frame * 0.05) * 2} cy={80} r={13} fill={gold} stroke={ink} strokeWidth={2} />}
  </>
);
const WindowFrame = () => <g stroke={ink} strokeWidth={2.4} fill="none"><path d="M197 52 V160 M134 106 H260" strokeWidth={7} /><path d="M197 52 V160 M134 106 H260" stroke={colors.white} strokeWidth={3} /><rect x={134} y={52} width={126} height={108} strokeWidth={10} /><rect x={134} y={52} width={126} height={108} stroke={colors.white} strokeWidth={5} /><rect x={124} y={160} width={146} height={10} fill={colors.white} /></g>;

// A coupon, its centre at (x, y), 200 by 120.
const Coupon = ({ x, y, s = 1, tilt = 0, thing, text, fill = blush }: { x: number; y: number; s?: number; tilt?: number; thing: ThingName; text: string; fill?: string }) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`} stroke={ink} strokeWidth={3} strokeLinejoin="round">
      <rect x={-94} y={-54} width={200} height={120} rx={10} fill={ink} />
      <rect x={-100} y={-60} width={200} height={120} rx={10} fill={fill} />
      <path d="M-22 -60 V60" strokeDasharray="7 6" />
      <Thing name={thing} x={-61} y={33} s={1.2} />
      <g stroke="none"><Label x={39} y={-20} text="GIẢM" size={25} /><Label x={39} y={22} text="50%" size={44} fill={red} /><Label x={39} y={47} text={text} size={text.length > 9 ? 13 : 19} /></g>
    </g>
  ) : null;

const Hearts = ({ frame, at, x, y, n = 9 }: { frame: number; at: number; x: number; y: number; n?: number }) =>
  frame < at ? null : (
    <>
      {Array.from({ length: n }, (_, i) => {
        const age = frame - at - i * 4;
        const t = (age % 46) / 46;
        return age > 0 ? <text key={i} x={x + (noise(i, 1) - 0.5) * 210 + Math.sin(age * 0.15) * 5} y={y - t * 150} textAnchor="middle" fontSize={18 + noise(i, 2) * 16} fontWeight={900} fill={red} stroke={ink} strokeWidth={3} paintOrder="stroke" opacity={1 - t}>♥</text> : null;
      })}
    </>
  );

const Question = ({ x, y, size, frame, scale = 1 }: { x: number; y: number; size: number; frame: number; scale?: number }) =>
  scale > 0.01 ? <g transform={`translate(${x} ${y}) rotate(${Math.sin(frame * 0.18 + x) * 12}) scale(${scale})`}><text textAnchor="middle" y={size * 0.35} fontSize={size} fontWeight={900} fill={gold} stroke={ink} strokeWidth={6} strokeLinejoin="round" paintOrder="stroke">?</text></g> : null;

// --- cart-hook -----------------------------------------------------------------------------

export const CartHook = ({ shot, unit, cue }: Props<"cart-hook">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const babyAt = at(shot.baby_at);
  const husbandAt = at(shot.husband_at);
  const noneAt = at(shot.none_at);
  const roll = over(frame, 0, 26);
  const shake = quake(frame, babyAt, 5);
  const knows = frame >= babyAt;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="cart-hook" x={0} y={0} w={PW} h={PH} fill="#FEF3C7">
          <g transform={`translate(${shake} 0)`}>
            <Aisle drift={roll * 90} />
            {knows && <Rays x={306} y={150} frame={frame} fill={pink} opacity={0.5} />}
            {/* the husband, behind everything, has no idea */}
            {frame >= husbandAt && frame < noneAt + 300 && (
              <g transform={`translate(0 ${(1 - pop(husbandAt)) * 150})`}>
                <Person x={192} y={326} s={1.75} look="an" mood="calm" raise={0.45} />
                <Question x={192} y={194} size={44} frame={frame} scale={pop(husbandAt + 5)} />
              </g>
            )}
            <Till x={312} y={328} s={1.16} frame={frame} look={[-1, 0.4]} talk={knows} perk={knows ? 1 : 0.3 + 0.3 * Math.sin(frame * 0.3)} />
            {/* its scanner sweeps the trolley */}
            {!knows && roll > 0.7 && <path d={`M262 210 L${96 + 50 * Math.sin(frame * 0.35)} 232 L${96 + 50 * Math.sin(frame * 0.35)} 318 Z`} fill={red} opacity={0.35} />}
            <g transform={`translate(${-170 + roll * 170} 0)`}>
              <Person x={40} y={330} s={2.25} look="binh" mood={frame >= babyAt ? "shock" : "glad"} step={roll < 1 ? frame * 0.5 : 0} raise={0.32} />
              <Trolley x={124} y={338} s={0.96} frame={frame} moving={roll < 1}>
                {FOUR.map((name, i) => <Thing key={name} name={name} x={-26 + i * 21} y={-27} s={0.84} tilt={(i - 1.5) * 6 + Math.sin(frame * 0.2 + i) * 2} />)}
              </Trolley>
            </g>
            <g transform={`translate(292 130) scale(${pop(babyAt) * (1 + 0.03 * Math.sin(frame * 0.3))})`}>
              <path d="M-12 -24 L10 26 L24 -24 Z" fill={colors.white} stroke={ink} strokeWidth={3} strokeLinejoin="round" />
              <ellipse cy={-58} rx={82} ry={48} fill={colors.white} stroke={ink} strokeWidth={3} /><path d="M-9 -16 L9 -16 L20 -16 Z" stroke={colors.white} strokeWidth={5} />
              <Baby x={-44} y={-54} s={1} frame={frame} /><Label x={26} y={-62} text="CÓ" size={24} /><Label x={26} y={-35} text="BẦU!" size={24} fill={red} />
            </g>
            {frame >= noneAt && (
              <g transform={`translate(104 ${104 - (1 - pop(noneAt)) * 130}) rotate(-5)`}>
                <rect x={-84} y={-48} width={180} height={106} rx={12} fill={ink} /><rect x={-90} y={-54} width={180} height={106} rx={12} fill={colors.main} stroke={ink} strokeWidth={3} />
                <Thing name="diapers" x={-42} y={31} s={1.4} /><Label x={42} y={30} text="× 0" size={48} fill={red} />
              </g>
            )}
          </g>
        </Panel>
      </Stage>
      <Boom name="tick" at={22} />
      <Boom name="impact" at={babyAt} volume={0.4} />
      <Boom name="pop" at={husbandAt} />
      <Boom name="stamp" at={noneAt} volume={0.6} />
    </>
  );
};

// --- cart-coupon ------------------------------------------------------------------------------

export const CartCoupon = ({ shot, unit, cue }: Props<"cart-coupon">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const openAt = at(shot.open_at);
  const noneAt = at(shot.none_at);
  const runAt = at(shot.run_at);
  const slamAt = at(shot.slam_at);
  const since = frame - slamAt;
  const slam = quake(frame, slamAt, 9, 20);
  const jump = since >= 0 ? Math.max(0, Math.sin(Math.min(1, since / 14) * Math.PI)) : 0;
  const run = over(frame, runAt + 2, Math.max(12, slamAt - runAt - 12));
  const opened = frame >= openAt;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="cart-coupon" x={0} y={0} w={PW} h={PH} fill="#FFE4C7">
          {frame < runAt ? (
            <>
              <Room frame={frame} /><WindowFrame />
              {/* an empty corner where a cot would be */}
              {frame >= noneAt && (
                <g opacity={0.9}>
                  <g transform="translate(310 296)" fill="none" stroke={ink} strokeWidth={3} strokeDasharray="7 6"><path d="M-48 0 V-62 H48 V0 M-48 -18 H48 M-24 -62 V-18 M0 -62 V-18 M24 -62 V-18" /></g>
                  <Mark x={310} y={258} s={2.5 * pop(noneAt + 6)} ok={false} />
                </g>
              )}
              <Person x={84} y={332} s={2.4} look="an" mood={opened ? "shock" : "calm"} raise={opened ? 0.55 : 0.35 + 0.1 * Math.sin(frame * 0.2)} />
              {!opened && (
                <g transform={`translate(${interpolate(frame, [4, 26], [420, 172], clamp)} ${interpolate(frame, [4, 15, 26], [60, 70, 222], clamp) + Math.sin(frame * 0.3) * 3}) rotate(${interpolate(frame, [4, 26], [220, -6], clamp)})`} stroke={ink} strokeWidth={3} strokeLinejoin="round">
                  <rect x={-46} y={-31} width={92} height={62} rx={5} fill={colors.white} /><path d="M-46 -29 L0 8 L46 -29" fill="none" /><circle cy={6} r={10} fill={red} />
                </g>
              )}
              <Coupon x={frame >= noneAt ? 250 : 236} y={frame >= noneAt ? 92 : 150} s={pop(openAt) * (frame >= noneAt ? 0.98 : 1.24)} tilt={4 + Math.sin(frame * 0.14) * 2} thing="diapers" text="TÃ EM BÉ" />
            </>
          ) : (
            <g transform={`translate(${slam} ${Math.abs(slam) * 0.5})`}>
              <Aisle drift={-run * 160} />
              <Till x={312} y={276 - jump * 16} s={1.06} frame={frame} look={[-1, 0]} perk={since >= 0 ? 0.9 : 0} />
              <Person x={-40 + run * 126} y={334 - jump * 6} s={2.4} look="an" mood={since >= 0 ? "shock" : "sad"} step={run < 1 ? frame * 0.7 : 0} raise={since >= 0 ? 0.36 : 0.9} />
              {run < 1 && [0, 1, 2].map((i) => <path key={i} d={`M${-90 + run * 126 - i * 6} ${220 + i * 34} h-34`} stroke={ink} strokeWidth={4} strokeLinecap="round" />)}
              <g stroke={ink} strokeWidth={2.8}><rect x={136} y={274} width={280} height={16} rx={4} fill="#FDE68A" /><rect x={148} y={290} width={260} height={70} fill={colors.orange} /></g>
              {[0, 1, 2, 3].map((i) => <rect key={i} x={166 + i * 58} y={304} width={34} height={32} rx={4} fill="#FDBA74" stroke={ink} strokeWidth={2} />)}
              {(["zinc", "mint", "glass"] as const).map((name, i) => <Thing key={name} name={name} x={[208, 240, 378][i]!} y={274 - jump * (34 + i * 16)} s={0.74} tilt={jump * (i % 2 ? 50 : -50)} />)}
              {since >= 0 && since < 12 && Array.from({ length: 9 }, (_, i) => <path key={i} d="M0 -16 V-36" stroke={ink} strokeWidth={5} strokeLinecap="round" transform={`translate(152 268) rotate(${i * 40}) scale(${0.6 + since * 0.1})`} />)}
              <g transform="translate(168 268) rotate(-6)"><Coupon x={0} y={-6 - jump * 30} s={since >= 0 ? 0.28 : 0} thing="diapers" text="TÃ EM BÉ" /></g>
              <Speech x={140} y={150} w={256} lines={["GỬI LỘN", "NHÀ RỒI!!!"]} fill={colors.main} scale={pop(slamAt) * (1 + Math.abs(slam) * 0.008)} tail={-50} size={38} color={red} />
            </g>
          )}
        </Panel>
      </Stage>
      <Boom name="whoosh" at={4} volume={0.3} />
      <Boom name="pop" at={openAt} />
      <Boom name="boing" at={noneAt + 6} volume={0.3} />
      <Boom name="thud" at={slamAt} volume={0.9} />
    </>
  );
};

// --- cart-test ----------------------------------------------------------------------------------

export const CartTest = ({ shot, unit, cue }: Props<"cart-test">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const stickAt = at(shot.stick_at);
  const secretAt = at(shot.secret_at);
  const whoAt = at(shot.who_at);
  const shown = frame >= stickAt;
  const dark = over(frame, whoAt - 4, 12);
  const rise = over(frame, whoAt + 6, 22);
  const secret = frame >= secretAt && dark < 0.5;
  const lineAt = stickAt + 10;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="cart-test" x={0} y={0} w={PW} h={PH} fill="#FFE4C7">
          <Room frame={frame} dark={dark} />
          <defs><clipPath id="cart-test-window"><rect x={134} y={52} width={126} height={108} /></clipPath></defs>
          {rise > 0 && <g clipPath="url(#cart-test-window)"><Till x={197} y={286 - rise * 76} s={0.72} frame={frame} look={[Math.sin(frame * 0.16), 0.3]} perk={1} /></g>}
          <WindowFrame />
          {shown && dark < 0.5 && <Rays x={250} y={120} frame={frame} fill={pink} opacity={0.6} />}
          {dark > 0 && <path d={`M-5 -5 H400 V352 H-5 Z M134 52 V160 H260 V52 Z`} fillRule="evenodd" fill={night} opacity={dark * 0.5} />}
          <Person x={84} y={332} s={2.4} look="an" mood={shown ? "shock" : "sad"} raise={dark > 0.5 ? 0.2 : shown ? 0.85 + 0.05 * Math.sin(frame * 0.5) : 0.4 + 0.3 * Math.sin(frame * 0.45)} />
          {!shown && <Coupon x={142} y={258} s={0.3} tilt={Math.sin(frame * 0.45) * 16} thing="diapers" text="TÃ EM BÉ" />}
          <Person x={310} y={332 - (shown ? 0 : Math.abs(Math.sin(frame * 0.38)) * 7)} s={2.4} look="binh" mood={dark > 0.5 ? "shock" : "glad"} raise={shown && dark < 0.5 ? 0.8 : 0.15} />
          {!shown && <Speech x={126} y={178} w={220} lines={["SIÊU THỊ GỬI", "NHẦM ĐÓ EM!"]} fill={colors.white} scale={pop(6)} tail={-40} size={25} />}
          {/* the stick, and its two lines */}
          {dark < 0.5 && (
            <g transform={`translate(${secret ? 200 : 206} ${secret ? 60 : 92}) rotate(-10) scale(${pop(stickAt) * (secret ? 0.8 : 1.2)})`} stroke={ink} strokeWidth={3} strokeLinejoin="round">
              <rect x={-98} y={-18} width={200} height={44} rx={18} fill={ink} /><rect x={-104} y={-24} width={200} height={44} rx={18} fill={colors.white} /><path d="M52 -24 H78 Q96 -24 96 -2 Q96 20 78 20 H52 Z" fill={pink} />
              <rect x={-70} y={-14} width={94} height={24} rx={6} fill={blush} strokeWidth={2.4} />
              {[-38, -12].map((lx, i) => <rect key={lx} x={lx} y={-12} width={9} height={20 * over(frame, lineAt + i * 9, 6)} fill={red} stroke="none" />)}
            </g>
          )}
          {dark < 0.5 && <Hearts frame={frame} at={lineAt + 12} x={197} y={270} />}
          {secret && (
            <g transform={`translate(197 ${150}) scale(${pop(secretAt)})`}><Tag x={0} y={0} w={292} h={44} text="CHƯA KỂ VỚI AI HẾT" size={25} fill={colors.main} tilt={-2} /></g>
          )}
          {dark > 0.5 && [[84, 176], [312, 172]].map(([x, y], i) => <Question key={x} x={x!} y={y!} size={56} frame={frame} scale={pop(whoAt + 12 + i * 5)} />)}
          <Sign x={197} y={36} w={268} h={46} text="AI MÁCH LẺO VẬY?" size={23} fill={gold} scale={pop(whoAt + 24)} tilt={0} />
        </Panel>
      </Stage>
      <Boom name="pop" at={stickAt} />
      <Boom name="ding" at={lineAt + 12} />
      <Boom name="thud" at={whoAt} volume={0.5} />
      <Boom name="boing" at={whoAt + 10} volume={0.3} />
    </>
  );
};

// --- cart-lineup ----------------------------------------------------------------------------------

const NAMES = ["KEM", "BÔNG GÒN", "VIÊN KẼM", "TÚI BỰ"];

// A suspect: a thing with eyes, arms up when the light is on it.
const Suspect = ({ i, x, y, s, frame, lit = false, calm = false }: { i: number; x: number; y: number; s: number; frame: number; lit?: boolean; calm?: boolean }) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y - (lit ? Math.abs(Math.sin(frame * 0.5)) * 6 : 0)}) scale(${s})`}>
      <path d={`M-7 0 V9 M7 0 V9 M-12 9 H-6 M6 9 H13`} stroke={ink} strokeWidth={3} strokeLinecap="round" />
      <Thing name={FOUR[i]!} x={0} y={0} />
      {[-6, 6].map((ex) => <g key={ex} transform={`translate(${ex} -30)`}><circle r={lit ? 6.2 : 5} fill={colors.white} stroke={ink} strokeWidth={1.8} />{calm ? <path d="M-3 1 Q0 -4 3 1" fill="none" stroke={ink} strokeWidth={1.8} /> : <circle cx={Math.sin(frame * 0.14 + i) * 2} r={2.2} fill={ink} />}</g>)}
    </g>
  ) : null;

export const CartLineup = ({ shot, durationInFrames, unit, cue }: Props<"cart-lineup">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const ins = [shot.lotion_at, shot.cotton_at, shot.zinc_at, shot.bag_at].map(at);
  const askAt = at(shot.ask_at);
  const start = Math.max(6, durationInFrames - shot.seconds * 30);
  const left = Math.min(shot.seconds, Math.max(1, Math.ceil((durationInFrames - frame) / 30)));
  const asking = frame >= askAt;
  const lit = asking ? Math.floor((frame - askAt) / 9) % 4 : -1;
  const beat = (frame - start) % 30;
  const swing = Math.sin(frame * 0.08) * 9;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="cart-lineup" x={0} y={0} w={PW} h={PH} fill="#CBD5E1">
          {/* the height lines of a police line-up */}
          {Array.from({ length: 6 }, (_, i) => <g key={i}><rect y={82 + i * 36} width={PW} height={18} fill="#E2E8F0" /><path d={`M0 ${82 + i * 36} H394`} stroke={ink} strokeWidth={1.8} /><Label x={14} y={97 + i * 36} text={`${60 - i * 10}`} size={13} /></g>)}
          <rect y={288} width={PW} height={70} fill="#64748B" stroke={ink} strokeWidth={3} />
          <g transform={`rotate(${swing} 197 -10)`}><path d="M197 -10 V26" stroke={ink} strokeWidth={4} /><path d="M168 46 Q170 24 197 24 Q224 24 226 46 Z" fill={gold} stroke={ink} strokeWidth={3} />{!asking && <path d="M170 48 L40 300 H354 L224 48 Z" fill="#FEF08A" opacity={0.4} />}</g>
          {asking && <path d={`M182 40 L${8 + lit * 94} 300 H${100 + lit * 94} L212 40 Z`} fill="#FEF08A" opacity={0.75} />}
          {ins.map((t, i) => {
            const come = over(frame, t - 4, 12);
            return <Suspect key={i} i={i} x={54 + i * 95 + (1 - come) * 260} y={278} s={frame >= t - 4 ? 2.05 : 0} frame={frame} lit={lit === i} />;
          })}
          {ins.map((t, i) => <Tag key={i} x={54 + i * 95} y={318} w={90} h={32} text={NAMES[i]!} size={15.5} fill={lit === i ? gold : colors.white} scale={pop(t + 6)} tilt={i % 2 ? 2 : -2} />)}
          {frame < ins[0]! - 4 && (
            <g><Person x={90} y={326} s={2.3} look="an" mood="shock" raise={0.5 + 0.3 * Math.sin(frame * 0.5)} /><Trolley x={240} y={328} s={1.5} frame={frame} moving={false}>{FOUR.map((name, i) => <Thing key={name} name={name} x={-26 + i * 21} y={-27 - Math.abs(Math.sin(frame * 0.3 + i)) * 14} s={0.84} tilt={Math.sin(frame * 0.3 + i) * 12} />)}</Trolley></g>
          )}
          {asking && <Sign x={178} y={100} w={310} h={60} text="MÓN NÀO MÁCH LẺO?" size={25} fill={colors.main} scale={pop(askAt)} />}
          {frame >= start && (
            <g transform={`translate(352 44) scale(${1 + 0.35 * Math.max(0, 1 - beat / 8)})`}><circle r={29} fill={red} stroke={ink} strokeWidth={3.4} /><Label x={0} y={14} text={`${left}`} size={40} fill={colors.white} /></g>
          )}
        </Panel>
      </Stage>
      {ins.map((t, i) => <Boom key={i} name="pop" at={t} />)}
      <Boom name="impact" at={askAt} volume={0.3} />
      {Array.from({ length: shot.seconds }, (_, i) => <Boom key={i} name="tick" at={start + i * 30} volume={0.6} />)}
    </>
  );
};

// --- cart-crowd ------------------------------------------------------------------------------------

export const CartCrowd = ({ shot, unit, cue }: Props<"cart-crowd">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const noneAt = at(shot.none_at);
  const allAt = at(shot.all_at);
  const street = over(frame, allAt - 34, 10);
  return (
    <>
      <Stage unit={unit}>
        <Panel id="cart-crowd" x={0} y={0} w={PW} h={PH} fill={colors.sky}>
          <rect width={PW} height={PH} fill="#BAE6FD" />
          {Array.from({ length: 6 }, (_, i) => <g key={i} stroke={ink} strokeWidth={2.4}><rect x={-8 + i * 70} y={96 - (i % 3) * 20} width={62} height={120 + (i % 3) * 20} fill={["#FDE68A", "#FBCFE8", "#DDD6FE"][i % 3]} />{[0, 1, 2, 3].map((w) => <rect key={w} x={2 + i * 70 + (w % 2) * 24} y={110 - (i % 3) * 20 + Math.floor(w / 2) * 34} width={16} height={20} fill={colors.white} strokeWidth={1.8} />)}</g>)}
          <rect x={-5} y={206} width={404} height={150} fill="#E2E8F0" stroke={ink} strokeWidth={2.6} />
          {street < 1 && (
            <g transform={`translate(0 ${street * 380})`}>
              {FOUR.map((_, i) => <Suspect key={i} i={i} x={54 + i * 95} y={300 - Math.abs(Math.sin((frame + i * 5) * 0.3)) * 16} s={1.95} frame={frame} calm={frame >= noneAt} />)}
              {FOUR.map((_, i) => <Mark key={i} x={54 + i * 95} y={160} s={1.5 * pop(noneAt + 4 + i * 4)} ok={false} />)}
            </g>
          )}
          {street > 0 && [0, 1].map((row) => Array.from({ length: 5 }, (_, i) => {
            const dir = row ? 1 : -1;
            const x = (((i * 100 + dir * frame * 1.9 + row * 46) % 500) + 500) % 500 - 52;
            const y = (row ? 334 : 262) + (1 - street) * 160;
            const s = row ? 1.75 : 1.5;
            return (
              <g key={`${row}${i}`}>
                <Person x={x} y={y} s={s} look={row * 5 + i} mood="glad" step={frame * 0.32 + i} raise={0.4} />
                <Thing name={FOUR[(i + row) % 4]!} x={x + dir * 23 * s} y={y - 20 * s} s={s * 0.52} tilt={Math.sin(frame * 0.3 + i) * 7} />
              </g>
            );
          }))}
          {frame < allAt - 24 ? <Sign x={197} y={62} w={336} h={70} text="KHÔNG MÓN NÀO!" size={32} fill={red} color={colors.white} scale={pop(noneAt)} /> : <Sign x={197} y={62} w={300} h={66} text="AI CŨNG MUA!" size={38} fill={colors.main} scale={pop(allAt - 24)} />}
        </Panel>
      </Stage>
      <Boom name="stamp" at={noneAt} volume={0.7} />
      <Boom name="whoosh" at={allAt < NEVER ? allAt - 32 : NEVER} volume={0.3} />
    </>
  );
};

// --- cart-pattern ------------------------------------------------------------------------------------

export const CartPattern = ({ shot, unit, cue }: Props<"cart-pattern">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const setAt = at(shot.set_at);
  const laterAt = at(shot.later_at);
  const diaperAt = at(shot.diaper_at);
  const found = frame >= setAt;
  const spot = (i: number) => [50 + (i % 2) * 82, 128 + Math.floor(i / 2) * 84] as const;
  const draw = over(frame, laterAt, Math.max(10, diaperAt - laterAt));
  const won = frame >= diaperAt;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="cart-pattern" x={0} y={0} w={PW} h={PH} fill="#CCFBF1">
          {!found ? (
            <>
              <Aisle drift={frame * 1.2} />
              <Till x={197} y={206} s={1.16} frame={frame} look={[Math.sin(frame * 0.5), 0.8]} perk={0.6} />
              {/* earlier mothers, a trolley each, roll under it */}
              {Array.from({ length: 5 }, (_, i) => {
                const x = (((i * 142 - frame * 4.2) % 710) + 710) % 710 - 110;
                return (
                  <g key={i}>
                    <Person x={x - 50} y={326} s={1.85} look={i} color={pink} mood="glad" step={-frame * 0.4 + i} raise={0.3} />
                    <ellipse cx={x - 41} cy={326 - 21 * 1.85} rx={17} ry={16} fill={pink} stroke={ink} strokeWidth={3} />
                    <Trolley x={x + 24} y={334} s={0.8} frame={-frame}>{FOUR.map((name, k) => <Thing key={name} name={name} x={-26 + k * 21} y={-27} s={0.84} tilt={(k - 1.5) * 6} />)}</Trolley>
                  </g>
                );
              })}
              <path d={`M168 92 L${130 + 40 * Math.sin(frame * 0.3)} 330 H${230 + 40 * Math.sin(frame * 0.3)} L226 92 Z`} fill={red} opacity={0.22} />
              <Tag x={197} y={28} w={312} h={42} text={`ĐÃ COI ${String(Math.min(5000, Math.round(frame * 47))).replace(/\B(?=(\d{3})+$)/g, ".")} GIỎ ĐỒ`} size={25} fill={colors.white} scale={pop(4)} />
            </>
          ) : (
            <>
              {won && <Rays x={306} y={170} frame={frame} fill={pink} opacity={0.8} />}
              <rect x={10} y={56} width={162} height={176} rx={14} fill={colors.white} stroke={ink} strokeWidth={3} strokeDasharray="9 6" strokeDashoffset={-frame} />
              {[[0, 1], [1, 3], [3, 2], [2, 0], [0, 3], [1, 2]].map(([a, b], k) => {
                const p = over(frame, setAt + 8 + k * 3, 8);
                const [x1, y1] = spot(a!); const [x2, y2] = spot(b!);
                return p > 0 ? <path key={k} d={`M${x1} ${y1 - 24} L${x1 + (x2 - x1) * p} ${y1 - 24 + (y2 - y1) * p}`} stroke={colors.orange} strokeWidth={6} strokeLinecap="round" /> : null;
              })}
              {FOUR.map((name, i) => { const [x, y] = spot(i); return <Thing key={name} name={name} x={x} y={y} s={1.28 * pop(setAt + i * 3)} tilt={Math.sin(frame * 0.2 + i) * 4} />; })}
              <Tag x={91} y={38} w={150} h={36} text="ĐỦ BỘ 4 MÓN" size={20} fill={gold} scale={pop(setAt + 12)} tilt={-2} />
              {/* time passes, along a dotted road to the diapers */}
              {draw > 0 && <path d="M178 150 Q206 110 236 150" fill="none" stroke={ink} strokeWidth={7} strokeDasharray="70" strokeDashoffset={70 * (1 - draw)} strokeLinecap="round" />}
              {draw > 0.95 && <path d="M222 148 L240 156 L243 136 Z" fill={ink} stroke={ink} strokeWidth={3} strokeLinejoin="round" />}
              {[0, 1, 2].map((m) => <g key={m} transform={`translate(${254 + m * 48} 46) scale(${pop(laterAt + m * 7)}) rotate(${(m - 1) * 5})`} stroke={ink} strokeWidth={2.4}><rect x={-21} y={-22} width={42} height={46} rx={5} fill={colors.white} /><rect x={-21} y={-22} width={42} height={13} rx={4} fill={red} /><g stroke="none"><Label x={0} y={16} text={`+${m + 1}`} size={20} /></g></g>)}
              <circle cx={310} cy={164} r={62} fill={won ? gold : colors.white} stroke={ink} strokeWidth={3} strokeDasharray={won ? undefined : "9 7"} />
              {won ? <Thing name="diapers" x={310} y={204} s={1.85 * pop(diaperAt) * (1 + 0.03 * Math.sin(frame * 0.35))} /> : <Question x={310} y={164} size={74} frame={frame} />}
              <Till x={197} y={346} s={0.72} frame={frame} look={[won ? 1 : -1, -0.6]} glad={won} perk={won ? 1 : 0.3} />
              <Confetti frame={frame} at={diaperAt} x={306} y={170} />
              {won && <Sign x={316} y={270} w={134} h={50} text="MUA TÃ!" size={27} fill={green} scale={pop(diaperAt + 5)} />}
              {won && <Person x={78} y={338} s={1.5} look="an" mood="shock" raise={0.9} />}
            </>
          )}
        </Panel>
      </Stage>
      <Boom name="tick" at={6} />
      <Boom name="pop" at={setAt} />
      <Boom name="ding" at={setAt + 14} volume={0.3} />
      {[0, 1, 2].map((m) => <Boom key={m} name="tick" at={laterAt < NEVER ? laterAt + m * 7 : NEVER} />)}
    </>
  );
};

// --- cart-term -----------------------------------------------------------------------------------------

export const CartTerm = ({ shot, unit, cue }: Props<"cart-term">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const nameAt = at(shot.name_at);
  const peopleAt = at(shot.people_at);
  const joinAt = at(shot.join_at);
  const revealAt = at(shot.reveal_at);
  const shut = over(frame, joinAt + 6, 30);
  const done = frame >= revealAt;
  const flip = over(frame, revealAt - 2, 12);
  return (
    <>
      <Stage unit={unit}>
        <Panel id="cart-term" x={0} y={0} w={PW} h={PH} fill={blush}>
          <Rays x={197} y={230} frame={frame} fill="#FBCFE8" />
          <rect x={-5} y={312} width={404} height={50} fill={wood} stroke={ink} strokeWidth={2.6} />
          {frame < joinAt ? (
            <>
              <Till x={300} y={320} s={1.2} frame={frame} look={[-1, 0.3]} perk={0.7} talk={frame >= peopleAt} />
              {/* people of the past walk into it, smaller and smaller */}
              {Array.from({ length: 9 }, (_, i) => {
                const t = ((frame * 0.013 + i / 9) % 1);
                const s = 1.55 * (1 - Math.max(0, t - 0.75) * 3.6);
                return <Person key={i} x={-30 + t * 300} y={320 - Math.max(0, t - 0.75) * 260} s={s} look={i} mood="glad" step={frame * 0.4 + i} raise={0.3} />;
              })}
            </>
          ) : (
            <g transform="translate(197 222)">
              {FOUR.map((name, i) => {
                const dx = i % 2 ? 1 : -1;
                const dy = i < 2 ? -1 : 1;
                const gap = (1 - shut) * 44;
                const s = pop(joinAt + i * 2);
                const wob = (1 - shut) * Math.sin(frame * 0.3 + i) * 8;
                return (
                  <g key={name} transform={`translate(${dx * (44 + gap * 1.6)} ${dy * (41 + gap * 0.25)}) rotate(${wob}) scale(${s})`}>
                    <rect x={-44} y={-41} width={88} height={82} fill={["#DDD6FE", colors.sky, colors.orange, "#FDA4AF"][i]} stroke={ink} strokeWidth={3} />
                    <circle cx={dx * -44} cy={0} r={11} fill={["#DDD6FE", colors.sky, colors.orange, "#FDA4AF"][i % 2 ? i - 1 : i]} stroke={ink} strokeWidth={3} />
                    <Thing name={name} x={0} y={31} s={1.15} />
                  </g>
                );
              })}
              {flip > 0 && (
                <g transform={`scale(${flip} 1)`}>
                  <rect x={-90} y={-84} width={180} height={168} rx={8} fill={gold} stroke={ink} strokeWidth={4} />
                  <path d="M0 -84 V-60 M0 84 V60 M-90 0 H-64 M90 0 H64" stroke={ink} strokeWidth={2.6} />
                  <Baby x={0} y={6} s={2.5} frame={frame} />
                </g>
              )}
              <Hearts frame={frame} at={revealAt + 10} x={0} y={60} n={7} />
            </g>
          )}
          {done && <Person x={44} y={336} s={1.7} look="an" mood="glad" raise={0.9} />}
          {done && <Person x={350} y={336} s={1.7} look="binh" mood="shock" raise={0.5} />}
          <Sign x={197} y={42} w={352} h={58} text="PHÂN TÍCH DỰ ĐOÁN" size={31} fill={colors.main} scale={pop(nameAt)} tilt={0} />
          <Tag x={197} y={92} w={278} h={34} text="PREDICTIVE ANALYTICS" size={20} fill={colors.white} scale={pop(nameAt + 10)} />
        </Panel>
      </Stage>
      <Boom name="stamp" at={nameAt} volume={0.5} />
      <Boom name="whoosh" at={joinAt} volume={0.3} />
      <Boom name="thud" at={joinAt + 34} volume={0.5} />
    </>
  );
};

// --- cart-payback ----------------------------------------------------------------------------------------

export const CartPayback = ({ shot, unit, cue }: Props<"cart-payback">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const tingAt = at(shot.ting_at);
  const pillAt = at(shot.pill_at);
  const rung = frame >= tingAt;
  const busted = frame >= pillAt;
  const laugh = busted ? 0 : Math.abs(Math.sin(frame * 0.45));
  const buzz = rung && frame < tingAt + 24 ? Math.sin(frame * 2.6) * 7 : 0;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="cart-payback" x={0} y={0} w={PW} h={PH} fill="#FFE4C7">
          <Room frame={frame} /><WindowFrame />
          {busted && <Rays x={210} y={120} frame={frame} fill={colors.orange} opacity={0.5} />}
          <g stroke={ink} strokeWidth={3} strokeLinejoin="round"><path d="M14 306 V212 Q14 196 30 196 H168 Q184 196 184 212 V306 Z" fill="#818CF8" /><rect x={4} y={244} width={26} height={74} rx={10} fill="#6366F1" /><rect x={168} y={244} width={26} height={74} rx={10} fill="#6366F1" /></g>
          <g transform={`rotate(${busted ? 0 : -8 + laugh * 10} 98 300)`}><Person x={98} y={306 - laugh * 9} s={2.3} look="an" mood={busted ? "shock" : "glad"} raise={busted ? 0.05 : 0.35 + laugh * 0.25} /></g>
          <rect x={28} y={270} width={142} height={40} rx={10} fill="#A5B4FC" stroke={ink} strokeWidth={3} />
          {!rung && [0, 1, 2].map((i) => { const t = ((frame + i * 11) % 33) / 33; return <text key={i} x={132 + t * 50} y={186 - t * 80} fontSize={25 + i * 4} fontWeight={900} fill={colors.main} stroke={ink} strokeWidth={5} strokeLinejoin="round" paintOrder="stroke" opacity={1 - t}>HA!</text>; })}
          <Person x={320} y={332} s={2.4} look="binh" mood={busted ? "sad" : rung ? "shock" : "calm"} raise={rung ? 0.48 : 0.1} />
          <g transform={`translate(${262 + buzz} 246) rotate(${-8 + buzz})`} stroke={ink} strokeWidth={3}>
            <rect x={-21} y={-35} width={42} height={70} rx={8} fill="#334155" /><rect x={-16} y={-28} width={32} height={54} rx={3} fill={rung ? gold : "#E0F2FE"} strokeWidth={1.8} />
          </g>
          {rung && !busted && [0, 1, 2].map((i) => <path key={i} d={`M${236 - i * 13} ${232 - i * 8} q-9 14 0 ${28 + i * 16}`} fill="none" stroke={ink} strokeWidth={4} strokeLinecap="round" opacity={(frame + i * 4) % 14 < 9 ? 1 : 0.2} />)}
          {rung && !busted && <Sign x={250} y={142} w={134} h={56} text="TING!" size={36} fill={gold} scale={pop(tingAt)} />}
          <Coupon x={197} y={88} s={1.2 * pop(pillAt)} tilt={-3 + Math.sin(frame * 0.14) * 2} thing="pills" text="GIẢI RƯỢU" fill="#FEF9C3" />
          {busted && [0, 1, 2].map((i) => { const t = ((frame + i * 9) % 27) / 27; return <path key={i} d="M0 -7 Q7 3 0 7 Q-7 3 0 -7 Z" fill={colors.sky} stroke={ink} strokeWidth={2} transform={`translate(${[62, 134, 142][i]} ${196 + t * 40})`} opacity={1 - t} />; })}
        </Panel>
      </Stage>
      <Boom name="ding" at={tingAt} volume={0.6} />
      <Boom name="impact" at={pillAt} volume={0.5} />
    </>
  );
};

// --- cart-caught -------------------------------------------------------------------------------------------

export const CartCaught = ({ shot, unit, cue }: Props<"cart-caught">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const drops = [shot.mint_at, shot.lemon_at, shot.balm_at].map(at);
  const swearAt = at(shot.swear_at);
  const last = drops[2]! < NEVER ? drops[2]! : swearAt - 30;
  const onAt = Math.min(last + 24, swearAt - 4);
  const on = frame >= onAt;
  const x = interpolate(frame, [0, last + 14], [96, 150], clamp);
  const walking = frame < last + 14;
  const roll = over(frame, onAt + 4, 24);
  return (
    <>
      <Stage unit={unit}>
        <Panel id="cart-caught" x={0} y={0} w={PW} h={PH} fill={on ? "#FFE4C7" : "#312E81"}>
          {on ? <Rays x={300} y={170} frame={frame} fill="#FDE68A" opacity={0.8} /> : (
            <>
              <circle cx={54} cy={52} r={22} fill="#FEF9C3" stroke={ink} strokeWidth={2.6} />
              {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={90 + noise(i, 3) * 290} cy={14 + noise(i, 4) * 130} r={1.6 + Math.max(0, Math.sin(frame * 0.14 + i)) * 2} fill="#FEF9C3" />)}
            </>
          )}
          <rect x={-5} y={286} width={404} height={70} fill={on ? wood : "#1E1B4B"} stroke={ink} strokeWidth={2.6} />
          {/* the front door */}
          <g stroke={ink} strokeWidth={3}><rect x={246} y={120} width={112} height={166} fill={on ? gold : "#7C2D12"} /><rect x={238} y={110} width={128} height={12} fill={on ? colors.orange : "#451A03"} />{!on && <circle cx={262} cy={208} r={5} fill={gold} />}</g>
          {on && <Person x={302} y={326} s={2.35} look="binh" mood="sad" raise={0.42} />}
          <Person x={x} y={326 - (walking ? Math.abs(Math.sin(frame * 0.22)) * 7 : 0)} s={2.3} look="an" mood={on ? "shock" : "glad"} step={walking ? frame * 0.22 : 0} raise={on ? 0.95 : 0.3} />
          {/* his bag and what falls into it */}
          {(() => {
            const bx = on ? 62 : x - 52;
            const by = on ? 332 : 320;
            return (
              <>
                {(["mint", "lemon", "balm"] as const).map((name, i) => {
                  const t = interpolate(frame, [drops[i]! - 4, drops[i]! + 12], [0, 1], clamp);
                  return frame >= drops[i]! - 4 ? <Thing key={name} name={name} x={bx - 16 + i * 16 + (1 - t) * 90} y={by - 34 - (1 - t) * 150 - (on ? 6 + Math.abs(Math.sin(frame * 0.2 + i)) * 10 : 0)} s={1.1 + (1 - t) * 0.9} tilt={(i - 1) * 14 + (1 - t) * 200} /> : null;
                })}
                <path d={`M${bx - 32} ${by - 44} L${bx - 25} ${by} H${bx + 25} L${bx + 32} ${by - 44} Z`} fill={colors.white} stroke={ink} strokeWidth={3} strokeLinejoin="round" /><Label x={bx} y={by - 15} text="SIÊU THỊ" size={11.5} />
              </>
            );
          })()}
          {(["KẸO BẠC HÀ", "NƯỚC CHANH", "DẦU GIÓ"] as const).map((text, i) => frame >= drops[i]! && frame < (drops[i + 1] ?? onAt) && <Sign key={text} x={232} y={56} w={222} h={54} text={text} size={26} fill={[green, colors.main, colors.orange][i]} scale={pop(drops[i]!)} />)}
          {!on && frame < drops[0]! && <Tag x={232} y={56} w={224} h={42} text="0 GIỜ 30 ĐÊM" size={25} fill={colors.white} scale={pop(4)} />}
          {/* the endless receipt */}
          {roll > 0 && (
            <g stroke={ink} strokeWidth={2.6} strokeLinejoin="round">
              <path d={`M222 212 H258 V${212 + roll * 122} l-6 -6 l-6 6 l-6 -6 l-6 6 l-6 -6 l-6 6 Z`} fill={colors.white} />
              {Array.from({ length: Math.floor(roll * 10) }, (_, i) => <path key={i} d={`M228 ${222 + i * 11} H${244 + (i % 3) * 3}`} strokeWidth={2.4} stroke={i % 3 === 0 ? red : "#64748B"} />)}
            </g>
          )}
          {on && (
            <g transform={`rotate(${frame >= swearAt ? 14 + Math.sin(frame * 0.3) * 3 * Math.max(0, 1 - (frame - swearAt) / 40) : 0} 40 26)`}>
              <Sign x={142} y={56} w={246} h={66} text="ĐÃ BỎ NHẬU" size={35} fill={green} scale={pop(onAt + 6)} tilt={0} />
              <Mark x={252} y={70} s={2 * pop(swearAt + 8)} ok={false} />
            </g>
          )}
        </Panel>
      </Stage>
      {drops.map((t, i) => <Boom key={i} name="pop" at={t} />)}
      <Boom name="stamp" at={onAt} volume={0.6} />
      <Boom name="thud" at={swearAt + 8} volume={0.6} />
    </>
  );
};

// --- cart-real ------------------------------------------------------------------------------------------------

const Mower = ({ x, y, s = 1, frame, on }: { x: number; y: number; s?: number; frame: number; on: boolean }) => (
  <g transform={`translate(${x} ${y + (on ? Math.sin(frame * 2.2) * 1.4 : 0)}) scale(${s})`} stroke={ink} strokeWidth={2.4} strokeLinejoin="round" strokeLinecap="round">
    <path d="M-18 -16 L-44 -50 H-54" fill="none" strokeWidth={5} /><path d="M-28 -8 Q-28 -24 -10 -24 H14 Q30 -22 30 -8 Z" fill={red} /><rect x={-10} y={-36} width={24} height={13} rx={4} fill="#475569" /><path d="M-6 -30 H10" stroke={colors.white} />
    {[-18, 20].map((wx) => <g key={wx} transform={`translate(${wx} -7) rotate(${on ? frame * 20 : 0})`}><circle r={8.6} fill="#1F2937" /><path d="M-5 0 H5" stroke={colors.white} /></g>)}
  </g>
);

export const CartReal = ({ shot, unit, cue }: Props<"cart-real">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const sameAt = at(shot.same_at);
  const creepAt = at(shot.creep_at);
  const mowerAt = at(shot.mower_at);
  const chanceAt = at(shot.chance_at);
  const drive = over(frame, mowerAt - 26, 32);
  const creepy = frame >= creepAt && frame < mowerAt - 16;
  const calm = frame >= chanceAt;
  const shiver = creepy ? Math.sin(frame * 2.3) * 3.5 : 0;
  const mixed = frame >= mowerAt - 16;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="cart-real" x={0} y={0} w={PW} h={PH} fill={creepy ? "#C4B5FD" : "#DCFCE7"}>
          {creepy && <Rays x={110} y={170} frame={frame} fill="#A78BFA" />}
          <rect x={-5} y={300} width={404} height={60} fill={wood} stroke={ink} strokeWidth={2.6} />
          {/* the leaflet: diapers alone, then hidden among other offers */}
          <g transform={`translate(146 176) rotate(${-2 + Math.sin(frame * 0.12) * 1.4}) scale(${pop(3)})`}>
            <rect x={-124} y={-114} width={262} height={238} rx={8} fill={ink} /><rect x={-132} y={-122} width={262} height={238} rx={8} fill={colors.white} stroke={ink} strokeWidth={3} />
            <rect x={-132} y={-122} width={262} height={38} rx={8} fill={red} stroke={ink} strokeWidth={3} /><Label x={0} y={-95} text="ƯU ĐÃI CHO BẠN" size={25} fill={colors.white} />
            {mixed && <path d="M0 -84 V116 M-132 16 H130" stroke={ink} strokeWidth={2.6} strokeDasharray="7 6" />}
            <Thing name="diapers" x={-66 * drive} y={92 - drive * 88} s={2.9 - 1.45 * drive} tilt={creepy ? Math.sin(frame * 0.5) * 3 : 0} />
            {creepy && [-1, 1].map((d) => <g key={d} transform={`translate(${d * 24} -58)`}><ellipse rx={19} ry={15} fill={colors.white} stroke={ink} strokeWidth={3} /><circle cx={7} cy={2} r={7} fill={red} stroke={ink} strokeWidth={2} /></g>)}
            {mixed && <><rect x={3 + 127 * drive} y={-10} width={Math.max(0, 127 * (1 - drive))} height={26} fill={green} /><path d={Array.from({ length: 16 }, (_, i) => `M${6 + i * 8} 15 l3 ${8 + i * 8 < 127 * drive ? -5 : -19} l3 ${8 + i * 8 < 127 * drive ? 5 : 19}`).join(" ")} fill={green} stroke="#15803D" strokeWidth={2} /></>}
            {mixed && <Mower x={-190 + drive * 262} y={6} s={1.25} frame={frame} on={drive < 1 || frame % 40 < 20} />}
            <Thing name="glass" x={-66} y={108} s={1.5 * pop(mowerAt + 12)} tilt={Math.sin(frame * 0.2) * 5} /><Thing name="lemon" x={66} y={108} s={1.4 * pop(mowerAt + 20)} tilt={-Math.sin(frame * 0.2) * 5} />
          </g>
          {/* the United States */}
          {frame < creepAt && (
            <g transform={`translate(298 128) scale(${pop(10) * 1.05})`} stroke={ink} strokeWidth={2.6} strokeLinejoin="round">
              <path d="M0 74 V-52" strokeWidth={6} />
              {Array.from({ length: 7 }, (_, i) => { const w = Math.sin(frame * 0.2) * 4; return <path key={i} d={`M0 ${-50 + i * 7.4} q18 ${-w} 36 0 t36 0 v7.4 q-18 ${w} -36 0 t-36 0 Z`} fill={i % 2 ? colors.white : red} strokeWidth={1.2} />; })}
              <rect x={0} y={-51} width={33} height={29} fill="#1D4ED8" strokeWidth={1.6} />
              {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={7 + (i % 3) * 9.5} cy={-44 + Math.floor(i / 3) * 7.6} r={1.9} fill={colors.white} strokeWidth={0} />)}
            </g>
          )}
          <g transform={`translate(${shiver} 0)`}>
            <Person x={334 + (1 - over(frame, 4, 24)) * 110} step={frame < 28 ? frame * 0.5 : 0} y={336} s={2.2} look={4} mood={creepy ? "shock" : calm ? "glad" : "calm"} raise={creepy ? 0.25 : calm ? 0.5 : 0.1} />
            {creepy && [0, 1, 2, 3].map((i) => <path key={i} d={`M${296 + (i % 2) * 76} ${218 + i * 20} q5 -6 0 -11 q-5 -6 0 -11`} fill="none" stroke={ink} strokeWidth={3.4} strokeLinecap="round" />)}
          </g>
          {creepy && <Speech x={314} y={182} w={144} lines={["SAO NÓ", "BIẾT?!"]} fill={colors.white} scale={pop(creepAt)} tail={18} size={27} />}
          <Speech x={310} y={182} w={152} lines={["ỦA, TÌNH", "CỜ GHÊ!"]} fill={colors.main} scale={pop(chanceAt)} tail={18} size={25} />
          <Tag x={197} y={326} w={280} h={30} text="Theo New York Times, 2012" size={18} fill={colors.white} scale={frame < creepAt ? pop(Math.min(14, sameAt)) : 0} />
        </Panel>
      </Stage>
      <Boom name="pop" at={3} />
      <Boom name="boing" at={creepAt} volume={0.4} />
      <Boom name="whoosh" at={mowerAt < NEVER ? mowerAt - 26 : NEVER} volume={0.4} />
      <Boom name="pop" at={mowerAt + 12} />
      <Boom name="ding" at={chanceAt} volume={0.4} />
    </>
  );
};

// --- cart-tip ---------------------------------------------------------------------------------------------------

export const CartTip = ({ shot, unit, cue }: Props<"cart-tip">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const hitAt = at(shot.hit_at);
  const earAt = at(shot.ear_at);
  const talkAt = at(shot.talk_at);
  const punchAt = at(shot.punch_at);
  const talking = frame >= talkAt;
  const loud = frame >= punchAt;
  const dart = interpolate(frame, [hitAt - 8, hitAt], [0, 1], clamp);
  const gab = Math.abs(Math.sin(frame * (loud ? 0.7 : 0.45)));
  return (
    <>
      <Stage unit={unit}>
        <Panel id="cart-tip" x={0} y={0} w={PW} h={PH} fill="#FEF3C7">
          {!talking ? (
            <>
              <Rays x={130} y={170} frame={frame} fill="#FDE68A" />
              <rect x={-5} y={300} width={404} height={60} fill={wood} stroke={ink} strokeWidth={2.6} />
              <g transform={`translate(${134 + quake(frame, hitAt, 7)} 178) rotate(${-4 + Math.sin(frame * 0.1) * 2})`}>
                <rect x={-78} y={-142} width={168} height={296} rx={22} fill={ink} /><rect x={-86} y={-150} width={168} height={296} rx={22} fill="#334155" stroke={ink} strokeWidth={3} /><rect x={-74} y={-132} width={144} height={258} rx={8} fill={blush} stroke={ink} strokeWidth={2.4} />
                <Label x={-2} y={-104} text="QUẢNG CÁO" size={20} />
                {[58, 41, 24, 9].map((r, i) => <circle key={r} cx={-2} cy={-18} r={r} fill={i % 2 ? colors.white : red} stroke={ink} strokeWidth={2.4} />)}
                <Tag x={-2} y={82} w={130} h={40} text="ĐÚNG Ý BẠN" size={19} fill={green} scale={pop(hitAt + 3)} />
                {dart > 0 && <g transform={`translate(${-2 + (1 - dart) * 260} ${-18 - (1 - dart) * 110}) rotate(${-24 + quake(frame, hitAt, 12)})`} stroke={ink} strokeWidth={2.6} strokeLinejoin="round"><path d="M0 0 H48" strokeWidth={6} /><path d="M44 0 L58 -13 H76 L64 0 L76 13 H58 Z" fill={colors.sky} /></g>}
                {/* an ear grows on the phone, and is crossed out */}
                <g transform={`translate(80 -40) scale(${pop(earAt - 20) * 1.9})`} stroke={ink} strokeWidth={2.6} strokeLinejoin="round"><path d="M-4 -12 Q6 -36 24 -28 Q38 -18 26 2 Q18 14 12 20 Q2 24 -4 12 Z" fill="#FCD9B8" /><path d="M6 -12 Q14 -24 22 -16 Q26 -6 14 2" fill="none" /></g>
                <Mark x={104} y={-46} s={2 * pop(earAt + 8)} ok={false} />
              </g>
              <Person x={318} y={336} s={2.3} look="an" mood={frame >= hitAt ? "shock" : "calm"} raise={frame >= hitAt ? 0.8 : 0.2} />
            </>
          ) : (
            <g transform={`translate(${loud ? quake(frame, punchAt, 5) : 0} 0)`}>
              <Aisle drift={0} />
              {loud && <Rays x={140} y={220} frame={frame} fill={gold} opacity={0.5} />}
              <Till x={322} y={322} s={1.02} frame={frame} look={[-1, 0.2]} glad={loud} perk={1} />
              {/* the trolley, with eyes and a mouth that never stops */}
              <g transform={`rotate(${Math.sin(frame * 0.5) * (loud ? 4 : 2)} 130 320)`}>
                <Trolley x={136} y={330} s={2.15} frame={frame} moving={false}>
                  {FOUR.map((name, i) => <Thing key={name} name={name} x={-26 + i * 21} y={-27 - gab * (loud ? 12 : 4) * ((i % 2) + 0.5)} s={0.84} tilt={(i - 1.5) * 8 + Math.sin(frame * 0.4 + i) * 7} />)}
                </Trolley>
                {[112, 166].map((ex) => <g key={ex} transform={`translate(${ex} 222)`}><circle r={17} fill={colors.white} stroke={ink} strokeWidth={3} /><circle cx={6} cy={1} r={7} fill={ink} /></g>)}
                <ellipse cx={141} cy={262} rx={27} ry={4 + gab * 13} fill="#7F1D1D" stroke={ink} strokeWidth={3} /><ellipse cx={141} cy={264 + gab * 7} rx={14} ry={gab * 5} fill="#FB7185" />
              </g>
              {Array.from({ length: loud ? 6 : 3 }, (_, i) => {
                const t = ((frame + i * 7) % 42) / 42;
                return <text key={i} x={176 + t * 130} y={204 - Math.sin(t * Math.PI) * 40 - (i % 3) * 28} textAnchor="middle" fontSize={22 + (i % 3) * 4} fontWeight={900} fill={[colors.main, colors.white, pink][i % 3]} stroke={ink} strokeWidth={5} strokeLinejoin="round" paintOrder="stroke" opacity={t < 0.1 ? t * 10 : 1 - Math.max(0, t - 0.8) * 5}>BLA</text>;
              })}
              <Sign x={197} y={48} w={286} h={66} text="NHIỀU CHUYỆN!" size={31} fill={red} color={colors.white} scale={pop(punchAt)} />
            </g>
          )}
        </Panel>
      </Stage>
      <Boom name="thud" at={hitAt} volume={0.7} />
      <Boom name="pop" at={earAt < NEVER ? earAt - 20 : NEVER} />
      <Boom name="stamp" at={earAt + 8} volume={0.5} />
      <Boom name="whoosh" at={talkAt} volume={0.3} />
      <Boom name="boing" at={punchAt} volume={0.45} />
    </>
  );
};
