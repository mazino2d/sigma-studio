// The maths parrot (schema.ts "parrot-star", "parrot-lesson", "parrot-bet",
// "parrot-exam", "parrot-ride", "parrot-brain", "parrot-robot",
// "parrot-vault", "parrot-walk"): overfitting as one story. A parrot learns a
// hundred sums by heart and scores full marks on them, then gets every new sum
// wrong, and An loses his scooter to Dũng, who can actually add.
import type { ReactNode } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { colors } from "../theme";
import { Label, Panel, Sky, Speech, Stage, Tag } from "./Cadets";
import { Bike, Head, noise, Person, usePopAt } from "./Insurance";
import { type Props, Sfx } from "./Shot";

const ink = colors.ink;
const red = "#EF4444";
const green = "#4ADE80";
const leaf = "#22C55E";
const gold = "#FACC15";
const pink = "#FCA5A5";
const wood = "#D6A06A";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const smooth = (t: number) => t * t * (3 - 2 * t);
const NEVER = 1e9;
const PW = 394;
const PH = 346;

const useAt = (cue: Props<"parrot-star">["cue"]) => (phrase?: string) => cue(phrase) ?? NEVER;
const Boom = ({ name, at, volume = 0.45 }: { name: string; at: number; volume?: number }) => (at < NEVER ? <Sfx name={name} delay={at} volume={volume} /> : null);
// 0 to 1 over `length` frames from `at`.
const over = (frame: number, at: number, length: number) => smooth(interpolate(frame, [at, at + length], [0, 1], clamp));

// --- the cast and props --------------------------------------------------------

// The parrot, feet on (x, y), about 88 tall at scale 1, looking right unless
// flipped. `squawk` opens the beak and lifts the wing (0 to 1).
const Parrot = ({ x, y, s = 1, flip = false, squawk = 0, frame, shock = false, crown = 0 }: {
  x: number; y: number; s?: number; flip?: boolean; squawk?: number; frame: number; shock?: boolean; crown?: number;
}) => {
  const bob = Math.sin(frame * 0.16) * 1.4;
  const blink = frame % 74 < 4 && !shock;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} stroke={ink} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round">
      <path d="M-12 -14 L-26 20 L-16 18 L-12 25 L-2 -6 Z" fill="#0EA5E9" />
      <path d="M-6 -3 V2 M6 -3 V2" stroke={ink} strokeWidth={5} />
      <g transform={`translate(0 ${bob})`}>
        <ellipse cy={-27} rx={19} ry={25} fill={leaf} />
        <ellipse cx={6} cy={-23} rx={11} ry={17} fill="#FDE68A" strokeWidth={1.6} />
        <g transform={`rotate(${8 + squawk * (105 + Math.sin(frame * 1.1) * 22)} -9 -42)`}>
          <path d="M-14 -46 Q-2 -44 -2 -28 Q-3 -12 -14 -2 Q-24 -20 -20 -38 Z" fill="#16A34A" />
          <path d="M-16 -22 Q-10 -20 -5 -24 M-16 -13 Q-11 -12 -7 -15" fill="none" strokeWidth={1.6} />
        </g>
        <g transform={`rotate(${-squawk * 10 + bob * 2} 0 -44)`}>
          <path d="M-4 -74 Q-16 -86 -10 -94 Q-3 -88 0 -80 Q-1 -94 8 -96 Q11 -86 7 -76 Z" fill={red} />
          <circle cx={3} cy={-61} r={18} fill={leaf} />
          <circle cx={9} cy={-63} r={9} fill={colors.white} strokeWidth={1.6} />
          {blink ? <path d="M5 -63 H14" /> : <circle cx={11} cy={-63} r={shock ? 2 : 3.8} fill={ink} stroke="none" />}
          <path d={`M17 ${-53 + squawk * 8} Q26 ${-48 + squawk * 9} 27 -54 L17 -56 Z`} fill="#C2410C" strokeWidth={1.8} />
          <path d="M18 -71 Q37 -70 32 -49 Q26 -54 17 -55 Z" fill={colors.orange} />
          {crown > 0.01 && (
            <g transform={`translate(1 ${-78 - (1 - Math.min(1, crown)) * 60}) rotate(-6)`}>
              <path d="M-14 0 L-17 -19 L-7 -10 L0 -23 L7 -10 L17 -19 L14 0 Z" fill={gold} />
              <circle cy={-6} r={2.6} fill={red} strokeWidth={1.2} />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

const Perch = ({ x, y, w = 90, floor }: { x: number; y: number; w?: number; floor: number }) => (
  <g stroke={ink} strokeWidth={2.8} strokeLinejoin="round">
    <rect x={x - 5} y={y} width={10} height={floor - y} fill={wood} />
    <path d={`M${x - 34} ${floor} Q${x} ${floor - 22} ${x + 34} ${floor} Z`} fill={wood} />
    <rect x={x - w / 2} y={y - 4} width={w} height={11} rx={5.5} fill={wood} />
  </g>
);

const Mark = ({ x, y, s = 1, ok }: { x: number; y: number; s?: number; ok: boolean }) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {[[ink, 13], [ok ? leaf : red, 7.5]].map(([stroke, width]) => (
        <path key={stroke} d={ok ? "M-13 1 L-4 11 L14 -12" : "M-12 -12 L12 12 M12 -12 L-12 12"} stroke={stroke as string} strokeWidth={width as number} />
      ))}
    </g>
  ) : null;

// A question card: white, a sum on it.
const Sum = ({ x, y, text, s = 1, tilt = 0, fill = colors.white, w = 74 }: { x: number; y: number; text: string; s?: number; tilt?: number; fill?: string; w?: number }) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
      <rect x={-w / 2} y={-17} width={w} height={34} rx={5} fill={fill} stroke={ink} strokeWidth={2.4} />
      <Label x={0} y={7} text={text} size={19} />
    </g>
  ) : null;

