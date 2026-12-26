// Chị Bình's egg farm (schema.ts "egg-scan", "egg-fry", "egg-lid", "egg-tray",
// "egg-sneak", "egg-robot", "hen-inside"): the accuracy paradox told with an egg
// scanner that is right 99.9 % of the time, because all there is inside is a
// hen asleep on the "good egg" button. Rotten eggs are rare, so she is nearly
// always right and finds none; a real scanner scores less and finds them.
import type { ReactNode } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Hen } from "../Hen";
import { colors } from "../theme";
import { Label, Panel, Sky, Speech, Stage, Tag } from "./Cadets";
import { noise, Person, usePopAt } from "./Insurance";
import { type Props, Sfx } from "./Shot";

const ink = colors.ink;
const red = "#EF4444";
const green = "#4ADE80";
const lime = "#A3E635";
const rot = "#A8B545";
const shell = "#FFEFD5";
const wood = "#D6A06A";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const smooth = (t: number) => t * t * (3 - 2 * t);
const NEVER = 1e9;
const PW = 394;
const PH = 346;

const useAt = (cue: Props<"egg-scan">["cue"]) => (phrase?: string) => cue(phrase) ?? NEVER;
const Boom = ({ name, at, volume = 0.45 }: { name: string; at: number; volume?: number }) => (at < NEVER ? <Sfx name={name} delay={at} volume={volume} /> : null);

// --- things on the farm ------------------------------------------------------

// Wavy lines of stench rising from (x, y).
const Stink = ({ x, y, frame, s = 1 }: { x: number; y: number; frame: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" strokeLinecap="round">
    {[-9, 0, 9].map((dx, i) => {
      const w = Math.sin(frame * 0.2 + i * 2) * 3;
      const d = `M${dx} 0 q${5 + w} -6 0 -12 q${-5 - w} -6 0 -12`;
      return (
        <g key={dx}>
          <path d={d} stroke={ink} strokeWidth={5.4} />
          <path d={d} stroke={lime} strokeWidth={3} />
        </g>
      );
    })}
  </g>
);

// An egg standing on (x, y), 30 tall at scale 1.
const Egg = ({ x, y, s = 1, bad = false, tilt = 0, frame, children }: { x: number; y: number; s?: number; bad?: boolean; tilt?: number; frame: number; children?: ReactNode }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
    {bad && <Stink x={0} y={-33} frame={frame} s={0.8} />}
    <path d="M0 -30 C8 -30 12 -18 12 -11 C12 -4 7 0 0 0 C-7 0 -12 -4 -12 -11 C-12 -18 -8 -30 0 -30 Z" fill={bad ? rot : shell} stroke={ink} strokeWidth={2.2} />
    {bad ? <path d="M-9 -19 L-4 -15 L-6 -11 L0 -8" fill="none" stroke={ink} strokeWidth={1.5} /> : <path d="M-6 -20 Q-5 -24 -2 -25" fill="none" stroke={colors.white} strokeWidth={2.6} strokeLinecap="round" />}
    {children}
  </g>
);

// The verdict stuck on an egg: a green tick.
const Tick = ({ y = -11, s = 1 }: { y?: number; s?: number }) =>
  s > 0.01 ? (
    <g transform={`translate(0 ${y}) scale(${s})`}>
      <circle r={8} fill={green} stroke={ink} strokeWidth={1.8} />
      <path d="M-4 0 L-1 3.4 L4.4 -3.6" fill="none" stroke={ink} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ) : null;

// A conveyor belt across the panel, its top at y; `move` is how far it has run.
const Belt = ({ y, move }: { y: number; move: number }) => (
  <g stroke={ink} strokeWidth={2.4}>
    {[40, 197, 354].map((x) => <rect key={x} x={x - 6} y={y + 16} width={12} height={60} fill="#94A3B8" />)}
    <rect x={-6} y={y} width={408} height={20} fill="#475569" />
    {Array.from({ length: 14 }, (_, i) => {
      const x = -20 + ((((i * 32 + move) % 448) + 448) % 448);
      return <line key={i} x1={x} x2={x - 5} y1={y + 1} y2={y + 19} stroke="#CBD5E1" strokeWidth={2} />;
    })}
  </g>
);

const Chick = ({ x, y, s = 1, frame, flip = false }: { x: number; y: number; s?: number; frame: number; flip?: boolean }) => {
  const hop = Math.abs(Math.sin(frame * 0.17 + x)) * 5;
  return (
    <g transform={`translate(${x} ${y - hop}) scale(${flip ? -s : s} ${s})`} stroke={ink} strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round">
      <path d="M-3 0 L-3 5 M3 0 L3 5" stroke="#EA580C" strokeWidth={2.2} />
      <ellipse cy={-6} rx={9} ry={7.5} fill={colors.main} />
      <circle cx={6} cy={-14} r={6} fill={colors.main} />
      <path d="M11 -15 L17 -13 L11 -11 Z" fill={colors.orange} />
      <circle cx={7.5} cy={-15} r={1.2} fill={ink} />
      <path d={`M-4 -8 Q-10 ${-6 - Math.sin(frame * 0.5) * 3} -4 -4`} fill={colors.main} />
    </g>
  );
};

// The farmyard: sky, hills, a red barn, a fence, grass, chicks.
const Yard = ({ frame }: { frame: number }) => (
  <>
    <Sky frame={frame} width={PW} speed={0.4} rows={[{ y: 46, s: 0.7, from: 320 }, { y: 88, s: 0.5, from: 120 }]} />
    <path d="M-5 206 Q90 158 200 196 T400 180 L400 360 L-5 360 Z" fill="#BBF7D0" stroke={ink} strokeWidth={2.2} />
    <g stroke={ink} strokeWidth={2.4} strokeLinejoin="round">
      <rect x={12} y={140} width={76} height={86} fill="#DC2626" />
      <path d="M4 142 L22 110 L78 110 L96 142 Z" fill="#7F1D1D" />
      <rect x={32} y={176} width={36} height={50} fill={colors.white} />
      <path d="M32 176 L68 226 M68 176 L32 226" fill="none" />
    </g>
    <rect x={-5} y={222} width={410} height={140} fill="#86EFAC" stroke={ink} strokeWidth={2.4} />
    {Array.from({ length: 12 }, (_, i) => (
      <rect key={i} x={104 + i * 27} y={196} width={9} height={32} fill={colors.white} stroke={ink} strokeWidth={1.6} />
    ))}
    <rect x={100} y={204} width={310} height={7} fill={colors.white} stroke={ink} strokeWidth={1.6} />
  </>
);

const Confetti = ({ frame, at }: { frame: number; at: number }) => (
  <>
    {frame >= at && Array.from({ length: 26 }, (_, i) => {
      const y = -14 + ((frame - at) * (2.6 + noise(i, 6) * 2) + noise(i, 7) * 120 - 100);
      const x = noise(i, 5) * PW;
      return y > -14 && y < PH + 10 ? <rect key={i} x={x} y={y} width={7} height={10} rx={1.5} fill={[red, colors.main, colors.sky, green, colors.orange][i % 5]} stroke={ink} strokeWidth={1.2} transform={`rotate(${(frame * 7 + i * 40) % 360} ${x + 3} ${y + 5})`} /> : null;
    })}
  </>
);

// The scanner from outside, its foot at (x, y): a tunnel for the belt, a dark
// window with a sweeping beam and a lamp that lights with each verdict.
const Scanner = ({ x, y, frame, lit, lines }: { x: number; y: number; frame: number; lit: number; lines: string[] }) => (
  <g transform={`translate(${x} ${y})`} stroke={ink} strokeWidth={2.8} strokeLinejoin="round">
    {lit > 0 && <circle cy={-166} r={26} fill={green} stroke="none" opacity={0.5 * lit} />}
    <path d="M-15 -152 L-13 -168 Q0 -186 13 -168 L15 -152 Z" fill={lit > 0.3 ? green : "#D1FAE5"} />
    <rect x={-62} y={-146} width={136} height={146} rx={12} fill={ink} />
    <rect x={-68} y={-152} width={136} height={146} rx={12} fill={colors.sky} />
    <rect x={-54} y={-92} width={108} height={30} rx={6} fill="#1E293B" />
    <rect x={-46 + ((Math.sin(frame * 0.12) + 1) / 2) * 80} y={-88} width={12} height={22} rx={3} fill="#22D3EE" stroke="none" />
    <path d="M-36 -6 L-36 -34 Q-36 -48 -22 -48 L22 -48 Q36 -48 36 -34 L36 -6 Z" fill="#0F172A" />
    <g stroke="none">
      {lines.map((text, i) => <Label key={i} x={0} y={-114 + (i - (lines.length - 1) / 2) * 20 + (lines.length > 1 ? 1 : 0)} text={text} size={lines.length > 1 ? 18 : 19} />)}
    </g>
  </g>
);

// --- egg-scan ----------------------------------------------------------------

const BELT = 268;

// A board with a count on it.
const Board = ({ x, y, title, value, fill, scale }: { x: number; y: number; title: string; value: string; fill: string; scale: number }) =>
  scale > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x={-46} y={-32} width={100} height={72} rx={9} fill={ink} />
      <rect x={-51} y={-37} width={100} height={72} rx={9} fill={fill} stroke={ink} strokeWidth={2.6} />
      <Label x={-1} y={-17} text={title} size={14} />
      <Label x={-1} y={24} text={value} size={38} />
    </g>
  ) : null;

