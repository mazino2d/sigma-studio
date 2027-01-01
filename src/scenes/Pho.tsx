// The phở shop's tab machine (schema.ts "pho-hook", "pho-shop", "pho-book",
// "pho-queue", "pho-eye", "pho-future", "pho-leak", "pho-fix", "pho-beard",
// "pho-peek"): data leakage as one story. A machine made of a stockpot, with
// one eye on a stalk, names everyone who never paid in last year's book, because
// it reads the calls made to them afterwards; new customers have no calls yet.
import type { ReactNode } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { colors } from "../theme";
import { Label, Panel, Speech, Stage, Tag } from "./Cadets";
import { Head, type Mood, noise, Person, usePopAt } from "./Insurance";
import { type Props, Sfx } from "./Shot";

const ink = colors.ink;
const red = "#EF4444";
const green = "#4ADE80";
const gold = "#FACC15";
const pink = "#FCA5A5";
const wood = "#D6A06A";
const steel = "#CBD5E1";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const smooth = (t: number) => t * t * (3 - 2 * t);
const NEVER = 1e9;
const PW = 394;
const PH = 346;
const FLOOR = 276;

const useAt = (cue: Props<"pho-hook">["cue"]) => (phrase?: string) => cue(phrase) ?? NEVER;
const Boom = ({ name, at, volume = 0.45 }: { name: string; at: number; volume?: number }) => (at < NEVER ? <Sfx name={name} delay={at} volume={volume} /> : null);
// 0 to 1 over `length` frames from `at`.
const over = (frame: number, at: number, length: number) => smooth(interpolate(frame, [at, at + length], [0, 1], clamp));

// --- the machine --------------------------------------------------------------

type Lamp = "off" | "green" | "red";

const Eye = ({ x, y, s = 1, look = [0, 0], frame }: { x: number; y: number; s?: number; look?: readonly [number, number]; frame: number }) => {
  const blink = frame % 83 < 4;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={ink} strokeWidth={2.6}>
      <circle r={18} fill={colors.white} />
      {blink ? <path d="M-17 0 Q0 7 17 0" fill="none" /> : (
        <>
          <circle cx={look[0] * 6} cy={look[1] * 6} r={10} fill="#38BDF8" />
          <circle cx={look[0] * 8} cy={look[1] * 8} r={5} fill={ink} stroke="none" />
          <circle cx={look[0] * 8 - 2} cy={look[1] * 8 - 2} r={1.8} fill={colors.white} stroke="none" />
        </>
      )}
      <path d="M-18 -5 Q-14 -21 0 -21 Q14 -21 18 -5 Q0 -15 -18 -5 Z" fill={colors.orange} />
    </g>
  );
};

const Stalk = ({ d, s = 1 }: { d: string; s?: number }) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke={ink} strokeWidth={11 * s} />
    <path d={d} stroke="#94A3B8" strokeWidth={6 * s} />
    <path d={d} stroke={ink} strokeWidth={6 * s} strokeDasharray={`${1.6 * s} ${7 * s}`} strokeLinecap="butt" />
  </g>
);

// A stockpot on wheels, standing on (x, y), about 116 tall at scale 1. `eye` is
// where the eye sits from its feet (null: drawn by the shot), `lid` lifts the lid.
const Machine = ({ x, y, s = 1, frame, lamp = "off", eye = [0, -97], look, lid = 0, spin = 0 }: {
  x: number; y: number; s?: number; frame: number; lamp?: Lamp; eye?: readonly [number, number] | null; look?: readonly [number, number]; lid?: number; spin?: number;
}) => {
  const bob = Math.sin(frame * 0.14) * 1.6;
  const glow = lamp === "green" ? green : red;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={ink} strokeWidth={2.6} strokeLinejoin="round" strokeLinecap="round">
      {[-18, 18].map((wx) => (
        <g key={wx} transform={`translate(${wx} -5) rotate(${spin})`}><circle r={5.6} fill="#374151" /><path d="M-4 0 H4" stroke={colors.white} strokeWidth={1.4} /></g>
      ))}
      <path d="M-34 -40 Q-46 -42 -44 -32 Q-42 -26 -33 -29 M34 -40 Q46 -42 44 -32 Q42 -26 33 -29" fill="none" strokeWidth={4.4} />
      <path d="M-36 -52 L-32 -14 Q-31 -8 -24 -8 H24 Q31 -8 32 -14 L36 -52 Z" fill={steel} />
      <path d="M-28 -46 L-25 -16" stroke={colors.white} strokeWidth={4} />
      <g transform={`translate(${lid * -20} ${-lid * 34}) rotate(${lid * -16} -38 -52)`}>
        {eye && (
          <>
            <Stalk d={`M0 -62 Q${eye[0] * 0.1} ${(eye[1] - 62) / 2} ${eye[0]} ${eye[1] + 14 + bob}`} />
            <Eye x={eye[0]} y={eye[1] + bob} look={look} frame={frame} />
          </>
        )}
        <path d="M-40 -52 Q-34 -66 0 -67 Q34 -66 40 -52 Z" fill="#94A3B8" />
      </g>
      {lamp !== "off" && <circle cy={-30} r={19 + Math.sin(frame * 0.4) * 3} fill={glow} opacity={0.4} stroke="none" />}
      <circle cy={-30} r={11} fill={lamp === "off" ? "#64748B" : glow} />
      <path d="M-5 -34 Q-3 -37 1 -37" fill="none" stroke={colors.white} strokeWidth={2} />
    </g>
  );
};

// --- people and props ----------------------------------------------------------

// The big eater: purple suit, gold bow tie, sunglasses; `beard` disguises him.
const Eater = ({ x, y, s = 1, mood = "glad", step = 0, raise = 0, beard = false }: { x: number; y: number; s?: number; mood?: Mood; step?: number; raise?: number; beard?: boolean }) => (
  <>
    <Person x={x} y={y} s={s} look={0} mood={mood} step={step} raise={raise} color="#7C3AED" />
    <g transform={`translate(${x} ${y - Math.abs(Math.sin(step)) * 2}) scale(${s}) translate(0 -44)`} stroke={ink} strokeWidth={1.8} strokeLinejoin="round">
      <path d="M-6 13 L0 16 L6 13 V20 L0 17 L-6 20 Z" fill={gold} />
      {beard && <Beard />}
      <path d="M-9.5 -2 H-1 V1 Q-2 5 -5.5 5 Q-9 5 -9.5 1 Z M1 -2 H9.5 V1 Q9 5 5.5 5 Q2 5 1 1 Z M-2 -1 H2" fill={ink} />
      <path d="M-7.5 0 L-5 0" stroke={colors.white} strokeWidth={1.2} />
    </g>
  </>
);

const Beard = () => (
  <g stroke={ink} strokeWidth={1.8} strokeLinejoin="round">
    <path d="M-12.5 1 Q-19 16 -11 22 Q-9 30 0 29 Q9 30 11 22 Q19 16 12.5 1 Q7 7 0 5.5 Q-7 7 -12.5 1 Z" fill="#92400E" />
    <path d="M-8 14 Q-6 20 -7 23 M0 16 V25 M8 14 Q6 20 7 23" fill="none" stroke="#B45309" />
    <ellipse cy={10.5} rx={3.4} ry={1.7} fill="#7F1D1D" strokeWidth={1.2} />
  </g>
);