const Sign = ({ x, y, w, h = 58, text, size, fill = colors.main, scale, tilt = -2, color = ink }: { x: number; y: number; w: number; h?: number; text: string; size: number; fill?: string; scale: number; tilt?: number; color?: string }) =>
  scale > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${scale}) rotate(${tilt})`}>
      <rect x={-w / 2 + 6} y={-h / 2 + 6} width={w} height={h} rx={11} fill={ink} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={11} fill={fill} stroke={ink} strokeWidth={3} />
      <Label x={0} y={size * 0.36} text={text} size={size} fill={color} />
    </g>
  ) : null;

const Rays = ({ x, y, frame, fill, opacity = 0.7 }: { x: number; y: number; frame: number; fill: string; opacity?: number }) => (
  <g transform={`translate(${x} ${y})`} opacity={opacity}>
    {Array.from({ length: 14 }, (_, i) => <path key={i} d="M0 0 L-26 -440 L26 -440 Z" transform={`rotate(${i * 25.7 + frame * 0.4})`} fill={fill} />)}
  </g>
);

const Feathers = ({ x, y, since, count = 16 }: { x: number; y: number; since: number; count?: number }) =>
  since < 0 ? null : (
    <>
      {Array.from({ length: count }, (_, i) => {
        const out = 1 - (1 - Math.min(1, since / 16)) ** 3;
        const fx = x + (noise(i, 1) - 0.5) * 380 * out + Math.sin(since * 0.12 + i) * 8;
        const fy = y - (40 + noise(i, 2) * 150) * out + Math.max(0, since - 8) * (0.9 + noise(i, 3));
        return <path key={i} transform={`translate(${fx} ${fy}) rotate(${noise(i, 4) * 360 + Math.sin(since * 0.15 + i) * 40})`} d="M0 -13 Q9 -2 0 13 Q-9 -2 0 -13 Z M0 -8 V17" fill={i % 3 ? leaf : i % 2 ? red : "#0EA5E9"} stroke={ink} strokeWidth={1.8} strokeLinejoin="round" />;
      })}
    </>
  );

const Floor = ({ y, fill = "#FED7AA", stripe = "#FDBA74" }: { y: number; fill?: string; stripe?: string }) => (
  <>
    <rect x={-5} y={y} width={410} height={PH - y + 10} fill={fill} stroke={ink} strokeWidth={2.6} />
    <path d={`M-5 ${y + 34} H400 M80 ${y} L54 350 M200 ${y} L198 350 M320 ${y} L346 350`} stroke={stripe} strokeWidth={2.4} />
  </>
);

// --- parrot-star ---------------------------------------------------------------

const SUMS = ["2 + 3", "7 + 1", "47 + 38", "9 + 5", "12 + 8", "31 + 6", "5 + 5", "64 + 9"];

export const ParrotStar = ({ shot, unit, cue }: Props<"parrot-star">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const countAt = at(shot.count_at);
  const examAt = at(shot.exam_at);
  const zeroAt = at(shot.zero_at);
  const every = 9;
  const from = 0;
  const flying = frame >= from && frame < examAt - 10;
  const count = Math.round(100 * interpolate(frame, [countAt, countAt + 38], [0, 1], clamp));
  const beat = (frame - from) % every;
  const exam = over(frame, examAt - 6, 14);
  const slam = interpolate(frame, [zeroAt - 5, zeroAt], [0, 1], { ...clamp, easing: (t) => t * t });
  const since = frame - zeroAt;
  const shake = since >= 0 ? Math.sin(since * 2.6) * 8 * Math.max(0, 1 - since / 14) : 0;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="parrot-star" x={0} y={0} w={PW} h={PH} fill={exam > 0.5 ? "#C7D2FE" : "#FEF9C3"}>
          <g transform={`translate(${shake} ${Math.abs(shake) * 0.6})`}>
            <Rays x={197} y={180} frame={frame} fill={exam > 0.5 ? "#A5B4FC" : colors.main} />
            <Floor y={296} />
            <Perch x={197} y={262} floor={328} w={120} />
            {flying && Array.from({ length: 5 }, (_, k) => {
              const n = Math.floor((frame - from) / every) - k;
              if (n < 0) return null;
              const t = (frame - from - n * every) / (every * 3.4);
              if (t > 1) return null;
              const side = n % 2 ? 1 : -1;
              return <Sum key={n} x={197 + side * (230 - 190 * smooth(t))} y={120 + (n % 3) * 46 - Math.sin(t * Math.PI) * 26} text={SUMS[n % SUMS.length]!} w={SUMS[n % SUMS.length]!.length * 12 + 22} s={1.25 - t * 0.6} tilt={side * (12 - t * 40)} />;
            })}
            <Parrot x={197} y={260} s={2.05} frame={frame} squawk={flying ? Math.max(0, Math.sin((beat / every) * Math.PI)) : since >= 0 ? 0.9 * Math.max(0, 1 - since / 30) : 0} shock={exam > 0.5} />
            {flying && frame >= countAt && [0, 1, 2, 3].map((i) => {
              const t = ((frame + i * 7) % 28) / 28;
              return <Mark key={i} ok x={[62, 330, 96, 304][i]!} y={250 - t * 130} s={0.9 * Math.sin(t * Math.PI)} />;
            })}
            <g opacity={1 - exam}><Sign x={197} y={38} w={236} h={54} text={`ĐÚNG ${count}/100`} size={29} fill={count === 100 ? green : colors.white} scale={pop(countAt) * (count === 100 ? 1.06 + 0.04 * Math.sin(frame * 0.4) : 1)} /></g>
            {/* the exam paper: hangs, then slams */}
            {exam > 0 && (
              <g transform={`translate(197 ${-190 + exam * (slam ? 0 : 130) + slam * 362}) rotate(${slam ? -5 : Math.sin(frame * 0.2) * 3}) scale(${0.86 + slam * 0.16})`}>
                <rect x={-122} y={-138} width={260} height={290} rx={8} fill={ink} />
                <rect x={-130} y={-146} width={260} height={290} rx={8} fill={colors.white} stroke={ink} strokeWidth={3.4} />
                <Label x={0} y={-104} text="BÀI THI" size={36} />
                {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M-108 ${-74 + i * 46} H108`} stroke="#BFDBFE" strokeWidth={3} />)}
                {slam >= 1 && (
                  <g transform={`scale(${1.5 - 0.5 * Math.min(1.1, pop(zeroAt))})`}>
                    <circle cy={24} r={92} fill="none" stroke={red} strokeWidth={9} />
                    <Label x={0} y={78} text="0" size={150} fill={red} />
                  </g>
                )}
              </g>
            )}
            <Feathers x={197} y={210} since={since} />
          </g>
        </Panel>
      </Stage>
      {countAt < NEVER && [0, 9, 18, 27].map((d) => <Boom key={d} name="tick" at={countAt + d} />)}
      <Boom name="ding" at={countAt < NEVER ? countAt + 38 : NEVER} />
      <Boom name="whoosh" at={examAt} volume={0.35} />
      <Boom name="impact" at={zeroAt} volume={0.5} />
    </>
  );
};

// --- parrot-lesson -------------------------------------------------------------

const Window = ({ frame, x, y }: { frame: number; x: number; y: number }) => {
  // A day every two seconds.
  const day = (frame % 60) / 60;
  const night = day > 0.5;
  const t = (day * 2) % 1;
  return (
    <g transform={`translate(${x} ${y})`} stroke={ink} strokeWidth={2.8}>
      <rect width={108} height={88} fill={night ? "#312E81" : "#BAE6FD"} />
      <circle cx={12 + t * 84} cy={62 - Math.sin(t * Math.PI) * 40} r={11} fill={night ? "#E5E7EB" : gold} strokeWidth={2} />
      {night && [[24, 20], [70, 14], [90, 40]].map(([sx, sy]) => <circle key={sx} cx={sx} cy={sy} r={1.8} fill={colors.white} stroke="none" />)}
      <path d="M54 0 V88 M0 44 H108" fill="none" />
      <path d="M-8 88 H116" strokeWidth={7} strokeLinecap="round" />
    </g>
  );
};