export const EggScan = ({ shot, unit, cue }: Props<"egg-scan">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const rateAt = at(shot.rate_at);
  const countAt = at(shot.count_at);
  const rightAt = at(shot.right_at);
  const wrongAt = at(shot.wrong_at);
  const speed = shot.fast ? 4.6 : 2.6;
  const every = shot.fast ? 9 : 17; // frames between eggs
  // Egg k is under the lamp at base + k * every; the rotten one is k = 0.
  const base = wrongAt < NEVER ? wrongAt + 8 : 0;
  const first = Math.floor((frame - base - 60) / every) - 1;
  const eggs = Array.from({ length: Math.ceil(180 / every) + 2 }, (_, i) => first + i)
    .map((k) => ({ k, x: 197 + (frame - base - k * every) * speed }))
    .filter((e) => e.x > -20 && e.x < PW + 20);
  const beat = (((frame - base) % every) + every) % every;
  const lit = interpolate(beat, [0, every * 0.7], [1, 0], clamp);
  const right = Math.round(shot.right * interpolate(frame, [countAt, rightAt + 14], [0, 1], clamp));
  const bad = wrongAt < NEVER;
  const passed = frame >= base && bad;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="egg-yard" x={0} y={0} w={PW} h={PH} fill="#BAE6FD">
          <Yard frame={frame} />
          <Person x={330} y={262} s={1.5} look="binh" mood={passed ? "shock" : "glad"} raise={passed ? 0.1 : 0.4 + 0.4 * Math.abs(Math.sin(frame * 0.13))} />
          <Belt y={BELT} move={frame * speed} />
          {eggs.map(({ k, x }) => (
            <Egg key={k} x={x} y={BELT + 2} frame={frame} bad={bad && k === 0} s={bad && k === 0 ? 1.25 : 1}>{x > 197 && <Tick />}</Egg>
          ))}
          <Scanner x={197} y={BELT + 5} frame={frame} lit={lit} lines={["MÁY SOI", "TRỨNG"]} />
          <Chick x={64} y={328} frame={frame} s={1.2} />
          <Chick x={142} y={334} frame={frame + 9} />
          <Chick x={318} y={330} frame={frame + 21} s={1.15} flip />
          <Tag x={197} y={38} w={214} h={48} text={`ĐÚNG ${shot.rate}`} size={29} fill={colors.main} scale={pop(rateAt)} tilt={-3 + Math.sin(frame * 0.12) * 1.5} />
          <Board x={62} y={52} title="PHÁN ĐÚNG" value={`${right}`} fill={green} scale={pop(countAt)} />
          <Board x={334} y={52} title="PHÁN SAI" value={passed ? "1" : "0"} fill={passed ? "#FCA5A5" : colors.white} scale={pop(countAt + 4) * (1 + 0.25 * Math.max(0, 1 - Math.abs(frame - base - 4) / 8))} />
        </Panel>
      </Stage>
      <Boom name="stamp" at={rateAt} />
      <Boom name="pop" at={countAt} />
      <Boom name="thud" at={bad ? base : NEVER} />
    </>
  );
};

// --- egg-fry -----------------------------------------------------------------