// A bowl standing on (x, y), 38 wide; `full` adds soup and steam.
const Bowl = ({ x, y, s = 1, tilt = 0, full = false, frame = 0 }: { x: number; y: number; s?: number; tilt?: number; full?: boolean; frame?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`} stroke={ink} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round">
    {full && [-7, 6].map((sx, i) => <path key={sx} d={`M${sx} ${-20 - ((frame * 0.5 + i * 6) % 12)} q4 -4 0 -8 q-4 -4 0 -8`} fill="none" stroke={colors.white} strokeWidth={3} opacity={0.9} />)}
    <path d="M-19 -15 H19 Q18 -3 8 -2 V0 H-8 V-2 Q-18 -3 -19 -15 Z" fill={colors.white} />
    <path d="M-16.5 -9 H16.5" stroke="#3B82F6" strokeWidth={2.6} />
    {full && <ellipse cy={-15} rx={19} ry={4.6} fill="#FDE68A" />}
  </g>
);

const Tower = ({ x, y, count, s = 1, gap = 7, frame }: { x: number; y: number; count: number; s?: number; gap?: number; frame: number }) => (
  <>
    {Array.from({ length: Math.max(0, Math.floor(count)) }, (_, i) => (
      <Bowl key={i} x={x + Math.sin(i * 2.1) * 1.5 + Math.sin(frame * 0.13) * i * i * 0.012} y={y - i * gap} s={s} />
    ))}
  </>
);

const Bill = ({ x, y, s = 1, tilt = 0, text = "NỢ" }: { x: number; y: number; s?: number; tilt?: number; text?: string }) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`} stroke={ink} strokeWidth={2} strokeLinejoin="round">
      <path d="M-15 -19 H15 V17 L10 13 L5 17 L0 13 L-5 17 L-10 13 L-15 17 Z" fill={colors.white} />
      <g stroke="none"><Label x={0} y={1} text={text} size={16} fill={red} /></g>
      <path d="M-9 7 H9" strokeWidth={1.6} />
    </g>
  ) : null;

const Puff = ({ x, y, since, s = 1 }: { x: number; y: number; since: number; s?: number }) =>
  since < 0 || since > 20 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={1 - since / 20} stroke={ink} strokeWidth={2.2}>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        const r = 12 + since * 2.2;
        return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r * 0.9} r={16 - since * 0.35} fill={colors.white} />;
      })}
      {since < 8 && <circle r={26} fill={colors.white} stroke="none" />}
    </g>
  );

const Phone = ({ x, y, s = 1, frame, ring }: { x: number; y: number; s?: number; frame: number; ring: boolean }) => (
  <g transform={`translate(${x} ${y}) rotate(${ring ? Math.sin(frame * 1.5) * 12 : 0}) scale(${s})`} stroke={ink} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round">
    <rect x={-8} y={-14} width={16} height={28} rx={3.5} fill="#1F2937" />
    <rect x={-5.5} y={-10} width={11} height={18} fill={ring ? green : "#BAE6FD"} strokeWidth={1} />
    {ring && [15, 21].map((r) => <path key={r} d={`M${-r} -7 Q${-r - 4} 0 ${-r} 7 M${r} -7 Q${r + 4} 0 ${r} 7`} fill="none" opacity={(frame % 14) / 14 > (r - 15) / 8 ? 1 : 0.1} />)}
  </g>
);

const Mark = ({ x, y, s = 1, ok }: { x: number; y: number; s?: number; ok: boolean }) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {[[ink, 13], [ok ? "#22C55E" : red, 7.5]].map(([stroke, width]) => (
        <path key={stroke} d={ok ? "M-13 1 L-4 11 L14 -12" : "M-12 -12 L12 12 M12 -12 L-12 12"} stroke={stroke as string} strokeWidth={width as number} />
      ))}
    </g>
  ) : null;