export const ParrotLesson = ({ shot, unit, cue }: Props<"parrot-lesson">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const answersAt = at(shot.answers_at);
  const rounds = [
    { ask: at(shot.first_at), say: at(shot.first_answer_at), q: "2 + 3 = ?", a: "5!" },
    { ask: at(shot.second_at), say: at(shot.second_answer_at), q: "7 + 1 = ?", a: "8!" },
  ];
  const now = rounds.filter((r) => frame >= r.ask).pop();
  const reading = !now;
  const squawk = now && frame >= now.say ? Math.max(0.15, 1 - (frame - now.say) / 28) : 0;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="parrot-lesson" x={0} y={0} w={PW} h={PH} fill="#DBEAFE">
          <Window frame={frame} x={122} y={24} />
          <Floor y={276} />
          <Perch x={302} y={256} floor={328} w={104} />
          <Person x={92} y={330} s={2.75} look="an" mood="glad" raise={now && frame < now.say ? 0.55 : 0.22} />
          {/* the fat book */}
          <g transform={`translate(${98 + Math.sin(frame * 0.12) * 2} 268)`} stroke={ink} strokeWidth={2.8} strokeLinejoin="round">
            <path d="M-54 -26 L0 -18 L54 -26 V30 L0 38 L-54 30 Z" fill={red} />
            <path d="M-48 -32 Q-22 -36 0 -22 Q22 -36 48 -32 V22 Q22 18 0 32 Q-22 18 -48 22 Z" fill={colors.white} />
            <path d="M0 -22 V32" />
            <g stroke="none">
              <Label x={-24} y={-4} text="100" size={21} /><Label x={-24} y={14} text="BÀI" size={15} />
              <g opacity={frame >= answersAt ? 1 : 0.15}><Label x={24} y={-3} text="ĐÁP" size={17} fill={red} /><Label x={24} y={15} text="ÁN" size={17} fill={red} /></g>
            </g>
          </g>
          {/* sums, with their answers, drift from the book to the parrot */}
          {reading && Array.from({ length: 4 }, (_, i) => {
            const t = ((frame + i * 18) % 72) / 72;
            const [q, a] = [["2 + 3", "5"], ["7 + 1", "8"], ["9 + 5", "14"], ["12 + 8", "20"]][i]!;
            const known = frame >= answersAt;
            return <Sum key={i} x={128 + t * 142} y={232 - Math.sin(t * Math.PI) * 74 - t * 60} text={known ? `${q} = ${a}` : q!} w={known ? 104 : 74} s={Math.sin(Math.min(1, t * 1.25) * Math.PI) * 0.98} tilt={Math.sin(frame * 0.1 + i) * 6} fill={known ? "#FEF08A" : colors.white} />;
          })}
          <Parrot x={302} y={254} s={1.75} flip frame={frame} squawk={squawk} />
          <Sign x={96} y={146} w={166} h={44} text="KÈM ĐÁP ÁN" size={22} fill={gold} scale={reading ? pop(answersAt) : 0} />
          {now && <Speech x={98} y={166} w={168} lines={[now.q]} fill={colors.white} scale={pop(now.ask)} tail={-6} size={30} />}
          {now && frame >= now.say && <Speech x={300} y={88} w={104} lines={[now.a]} fill={green} scale={pop(now.say)} tail={-4} size={46} />}
          {rounds.map((r, i) => <Mark key={i} ok x={190 + i * 38} y={300} s={pop(r.say + 6) * 1.05} />)}
        </Panel>
      </Stage>
      <Boom name="pop" at={answersAt} />
      {rounds.map((r, i) => <Boom key={i} name="tick" at={r.ask} />)}
      {rounds.map((r, i) => <Boom key={i} name="ding" at={r.say} />)}
    </>
  );
};

// --- parrot-bet ----------------------------------------------------------------

const Street = ({ frame, shift = 0, night = false, lit = () => false }: { frame: number; shift?: number; night?: boolean; lit?: (house: number) => boolean }) => {
  const step = 104;
  const first = Math.floor(shift / step);
  return (
    <>
      {night ? (
        <>
          <circle cx={330} cy={44} r={21} fill="#FEF9C3" stroke={ink} strokeWidth={2.4} />
          {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={noise(i, 1) * PW} cy={8 + noise(i, 2) * 80} r={1.4 + Math.abs(Math.sin(frame * 0.08 + i))} fill={colors.white} />)}
        </>
      ) : (
        <Sky frame={frame} width={PW} speed={0.5} rows={[{ y: 30, s: 0.8, from: 300 }, { y: 58, s: 0.55, from: 120 }]} />
      )}
      {Array.from({ length: 6 }, (_, k) => {
        const i = first + k;
        const top = 108 + noise(i, 3) * 38;
        const on = lit(i);
        return (
          <g key={i} transform={`translate(${i * step - shift - 6} 0)`} stroke={ink} strokeWidth={2.4}>
            <rect y={top} width={step} height={290 - top} fill={(night ? ["#4C1D95", "#1E3A8A", "#831843", "#134E4A"] : ["#FECACA", "#FEF08A", "#BBF7D0", "#DDD6FE"])[((i % 4) + 4) % 4]} />
            <path d={`M-3 ${top} H${step + 3}`} strokeWidth={7} strokeLinecap="round" />
            {[0, 1].map((c) => (
              <g key={c}>
                <rect x={17 + c * 42} y={top + 20} width={28} height={34} fill={night ? (on ? gold : "#0F172A") : "#E0F2FE"} />
                {on && c === i % 2 && <g transform={`translate(${31 + c * 42} ${top + 42}) scale(.8)`}><Head look={i + 3} mood="shock" /></g>}
              </g>
            ))}
            <rect x={34} y={218} width={36} height={72} fill={night ? "#1F2937" : wood} />
          </g>
        );
      })}
    </>
  );
};

const Road = ({ y, shift, night = false }: { y: number; shift: number; night?: boolean }) => (
  <>
    <rect x={-5} y={y} width={410} height={120} fill={night ? "#334155" : "#94A3B8"} stroke={ink} strokeWidth={2.6} />
    <rect x={-5} y={y} width={410} height={12} fill={night ? "#64748B" : "#E2E8F0"} stroke={ink} strokeWidth={2.2} />
    {Array.from({ length: 7 }, (_, i) => <rect key={i} x={((((i * 72 - shift) % 504) + 504) % 504) - 60} y={y + 52} width={38} height={6} rx={2} fill={colors.white} />)}
  </>
);