export const EggFry = ({ shot, unit, cue }: Props<"egg-fry">) => {
  const frame = useCurrentFrame();
  const at = useAt(cue);
  const crackAt = at(shot.crack_at);
  const runAt = at(shot.run_at);
  const open = interpolate(frame, [crackAt, crackAt + 8], [0, 1], clamp);
  const fall = interpolate(frame, [crackAt + 3, crackAt + 12], [0, 1], { ...clamp, easing: (t) => t * t });
  const cloud = interpolate(frame, [crackAt + 12, crackAt + 34], [0, 1], { ...clamp, easing: smooth });
  const dash = Math.max(0, frame - runAt - 5);
  const cookX = 262 + dash * 4.2;
  const lift = 1 - interpolate(frame, [crackAt + 10, crackAt + 18], [0, 1], clamp);
  const smell = cloud > 0.2;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="kitchen" x={0} y={0} w={PW} h={PH} fill="#FEF3C7">
          {/* tiles, a window with the morning sun, a shelf */}
          {Array.from({ length: 9 }, (_, i) => <line key={i} x1={i * 48} x2={i * 48} y1={0} y2={250} stroke="#FDE68A" strokeWidth={3} />)}
          {Array.from({ length: 5 }, (_, i) => <line key={i} x1={0} x2={PW} y1={i * 48 + 10} y2={i * 48 + 10} stroke="#FDE68A" strokeWidth={3} />)}
          <g stroke={ink} strokeWidth={2.6}>
            <rect x={26} y={24} width={104} height={86} fill="#BAE6FD" />
            <g transform={`translate(98 58) rotate(${frame * 0.8})`}>
              {[0, 45, 90, 135].map((a) => <line key={a} x1={-23} x2={23} transform={`rotate(${a})`} stroke={colors.orange} strokeWidth={4} />)}
              <circle r={14} fill={colors.main} />
            </g>
            <path d="M78 24 V110 M26 67 H130" />
            <rect x={262} y={62} width={110} height={9} fill={wood} />
            <rect x={274} y={34} width={22} height={28} rx={4} fill={red} />
            <rect x={304} y={40} width={18} height={22} rx={3} fill={colors.sky} />
            <path d="M334 62 V44 Q346 32 358 44 V62 Z" fill="#A7F3D0" />
          </g>
          <rect x={-5} y={250} width={410} height={110} fill="#FDBA74" stroke={ink} strokeWidth={2.6} />
          {/* the cook, behind the counter's end, then off and away */}
          <Person x={cookX} y={328} s={2.7} look={4} mood={smell ? "shock" : "glad"} step={dash ? frame * 0.9 : 0} raise={dash ? 0.5 : 0.12} color={colors.orange} />
          {frame >= runAt && (
            <g transform={`translate(${cookX} ${209})`} stroke={ink} strokeWidth={2.4} strokeLinecap="round">
              <path d="M26 30 Q34 12 6 5" fill="none" strokeWidth={13} />
              <path d="M26 30 Q34 12 6 5" fill="none" stroke={colors.orange} strokeWidth={8.5} />
              <circle cx={1} cy={5} r={8} fill="#FCD9B8" />
            </g>
          )}
          {/* stove and pan */}
          <g stroke={ink} strokeWidth={2.8} strokeLinejoin="round">
            <rect x={36} y={262} width={150} height={100} rx={6} fill="#E2E8F0" />
            <rect x={56} y={292} width={110} height={60} rx={6} fill="#334155" />
            {[70, 90, 110, 130, 150].map((x, i) => <path key={x} d={`M${x - 7} 262 Q${x} ${244 - Math.abs(Math.sin(frame * 0.4 + i)) * 9} ${x + 7} 262 Z`} fill={i % 2 ? colors.orange : colors.main} strokeWidth={1.8} />)}
            <path d="M160 240 L216 232" strokeWidth={9} strokeLinecap="round" />
            <path d="M46 234 L174 234 L164 252 L56 252 Z" fill="#1F2937" />
            <ellipse cx={110} cy={234} rx={64} ry={9} fill="#475569" />
          </g>
          {fall >= 1 && <ellipse cx={110} cy={233} rx={36 + Math.sin(frame * 0.5) * 2} ry={6} fill="#D9F99D" stroke={ink} strokeWidth={1.8} />}
          {frame >= crackAt + 3 && <ellipse cx={110} cy={186 + 44 * fall} rx={11} ry={fall < 1 ? 11 : 7} fill="#4D7C0F" stroke={ink} strokeWidth={2} />}
          {/* the egg over the pan, in two halves once cracked */}
          {lift > 0 && (
            <g opacity={lift} transform={`translate(110 ${168 - (open ? 0 : Math.abs(Math.sin(frame * 0.2)) * 7)}) scale(1.7)`} stroke={ink} strokeWidth={2} strokeLinejoin="round">
              <g transform={`translate(${-10 * open} 0) rotate(${-38 * open})`}>
                <path d="M0 -16 C-8 -16 -12 -4 -12 2 C-12 9 -7 14 0 14 L-3 8 L2 3 L-3 -3 L2 -9 Z" fill={shell} />
              </g>
              <g transform={`translate(${10 * open} 0) rotate(${38 * open})`}>
                <path d="M0 -16 C8 -16 12 -4 12 2 C12 9 7 14 0 14 L-3 8 L2 3 L-3 -3 L2 -9 Z" fill={shell} />
              </g>
            </g>
          )}
          {/* the stench */}
          {cloud > 0 && Array.from({ length: 11 }, (_, i) => {
            const a = noise(i, 1) * Math.PI * 2;
            const r = 78 * cloud * (0.35 + noise(i, 2) * 0.75);
            return <circle key={i} cx={112 + Math.cos(a) * r * 1.15 + Math.sin(frame * 0.08 + i) * 5} cy={158 + Math.sin(a) * r * 0.8 + Math.cos(frame * 0.07 + i) * 5} r={(16 + noise(i, 3) * 15) * cloud} fill={i % 2 ? lime : "#BEF264"} stroke={ink} strokeWidth={2.2} />;
          })}
          {cloud > 0.4 && [70, 112, 156].map((x, i) => <Stink key={x} x={x} y={150 - (i % 2) * 24} frame={frame + i * 9} s={1.3} />)}
          {cloud > 0.6 && [0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${112 + Math.cos(frame * 0.13 + i * 2.1) * 86} ${130 + Math.sin(frame * 0.19 + i * 2.1) * 44})`}>
              <ellipse cx={-3} cy={-4} rx={4} ry={2.4} fill={colors.white} stroke={ink} strokeWidth={1} />
              <ellipse cx={3} cy={-4} rx={4} ry={2.4} fill={colors.white} stroke={ink} strokeWidth={1} />
              <ellipse rx={4.4} ry={3.2} fill={ink} />
            </g>
          ))}
          <Speech x={250 + Math.min(20, dash)} y={152} w={132} lines={["THỐI QUÁ!"]} fill={colors.white} scale={usePopAt()(crackAt + 24)} tail={14} size={23} />
        </Panel>
      </Stage>
      <Boom name="tick" at={crackAt} volume={0.6} />
      <Boom name="thud" at={crackAt + 12} />
      <Boom name="whoosh" at={runAt + 4} />
    </>
  );
};

// --- egg-lid -----------------------------------------------------------------

const BOX = { x: 92, y: 58, w: 262, h: 194 };

export const EggLid = ({ shot, unit, cue }: Props<"egg-lid">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const openAt = at(shot.open_at);
  const cameraAt = at(shot.camera_at);
  const chipAt = at(shot.chip_at);
  const henAt = at(shot.hen_at);
  const allAt = at(shot.all_at);
  const badAt = at(shot.bad_at);
  const fly = Math.max(0, frame - openAt - 6);
  const lamp = interpolate(frame, [henAt - 2, henAt + 5], [0, 1], clamp);
  const gone = interpolate(frame, [henAt - 8, henAt], [1, 0], clamp);
  const every = 19;
  const speed = 2.7;
  const base = badAt < NEVER ? badAt : 0;
  const mid = BOX.x + BOX.w / 2;
  const first = Math.floor((frame - base - 90) / every) - 1;
  const eggs = Array.from({ length: 20 }, (_, i) => first + i).map((k) => ({ k, x: mid + (frame - base - k * every) * speed })).filter((e) => e.x > -20 && e.x < PW + 20);
  const beat = (((frame - base) % every) + every) % every;
  const press = beat < 6 ? 1 : 0;
  const missing = (x: number, text: string, crossAt: number, icon: ReactNode) => {
    const cross = interpolate(frame, [crossAt + 2, crossAt + 10], [0, 1], clamp);
    return (
      <g transform={`translate(${x} 142) scale(${0.9 + 0.1 * pop(crossAt)})`} opacity={frame > openAt + 6 ? gone : 0} stroke="#94A3B8" strokeWidth={2.6} strokeDasharray="7 5" fill="none">
        <rect x={-48} y={-44} width={96} height={88} rx={10} />
        {icon}
        <g stroke="none"><Label x={0} y={34} text={text} size={17} fill="#CBD5E1" /></g>
        {cross > 0 && <path d={`M-42 -38 L${-42 + 84 * Math.min(1, cross * 2)} ${-38 + 76 * Math.min(1, cross * 2)} ${cross > 0.5 ? `M42 -38 L${42 - 84 * (cross * 2 - 1)} ${-38 + 76 * (cross * 2 - 1)}` : ""}`} stroke={red} strokeWidth={8} strokeDasharray="none" strokeLinecap="round" />}
      </g>
    );
  };
  return (
    <>
      <Stage unit={unit}>
        <Panel id="egg-inside" x={0} y={0} w={PW} h={PH} fill="#FED7AA">
          {/* the barn's planks */}
          {Array.from({ length: 10 }, (_, i) => <line key={i} x1={i * 44} x2={i * 44} y1={0} y2={300} stroke="#FDBA74" strokeWidth={4} />)}
          <rect x={-5} y={296} width={410} height={60} fill={wood} stroke={ink} strokeWidth={2.4} />
          <Belt y={286} move={frame * speed} />
          {eggs.map(({ k, x }) => {
            const bad = badAt < NEVER && k === 0;
            return <Egg key={k} x={x} y={288} frame={frame} bad={bad} s={bad ? 1.15 : 0.95}>{x > mid && <Tick />}</Egg>;
          })}
          {/* the box: dark inside until the bulb comes on */}
          <g stroke={ink} strokeWidth={3} strokeLinejoin="round">
            <path d={`M${mid - 16} ${BOX.y - 4} L${mid - 13} ${BOX.y - 22} Q${mid} ${BOX.y - 40} ${mid + 13} ${BOX.y - 22} L${mid + 16} ${BOX.y - 4} Z`} fill={press && frame > henAt ? green : "#D1FAE5"} />
            <rect x={BOX.x + 7} y={BOX.y + 7} width={BOX.w} height={BOX.h} rx={12} fill={ink} />
            <rect x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} rx={12} fill={colors.sky} />
            <rect x={BOX.x + 14} y={BOX.y + 14} width={BOX.w - 28} height={BOX.h - 28} rx={6} fill="#1E293B" />
            {lamp > 0 && <rect x={BOX.x + 14} y={BOX.y + 14} width={BOX.w - 28} height={BOX.h - 28} rx={6} fill="#FEF9C3" opacity={lamp} />}
          </g>
          <g fill="none" stroke={lamp > 0.5 ? "#A8A29E" : "#64748B"} strokeWidth={1.6}>
            <path d={`M${BOX.x + 14} ${BOX.y + 54} Q${BOX.x + 34} ${BOX.y + 34} ${BOX.x + 54} ${BOX.y + 14} M${BOX.x + 14} ${BOX.y + 38} Q${BOX.x + 26} ${BOX.y + 26} ${BOX.x + 38} ${BOX.y + 14} M${BOX.x + 14} ${BOX.y + 14} L${BOX.x + 42} ${BOX.y + 42}`} />
          </g>
          {missing(mid - 58, "CAMERA", cameraAt, <><rect x={-20} y={-26} width={40} height={28} rx={5} /><circle cy={-12} r={9} /></>)}
          {missing(mid + 58, "CHIP", chipAt, <><rect x={-15} y={-27} width={30} height={30} rx={3} /><path d="M-15 -19 H-23 M-15 -5 H-23 M15 -19 H23 M15 -5 H23" /></>)}
          {frame >= henAt - 1 && (
            <g>
              {/* bulb, button and hen */}
              <line x1={mid + 88} x2={mid + 88} y1={BOX.y + 14} y2={BOX.y + 32} stroke={ink} strokeWidth={3} />
              <circle cx={mid + 88} cy={BOX.y + 42} r={24} fill={colors.main} opacity={0.35 + 0.1 * Math.sin(frame * 0.3)} />
              <circle cx={mid + 88} cy={BOX.y + 42} r={11} fill={colors.main} stroke={ink} strokeWidth={2.4} />
              <g stroke={ink} strokeWidth={2.8}>
                <rect x={mid - 82} y={214} width={164} height={24} rx={5} fill="#CBD5E1" />
                <rect x={mid - 70} y={188 + press * 4} width={140} height={32} rx={13} fill="#22C55E" />
                <g stroke="none"><Label x={mid} y={211 + press * 4} text="TRỨNG TỐT" size={19} fill={colors.white} /></g>
              </g>
              <Hen x={mid} y={190 + press * 4} s={1.55 * pop(henAt)} frame={frame} />
            </g>
          )}
          {/* every egg gets the same word */}
          {frame >= allAt && <Tag x={mid + 118} y={BOX.y - 24} w={88} h={34} text="TỐT!" size={22} fill={green} scale={0.75 + 0.35 * (1 - beat / every)} tilt={6} />}
          {/* An with a screwdriver, beside the machine */}
          <Person x={46} y={326} s={2.1} look="an" mood={frame >= henAt ? "shock" : "calm"} raise={frame >= henAt ? 0.75 : 0.35} />
          {frame < openAt + 4 && (
            <g transform={`translate(104 ${258 + Math.sin(frame * 0.8) * 1.5}) rotate(${-20 + Math.sin(frame * 0.8) * 16})`} stroke={ink} strokeWidth={2.2}>
              <rect x={-18} y={-5} width={22} height={10} rx={4} fill={red} />
              <rect x={4} y={-2} width={24} height={4} fill="#CBD5E1" />
            </g>
          )}
          {/* the front plate, screwed on, then flung away */}
          {fly < 30 && (
            <g transform={`translate(${mid + fly * 9} ${BOX.y + BOX.h / 2 - fly * 5 + fly * fly * 0.32}) rotate(${fly * 7 + (frame < openAt + 6 ? Math.sin(frame * 1.1) * 0.7 : 0)})`} stroke={ink} strokeWidth={2.8}>
              <rect x={-BOX.w / 2 + 5} y={-BOX.h / 2 + 5} width={BOX.w - 10} height={BOX.h - 10} rx={9} fill="#38BDF8" />
              {[-1, 1].flatMap((a) => [-1, 1].map((b) => (
                <g key={`${a}${b}`} transform={`translate(${a * (BOX.w / 2 - 19)} ${b * (BOX.h / 2 - 19)}) rotate(${frame * 14})`} strokeWidth={2}>
                  <circle r={6.5} fill="#E2E8F0" />
                  <line x1={-4} x2={4} />
                </g>
              )))}
              <g stroke="none">
                <Label x={0} y={-24} text="MÁY SOI TRỨNG" size={25} />
                <Label x={0} y={34} text="99,9%" size={52} fill={colors.white} />
              </g>
            </g>
          )}
        </Panel>
      </Stage>
      <Boom name="whoosh" at={openAt + 5} volume={0.5} />
      <Boom name="thud" at={cameraAt + 4} />
      <Boom name="thud" at={chipAt + 4} />
      <Boom name="pop" at={henAt} volume={0.6} />
    </>
  );
};

// --- egg-tray ----------------------------------------------------------------

export const EggTray = ({ shot, durationInFrames, unit, cue }: Props<"egg-tray">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const goodAt = at(shot.good_at);
  const missAt = at(shot.miss_at);
  const nameAt = at(shot.name_at);
  const cols = 40;
  const rows = Math.ceil(shot.total / cols);
  const cw = 366 / cols;
  const ch = 216 / rows;
  const bad = 14 * cols + 27;
  const wave = interpolate(frame, [goodAt, goodAt + 48], [-2, cols + rows * 0.5 + 2], clamp);
  const count = Math.min(shot.total - 1, Math.round((shot.total - 1) * interpolate(frame, [goodAt + 2, goodAt + 46], [0, 1], clamp)));
  const dim = interpolate(frame, [missAt - 4, missAt + 8], [0, 0.62], clamp);
  const bx = 14 + ((bad % cols) + 0.5) * cw;
  const by = 114 + (Math.floor(bad / cols) + 0.5) * ch;
  const glass = pop(missAt);
  // The magnifier hunts over the tray before it settles.
  const settle = interpolate(frame, [missAt, missAt + 16], [0, 1], { ...clamp, easing: smooth });
  const gx = 80 + (bx - 40 - 80) * settle + Math.sin(frame * 0.09) * 2;
  const gy = 250 + (by - 6 - 250) * settle + Math.cos(frame * 0.11) * 2;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="egg-tray" x={0} y={0} w={PW} h={PH} fill="#FDE68A">
          <rect x={7} y={106} width={380} height={232} rx={8} fill={wood} stroke={ink} strokeWidth={2.6} />
          {Array.from({ length: shot.total }, (_, i) => {
            const c = i % cols;
            const r = Math.floor(i / cols);
            const land = interpolate(frame, [r * 0.8 + noise(i) * 5, r * 0.8 + noise(i) * 5 + 8], [0, 1], clamp);
            if (land <= 0) return null;
            const d = wave - c - r * 0.5;
            const lift = d > 0 && d < 5 ? Math.sin((d / 5) * Math.PI) * 4 : 0;
            return (
              <ellipse key={i} cx={14 + (c + 0.5) * cw} cy={114 + (r + 0.5) * ch - (1 - land) * 60 - lift + Math.sin(frame * 0.1 + c * 0.5 + r) * 0.4} rx={3.5} ry={4.1} fill={i === bad && frame >= missAt ? rot : d > 0 ? green : shell} stroke={ink} strokeWidth={0.9} opacity={land} />
            );
          })}
          {/* the hen on her button, above the tray */}
          <g stroke={ink} strokeWidth={2.6}>
            <rect x={252} y={76} width={112} height={26} rx={12} fill="#22C55E" />
            <g stroke="none"><Label x={308} y={96} text="TỐT" size={19} fill={colors.white} /></g>
          </g>
          <Hen x={310} y={78} s={1.05} frame={frame} />
          <Tag x={132} y={36} w={196} h={42} text={`ĐÚNG ${count}`} size={27} fill={green} scale={pop(goodAt)} />
          <Tag x={132} y={82} w={150} h={36} text="SAI 1" size={23} fill="#FCA5A5" scale={pop(missAt + 4)} tilt={-2} />
          {dim > 0 && <rect x={7} y={106} width={380} height={232} rx={8} fill={ink} opacity={dim} />}
          {glass > 0.01 && (
            <g transform={`translate(${gx} ${gy}) scale(${glass})`} stroke={ink}>
              <path d="M44 44 L82 78" strokeWidth={17} strokeLinecap="round" />
              <path d="M46 46 L80 76" stroke={red} strokeWidth={10} strokeLinecap="round" />
              <circle r={62} fill="#FEF9C3" strokeWidth={8} />
              <circle r={62} fill="none" stroke={colors.main} strokeWidth={3} />
              <Egg x={0} y={46} s={2.1} bad frame={frame} tilt={Math.sin(frame * 0.2) * 5} />
            </g>
          )}
          <Tag x={gx - 4} y={gy + 82} w={186} h={36} text="TRỨNG THỐI" size={25} fill={lime} scale={pop(nameAt)} tilt={-3} />
        </Panel>
      </Stage>
      {[0, 12, 24, 36].map((d) => <Boom key={d} name="tick" at={goodAt < NEVER ? goodAt + d : NEVER} />)}
      <Boom name="whoosh" at={missAt} />
      <Boom name="stamp" at={nameAt < durationInFrames ? nameAt : NEVER} />
    </>
  );
};

// --- egg-sneak ---------------------------------------------------------------

// A rotten egg in sunglasses, on tiptoe, facing right.
const Sneak = ({ x, y, frame, s = 1.2, walk = true }: { x: number; y: number; frame: number; s?: number; walk?: boolean }) => {
  const step = walk ? Math.sin(frame * 0.35) * 5 : 0;
  return (
    <g>
      <path d={`M${x - 5} ${y - 10} L${x - 5 + step} ${y} M${x + 5} ${y - 10} L${x + 5 - step} ${y}`} stroke={ink} strokeWidth={4} strokeLinecap="round" />
      <Egg x={x} y={y - 8 - Math.abs(step) * 0.6} s={s} bad frame={frame} tilt={walk ? 7 : Math.sin(frame * 0.1) * 5}>
        <path d="M-12 -20 L13 -20 L11 -13 Q7 -11 4 -14 L2 -17 L-1 -17 L-3 -14 Q-7 -11 -10 -14 Z" fill={ink} />
      </Egg>
    </g>
  );
};

export const EggSneak = ({ shot, unit, cue }: Props<"egg-sneak">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const rareAt = at(shot.rare_at);
  const percentAt = at(shot.percent_at);
  const askAt = at(shot.ask_at);
  const weekAt = at(shot.week_at);
  const noneAt = at(shot.none_at);
  const nameAt = at(shot.name_at);
  const cross = interpolate(frame, [percentAt + 4, percentAt + 14], [0, 1], clamp);
  const away = interpolate(frame, [weekAt - 8, weekAt + 6], [0, 1], { ...clamp, easing: smooth });
  const sway = Math.sin(frame * 0.08) * 2;
  const days = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
  // All seven walk past between the week's cue and the verdict.
  const gap = 46;
  const lead = -20 + Math.max(0, frame - weekAt) * 4.3;
  const peek = pop(rareAt);
  return (
    <>
      <Stage unit={unit}>
        <Panel id="barn-night" x={0} y={0} w={PW} h={PH} fill="#312E81">
          {Array.from({ length: 10 }, (_, i) => <line key={i} x1={i * 44 + 10} x2={i * 44 + 10} y1={0} y2={270} stroke="#3730A3" strokeWidth={4} />)}
          {/* a round window with the moon and twinkling stars */}
          <circle cx={350} cy={150} r={30} fill="#1E1B4B" stroke={ink} strokeWidth={3} />
          <circle cx={354} cy={146} r={13} fill={colors.main} />
          {[[334, 136], [340, 166], [366, 164]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={1 + Math.abs(Math.sin(frame * 0.12 + i))} fill={colors.white} />)}
          <rect x={-5} y={270} width={410} height={90} fill="#A16207" stroke={ink} strokeWidth={2.6} />
          {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M${i * 26} ${284 + (i % 3) * 20} l12 -5 M${i * 26 + 8} ${288 + (i % 3) * 20} l10 4`} stroke={colors.main} strokeWidth={2} />)}
          {/* the hen on guard, asleep on her nest */}
          <path d="M126 272 Q134 240 160 246 L236 246 Q262 240 270 272 Z" fill={colors.main} stroke={ink} strokeWidth={2.6} strokeLinejoin="round" />
          <Hen x={198} y={252} s={1.45} frame={frame} />
          {/* two questions: the wrong one and the right one */}
          <g opacity={Math.min(1, pop(percentAt - 10))} transform={`translate(${110 - 260 * away} ${46}) rotate(${sway})`}>
            <line x1={-40} x2={-40} y1={-60} y2={-20} stroke={ink} strokeWidth={3} />
            <line x1={40} x2={40} y1={-60} y2={-20} stroke={ink} strokeWidth={3} />
            <Tag x={0} y={0} w={176} h={52} text="ĐÚNG MẤY %?" size={21} fill={colors.white} scale={pop(percentAt - 10)} />
            {cross > 0 && <line x1={-78} y1={18} x2={-78 + 156 * cross} y2={18 - 36 * cross} stroke={red} strokeWidth={9} strokeLinecap="round" />}
          </g>
          {pop(askAt) > 0.01 && (
            <g transform={`translate(${246 - 49 * away} ${106 - 55 * away}) scale(${pop(askAt) * (1 + 0.03 * Math.sin(frame * 0.25))}) rotate(${-sway})`}>
              <rect x={-128} y={-34} width={264} height={76} rx={10} fill={ink} />
              <rect x={-134} y={-40} width={264} height={76} rx={10} fill={colors.main} stroke={ink} strokeWidth={3} />
              <Label x={-2} y={-9} text="BẮT ĐƯỢC MẤY" size={25} />
              <Label x={-2} y={21} text="QUẢ THỐI?" size={25} />
            </g>
          )}
          {/* one peeks out first; then the whole week walks by */}
          {frame < weekAt && peek > 0.01 && <Sneak x={42} y={384 - 62 * peek} frame={frame} s={1.5} walk={false} />}
          {frame >= weekAt && days.map((day, i) => {
            const x = lead - i * gap;
            return x > -30 && x < PW + 30 ? (
              <g key={day}>
                <Sneak x={x} y={330} frame={frame + i * 5} />
                <Label x={x} y={343} text={day} size={12} fill={colors.white} />
              </g>
            ) : null;
          })}
          {pop(noneAt) > 0.01 && (
            <g transform={`translate(197 ${150}) scale(${1.4 - 0.4 * Math.min(1.1, pop(noneAt))}) rotate(-4)`}>
              <rect x={-106} y={-42} width={224} height={96} rx={14} fill={ink} />
              <rect x={-112} y={-48} width={224} height={96} rx={14} fill="#FCA5A5" stroke={ink} strokeWidth={3.4} />
              <Label x={0} y={26} text="0 / 7" size={72} />
            </g>
          )}
          <Tag x={197} y={236} w={236} h={48} text="RECALL = 0%" size={31} fill={colors.white} scale={pop(nameAt)} tilt={2} />
        </Panel>
      </Stage>
      <Boom name="pop" at={rareAt} />
      <Boom name="thud" at={percentAt + 6} />
      <Boom name="ding" at={askAt} volume={0.4} />
      {weekAt < NEVER && days.map((d, i) => <Boom key={d} name="tick" at={weekAt + 8 + i * 9} volume={0.35} />)}
      <Boom name="stamp" at={nameAt} />
    </>
  );
};