const Sign = ({ x, y, w, h = 50, text, size, fill = colors.main, scale = 1, tilt = -2, color = ink }: { x: number; y: number; w: number; h?: number; text: string; size: number; fill?: string; scale?: number; tilt?: number; color?: string }) =>
  scale > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${scale}) rotate(${tilt})`}>
      <rect x={-w / 2 + 5} y={-h / 2 + 5} width={w} height={h} rx={11} fill={ink} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={11} fill={fill} stroke={ink} strokeWidth={3} />
      <Label x={0} y={size * 0.36} text={text} size={size} fill={color} />
    </g>
  ) : null;

const Rays = ({ x, y, frame, fill, opacity = 0.7 }: { x: number; y: number; frame: number; fill: string; opacity?: number }) => (
  <g transform={`translate(${x} ${y})`} opacity={opacity}>
    {Array.from({ length: 14 }, (_, i) => <path key={i} d="M0 0 L-26 -460 L26 -460 Z" transform={`rotate(${i * 25.7 + frame * 0.4})`} fill={fill} />)}
  </g>
);

const Table = ({ x, y, w }: { x: number; y: number; w: number }) => (
  <g stroke={ink} strokeWidth={2.6} strokeLinejoin="round">
    <path d={`M${x - w / 2 + 12} ${y} V${y + 62} M${x + w / 2 - 12} ${y} V${y + 62}`} strokeWidth={6} />
    <rect x={x - w / 2} y={y} width={w} height={11} rx={4} fill={red} />
  </g>
);

// The shop: a tiled wall, lanterns swaying, a shelf of bowls, the sign.
const Room = ({ frame, sign = true }: { frame: number; sign?: boolean }) => (
  <>
    <rect x={0} y={190} width={PW} height={90} fill="#99F6E4" />
    <path d={[205, 229, 253].map((y) => `M0 ${y} H394`).join(" ") + Array.from({ length: 17 }, (_, i) => ` M${i * 24} 190 V276`).join("")} stroke="#5EEAD4" strokeWidth={2} />
    <path d="M0 190 H394" stroke={ink} strokeWidth={2.6} />
    <rect x={-5} y={FLOOR} width={410} height={80} fill="#FED7AA" stroke={ink} strokeWidth={2.6} />
    <path d={`M-5 ${FLOOR + 32} H400 M80 ${FLOOR} L54 350 M200 ${FLOOR} L198 350 M320 ${FLOOR} L346 350`} stroke="#FDBA74" strokeWidth={2.4} />
    {[34, 360].map((x, i) => (
      <g key={x} transform={`translate(${x} 0) rotate(${Math.sin(frame * 0.07 + i) * 5})`} stroke={ink} strokeWidth={2.2}>
        <path d="M0 0 V24 M0 62 V74" />
        <ellipse cy={43} rx={19} ry={19} fill={red} /><path d="M-8 26 Q-13 43 -8 60 M8 26 Q13 43 8 60" fill="none" stroke={gold} />
      </g>
    ))}
    {/* a shelf of bowls and a lucky cat, waving */}
    <g stroke={ink} strokeWidth={2.2} strokeLinejoin="round">
      <rect x={98} y={134} width={198} height={8} fill={wood} />
      {[122, 152, 242, 272].map((x, i) => <Tower key={x} x={x} y={134} count={2 + (i % 2)} s={0.75} gap={5} frame={0} />)}
      <g transform="translate(197 134)">
        <g transform={`rotate(${Math.sin(frame * 0.16) * 24} 11 -22)`}><rect x={9} y={-42} width={8} height={22} rx={4} fill={colors.white} /></g>
        <path d="M-14 0 Q-17 -24 0 -24 Q17 -24 14 0 Z" fill={colors.white} />
        <path d="M-12 -34 L-13 -47 L-5 -41 H5 L13 -47 L12 -34 Q12 -20 0 -20 Q-12 -20 -12 -34 Z" fill={colors.white} />
        <path d="M-7 -33 q2.5 -3 5 0 M2 -33 q2.5 -3 5 0 M-2 -27 q2 2 4 0" fill="none" strokeWidth={1.6} />
        <path d="M-9 -20 H9" stroke={red} strokeWidth={3.4} /><circle cy={-10} r={5} fill={gold} strokeWidth={1.6} />
      </g>
    </g>
    {sign && <Sign x={197} y={32} w={232} h={42} text="PHỞ CHỊ BÌNH" size={26} tilt={0} />}
  </>
);

// --- pho-hook -------------------------------------------------------------------

export const PhoHook = ({ shot, unit, cue }: Props<"pho-hook">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const rightAt = at(shot.right_at);
  const useFrom = at(shot.use_at);
  const crashAt = at(shot.crash_at);
  const swap = over(frame, useFrom - 8, 12);
  const since = frame - crashAt;
  const fell = since >= 0;
  const shake = fell ? Math.sin(since * 2.6) * 8 * Math.max(0, 1 - since / 16) : 0;
  const bowls = interpolate(frame, [useFrom, crashAt - 4], [0, 24], clamp);
  const gap = 84;
  const belt = frame * 4.2;
  const near = Math.round((belt - 130) / gap);
  return (
    <>
      <Stage unit={unit}>
        <Panel id="pho-hook" x={0} y={0} w={PW} h={PH} fill={swap > 0.5 ? (fell ? pink : "#FEF3C7") : "#FEF9C3"}>
          <g transform={`translate(${shake} ${Math.abs(shake) * 0.6})`}>
            <g opacity={1 - swap}><Rays x={197} y={200} frame={frame} fill={colors.main} /></g>
            <g opacity={swap}><Room frame={frame} sign={false} /></g>
            <rect x={-10} y={FLOOR} width={420} height={90} fill="#FED7AA" stroke={ink} strokeWidth={2.6} />
            {/* the faces it judges, sliding past; every third one will skip out */}
            {swap < 1 && (
              <g transform={`translate(0 ${-swap * 200})`}>
                {near >= 0 && <path d="M184 178 L170 128 H224 L210 178 Z" fill={near % 3 === 1 ? red : green} opacity={0.45} />}
                <rect x={-10} y={128} width={420} height={11} fill="#64748B" stroke={ink} strokeWidth={2.4} />
                {Array.from({ length: 14 }, (_, i) => {
                  const x = 327 + i * gap - belt;
                  if (x < -50 || x > 450) return null;
                  const seen = x < 215;
                  const bad = i % 3 === 1;
                  return (
                    <g key={i}>
                      <g transform={`translate(${x} 100) scale(2.2)`}><Head look={i + 2} mood={seen && bad ? "shock" : "calm"} /></g>
                      {seen && (bad ? <Tag x={x} y={124} w={70} h={28} text="QUỴT" size={20} fill={red} color={colors.white} tilt={-8} /> : <Mark ok x={x + 20} y={120} s={0.9} />)}
                    </g>
                  );
                })}
              </g>
            )}
            {/* unpaid bowls pile up, then come down */}
            {[58, 336].map((x, side) => (
              <g key={x}>
                {!fell && <Tower x={x} y={326} count={bowls} s={1.35} gap={9.5} frame={frame} />}
                {fell && Array.from({ length: 24 }, (_, i) => {
                  const dir = side ? -1 : 1;
                  const t = Math.min(since, 22 + (i % 5) * 2);
                  const x1 = x + dir * t * (0.6 + noise(i, side) * 7);
                  const y1 = Math.min(332 - noise(i, 5) * 26, 326 - i * 9.5 - t * 3 * noise(i, 6) + t * t * 0.42);
                  return <Bowl key={i} x={x1} y={y1} s={1.35} tilt={dir * t * (4 + noise(i, 7) * 13)} />;
                })}
              </g>
            ))}
            <Machine x={197 + shake} y={330} s={1.45} frame={frame} lamp={frame >= useFrom ? "green" : "off"} look={swap > 0.5 ? (fell ? [Math.sin(frame * 0.6), 0.4] : [Math.sin(frame * 0.1) * 0.6, 0]) : [0, -0.9]} />
            <g opacity={1 - swap}><Sign x={197} y={38} w={250} h={54} text="ĐÚNG 100%" size={36} fill={green} scale={pop(rightAt)} /></g>
            {/* the shop's sign, left hanging by one corner */}
            {swap > 0 && (
              <g transform={`translate(80 ${20 - (1 - swap) * 90}) rotate(${fell ? 34 * (1 - Math.exp(-since / 5) * Math.cos(since * 0.45)) : 0})`}>
                <g transform="translate(117 18)"><Sign x={0} y={0} w={244} h={46} text="PHỞ CHỊ BÌNH" size={28} tilt={0} /></g>
                <circle r={5} fill={steel} stroke={ink} strokeWidth={2.4} />
              </g>
            )}
          </g>
        </Panel>
      </Stage>
      {rightAt < NEVER && [-24, -12].map((d) => <Boom key={d} name="tick" at={rightAt + d} />)}
      <Boom name="ding" at={rightAt} />
      <Boom name="whoosh" at={useFrom} volume={0.35} />
      <Boom name="impact" at={crashAt} volume={0.5} />
      <Boom name="thud" at={crashAt + 12} volume={0.6} />
    </>
  );
};

// --- pho-shop -------------------------------------------------------------------

export const PhoShop = ({ shot, unit, cue }: Props<"pho-shop">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const tabAt = at(shot.tab_at);
  const machineAt = at(shot.machine_at);
  const come = over(frame, machineAt - 10, 30);
  const there = come >= 1;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="pho-shop" x={0} y={0} w={PW} h={PH} fill="#FEF3C7">
          <Room frame={frame} />
          <Person x={52} y={326} s={2} look={4} mood="glad" raise={0.12 + 0.12 * Math.sin(frame * 0.35)} />
          <Person x={138} y={326} s={2} look="dung" mood="glad" raise={0.12 + 0.12 * Math.cos(frame * 0.3)} />
          <Table x={95} y={272} w={176} />
          <Bowl x={58} y={272} s={1.3} full frame={frame} />
          <Bowl x={134} y={272} s={1.3} full frame={frame + 7} />
          <Person x={232} y={330} s={2.2} look="binh" mood={come > 0.5 ? "glad" : "calm"} raise={there ? 0.65 + 0.15 * Math.sin(frame * 0.35) : 0.1} />
          {/* tabs fly from the table onto her spike */}
          {!there && Array.from({ length: 5 }, (_, i) => {
            const t = over(frame, tabAt - 6 + i * 7, 14);
            return t > 0 ? <Bill key={i} x={110 + t * 215} y={(1 - t) * 240 + t * (236 - i * 11) - Math.sin(t * Math.PI) * 60} tilt={(1 - t) * -120 + (i % 2 ? 7 : -6)} s={1.05 * (1 - come)} /> : null;
          })}
          <g opacity={1 - come} stroke={ink} strokeWidth={2.4}><path d="M325 168 V262" strokeWidth={3} /><rect x={296} y={262} width={58} height={66} fill={wood} /></g>
          {come > 0 && (
            <>
              <Person x={362 + (1 - come) * 130} y={330} s={2.1} look="an" mood="glad" step={there ? 0 : frame * 0.6} raise={there ? 0.5 : 0.35} />
              <Machine x={302 + (1 - come) * 130} y={334} s={1.12} frame={frame} spin={-come * 500} look={there ? [Math.sin(frame * 0.12), 0] : [-1, 0]} />
            </>
          )}
          {frame < machineAt + 6 && <Speech x={104} y={166} w={184} lines={["GHI SỔ NHA!"]} fill={colors.white} scale={pop(tabAt)} tail={34} size={25} />}
          <Sign x={284} y={150} w={204} h={48} text="ĐOÁN QUỴT NỢ" size={24} fill={colors.orange} scale={pop(machineAt + 22)} />
        </Panel>
      </Stage>
      <Boom name="pop" at={tabAt} />
      <Boom name="whoosh" at={machineAt - 8} volume={0.35} />
      <Boom name="chime" at={machineAt + 22} volume={0.35} />
    </>
  );
};

// --- pho-book -------------------------------------------------------------------

// Twenty of a hundred, two in every row.
const SKIPPED = Array.from({ length: 20 }, (_, i) => Math.floor(i / 2) * 10 + (i % 2) * 5 + Math.floor(noise(i, 9) * 5));

export const PhoBook = ({ shot, unit, cue }: Props<"pho-book">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const skippedAt = at(shot.skipped_at);
  const rightAt = at(shot.right_at);
  const found = Math.floor(interpolate(frame, [skippedAt, Math.max(skippedAt + 20, rightAt - 4)], [0, 20], clamp));
  const done = frame >= rightAt;
  const now = found < 20 ? SKIPPED[found]! : Math.floor((frame * 0.7) % 100);
  const scan = frame < skippedAt ? Math.floor((frame * 1.1) % 100) : now;
  const spot = (i: number): [number, number] => [142 + (i % 10) * 26.4, 76 + Math.floor(i / 10) * 27];
  const [tx, ty] = spot(scan);
  const eye: [number, number] = [58, 212];
  return (
    <>
      <Stage unit={unit}>
        <Panel id="pho-book" x={0} y={0} w={PW} h={PH} fill={wood}>
          <rect x={120} y={8} width={290} height={344} rx={8} fill="#FFFBEB" stroke={ink} strokeWidth={3} />
          {Array.from({ length: 11 }, (_, i) => <circle key={i} cx={122} cy={24 + i * 30} r={5} fill={steel} stroke={ink} strokeWidth={2} />)}
          <Label x={262} y={44} text="SỔ NỢ NĂM NGOÁI" size={25} />
          {Array.from({ length: 100 }, (_, i) => {
            const [x, y] = spot(i);
            const k = SKIPPED.indexOf(i);
            const hit = k >= 0 && k < found;
            const enter = Math.min(1, pop(Math.floor(i / 10) * 2));
            return (
              <g key={i} transform={`translate(${x} ${y + (hit ? Math.sin(frame * 0.4 + i) * 1.2 : 0)}) scale(${enter})`}>
                {hit && <rect x={-13} y={-14} width={26} height={27} rx={5} fill={red} stroke={ink} strokeWidth={2} />}
                <g transform="scale(.86)" opacity={done && !hit ? 0.45 : 1}><Head look={i} mood={hit ? "shock" : "calm"} /></g>
              </g>
            );
          })}
          {!done && <path d={`M${eye[0]} ${eye[1]} L${tx - 12} ${ty - 12} L${tx + 12} ${ty + 12} Z`} fill={frame < skippedAt ? "#38BDF8" : red} opacity={0.4} />}
          <Machine x={58} y={334} s={1.25} frame={frame} lamp={done ? "green" : "off"} look={done ? [0, 0] : [0.9, (ty - eye[1]) / 180]} />
          <Tag x={60} y={84} w={104} h={54} text={`${found}/20`} size={29} fill={done ? green : colors.white} scale={pop(skippedAt) * (done ? 1.04 + 0.04 * Math.sin(frame * 0.4) : 1)} tilt={-3} />
          <Tag x={60} y={134} w={104} h={34} text="ĐÚNG!" size={23} fill={gold} scale={pop(rightAt + 4)} tilt={3} />
        </Panel>
      </Stage>
      {skippedAt < NEVER && [0, 8, 16, 24].map((d) => <Boom key={d} name="tick" at={skippedAt + d} />)}
      <Boom name="ding" at={rightAt} />
    </>
  );
};

// --- pho-queue ------------------------------------------------------------------

export const PhoQueue = ({ shot, unit, cue }: Props<"pho-queue">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const greenAt = at(shot.green_at);
  const shadesAt = at(shot.shades_at);
  const goneAt = at(shot.gone_at);
  const moreAt = at(shot.more_at);
  const calendarAt = goneAt - 30;
  const every = 26;
  const eaten = Math.round(interpolate(frame, [shadesAt + 4, calendarAt - 6], [1, 30], clamp));
  const gone = frame >= goneAt + 3;
  const pan = over(frame, moreAt - 8, 12);
  const page = over(frame, calendarAt + 8, 16);
  const passing = frame < shadesAt + 4;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="pho-queue" x={0} y={0} w={PW} h={PH} fill="#FEF3C7">
          <g transform={`translate(0 ${pan * 360})`}>
            <Room frame={frame} />
            {/* customers stream in past the machine */}
            {Array.from({ length: 14 }, (_, i) => {
              const x = -40 + (frame + 40 - i * every) * 3.4;
              if (x < -40 || x > 440 || i * every > shadesAt - 10) return null;
              const seen = x > 118;
              return <Person key={i} x={x} y={306} s={1.85} look={i % 4 === 2 ? "dung" : i + 3} mood={seen ? "glad" : "calm"} step={frame * 0.42 + i} raise={seen ? 0.4 : 0} />;
            })}
            <Machine x={104} y={336} s={1.2} frame={frame} lamp={frame >= greenAt - 6 || frame % every < 15 ? "green" : "off"} look={[passing ? Math.sin(frame * 0.24) : 0.9, -0.2]} />
            {frame < calendarAt && frame >= 14 && <Speech x={110} y={186} w={128} lines={["UY TÍN!"]} fill={green} scale={passing ? pop(14 + Math.floor((frame - 14) / every) * every) : pop(shadesAt + 10)} tail={-4} size={25} />}
            {/* the man in sunglasses and his thirty bowls */}
            {frame >= shadesAt - 4 && (
              <>
                {!gone && <g transform={`translate(${(1 - Math.min(1, pop(shadesAt - 4))) * 160} 0)`}><Eater x={272} y={330} s={2.2} raise={0.18 + 0.16 * Math.sin(frame * 0.6)} /></g>}
                <Table x={306} y={280} w={164} />
                {!gone && <Bowl x={272} y={280} s={1.2} full frame={frame} />}
                <Tower x={350} y={280} count={eaten} s={1.2} gap={5.6} frame={frame} />
                <Tag x={266} y={128} w={92} h={38} text={`${eaten} TÔ`} size={25} fill={colors.main} scale={pop(shadesAt + 6)} tilt={-4} />
                {gone && <Bill x={272} y={262} s={1.5 * pop(goneAt + 5)} tilt={Math.sin(frame * 0.2) * 5} />}
                <Puff x={272} y={238} since={frame - goneAt} s={1.6} />
              </>
            )}
            {/* the end of the month */}
            {frame >= calendarAt && (
              <g transform={`translate(104 118) scale(${pop(calendarAt)})`} stroke={ink} strokeWidth={2.8}>
                <rect x={-62} y={-48} width={124} height={104} rx={8} fill={colors.white} />
                <path d="M-62 -20 V-40 Q-62 -48 -54 -48 H54 Q62 -48 62 -40 V-20 Z" fill={red} />
                <g stroke="none"><Label x={0} y={-27} text="CUỐI THÁNG" size={17} fill={colors.white} /><Label x={0} y={39} text="30" size={52} /></g>
                {page < 1 && <g transform={`translate(${page * 80} ${page * 120}) rotate(${page * 60})`} opacity={1 - page}><rect x={-60} y={-20} width={120} height={74} fill="#F1F5F9" /><g stroke="none"><Label x={0} y={39} text="29" size={52} /></g></g>}
              </g>
            )}
          </g>
          {/* nineteen more */}
          {pan > 0 && (
            <g transform={`translate(0 ${(pan - 1) * 360})`}>
              <rect width={PW} height={PH} fill="#99F6E4" />
              {[0, 1, 2].map((r) => <rect key={r} x={-5} y={118 + r * 108} width={410} height={14} fill={wood} stroke={ink} strokeWidth={2.4} />)}
              {Array.from({ length: 19 }, (_, i) => {
                const r = i < 7 ? 0 : i < 13 ? 1 : 2;
                const c = r === 0 ? i : r === 1 ? i - 7 : i - 13;
                const x = r === 0 ? 35 + c * 54 : 48 + c * 60;
                const y = 118 + r * 108;
                const when = moreAt + 10 + Math.floor(noise(i, 3) * 20);
                return (
                  <g key={i}>
                    {frame < when + 3 ? <Person x={x} y={y} s={1.45} look={i + 2} mood="glad" /> : <Bill x={x} y={y - 24} s={1.1 * pop(when + 4)} tilt={noise(i, 4) * 24 - 12} />}
                    <Puff x={x} y={y - 38} since={frame - when} />
                  </g>
                );
              })}
            </g>
          )}
        </Panel>
      </Stage>
      <Boom name="ding" at={14} volume={0.3} />
      <Boom name="ding" at={greenAt} volume={0.35} />
      <Boom name="pop" at={shadesAt} />
      <Boom name="whoosh" at={goneAt} volume={0.6} />
      {moreAt < NEVER && [12, 19, 27].map((d) => <Boom key={d} name="pop" at={moreAt + d} />)}
    </>
  );
};

// --- the tab book's columns -------------------------------------------------------

const COLUMNS = [6, 92, 168, 272, 388];
const HEADERS = [["KHÁCH"], ["SỐ", "TÔ"], ["NỢ QUÁN", "KHÁC"], ["GỌI ĐÒI", "NỢ"]];
const ROWS = [
  { bowls: 12, others: 0, calls: 0 },
  { bowls: 3, others: 2, calls: 4 },
  { bowls: 30, others: 0, calls: 0 },
  { bowls: 8, others: 3, calls: 6 },
  { bowls: 15, others: 1, calls: 0 },
];

const Columns = ({ y, row, marked = false, children }: { y: number; row: number; marked?: boolean; children?: ReactNode }) => (
  <g>
    <rect x={6} y={y} width={382} height={46 + row * 5} fill="#FFFBEB" stroke={ink} strokeWidth={2.8} />
    <rect x={6} y={y} width={382} height={46} fill={colors.main} stroke={ink} strokeWidth={2.8} />
    {ROWS.map((r, i) => {
      const cy = y + 46 + row * (i + 0.5);
      const bad = marked && r.calls > 0;
      return (
        <g key={i}>
          <rect x={6} y={y + 46 + row * i} width={382} height={row} fill={bad ? pink : i % 2 ? "#FEF3C7" : "#FFFBEB"} stroke={ink} strokeWidth={1.6} />
          <g transform={`translate(${bad ? 26 : 49} ${cy + 2}) scale(1.1)`}><Head look={i + 3} mood={bad ? "shock" : "calm"} /></g>
          {bad && <Tag x={65} y={cy} w={50} h={24} text="QUỴT" size={15} fill={red} color={colors.white} tilt={-6} />}
          <Label x={130} y={cy + 8} text={String(r.bowls)} size={23} />
          <Label x={220} y={cy + 8} text={String(r.others)} size={23} />
          <Label x={330} y={cy + 8} text={String(r.calls)} size={23} fill={r.calls ? red : ink} />
        </g>
      );
    })}
    {COLUMNS.slice(1, 4).map((x) => <path key={x} d={`M${x} ${y} V${y + 46 + row * 5}`} stroke={ink} strokeWidth={2} />)}
    {HEADERS.map((lines, i) => lines.map((text, k) => (
      <Label key={text} x={(COLUMNS[i]! + COLUMNS[i + 1]!) / 2} y={y + (lines.length === 1 ? 29 : 20 + k * 18)} text={text} size={16.5} />
    )))}
    {children}
  </g>
);

const Cloth = ({ y, h, text }: { y: number; h: number; text: string }) =>
  h > 2 ? (
    <g stroke={ink} strokeWidth={2.8} strokeLinejoin="round">
      <path d={`M268 ${y - 4} H392 V${y + h - 8} Q376 ${y + h + 6} 361 ${y + h - 6} Q345 ${y + h + 6} 330 ${y + h - 6} Q314 ${y + h + 6} 299 ${y + h - 6} Q284 ${y + h + 6} 268 ${y + h - 8} Z`} fill="#7C3AED" />
      <path d={`M292 ${y} V${y + h - 12} M330 ${y} V${y + h - 12} M368 ${y} V${y + h - 12}`} stroke="#A78BFA" strokeWidth={4} />
      {h > 120 && <g stroke="none"><Label x={330} y={y + h * 0.56} text={text} size={46} fill={gold} /></g>}
    </g>
  ) : null;

// --- pho-eye --------------------------------------------------------------------

export const PhoEye = ({ shot, unit, cue }: Props<"pho-eye">) => {
  const frame = useCurrentFrame();
  const at = useAt(cue);
  const lookAt = at(shot.look_at);
  const columnAt = at(shot.column_at);
  const callsAt = at(shot.calls_at);
  const redAt = at(shot.red_at);
  const inAt = lookAt - 14;
  const inside = over(frame, inAt, 12);
  const lid = over(frame, 6, 14);
  const lock = over(frame, columnAt - 8, 10);
  const fall = over(frame, callsAt - 2, 14);
  const top = 48;
  const row = 48;
  const drift = [130, top + 70 + (Math.sin(frame * 0.09) * 0.5 + 0.5) * row * 3.6];
  const watch = [330, top + 70 + (Math.sin(frame * 0.13) * 0.5 + 0.5) * row * 4];
  const rx = drift[0]! + (watch[0]! - drift[0]!) * lock;
  const ry = drift[1]! + (watch[1]! - drift[1]!) * lock;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="pho-eye" x={0} y={0} w={PW} h={PH} fill={inside > 0.5 ? "#0F172A" : "#C4B5FD"}>
          {inside < 1 && (
            <g transform={`translate(230 160) scale(${1 + inside * 3}) translate(-230 -160)`} opacity={1 - inside}>
              <Rays x={230} y={190} frame={frame} fill="#A78BFA" />
              <rect x={-10} y={296} width={420} height={60} fill="#FED7AA" stroke={ink} strokeWidth={2.6} />
              {lid > 0 && <path d="M170 214 L110 -10 H350 L290 214 Z" fill={gold} opacity={0.65 * lid + Math.sin(frame * 0.5) * 0.08} />}
              <Person x={92} y={334} s={3} look="an" mood={lid > 0.5 ? "shock" : "calm"} raise={0.3 + lid * 0.5} />
              <Machine x={230} y={332} s={2.1} frame={frame} lid={lid * 0.8} look={[-0.8, 0.5]} />
            </g>
          )}
          {inside > 0 && (
            <g opacity={inside}>
              <Label x={14} y={32} text="MẮT CỦA MÁY" size={22} fill={green} anchor="start" />
              <circle cx={372} cy={25} r={8} fill={red} opacity={frame % 30 < 18 ? 1 : 0.2} />
              <Columns y={top} row={row} marked={frame >= redAt}>
                {fall < 1 && <g transform={`translate(${fall * 40} ${fall * 380}) rotate(${fall * 14} 330 100)`}><Cloth y={top} h={46 + row * 5} text="?" /></g>}
              </Columns>
              {/* the crosshair: passes over the bowls, then locks on one column */}
              {lock > 0 && <rect x={272} y={top} width={116} height={46 + row * 5} fill="none" stroke={green} strokeWidth={5 + Math.sin(frame * 0.4) * 2} opacity={lock} />}
              <g transform={`translate(${rx} ${ry})`} fill="none" stroke={lock > 0.5 ? red : "#0EA5E9"} strokeWidth={4.5} strokeLinecap="round">
                <circle r={25} />
                <path d="M-35 0 H-17 M35 0 H17 M0 -35 V-17 M0 35 V17" />
              </g>
              {fall > 0.6 && <Phone x={330} y={26} s={1.2} frame={frame} ring />}
              {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M0 ${((frame * 2 + i * 80) % 400) - 20} H394`} stroke={green} strokeWidth={1.2} opacity={0.25} />)}
            </g>
          )}
        </Panel>
      </Stage>
      <Boom name="pop" at={8} />
      <Boom name="whoosh" at={inAt} volume={0.4} />
      <Boom name="tick" at={columnAt} volume={0.6} />
      <Boom name="impact" at={callsAt} volume={0.45} />
      <Boom name="stamp" at={redAt + 4} volume={0.4} />
    </>
  );
};