const Score = ({ x, y, name, value, fill, scale }: { x: number; y: number; name: string; value: string; fill: string; scale: number }) =>
  scale > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x={-68} y={-34} width={148} height={80} rx={10} fill={ink} />
      <rect x={-74} y={-40} width={148} height={80} rx={10} fill={fill} stroke={ink} strokeWidth={3} />
      <Label x={0} y={-15} text={name} size={21} />
      <Label x={0} y={25} text={value} size={value.length > 6 ? 31 : 35} />
    </g>
  ) : null;

export const ParrotBet = ({ shot, unit, cue }: Props<"parrot-bet">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const crownAt = at(shot.crown_at);
  const bikeAt = at(shot.bike_at);
  const rivalAt = at(shot.rival_at);
  const scoreAt = at(shot.score_at);
  const roll = over(frame, bikeAt - 12, 22);
  const walk = over(frame, rivalAt - 8, 22);
  const cheer = frame >= crownAt;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="parrot-bet" x={0} y={0} w={PW} h={PH} fill="#BAE6FD">
          <Street frame={frame} />
          <Road y={282} shift={0} />
          <Person x={92} y={326} s={2.7} look="an" mood="glad" raise={cheer ? 0.5 + 0.3 * Math.abs(Math.sin(frame * 0.2)) : 0.2} />
          <Parrot x={128} y={232} s={1.12} frame={frame} squawk={cheer ? Math.max(0, Math.sin(frame * 0.25)) * 0.7 : 0} crown={pop(crownAt)} />
          {roll > 0 && (
            <g>
              <Bike x={-50 + roll * 262} y={332} s={2.05} color={red} spin={roll < 1 ? roll * 900 : 0} />
            </g>
          )}
          {walk > 0 && <Person x={440 - walk * 114} y={326} s={2.7} look="dung" mood="calm" raise={frame >= scoreAt ? 0.3 : 0.1} step={walk < 1 ? frame * 0.5 : 0} />}
          <Tag x={210} y={252} w={118} h={32} text="THẮNG LẤY!" size={17} fill={gold} scale={pop(bikeAt + 12)} tilt={Math.sin(frame * 0.12) * 3} />
          <Sign x={124} y={62} w={200} h={54} text="THẦN ĐỒNG!" size={28} scale={frame < rivalAt ? pop(crownAt + 4) : 0} />
          <Score x={92} y={64} name="CON VẸT" value="100/100" fill={green} scale={pop(rivalAt + 6)} />
          <Score x={306} y={64} name="DŨNG" value="80/100" fill={colors.sky} scale={pop(scoreAt)} />
        </Panel>
      </Stage>
      <Boom name="ding" at={crownAt} />
      <Boom name="whoosh" at={bikeAt < NEVER ? bikeAt - 10 : NEVER} volume={0.3} />
      <Boom name="pop" at={rivalAt < NEVER ? rivalAt + 6 : NEVER} />
      <Boom name="pop" at={scoreAt} />
    </>
  );
};

// --- parrot-exam ---------------------------------------------------------------

const Desk = ({ x, y, label, fill }: { x: number; y: number; label: string; fill: string }) => (
  <g stroke={ink} strokeWidth={2.8} strokeLinejoin="round">
    <path d={`M${x - 48} ${y + 10} V${y + 74} M${x + 48} ${y + 10} V${y + 74}`} strokeWidth={8} />
    <rect x={x - 62} y={y} width={124} height={14} rx={4} fill={wood} />
    <rect x={x - 46} y={y + 14} width={92} height={30} fill={fill} />
    <g stroke="none"><Label x={x} y={y + 36} text={label} size={19} /></g>
  </g>
);

export const ParrotExam = ({ shot, unit, cue }: Props<"parrot-exam">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const tableAt = at(shot.table_at);
  const rivalAt = at(shot.rival_at);
  const rounds = [
    { ask: at(shot.first_at), say: at(shot.first_answer_at), q: "2 + 4 = ?", a: "5!" },
    { ask: at(shot.second_at), say: at(shot.second_answer_at), q: "7 + 2 = ?", a: "8!" },
  ];
  const now = rounds.filter((r) => frame >= r.ask).pop();
  const said = now && frame >= now.say;
  const table = pop(tableAt - 6);
  const squawk = said ? Math.max(frame >= tableAt ? 0.5 * Math.abs(Math.sin(frame * 0.3)) : 0.1, 1 - (frame - now.say) / 26) : now && frame > now.ask + 20 ? 0.35 * Math.abs(Math.sin(frame * 0.4)) : 0;
  const wrong = said ? Math.max(0, 1 - (frame - now.say) / 12) : 0;
  // Dũng's slips are spread over the ten, not bunched at the end.
  const slips = new Set([3, 7, 1, 9, 5, 0, 8, 2, 6, 4].slice(0, 10 - shot.rival));
  return (
    <>
      <Stage unit={unit}>
        <Panel id="parrot-exam" x={0} y={0} w={PW} h={PH} fill="#FDE68A">
          <Floor y={248} />
          {/* the board */}
          <g stroke={ink} strokeWidth={3}>
            <rect x={112} y={16} width={270} height={112} rx={6} fill={wood} />
            <rect x={122} y={26} width={250} height={92} fill="#166534" />
          </g>
          <Tag x={247} y={16} w={92} h={24} text="ĐỀ MỚI" size={16} fill={colors.main} scale={table > 0.01 ? 0 : pop(4)} />
          {now && <g transform={`translate(${Math.sin(frame * 2.4) * wrong * 5} 0)`}><Label x={247} y={90} text={now.q} size={46} fill={colors.white} /></g>}
          <Person x={58} y={212} s={2.45} look="binh" mood={said ? "shock" : "calm"} raise={now && !said ? 0.62 : 0.2} />
          {/* the two at their desks */}
          <Parrot x={120} y={284} s={1.45} frame={frame} squawk={squawk} />
          <Person x={308} y={312} s={2.05} look="dung" mood={frame >= rivalAt ? "glad" : said && wrong > 0 ? "shock" : "calm"} raise={frame >= rivalAt ? 0.7 : 0.05} />
          <Desk x={120} y={282} label="VẸT" fill={green} />
          <Desk x={308} y={282} label="DŨNG" fill={colors.sky} />
          {said && frame < tableAt - 6 && <Speech x={220} y={204} w={104} lines={[now.a]} fill={colors.white} scale={pop(now.say) * 1.05} tail={-36} size={50} />}
          {said && frame < tableAt - 6 && <Mark ok={false} x={342} y={72} s={pop(now.say + 9) * 1.9} />}
          {/* the marks */}
          {table > 0.01 && (
            <g transform={`translate(197 78) scale(${table})`}>
              <rect x={-179} y={-63} width={370} height={138} rx={10} fill={ink} />
              <rect x={-185} y={-69} width={370} height={138} rx={10} fill={colors.white} stroke={ink} strokeWidth={3} />
              <path d="M-185 0 H185" stroke={ink} strokeWidth={2.6} />
              {[{ name: "VẸT", from: tableAt, y: -34, ok: () => false, score: 0 }, { name: "DŨNG", from: rivalAt, y: 35, ok: (i: number) => !slips.has(i), score: shot.rival }].map((row) => (
                <g key={row.name}>
                  <Label x={-174} y={row.y + 7} text={row.name} size={20} anchor="start" />
                  {Array.from({ length: 10 }, (_, i) => {
                    const cx = -98 + i * 21.5;
                    return (
                      <g key={i}>
                        <rect x={cx - 9} y={row.y - 14} width={18} height={28} rx={4} fill="#F1F5F9" stroke={ink} strokeWidth={1.8} />
                        <Mark ok={row.ok(i)} x={cx} y={row.y} s={0.5 * pop(row.from + i * 2.5)} />
                      </g>
                    );
                  })}
                  {pop(row.from + 26) > 0.01 && <g transform={`translate(150 ${row.y}) scale(${pop(row.from + 26)})`}><rect x={-30} y={-19} width={60} height={38} rx={7} fill={row.score ? green : pink} stroke={ink} strokeWidth={2.4} /><Label x={0} y={8} text={`${row.score}/10`} size={21} /></g>}
                </g>
              ))}
            </g>
          )}
        </Panel>
      </Stage>
      {rounds.map((r, i) => <Boom key={i} name="tick" at={r.ask} />)}
      {rounds.map((r, i) => <Boom key={i} name="thud" at={r.say < NEVER ? r.say + 9 : NEVER} volume={0.6} />)}
      {tableAt < NEVER && [0, 8, 16, 24].map((d) => <Boom key={d} name="tick" at={tableAt + d} />)}
      <Boom name="stamp" at={tableAt < NEVER ? tableAt + 26 : NEVER} />
      <Boom name="ding" at={rivalAt < NEVER ? rivalAt + 26 : NEVER} />
    </>
  );
};