// --- egg-robot ---------------------------------------------------------------

export const EggRobot = ({ shot, unit, cue }: Props<"egg-robot">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const falseAt = at(shot.false_at);
  const rateAt = at(shot.rate_at);
  const catchAt = at(shot.catch_at);
  const every = 15;
  const speed = 3.2;
  const under = 176; // where the claw works
  const base = catchAt;
  // Every other egg is snatched by mistake between the two cues.
  const time = (k: number) => base + k * every;
  const taken = (k: number) => k === 0 || (k % 2 === 0 && time(k) >= falseAt - 4 && time(k) < rateAt + 20);
  const first = Math.floor((frame - base - 90) / every) - 1;
  const eggs = Array.from({ length: 22 }, (_, i) => first + i);
  const count = Math.round(shot.false * interpolate(frame, [falseAt, falseAt + 45], [0, 1], clamp));
  const caught = frame >= catchAt;
  const active = eggs.filter(taken).map((k) => frame - time(k)).find((f) => f > -6 && f < 12);
  const grab = active === undefined ? 0 : interpolate(active, [-6, 0, 12], [0, 1, 0], clamp);
  const look = caught ? 0 : Math.sin(frame * 0.14) * 5;
  const shut = frame % 70 < 4 ? 0.15 : 1;
  const armY = 176 + grab * 52;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="egg-robot" x={0} y={0} w={PW} h={PH} fill="#BAE6FD">
          <Yard frame={frame} />
          <Person x={42} y={262} s={1.45} look="binh" mood={caught ? "glad" : frame >= falseAt ? "shock" : "calm"} raise={caught ? 0.8 : 0.1} step={0} />
          {/* the robot behind the belt */}
          <g stroke={ink} strokeWidth={2.8} strokeLinejoin="round" transform={`translate(${under} ${Math.sin(frame * 0.12) * 1.5 - (caught ? Math.abs(Math.sin(frame * 0.3)) * 5 : 0)})`}>
            <line x1={0} x2={0} y1={74} y2={62} />
            <circle cy={59} r={5} fill={frame % 14 < 7 ? red : colors.main} />
            <rect x={-46} y={74} width={92} height={66} rx={15} fill={colors.white} />
            <circle cy={106} r={24} fill="#0F172A" />
            <ellipse cx={look} cy={107} rx={12} ry={12 * shut} fill={caught ? green : "#22D3EE"} />
            <circle cx={look + 4} cy={103} r={3} fill={colors.white} stroke="none" />
            <rect x={-54} y={144} width={108} height={122} rx={12} fill="#CBD5E1" />
            <rect x={-38} y={160} width={24} height={14} rx={3} fill={colors.orange} />
            <circle cx={26} cy={167} r={7} fill={frame % 20 < 10 ? green : colors.white} />
          </g>
          {caught && <path d={`M${under - 12} 128 L${under - 46} 268 L${under + 46} 268 L${under + 12} 128 Z`} fill={green} opacity={0.3} />}
          <Belt y={BELT} move={frame * speed} />
          {/* the basket for suspects */}
          <g stroke={ink} strokeWidth={2.6} strokeLinejoin="round">
            <path d="M286 196 H384 L374 262 H296 Z" fill={wood} />
            <path d="M292 214 H378 M294 232 H376 M296 248 H374" strokeWidth={1.6} />
          </g>
          {Array.from({ length: Math.min(9, Math.ceil(count / 2.2)) }, (_, i) => <Egg key={i} x={302 + (i % 5) * 16 + (i > 4 ? 8 : 0)} y={202 - (i > 4 ? 14 : 0)} s={0.75} frame={frame} />)}
          <g stroke={ink} strokeWidth={2.6}>
            <rect x={284} y={212} width={102} height={28} rx={5} fill={colors.main} />
            <g stroke="none"><Label x={335} y={232} text="NGHI THỐI" size={16} /></g>
          </g>
          {eggs.map((k) => {
            const f = frame - time(k);
            const bad = k === 0;
            const x = under + f * speed;
            if (!taken(k) || f < 0) return x > -20 && x < PW + 20 ? <Egg key={k} x={x} y={BELT + 2} frame={frame} bad={bad} s={bad ? 1.25 : 1} /> : null;
            // snatched: a mistake arcs into the basket, the rotten one is held up
            if (bad) {
              const up = smooth(Math.min(1, f / 10));
              return <Egg key={k} x={under + 76 * up} y={BELT + 2 - 92 * up} s={1.25 + 0.5 * up} bad frame={frame} tilt={Math.sin(frame * 0.3) * 7} />;
            }
            const t = Math.min(1, f / 14);
            return t < 1 ? <Egg key={k} x={under + (335 - under) * t} y={BELT + 2 - 64 * t - Math.sin(t * Math.PI) * 58} frame={frame} tilt={t * 360} /> : null;
          })}
          {/* the arm and its claw */}
          <g stroke={ink} strokeLinecap="round" strokeLinejoin="round" fill="none">
            {caught ? (
              <>
                <path d={`M${under + 48} 200 L${under + 84} 204 L${under + 76} 172`} strokeWidth={13} />
                <path d={`M${under + 48} 200 L${under + 84} 204 L${under + 76} 172`} stroke={colors.orange} strokeWidth={7.5} />
              </>
            ) : (
              <>
                <path d={`M${under} 186 L${under} ${armY}`} strokeWidth={13} />
                <path d={`M${under} 186 L${under} ${armY}`} stroke={colors.orange} strokeWidth={7.5} />
                <path d={`M${under - 14 + grab * 3} ${armY + 20} Q${under - 18} ${armY + 4} ${under} ${armY + 2} Q${under + 18} ${armY + 4} ${under + 14 - grab * 3} ${armY + 20}`} strokeWidth={5} />
              </>
            )}
          </g>
          <Tag x={328} y={158} w={118} h={32} text={`NHẦM ${count}`} size={21} fill="#FCA5A5" scale={caught ? 0 : pop(falseAt)} tilt={3} />
          {/* the scores: the hen ahead */}
          {pop(rateAt) > 0.01 && (
            <g transform={`translate(0 ${-70 + 70 * Math.min(1, pop(rateAt))})`}>
              <g transform="translate(70 36)">
                <rect x={-60} y={-24} width={120} height={50} rx={9} fill={colors.white} stroke={ink} strokeWidth={2.6} />
                <Hen x={-32} y={16} s={0.55} frame={frame} snore={false} />
                <Label x={22} y={9} text={shot.hen_rate} size={20} />
              </g>
              <g transform="translate(326 36)">
                <rect x={-56} y={-24} width={112} height={50} rx={9} fill={caught ? colors.main : colors.white} stroke={ink} strokeWidth={2.6} />
                <g stroke={ink} strokeWidth={2}>
                  <rect x={-46} y={-10} width={30} height={22} rx={5} fill={colors.white} />
                  <circle cx={-31} cy={1} r={6.5} fill="#22D3EE" />
                </g>
                <Label x={20} y={10} text={shot.rate} size={25} />
              </g>
            </g>
          )}
          <Speech x={300} y={104} w={148} lines={["TÓM ĐƯỢC!"]} fill={green} scale={pop(catchAt + 6)} tail={-34} size={23} />
          <Confetti frame={frame} at={catchAt + 4} />
          <Chick x={70} y={332} frame={frame} s={1.2} />
          <Chick x={318} y={334} frame={frame + 14} flip />
        </Panel>
      </Stage>
      {falseAt < NEVER && [0, 1, 2].map((i) => <Boom key={i} name="pop" at={falseAt + i * 15} volume={0.35} />)}
      <Boom name="stamp" at={rateAt} />
    </>
  );
};