// --- pho-future -----------------------------------------------------------------

const bend = (t: number): [number, number] => {
  const p = [[66, 258], [96, 170], [330, 330], [327, 196]] as const;
  const u = 1 - t;
  const w = [u ** 3, 3 * u * u * t, 3 * u * t * t, t ** 3];
  return [0, 1].map((k) => p.reduce((sum, q, i) => sum + q[k]! * w[i]!, 0)) as [number, number];
};

const Moment = ({ id, x, title, fill, scale, children }: { id: string; x: number; title: string; fill: string; scale: number; children: ReactNode }) =>
  scale > 0.01 ? (
    <g transform={`translate(${x + 59} 92) scale(${scale}) translate(-59 -80)`}>
      <Panel id={id} x={0} y={0} w={118} h={158} fill={fill}>
        <rect x={0} y={128} width={118} height={34} fill="#FED7AA" stroke={ink} strokeWidth={2} />
        {children}
        <rect width={118} height={30} fill={colors.main} stroke={ink} strokeWidth={2.4} />
        <Label x={59} y={22} text={title} size={17} />
      </Panel>
    </g>
  ) : null;

export const PhoFuture = ({ shot, unit, cue }: Props<"pho-future">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const afterAt = at(shot.after_at);
  const answerAt = at(shot.answer_at);
  const newAt = at(shot.new_at);
  const zeroAt = at(shot.zero_at);
  const goodAt = at(shot.good_at);
  const fresh = frame >= newAt;
  const reach = fresh ? 1 - over(frame, newAt, 10) + over(frame, zeroAt - 16, 14) : over(frame, answerAt - 24, 24);
  const [ex, ey] = bend(reach);
  const stalk = Array.from({ length: 41 }, (_, i) => bend((i / 40) * Math.max(0.12, reach))).map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const run = (frame * 2.6) % 150;
  const out = reach > 0.12;
  const fog = (n: number) => (
    <>
      {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={((i * 44 + frame * (0.4 + n * 0.1)) % 170) - 20} cy={52 + i * 28} rx={44} ry={20} fill={i % 2 ? "#CBD5E1" : "#E2E8F0"} />)}
      <Label x={59} y={106} text="?" size={62} fill="#64748B" />
    </>
  );
  return (
    <>
      <Stage unit={unit}>
        <Panel id="pho-future" x={0} y={0} w={PW} h={PH} fill={fresh ? "#DBEAFE" : "#FEF9C3"}>
          <rect x={-10} y={312} width={420} height={50} fill="#FED7AA" stroke={ink} strokeWidth={2.6} />
          {/* time runs left to right */}
          <path d="M8 184 H374 M362 175 L376 184 L362 193" fill="none" stroke={ink} strokeWidth={4} strokeDasharray="10 7" strokeDashoffset={-frame * 0.8} strokeLinecap="round" />
          <Moment id="pf1" x={8} title={fresh ? "HÔM NAY" : "ĂN PHỞ"} fill="#FFEDD5" scale={fresh ? pop(newAt) : pop(0)}>
            {fresh ? (
              <Person x={59 - (1 - over(frame, newAt + 4, 20)) * 90} y={150} s={1.75} look={6} mood="glad" step={frame < newAt + 24 ? frame * 0.5 : 0} raise={frame >= newAt + 24 ? 0.4 + 0.2 * Math.sin(frame * 0.3) : 0} />
            ) : (
              <>
                <Person x={59} y={156} s={1.75} look={5} mood="glad" raise={0.15 + 0.15 * Math.sin(frame * 0.4)} />
                <Table x={59} y={122} w={96} />
                <Bowl x={59} y={122} s={1.1} full frame={frame} />
              </>
            )}
          </Moment>
          <Moment id="pf2" x={138} title={fresh ? "?" : "QUỴT"} fill={fresh ? "#F1F5F9" : "#FECACA"} scale={fresh ? pop(newAt + 3) : pop(9)}>
            {fresh ? fog(1) : (
              <>
                {[0, 1, 2].map((i) => <circle key={i} cx={run - 34 - i * 14} cy={140 - i * 3} r={7 - i * 1.6} fill={colors.white} stroke={ink} strokeWidth={1.6} />)}
                <Person x={run - 15} y={150} s={1.75} look={5} mood="glad" step={frame * 0.8} raise={0.7} />
              </>
            )}
          </Moment>
          <Moment id="pf3" x={268} title={fresh && frame < zeroAt - 2 ? "?" : "GỌI ĐÒI"} fill={fresh ? "#F1F5F9" : "#DDD6FE"} scale={fresh ? pop(newAt + 6) : pop(afterAt)}>
            {fresh ? (frame >= zeroAt - 2 ? (
              <>
                <Label x={59} y={98} text="0" size={70} fill={red} />
                <Label x={59} y={122} text="CUỘC GỌI" size={18} />
              </>
            ) : fog(2)) : (
              <>
                <Person x={50} y={174} s={1.65} look="binh" mood="shock" raise={0.35} />
                <Phone x={90} y={120} s={1.25} frame={frame} ring />
                <Speech x={59} y={68} w={104} lines={["TRẢ TIỀN!"]} fill={colors.white} scale={pop(afterAt + 8) * 0.96} tail={-6} size={16} />
              </>
            )}
          </Moment>
          {out && <Stalk d={stalk} s={1.1} />}
          <Machine x={66} y={334} s={1.15} frame={frame} eye={out ? null : [0, -92]} lamp={frame >= goodAt ? "green" : "off"} look={fresh ? [0, -0.8] : [0.8, -0.6]} />
          {out && <Eye x={ex} y={ey - 6} s={1.2} look={reach > 0.85 ? [0, -1] : [1, 0]} frame={frame} />}
          {!fresh && <Sign x={252} y={304} w={272} h={48} text="COI TRƯỚC ĐÁP ÁN!" size={24} fill={red} color={colors.white} scale={pop(answerAt)} />}
          <Sign x={246} y={304} w={206} h={50} text="NGƯỜI TỐT!" size={28} fill={green} scale={pop(goodAt)} />
        </Panel>
      </Stage>
      <Boom name="pop" at={0} />
      <Boom name="pop" at={9} />
      <Boom name="pop" at={afterAt} />
      <Boom name="boing" at={answerAt - 18} volume={0.35} />
      <Boom name="whoosh" at={newAt} volume={0.4} />
      <Boom name="thud" at={zeroAt} volume={0.4} />
      <Boom name="ding" at={goodAt} volume={0.35} />
    </>
  );
};