// --- parrot-ride ---------------------------------------------------------------

export const ParrotRide = ({ unit }: Props<"parrot-ride">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const shift = frame * 7;
  const away = Math.max(0, frame - 34) * 1.7;
  const rider: ReactNode = (
    <g>
      <path d="M-6 -19 L4 -13 L6 -7" fill="none" strokeWidth={5} stroke="#1E3A8A" />
      <path d="M-13 -19 Q-13 -38 -4 -40 Q5 -38 3 -19 Z" fill={colors.sky} />
      <path d="M-3 -35 L10 -30" strokeWidth={5} stroke={ink} />
      <g transform="translate(-3 -51)"><Head look="dung" mood="glad" /></g>
    </g>
  );
  return (
    <>
      <Stage unit={unit}>
        <Panel id="parrot-ride" x={0} y={0} w={PW} h={PH} fill="#BAE6FD">
          <Street frame={frame} shift={shift} />
          <Road y={282} shift={shift * 1.3} />
          {Array.from({ length: 5 }, (_, i) => {
            const t = ((frame + i * 5) % 25) / 25;
            return <circle key={i} cx={208 + away - t * 70} cy={318 - t * 14} r={4 + t * 12} fill={colors.white} stroke={ink} strokeWidth={2} opacity={1 - t} />;
          })}
          <Bike x={266 + away} y={330 - Math.abs(Math.sin(frame * 0.5)) * 3} s={2.15} color={red} spin={frame * 24} angle={-3} rider={rider} />
          <Person x={92 - away * 0.4} y={334} s={2.6} look="an" mood="shock" raise={0.75 + 0.15 * Math.sin(frame * 0.7)} step={frame * 0.7} />
          <Speech x={112} y={176} w={174} lines={["XE CỦA TÔI!"]} fill={colors.white} scale={pop(7)} tail={-20} size={24} />
          <Sign x={268} y={48} w={184} h={50} text="VỀ TAY DŨNG" size={22} scale={pop(4)} fill={gold} />
        </Panel>
      </Stage>
      <Boom name="whoosh" at={2} />
      <Boom name="pop" at={7} />
    </>
  );
};

// --- parrot-brain --------------------------------------------------------------