// --- hen-inside --------------------------------------------------------------

export const HenInside = ({ shot, unit, cue }: Props<"hen-inside">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const bragAt = at(shot.brag_at);
  const askAt = at(shot.ask_at);
  const open = interpolate(frame, [askAt + 4, askAt + 14], [0, 1], { ...clamp, easing: smooth });
  const machines = [
    { x: 84, lines: ["DÒ", "LỪA ĐẢO"], fill: colors.orange, start: at(shot.fraud_at) },
    { x: 310, lines: ["TÌM", "BỆNH HIẾM"], fill: "#C4B5FD", start: at(shot.ill_at) },
  ];
  return (
    <>
      <Stage unit={unit}>
        <Panel id="showroom" x={0} y={0} w={PW} h={PH} fill="#E0E7FF">
          {/* spotlights and bunting */}
          {machines.map((m, i) => <path key={m.x} d={`M${m.x} -10 L${m.x - 74 + Math.sin(frame * 0.05 + i) * 10} 290 L${m.x + 74 + Math.sin(frame * 0.05 + i) * 10} 290 Z`} fill={colors.main} opacity={0.35} />)}
          {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${i * 38 - 6} 0 h32 l-16 ${24 + Math.sin(frame * 0.12 + i) * 3} Z`} fill={[red, colors.main, green, colors.sky][i % 4]} stroke={ink} strokeWidth={2} />)}
          <rect x={-5} y={276} width={410} height={80} fill="#818CF8" stroke={ink} strokeWidth={2.6} />
          {machines.map((m, i) => {
            const s = pop(m.start);
            const lit = (frame + i * 9) % 24 < 9;
            return s > 0.01 ? (
              <g key={m.x} transform={`translate(${m.x} 292) scale(${s})`} stroke={ink} strokeWidth={2.8} strokeLinejoin="round">
                <path d="M-14 -166 L-12 -180 Q0 -196 12 -180 L14 -166 Z" fill={lit ? green : "#D1FAE5"} />
                <rect x={-58} y={-160} width={130} height={160} rx={12} fill={ink} />
                <rect x={-64} y={-166} width={130} height={160} rx={12} fill={m.fill} />
                <rect x={-52} y={-108} width={106} height={90} rx={7} fill={open > 0 ? "#FEF9C3" : "#1E293B"} />
                <g stroke="none">
                  <Label x={1} y={-141} text={m.lines[0]!} size={17} />
                  <Label x={1} y={-121} text={m.lines[1]!} size={19} />
                </g>
                {open > 0 && (
                  <>
                    <rect x={-40} y={-42} width={82} height={20} rx={9} fill="#22C55E" />
                    <Hen x={2} y={-40} s={0.98 * pop(askAt + 6)} frame={frame + i * 31} />
                  </>
                )}
                {/* its door, hinged on the outer side */}
                {open < 1 && (
                  <g transform={`translate(${i ? 54 : -52} -108) scale(${1 - open} 1)`}>
                    <rect x={i ? -106 : 0} y={0} width={106} height={90} rx={7} fill="#F8FAFC" />
                    <circle cx={i ? -96 : 96} cy={70} r={5} fill={colors.main} />
                    <g stroke="none"><Label x={i ? -53 : 53} y={52} text="99,9%" size={26} /></g>
                    <rect x={(i ? -100 : 6) + ((frame * 2 + i * 40) % 84)} y={8} width={10} height={6} rx={2} fill={green} stroke="none" />
                  </g>
                )}
              </g>
            ) : null;
          })}
          <Person x={197} y={334} s={2} look="sep" mood={open > 0 ? "shock" : "glad"} raise={frame >= bragAt ? 0.85 : 0.2 + 0.15 * Math.sin(frame * 0.2)} />
          <Speech x={197} y={82} w={250} lines={["MÁY TÔI", "ĐÚNG 99,9%!"]} fill={colors.main} scale={frame >= askAt ? 0 : pop(bragAt)} tail={0} size={26} />
          <Speech x={197} y={82} w={270} lines={["CÓ CON GÀ NÀO", "TRONG ĐÓ KHÔNG?"]} fill={colors.white} scale={pop(askAt)} tail={0} size={25} />
        </Panel>
      </Stage>
      {machines.map((m) => <Boom key={m.x} name="thud" at={m.start} />)}
      <Boom name="pop" at={bragAt} />
      <Boom name="whoosh" at={askAt + 4} />
      <Boom name="boing" at={askAt + 9} volume={0.35} />
    </>
  );
};