// --- pho-leak -------------------------------------------------------------------

const Pipe = ({ y, w, wet, frame }: { y: number; w: number; wet: boolean; frame: number }) => (
  <g stroke={ink} strokeWidth={2.8} strokeLinejoin="round">
    <rect x={-6} y={y} width={w + 12} height={36} fill={wet ? "#38BDF8" : "#94A3B8"} />
    {[10, w - 26].map((x) => <rect key={x} x={x} y={y - 5} width={16} height={46} rx={3} fill={wet ? "#0EA5E9" : "#64748B"} />)}
    <g stroke="none"><Label x={w / 2} y={y + 26} text="ĐÁP ÁN" size={21} fill={colors.white} /></g>
    {wet ? <path d={`M${w / 2 + 14} ${y + 36} l5 -9 l6 6 l6 -8 l5 11`} fill={ink} /> : (
      <g fill="none" strokeWidth={1.4}>
        <path d={`M${w - 26} ${y + 41} L${w} ${y + 78} M${w - 26} ${y + 41} L${w} ${y + 52} M${w - 26} ${y + 41} L${w - 22} ${y + 80} M${w - 25} ${y + 56} Q${w - 17} ${y + 54} ${w - 12} ${y + 46} M${w - 23} ${y + 68} Q${w - 10} ${y + 66} ${w - 2} ${y + 51}`} />
        <circle cx={w - 22} cy={y + 80 + Math.sin(frame * 0.1) * 5} r={4} fill={ink} />
      </g>
    )}
  </g>
);