const Apple = ({ x, y, s = 1, n }: { x: number; y: number; s?: number; n?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={ink} strokeWidth={2.4} strokeLinejoin="round">
    <path d="M0 -12 Q2 -19 6 -21" fill="none" />
    <path d="M0 -11 Q-15 -16 -16 0 Q-14 16 0 14 Q14 16 16 0 Q15 -16 0 -11 Z" fill={red} />
    <path d="M4 -17 Q14 -24 17 -15 Q9 -10 4 -17 Z" fill={green} strokeWidth={1.8} />
    {n !== undefined && <g stroke="none"><Label x={0} y={8} text={`${n}`} size={21} fill={colors.white} /></g>}
  </g>
);

export const ParrotBrain = ({ shot, unit, cue }: Props<"parrot-brain">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const cardAt = at(shot.card_at);
  const changedAt = at(shot.changed_at);
  const wrongAt = at(shot.wrong_at);
  const rivalAt = at(shot.rival_at);
  const countAt = at(shot.count_at);
  const w = 188;
  const changed = frame >= changedAt;
  const found = pop(cardAt);
  const awake = over(frame, rivalAt - 4, 10);
  const join = over(frame, countAt - 16, 14);
  const counted = Math.max(0, Math.min(6, Math.floor((frame - countAt) / 4) + 1));
  const done = frame >= countAt + 24;
  const open = frame >= cardAt ? 0.5 + 0.5 * Math.sin(frame * 0.3) : 0;
  const pile = [[0, 0], [1, 0], [0, 1], [1, 1], [2, 0], [2, 1]] as const;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="parrot-brain-a" x={0} y={0} w={w} h={PH} fill={frame >= wrongAt ? "#FECACA" : "#ECFCCB"}>
          {/* the head, cut open */}
          <g stroke={ink} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" transform={`rotate(${Math.sin(frame * 0.1) * 1.4} 86 330)`}>
            <path d="M34 122 Q12 92 30 74 Q46 86 56 106 Q56 74 84 68 Q92 92 80 112 Z" fill={red} />
            <path d="M-20 360 V210 Q-16 106 78 104 Q158 108 160 200 V360 Z" fill={leaf} />
            <path d={`M130 ${292 + open * 12} Q176 ${306 + open * 12} 178 ${280 + open * 6} L132 272 Z`} fill="#C2410C" />
            <path d="M132 214 Q206 216 190 294 Q168 270 128 272 Z" fill={colors.orange} />
            <circle cx={134} cy={196} r={21} fill={colors.white} strokeWidth={3} />
            <circle cx={139 + Math.sin(frame * 0.09) * 3} cy={196} r={8} fill={ink} stroke="none" />
            <rect x={6} y={138} width={106} height={156} rx={14} fill="#FEF3C7" />
          </g>
          {["2 + … → 5", "7 + … → 8", "9 + … → 14"].map((text, i) => {
            const hit = i === 0 ? found : 0;
            return (
              <g key={text} transform={`translate(${59 + Math.sin(frame * 0.1 + i) * 1.2} ${168 + i * 48}) scale(${1 + 0.13 * hit})`}>
                <rect x={-47} y={-19} width={94} height={38} rx={5} fill={hit > 0.1 ? gold : colors.white} stroke={ink} strokeWidth={2.4} />
                <Label x={0} y={6} text={text} size={i === 2 ? 14.5 : 16} />
              </g>
            );
          })}
          <g transform={`translate(94 40) scale(${pop(4) * (1 + (changed ? 0.12 * Math.max(0, 1 - (frame - changedAt) / 14) : 0))})`}>
            <rect x={-78} y={-27} width={156} height={54} rx={8} fill={colors.white} stroke={ink} strokeWidth={3} />
            <Label x={-34} y={11} text="2 +" size={32} />
            <Label x={14} y={11} text={changed ? "4" : "3"} size={32} fill={changed ? red : ink} />
            <Label x={50} y={11} text="=?" size={28} />
          </g>
          <Speech x={150} y={160} w={62} lines={["5!"]} fill={colors.white} scale={frame < changedAt || frame >= wrongAt - 8 ? pop(frame < changedAt ? cardAt + 6 : wrongAt - 8) : 0} tail={14} size={34} />
          <Mark ok={false} x={64} y={104} s={pop(wrongAt) * 2} />
          <Tag x={94} y={324} w={164} h={34} text="HỌC THUỘC" size={22} fill={colors.main} scale={pop(cardAt + 3)} />
        </Panel>
        <Panel id="parrot-brain-b" x={200} y={0} w={w} h={PH} fill={done ? "#D9F99D" : "#E0F2FE"}>
          <rect x={-5} y={292} width={210} height={70} fill="#E2E8F0" stroke={ink} strokeWidth={2.6} />
          <Person x={94} y={324} s={2.3} look="dung" mood={done ? "glad" : "calm"} raise={done ? 0.75 : 0.35 + 0.15 * Math.sin(frame * 0.2)} />
          <g transform="translate(94 40)">
            <rect x={-78} y={-27} width={156} height={54} rx={8} fill={colors.white} stroke={ink} strokeWidth={3} />
            <Label x={0} y={11} text={done ? "2 + 4 = 6" : "2 + 4 = ?"} size={29} />
          </g>
          {pile.map(([c, r], i) => {
            const mine = i < 2;
            const x0 = mine ? 30 : 112 + ((i - 2) % 2) * 40;
            const y0 = mine ? 104 + i * 42 : 104 + Math.floor((i - 2) / 2) * 42;
            const x = x0 + (52 + c * 42 - x0) * join;
            const y = y0 + (104 + r * 42 - y0) * join;
            const n = i + 1;
            const hop = counted === n && !done ? 7 : 0;
            return <Apple key={i} x={x} y={y - hop + Math.sin(frame * 0.15 + i) * 1.2} s={1.12} n={counted >= n && frame >= countAt ? n : undefined} />;
          })}
          {join < 0.2 && <Label x={70} y={134} text="+" size={34} />}
          <Mark ok x={164} y={196} s={pop(countAt + 24) * 1.5} />
          <Tag x={94} y={324} w={164} h={34} text="HIỂU CÁCH CỘNG" size={17} fill={green} scale={pop(countAt + 2)} />
          {awake < 1 && <rect width={w} height={PH} fill="#475569" opacity={0.78 * (1 - awake)} />}
          {awake < 1 && <g opacity={1 - awake}><Label x={94} y={190} text="?" size={90} fill={colors.white} /></g>}
        </Panel>
      </Stage>
      <Boom name="pop" at={cardAt} />
      <Boom name="tick" at={changedAt} volume={0.6} />
      <Boom name="thud" at={wrongAt} volume={0.6} />
      {countAt < NEVER && [0, 4, 8, 12, 16, 20].map((d) => <Boom key={d} name="tick" at={countAt + d} />)}
      <Boom name="ding" at={countAt < NEVER ? countAt + 24 : NEVER} />
    </>
  );
};

// --- parrot-robot --------------------------------------------------------------

// A robot at its desk, feet on (x, y), about 118 tall; `bird` grows a beak,
// a crest and wings on it.
const Robot = ({ x, y, s = 1, frame, mood = "calm", bird = 0, chew = 0 }: { x: number; y: number; s?: number; frame: number; mood?: "calm" | "glad" | "sick"; bird?: number; chew?: number }) => {
  const shiver = mood === "sick" ? Math.sin(frame * 1.7) * 1.6 : 0;
  const flap = bird > 0 ? Math.sin(frame * 0.6) * 24 : 0;
  return (
    <g transform={`translate(${x + shiver} ${y}) scale(${s})`} stroke={ink} strokeWidth={2.6} strokeLinejoin="round" strokeLinecap="round">
      <rect x={-20} y={-12} width={14} height={12} rx={3} fill="#64748B" />
      <rect x={6} y={-12} width={14} height={12} rx={3} fill="#64748B" />
      {bird > 0.01 && [-1, 1].map((d) => (
        <g key={d} transform={`translate(${d * 24} -44) scale(${d * bird} ${bird}) rotate(${-24 + flap})`}>
          <path d="M0 -8 Q30 -26 44 -10 Q38 -4 34 2 Q30 4 25 8 Q18 12 0 14 Z" fill={leaf} />
        </g>
      ))}
      {bird < 0.5 && [-1, 1].map((d) => <path key={d} d={`M${d * 24} -44 L${d * 38} ${-32 + Math.sin(frame * 0.2 + d) * 4}`} strokeWidth={7} />)}
      <rect x={-26} y={-54} width={52} height={44} rx={8} fill="#CBD5E1" />
      <circle cx={-10} cy={-32} r={5} fill={mood === "sick" ? red : green} strokeWidth={2} />
      <path d="M2 -38 H16 M2 -30 H16 M2 -22 H12" strokeWidth={2.2} />
      {bird > 0.01 ? (
        <path transform={`translate(0 -106) scale(${bird})`} d="M-10 6 Q-28 -10 -20 -22 Q-8 -14 -3 -2 Q-5 -24 8 -28 Q13 -12 8 6 Z" fill={red} />
      ) : (
        <><path d="M0 -102 V-116" /><circle cy={-119} r={5} fill={mood === "sick" ? red : gold} strokeWidth={2} /></>
      )}
      <rect x={-34} y={-104} width={68} height={48} rx={11} fill={bird > 0.5 ? leaf : colors.sky} />
      {[-14, 14].map((ex) => (
        <g key={ex}>
          <circle cx={ex} cy={-85} r={8} fill={colors.white} strokeWidth={2} />
          {mood === "sick" ? <path d={`M${ex - 4} -89 L${ex + 4} -81 M${ex + 4} -89 L${ex - 4} -81`} strokeWidth={2.4} /> : <circle cx={ex + 1} cy={-85} r={3.4} fill={ink} stroke="none" />}
        </g>
      ))}
      {bird < 0.5 && <rect x={-12} y={-70} width={24} height={4 + chew * 7} rx={2} fill="#7F1D1D" strokeWidth={2} />}
      {bird > 0.01 && (
        <g transform={`translate(0 -76) scale(${bird})`}>
          <path d={`M-9 8 Q0 ${20 + Math.abs(Math.sin(frame * 0.4)) * 8} 9 8 Z`} fill="#C2410C" />
          <path d="M-13 -4 Q0 -12 13 -4 Q12 8 0 18 Q-12 8 -13 -4 Z" fill={colors.orange} />
        </g>
      )}
    </g>
  );
};