export const PhoLeak = ({ shot, unit, cue }: Props<"pho-leak">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const nameAt = at(shot.name_at);
  const learnAt = at(shot.learn_at);
  const realAt = at(shot.real_at);
  const left = Math.min(1.05, pop(learnAt - 12));
  const right = Math.min(1.05, pop(realAt - 6));
  const early = frame < learnAt - 12;
  return (
    <>
      <Stage unit={unit}>
        <Sign x={197} y={36} w={330} h={60} text="RÒ RỈ DỮ LIỆU" size={39} scale={pop(nameAt)} />
        <Tag x={197} y={84} w={214} h={32} text="DATA LEAKAGE" size={23} fill={colors.sky} scale={pop(nameAt + 8)} tilt={1} />
        {early && <Machine x={197} y={330} s={1.7} frame={frame} look={[Math.sin(frame * 0.12), -0.6]} />}
        {left > 0.01 && (
          <g transform={`translate(95 226) scale(${left}) translate(-91 -120)`}>
            <Panel id="pl1" x={0} y={0} w={182} h={238} fill="#BAE6FD">
              <rect x={-5} y={210} width={200} height={40} fill="#FED7AA" stroke={ink} strokeWidth={2.4} />
              <Pipe y={46} w={182} wet frame={frame} />
              {/* answers drip into the pot */}
              {Array.from({ length: 3 }, (_, i) => {
                const t = ((frame + i * 11) % 33) / 33;
                return (
                  <g key={i} transform={`translate(116 ${98 + t * t * 62})`} opacity={t > 0.93 ? 0 : 1}>
                    <path d="M0 -17 Q13 0 9 9 Q0 17 -9 9 Q-13 0 0 -17 Z" fill="#38BDF8" stroke={ink} strokeWidth={2} />
                    <Mark x={0} y={3} s={0.42} ok={i !== 1} />
                  </g>
                );
              })}
              <Machine x={104} y={228} s={1.15} frame={frame} lamp="green" eye={[-48, -78]} look={[0.7, -0.7]} />
              <rect width={182} height={34} fill={green} stroke={ink} strokeWidth={2.4} />
              <Label x={91} y={25} text="LÚC HỌC" size={21} />
            </Panel>
          </g>
        )}
        {right > 0.01 && (
          <g transform={`translate(299 226) scale(${right}) translate(-91 -120)`}>
            <Panel id="pl2" x={0} y={0} w={182} h={238} fill="#E5E7EB">
              <rect x={-5} y={210} width={200} height={40} fill="#D6D3D1" stroke={ink} strokeWidth={2.4} />
              <Pipe y={46} w={182} wet={false} frame={frame} />
              <Machine x={96 + Math.sin(frame * 1.4) * 1.6} y={228} s={1.15} frame={frame} eye={[-40, -80]} look={[0.4 + Math.sin(frame * 0.3) * 0.5, -0.8]} />
              {[0, 1, 2].map((i) => {
                const t = ((frame + i * 9) % 27) / 27;
                return <path key={i} transform={`translate(${[14, 92, 132][i]! + (i - 1) * t * 12} ${134 + i * 6 + t * 24})`} d="M0 -7 Q6 1 0 5 Q-6 1 0 -7 Z" fill="#38BDF8" stroke={ink} strokeWidth={1.6} opacity={1 - t} />;
              })}
              <Label x={116} y={138 + Math.sin(frame * 0.2) * 3} text="?" size={46} fill={red} />
              <rect width={182} height={34} fill={pink} stroke={ink} strokeWidth={2.4} />
              <Label x={91} y={24} text="LÚC ĐOÁN THẬT" size={19} />
            </Panel>
          </g>
        )}
      </Stage>
      <Boom name="stamp" at={nameAt} />
      <Boom name="pop" at={learnAt - 12} />
      <Boom name="pop" at={realAt - 6} />
    </>
  );
};