const Bar = ({ x, value, second, fill }: { x: number; value: number; second: string; fill: string }) => (
  <g transform={`translate(${x} 0)`}>
    <rect x={-24} y={110} width={48} height={156} rx={9} fill={colors.white} stroke={ink} strokeWidth={3} />
    <rect x={-20} y={114 + 148 * (1 - value)} width={40} height={148 * value} rx={6} fill={fill} />
    <Label x={0} y={104} text={`${Math.round(value * 100)}`} size={24} />
    <Label x={0} y={290} text="DỮ LIỆU" size={16} />
    <Label x={0} y={312} text={second} size={20} />
  </g>
);

export const ParrotRobot = ({ shot, unit, cue }: Props<"parrot-robot">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const oldAt = at(shot.old_at);
  const newAt = at(shot.new_at);
  const nameAt = at(shot.name_at);
  const beakAt = at(shot.beak_at);
  const old = 0.99 * over(frame, oldAt, 40);
  const fresh = 0.12 * over(frame, newAt + 6, 16) + (frame > newAt + 22 ? 0.02 * Math.sin(frame * 0.5) : 0);
  const sick = frame >= newAt && frame < beakAt;
  const bird = pop(beakAt);
  const eating = frame < beakAt - 10;
  const every = 13;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="parrot-robot" x={0} y={0} w={PW} h={PH} fill={bird > 0.1 ? "#FEF9C3" : sick ? "#FECACA" : "#DDD6FE"}>
          <Rays x={118} y={200} frame={frame} fill={bird > 0.1 ? colors.main : sick ? pink : "#C4B5FD"} />
          <Floor y={272} fill="#E2E8F0" stripe="#CBD5E1" />
          <Bar x={272} value={old} second="CŨ" fill={green} />
          <Bar x={350} value={Math.max(0, fresh)} second="MỚI" fill={red} />
          <Robot x={118} y={324} s={1.62} frame={frame} mood={sick ? "sick" : "calm"} bird={bird} chew={eating ? Math.abs(Math.sin((frame / every) * Math.PI)) : 0} />
          {/* cards flying into its mouth: yellow ones it has seen, blue ones it has not */}
          {eating && [0, 1, 2].map((k) => {
            const n = Math.floor(frame / every) - k;
            if (n < 0) return null;
            const t = (frame - n * every) / (every * 2.4);
            if (t > 1) return null;
            const isNew = n * every >= newAt - 14;
            return isNew ? (
              // bounces off
              <Sum key={n} x={t < 0.5 ? -30 + t * 250 : 95 - (t - 0.5) * 220} y={150 + (t < 0.5 ? t * 100 : 50 + (t - 0.5) * 240)} text="? ? ?" fill={colors.sky} s={0.95} tilt={t * 300} />
            ) : (
              <Sum key={n} x={-30 + t * 146} y={130 + t * 82 - Math.sin(t * Math.PI) * 30} text={SUMS[n % SUMS.length]!} w={SUMS[n % SUMS.length]!.length * 12 + 22} fill="#FEF08A" s={1.05 - t * 0.65} tilt={-16 + t * 30} />
            );
          })}
          {sick && Array.from({ length: 5 }, (_, i) => {
            const t = ((frame + i * 8) % 40) / 40;
            return <circle key={i} cx={118 + (i - 2) * 16 + Math.sin(frame * 0.1 + i) * 6} cy={132 - t * 70} r={6 + t * 12} fill="#94A3B8" stroke={ink} strokeWidth={2} opacity={1 - t} />;
          })}
          <Feathers x={118} y={200} since={frame - beakAt} count={12} />
          <Sign x={197} y={46} w={290} h={62} text="OVERFITTING" size={36} fill={colors.white} scale={bird > 0 ? 0 : pop(nameAt)} />
          <Sign x={242} y={42} w={246} h={62} text="HỌC VẸT!" size={44} fill={gold} scale={bird} tilt={-3} />
        </Panel>
      </Stage>
      {oldAt < NEVER && [0, 13, 26, 39].map((d) => <Boom key={d} name="pop" at={oldAt + d} volume={0.3} />)}
      <Boom name="boing" at={newAt} volume={0.35} />
      <Boom name="ding" at={nameAt} />
    </>
  );
};

// --- parrot-vault --------------------------------------------------------------

export const ParrotVault = ({ shot, unit, cue }: Props<"parrot-vault">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const hideAt = at(shot.hide_at);
  const askAt = at(shot.ask_at);
  const knowAt = at(shot.know_at);
  const shut = over(frame, hideAt + 34, 8) * (1 - over(frame, askAt - 14, 8));
  const ask = over(frame, askAt - 4, 14);
  const sweat = frame >= askAt + 8;
  const door = 1 - 1.65 * (1 - shut); // 1 closed, -0.65 swung open
  return (
    <>
      <Stage unit={unit}>
        <Panel id="parrot-vault" x={0} y={0} w={PW} h={PH} fill={sweat ? "#FED7AA" : "#CFFAFE"}>
          {Array.from({ length: 24 }, (_, i) => <circle key={i} cx={20 + (i % 8) * 51} cy={26 + Math.floor(i / 8) * 62 + Math.sin(frame * 0.07 + i) * 3} r={5} fill={sweat ? "#FDBA74" : "#A5F3FC"} />)}
          <Floor y={272} fill="#E2E8F0" stripe="#CBD5E1" />
          {/* the robot and what it may study */}
          <Robot x={78} y={318} s={1.32} frame={frame} mood={sweat ? "sick" : "calm"} chew={sweat ? 0.8 : 0.2} />
          {sweat && [0, 1, 2, 3].map((i) => {
            const t = ((frame + i * 6) % 24) / 24;
            const d = i % 2 ? 1 : -1;
            return <path key={i} transform={`translate(${78 + d * (48 + t * 26)} ${186 + (i > 1 ? 26 : 0) + t * 24}) rotate(${d * -30})`} d="M0 -9 Q7 2 0 7 Q-7 2 0 -9 Z" fill="#38BDF8" stroke={ink} strokeWidth={1.8} opacity={1 - t} />;
          })}
          <Sum x={42} y={308} text="2 + 3" fill="#FEF08A" tilt={-6 + Math.sin(frame * 0.2) * 3} s={0.95} />
          <Sum x={104} y={316} text="7 + 1" fill="#FEF08A" tilt={5 + Math.sin(frame * 0.17) * 3} s={0.95} />
          {/* the safe */}
          <g transform="translate(326 318)" stroke={ink} strokeWidth={3.2} strokeLinejoin="round">
            <rect x={-54} y={-8} width={16} height={12} fill={ink} /><rect x={38} y={-8} width={16} height={12} fill={ink} />
            <rect x={-60} y={-126} width={120} height={120} rx={9} fill="#64748B" />
            <rect x={-46} y={-112} width={92} height={92} rx={5} fill="#0F172A" />
            {frame >= hideAt + 24 && [0, 1, 2].map((i) => (i === 2 && ask > 0 ? null : <Sum key={i} x={-14 + i * 12} y={-54 - i * 8} text="?" w={40} fill={colors.sky} tilt={i * 9 - 9} />))}
            <g transform={`translate(46 0) scale(${door} 1)`}>
              <rect x={-92} y={-112} width={92} height={92} rx={5} fill="#94A3B8" />
              {shut > 0.5 && <g transform={`translate(-46 -66) rotate(${over(frame, hideAt + 42, 16) * 300})`}><circle r={22} fill={gold} /><path d="M0 -22 V22 M-22 0 H22" /><circle r={7} fill={colors.white} /></g>}
            </g>
          </g>
          <Person x={212} y={318} s={2.5} look="binh" mood={frame >= knowAt ? "glad" : "calm"} raise={ask > 0.5 ? 0.8 : frame >= hideAt - 6 && shut < 0.5 ? 0.5 : 0.15} />
          {/* three cards go into the safe */}
          {frame >= hideAt - 4 && frame < hideAt + 34 && [0, 1, 2].map((i) => {
            const t = over(frame, hideAt + i * 7, 18);
            return t < 1 ? <Sum key={i} x={120 + t * 200} y={250 - Math.sin(t * Math.PI) * 100 + t * 6} text="?" w={40} s={1.2} fill={colors.sky} tilt={t * 360} /> : null;
          })}
          <Tag x={326} y={172} w={118} h={30} text="CHƯA THẤY" size={18} fill={colors.main} scale={frame < askAt ? pop(hideAt + 42) : 0} />
          {ask > 0 && <Sum x={326 - ask * 129} y={250 - ask * 142} text="2 + 4 = ?" w={118} s={0.6 + ask * 0.95} fill={colors.sky} tilt={(1 - ask) * 30 + Math.sin(frame * 0.15) * 2} />}
          <Speech x={60} y={136} w={78} lines={["5…?"]} fill={colors.white} scale={pop(askAt + 16)} tail={10} size={31} />
          <Sign x={197} y={38} w={230} h={52} text="LỘ LIỀN!" size={34} fill={pink} scale={pop(knowAt)} />
        </Panel>
      </Stage>
      {hideAt < NEVER && [0, 7, 14].map((d) => <Boom key={d} name="pop" at={hideAt + d} />)}
      <Boom name="thud" at={hideAt < NEVER ? hideAt + 40 : NEVER} volume={0.6} />
      <Boom name="whoosh" at={askAt < NEVER ? askAt - 4 : NEVER} volume={0.3} />
      <Boom name="stamp" at={knowAt} />
    </>
  );
};

// --- parrot-walk ---------------------------------------------------------------

export const ParrotWalk = ({ shot, unit, cue }: Props<"parrot-walk">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const cryAt = at(shot.cry_at);
  const echoAt = at(shot.echo_at);
  const shift = frame * 1.9;
  const echo = frame - echoAt;
  const every = 24;
  const squawk = echo >= 0 ? Math.max(0, Math.sin(((echo % every) / every) * Math.PI)) : 0;
  const cage = { x: 262, y: 300 };
  const swing = Math.sin(frame * 0.16) * 4;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="parrot-walk" x={0} y={0} w={PW} h={PH} fill="#1E1B4B">
          <Street frame={frame} shift={shift} night lit={(i) => echo > 4 + ((i * 7) % 22)} />
          <Road y={286} shift={shift} night />
          <Person x={150} y={336} s={2.8} look="an" mood={echo >= 0 ? "shock" : "sad"} raise={echo >= 0 ? 0.35 : 0.06} step={frame * 0.2} />
          {echo < 0 && [0, 1].map((i) => {
            const t = ((frame + i * 12) % 24) / 24;
            return <path key={i} transform={`translate(${i ? 164 : 136} ${216 + t * 44})`} d="M0 -8 Q6 2 0 6 Q-6 2 0 -8 Z" fill="#38BDF8" stroke={ink} strokeWidth={1.8} opacity={1 - t} />;
          })}
          {/* the cage in his hand */}
          <path d={`M186 276 L${cage.x} 206`} stroke={ink} strokeWidth={9} strokeLinecap="round" />
          <path d={`M186 276 L${cage.x} 206`} stroke={wood} strokeWidth={4.4} strokeLinecap="round" />
          <g transform={`translate(${cage.x} 206) rotate(${swing + squawk * Math.sin(frame * 1.4) * 4})`} stroke={ink} strokeWidth={2.8} strokeLinejoin="round">
            <path d="M0 0 V10" strokeWidth={4} />
            <path d="M-42 110 V48 Q-42 10 0 10 Q42 10 42 48 V110 Z" fill="#FEF9C3" fillOpacity={0.25} />
            <Parrot x={-4} y={104} s={0.94} frame={frame} squawk={squawk * 0.45} />
            {[-28, -14, 0, 14, 28].map((bx) => <path key={bx} d={`M${bx} ${12 + Math.abs(bx) * 0.45} V108`} stroke={gold} strokeWidth={2.4} />)}
            <rect x={-46} y={104} width={92} height={13} rx={4} fill={gold} />
          </g>
          <Speech x={112} y={162} w={186} lines={["MẤT XE RỒI!"]} fill={colors.white} scale={echo < 0 ? pop(cryAt) : 0} tail={34} size={25} />
          {echo >= 0 && [0, 1, 2].map((i) => {
            // three shouts in turn, each bigger than the last
            const start = echoAt + i * every;
            const s = pop(start);
            return s > 0.01 ? <Speech key={i} x={[250, 118, 197][i]!} y={[182, 118, 66][i]!} w={[196, 186, 268][i]!} lines={["MẤT XE RỒI!"]} fill={[green, colors.main, red][i]!} color={i === 2 ? colors.white : ink} scale={s * (1 + 0.03 * Math.sin(frame * 0.5 + i))} tail={[14, 60, 66][i]!} size={[26, 25, 36][i]!} /> : null;
          })}
        </Panel>
      </Stage>
      <Boom name="pop" at={cryAt} />
      {echoAt < NEVER && [0, 1, 2].map((i) => <Boom key={i} name="boing" at={echoAt + i * every} volume={0.35} />)}
    </>
  );
};