// --- pho-fix --------------------------------------------------------------------

export const PhoFix = ({ shot, unit, cue }: Props<"pho-fix">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const coverAt = at(shot.cover_at);
  const scoreAt = at(shot.score_at);
  const realAt = at(shot.real_at);
  const row = 31;
  const top = 8;
  const cloth = over(frame, coverAt, 14);
  const score = Math.round(interpolate(frame, [scoreAt, scoreAt + 24], [100, 85], clamp));
  // The eye works through the columns that are left, cell by cell.
  const step = Math.floor(Math.max(0, frame - coverAt - 16) / 9);
  const cell = step % 10;
  const reading = cloth >= 1 && frame < realAt;
  const cx = cell % 2 ? 220 : 130;
  const cy = top + 46 + row * (Math.floor(cell / 2) + 0.5);
  const eye: [number, number] = [148, 244];
  return (
    <>
      <Stage unit={unit}>
        <Panel id="pho-fix" x={0} y={0} w={PW} h={PH} fill="#BBF7D0">
          <rect x={-10} y={310} width={420} height={50} fill="#FED7AA" stroke={ink} strokeWidth={2.6} />
          <Columns y={top} row={row}>
            <Cloth y={top} h={cloth * (46 + row * 5)} text="CHE" />
          </Columns>
          {reading && (
            <>
              <path d={`M${eye[0]} ${eye[1]} L${cx - 26} ${cy + 14} H${cx + 26} Z`} fill="#38BDF8" opacity={0.35} />
              <rect x={cell % 2 ? 170 : 94} y={cy - row / 2} width={cell % 2 ? 100 : 72} height={row} fill="none" stroke="#0EA5E9" strokeWidth={5} />
            </>
          )}
          <Person x={52} y={340} s={2} look="an" mood="glad" raise={frame < coverAt + 16 ? 0.8 : 0.25 + 0.1 * Math.sin(frame * 0.2)} />
          <Machine x={148} y={340} s={1} frame={frame} lamp={frame >= realAt ? "green" : "off"} look={reading ? [(cx - eye[0]) / 90, -0.9] : [0.5, 0]} />
          <Sign x={294} y={258} w={172} h={62} text={`ĐÚNG ${score}%`} size={29} fill={score === 100 ? colors.white : colors.main} scale={pop(coverAt + 18)} tilt={score < 100 && score > 85 ? Math.sin(frame) * 3 : -1} />
          <Sign x={294} y={314} w={172} h={42} text="ĐOÁN THẬT" size={24} fill={green} scale={pop(realAt)} tilt={-4} />
        </Panel>
      </Stage>
      <Boom name="whoosh" at={coverAt} volume={0.45} />
      {scoreAt < NEVER && [0, 7, 14, 21].map((d) => <Boom key={d} name="tick" at={scoreAt + d} />)}
    </>
  );
};

// --- pho-beard ------------------------------------------------------------------

export const PhoBeard = ({ shot, unit, cue }: Props<"pho-beard">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const redAt = at(shot.red_at);
  const oweAt = at(shot.owe_at);
  const pullAt = at(shot.pull_at);
  const whoAt = at(shot.who_at);
  const washAt = at(shot.wash_at);
  const enter = over(frame, 0, 30);
  const alarm = frame >= redAt && frame < whoAt;
  const reach = over(frame, pullAt - 6, 10);
  // The beard stretches, then snaps off.
  const tug = over(frame, pullAt + 4, Math.max(6, whoAt - pullAt - 6));
  const off = frame >= whoAt;
  const fly = Math.max(0, frame - whoAt);
  const wash = over(frame, washAt - 4, 10);
  return (
    <>
      <Stage unit={unit}>
        <Panel id="pho-beard" x={0} y={0} w={PW} h={PH} fill="#FEF3C7">
          {wash < 1 && (
            <g>
              <Room frame={frame} />
              {alarm && <rect width={PW} height={PH} fill={red} opacity={0.12 + 0.12 * Math.sin(frame * 0.5)} />}
              <Machine x={150} y={334} s={1.2} frame={frame} lamp={frame >= redAt ? "red" : "off"} look={[0.9, 0]} />
              <Person x={62 + reach * 156} y={334} s={2.3} look="binh" mood={off ? "shock" : alarm ? "shock" : "calm"} raise={reach > 0 ? 0.55 : 0.1} step={reach > 0 && reach < 1 ? frame * 0.6 : 0} />
              <Eater x={300 + (1 - enter) * 150 + (off ? Math.sin(frame * 1.7) * 2 : 0)} y={334} s={2.5} beard={tug === 0} mood={off ? "shock" : "calm"} step={enter < 1 ? frame * 0.5 : 0} raise={off ? 0.85 : 0.1} />
              {tug > 0 && !off && <g transform={`translate(${300 - tug * 16} ${224 + Math.sin(frame * 1.8) * 2}) rotate(${tug * 10}) scale(${2.5 + tug * 0.7} 2.5)`}><Beard /></g>}
              {/* what he owes next door */}
              {[["QUÁN BÚN", "#FBCFE8"], ["QUÁN CƠM", "#BAE6FD"], ["QUÁN CHÈ", "#DDD6FE"]].map(([name, fill], i) => {
                const s = frame < pullAt - 4 ? pop(oweAt + i * 6) : 0;
                return s > 0.01 ? (
                  <g key={name} transform={`translate(${70 + i * 127} ${104 + Math.sin(frame * 0.2 + i) * 3}) scale(${s})`}>
                    <Bill x={0} y={40} s={1.5} tilt={Math.sin(frame * 0.3 + i) * 8} />
                    <Sign x={0} y={0} w={118} h={36} text={name!} size={19} fill={fill} tilt={0} />
                  </g>
                ) : null;
              })}
              <Sign x={190} y={106} w={286} h={54} text="ÔNG KÍNH ĐEN!" size={33} fill={red} color={colors.white} scale={pop(whoAt + 4)} />
              {off && <g transform={`translate(${292 + fly * 5} ${222 - fly * 3 + fly * fly * 0.26}) rotate(${fly * 14}) scale(2.5)`}><Beard /></g>}
            </g>
          )}
          {/* paying it off at the sink */}
          {wash > 0 && (
            <g transform={`translate(${(1 - wash) * 400} 0)`}>
              <rect width={PW} height={PH} fill="#99F6E4" />
              <path d={Array.from({ length: 10 }, (_, i) => `M0 ${i * 30} H394`).join(" ") + Array.from({ length: 14 }, (_, i) => ` M${i * 30} 0 V300`).join("")} stroke="#5EEAD4" strokeWidth={2} />
              <Machine x={48} y={236} s={0.95} frame={frame} lamp="green" look={[0.9, 0.2]} />
              <Eater x={197 + Math.sin(frame * 0.5) * 3} y={338} s={3.1} mood="sad" raise={0.12 + 0.12 * Math.sin(frame * 0.9)} />
              <rect x={-10} y={236} width={106} height={14} fill={wood} stroke={ink} strokeWidth={2.6} />
              <rect x={-10} y={284} width={420} height={80} fill={steel} stroke={ink} strokeWidth={3} />
              <rect x={122} y={276} width={150} height={16} rx={6} fill="#94A3B8" stroke={ink} strokeWidth={2.8} />
              {[[96, 12], [298, 22], [342, 26], [382, 19]].map(([x, n]) => <Tower key={x} x={x!} y={286} count={n!} s={1.12} gap={8} frame={frame} />)}
              {Array.from({ length: 13 }, (_, i) => <circle key={i} cx={128 + i * 11.5} cy={274 - Math.abs(Math.sin(frame * 0.12 + i * 1.7)) * 9} r={8 + noise(i, 2) * 7} fill={colors.white} stroke={ink} strokeWidth={1.8} />)}
              {Array.from({ length: 9 }, (_, i) => {
                const t = ((frame + i * 13) % 80) / 80;
                return <circle key={i} cx={130 + noise(i, 1) * 140 + Math.sin(frame * 0.08 + i) * 9} cy={262 - t * 210} r={4 + noise(i, 3) * 7} fill="#E0F2FE" fillOpacity={0.75} stroke={ink} strokeWidth={1.6} opacity={1 - t} />;
              })}
              <Sign x={197} y={44} w={230} h={54} text="RỬA TRỪ NỢ" size={32} scale={pop(washAt + 12)} />
            </g>
          )}
        </Panel>
      </Stage>
      <Boom name="impact" at={redAt} volume={0.35} />
      {oweAt < NEVER && [0, 6, 12].map((d) => <Boom key={d} name="pop" at={oweAt + d} />)}
      <Boom name="whoosh" at={pullAt} volume={0.4} />
      <Boom name="pop" at={whoAt} volume={0.6} />
      <Boom name="whoosh" at={washAt - 4} volume={0.35} />
      <Boom name="chime" at={washAt + 12} volume={0.35} />
    </>
  );
};

// --- pho-peek -------------------------------------------------------------------

export const PhoPeek = ({ shot, unit, cue }: Props<"pho-peek">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const proudAt = at(shot.proud_at);
  const curtainAt = at(shot.curtain_at);
  const lift = over(frame, curtainAt - 4, 14);
  const caught = lift > 0.5;
  const drop = 262 * (1 - lift) + 26;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="pho-peek" x={0} y={0} w={PW} h={PH} fill="#1E1B4B">
          <path d="M112 -10 L40 300 H226 L150 -10 Z" fill="#FEF9C3" opacity={0.28} />
          <rect x={-10} y={292} width={420} height={60} fill={wood} stroke={ink} strokeWidth={3} />
          {/* behind the curtain: the sheet the eye is on */}
          <rect x={214} y={0} width={190} height={292} fill="#4C1D95" />
          <g transform={`translate(330 190) rotate(${5 + Math.sin(frame * 0.1) * 2})`}>
            <rect x={-44} y={-62} width={92} height={128} rx={5} fill={ink} />
            <rect x={-48} y={-66} width={92} height={128} rx={5} fill={colors.white} stroke={ink} strokeWidth={3} />
            <Label x={-2} y={-41} text="ĐÁP ÁN" size={21} fill={red} />
            {[0, 1, 2, 3].map((i) => <g key={i}><path d={`M-36 ${-16 + i * 22} H6`} stroke="#94A3B8" strokeWidth={5} /><Mark ok={i !== 1 && i !== 2} x={26} y={-18 + i * 22} s={0.6} /></g>)}
          </g>
          <Stalk d="M130 162 C132 96 176 84 206 104 S228 172 250 172" s={1.4} />
          <Eye x={256} y={172} s={1.4} look={[1, Math.sin(frame * 0.16) * 0.7]} frame={frame} />
          <g stroke={ink} strokeWidth={2.8} strokeLinejoin="round">
            <path d={`M210 -5 H400 V${drop} Q384 ${drop + 12} 368 ${drop} Q352 ${drop + 12} 336 ${drop} Q320 ${drop + 12} 304 ${drop} Q288 ${drop + 12} 272 ${drop} Q256 ${drop + 12} 240 ${drop} Q225 ${drop + 12} 210 ${drop} Z`} fill={red} />
            <path d={[240, 272, 304, 336, 368].map((x) => `M${x} 0 V${drop - 4}`).join(" ")} stroke="#B91C1C" strokeWidth={5} />
          </g>
          <g stroke={ink} strokeWidth={2.8}>
            <rect x={62} y={262} width={136} height={46} fill={gold} />
            <g stroke="none"><Label x={130} y={293} text="SỐ 1" size={25} /></g>
          </g>
          <g transform={`translate(${caught ? Math.sin(frame * 1.3) * 1.8 : 0} 0)`}>
            <Machine x={130} y={264} s={1.5} frame={frame} eye={null} lamp={caught ? "red" : "green"} />
          </g>
          <Sign x={106} y={48} w={172} h={62} text="100%" size={44} fill={caught ? pink : green} scale={pop(proudAt)} tilt={-3} />
          {/* the crowd: clapping, then not */}
          {Array.from({ length: 8 }, (_, i) => (
            <Person key={i} x={24 + i * 50} y={410 + (caught ? 0 : Math.abs(Math.sin(frame * 0.25 + i)) * -8)} s={1.75} look={i + 2} mood={caught ? "shock" : "glad"} raise={caught ? 0.1 : 0.75 + 0.2 * Math.sin(frame * 0.5 + i)} />
          ))}
          {!caught && Array.from({ length: 18 }, (_, i) => {
            const y = ((frame * (1.6 + noise(i, 2)) + noise(i, 1) * 340) % 360) - 10;
            return <rect key={i} x={noise(i, 3) * 200} y={y} width={8} height={5} fill={[gold, colors.sky, green, pink][i % 4]} transform={`rotate(${frame * 6 + i * 40} ${noise(i, 3) * 200 + 4} ${y})`} />;
          })}
        </Panel>
      </Stage>
      <Boom name="chime" at={proudAt} volume={0.4} />
      <Boom name="whoosh" at={curtainAt - 4} volume={0.45} />
      <Boom name="scratch" at={curtainAt + 4} volume={0.4} />
    </>
  );
};
