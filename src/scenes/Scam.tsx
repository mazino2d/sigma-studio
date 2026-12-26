// The billion-đồng scam (schema.ts "scam-deal", "shop-door", "night-cam",
// "one-line", "good-crowd", "thief-parade", "siren", "night-market"): the
// accuracy paradox told as a con. An sells the boss a thief detector that only
// ever says "everyone is a good person". Thieves are rare, so it is right
// 99.9 % of the time and catches none, until a real one catches An.
import type { ReactNode } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { colors } from "../theme";
import { Label, Panel, Speech, Stage, Tag } from "./Cadets";
import { noise, Person, usePopAt } from "./Insurance";
import { type Props, Sfx } from "./Shot";

const ink = colors.ink;
const red = "#EF4444";
const green = "#4ADE80";
const gold = "#FACC15";
const paper = "#FFFBEB";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const smooth = (t: number) => t * t * (3 - 2 * t);
const NEVER = 1e9;
const PW = 394;
const PH = 346;
const GOODS = [red, colors.main, "#A7F3D0", colors.sky, "#C4B5FD", colors.orange, "#FBCFE8"];

const useAt = (cue: Props<"scam-deal">["cue"]) => (phrase?: string) => cue(phrase) ?? NEVER;
const Boom = ({ name, at, volume = 0.45 }: { name: string; at: number; volume?: number }) => (at < NEVER ? <Sfx name={name} delay={at} volume={volume} /> : null);

// --- things in the shop ------------------------------------------------------

type Verdict = "good" | "thief" | "idle";

// The detector: an arch people walk through, its foot at (x, y), 166 tall at
// scale 1, with a face on its screen and a lamp for its verdict.
const Arch = ({ x, y, s = 1, frame, verdict = "idle", fill = gold, siren = false, label = "BẮT TRỘM" }: {
  x: number; y: number; s?: number; frame: number; verdict?: Verdict; fill?: string; siren?: boolean; label?: string;
}) => {
  const light = verdict === "good" ? green : verdict === "thief" ? red : siren ? "#FECACA" : "#D1FAE5";
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={ink} strokeWidth={2.8} strokeLinejoin="round">
      {verdict !== "idle" && <circle cy={-172} r={28} fill={light} opacity={0.35 + 0.15 * Math.sin(frame * 0.6)} stroke="none" />}
      <path d="M-14 -160 L-12 -175 Q0 -190 12 -175 L14 -160 Z" fill={light} />
      <rect x={-52} y={-108} width={16} height={108} fill={fill} />
      <rect x={36} y={-108} width={16} height={108} fill={fill} />
      <rect x={-58} y={-154} width={124} height={54} rx={10} fill={ink} />
      <rect x={-63} y={-160} width={126} height={56} rx={10} fill={fill} />
      <rect x={-54} y={-153} width={38} height={42} rx={7} fill="#0F172A" />
      <g stroke={verdict === "thief" ? red : "#67E8F9"} strokeWidth={3.4} strokeLinecap="round" fill="none">
        {verdict === "thief" ? <path d="M-45 -141 L-39 -137 M-25 -141 L-31 -137 M-42 -120 Q-35 -127 -28 -120" /> : <path d="M-43 -140 V-136 M-27 -140 V-136 M-43 -126 Q-35 -118 -27 -126" />}
      </g>
      <g stroke="none"><Label x={23} y={-134} text="MÁY" size={16} /><Label x={23} y={-117} text={label} size={12} /></g>
      {[0, 1, 2, 3].map((i) => <circle key={i} cx={-44} cy={-92 + i * 24} r={3.4} fill={(frame + i * 5) % 24 < 8 ? light : colors.white} strokeWidth={1.6} />)}
      {[0, 1, 2, 3].map((i) => <circle key={i} cx={44} cy={-92 + i * 24} r={3.4} fill={(frame + i * 5) % 24 < 8 ? light : colors.white} strokeWidth={1.6} />)}
    </g>
  );
};

const Fridge = ({ x, y, s = 1, tilt = 0 }: { x: number; y: number; s?: number; tilt?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`} stroke={ink} strokeWidth={2.6} strokeLinejoin="round">
    <rect x={-20} y={-70} width={40} height={70} rx={6} fill="#E0F2FE" />
    <path d="M-20 -46 H20 M12 -62 V-52 M12 -40 V-22" fill="none" strokeLinecap="round" />
    <rect x={-13} y={-62} width={9} height={8} rx={2} fill={red} strokeWidth={1.4} />
  </g>
);

// What a thief may carry over his head.
const Loot = ({ kind, x, y }: { kind: number; x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`} stroke={ink} strokeWidth={2} strokeLinejoin="round">
    {kind === 0 && <g transform="rotate(90) translate(0 17) scale(.55)"><Fridge x={0} y={0} /></g>}
    {kind === 1 && <><rect x={-17} y={-22} width={34} height={22} rx={3} fill="#1E293B" /><path d="M-10 -6 L4 -18" stroke="#67E8F9" /></>}
    {kind === 2 && <><circle cy={-15} r={12} fill={colors.white} /><path d="M0 -15 L8 -20 M0 -15 L-7 -21 M0 -15 L0 -6" strokeWidth={4} stroke={colors.sky} /><circle cy={-15} r={2.4} fill={red} /></>}
    {kind === 3 && <><path d="M-14 0 Q-18 -18 -6 -20 H6 Q18 -18 14 0 Z" fill="#A16207" /><path d="M-6 -20 L-3 -26 H4 L6 -20" fill="#A16207" /></>}
    {kind === 4 && <><ellipse cy={-6} rx={15} ry={8} fill={colors.main} /><circle cx={11} cy={-17} r={7} fill={colors.main} /><path d="M17 -18 L24 -16 L17 -13 Z" fill={colors.orange} /><circle cx={12} cy={-19} r={1.2} fill={ink} /></>}
  </g>
);

// Shelves of goods against the wall; `left` is the share still there.
const Shelves = ({ left = 1, y = 84, rows = 3 }: { left?: number; y?: number; rows?: number }) => {
  const cols = 15;
  return (
    <g stroke={ink} strokeWidth={1.8}>
      {Array.from({ length: rows }, (_, r) => (
        <g key={r}>
          {Array.from({ length: cols }, (_, c) => {
            const k = r * cols + c;
            const h = 18 + noise(k, 2) * 12;
            return noise(k, 9) < left ? <rect key={c} x={14 + c * 24.6} y={y + r * 50 - h} width={17} height={h} rx={k % 3 ? 3 : 7} fill={GOODS[(k * 3 + r) % GOODS.length]} /> : null;
          })}
          <rect x={6} y={y + r * 50} width={382} height={8} fill="#D6A06A" strokeWidth={2.4} />
        </g>
      ))}
    </g>
  );
};

const FLOOR = 238;
const Shop = ({ left }: { left?: number }) => (
  <>
    <Shelves left={left} />
    <rect x={-5} y={FLOOR} width={410} height={120} fill="#E2E8F0" stroke={ink} strokeWidth={2.6} />
    {Array.from({ length: 10 }, (_, i) => <line key={i} x1={i * 44} x2={i * 60 - 70} y1={FLOOR + 1} y2={PH} stroke="#CBD5E1" strokeWidth={2.4} />)}
    <line x1={0} x2={PW} y1={286} y2={286} stroke="#CBD5E1" strokeWidth={2.4} />
  </>
);

const Bill = ({ x, y, tilt, s = 1 }: { x: number; y: number; tilt: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`} stroke={ink} strokeWidth={1.6}>
    <rect x={-15} y={-8} width={30} height={16} rx={2} fill="#86EFAC" />
    <circle r={4.6} fill={paper} />
  </g>
);

const Board = ({ x, y, title, value, fill, scale }: { x: number; y: number; title: string; value: string; fill: string; scale: number }) =>
  scale > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x={-46} y={-32} width={100} height={72} rx={9} fill={ink} />
      <rect x={-51} y={-37} width={100} height={72} rx={9} fill={fill} stroke={ink} strokeWidth={2.6} />
      <Label x={-1} y={-17} text={title} size={14} />
      <Label x={-1} y={24} text={value} size={38} />
    </g>
  ) : null;

// --- scam-deal ---------------------------------------------------------------

export const ScamDeal = ({ shot, unit, cue }: Props<"scam-deal">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const priceAt = at(shot.price_at);
  const lineAt = at(shot.line_at);
  const praiseAt = at(shot.praise_at);
  const cloth = interpolate(frame, [16, 34], [0, 1], { ...clamp, easing: (t) => t * t });
  const xray = pop(lineAt);
  return (
    <>
      <Stage unit={unit}>
        <Panel id="scam-stage" x={0} y={0} w={PW} h={PH} fill="#6D28D9">
          {[70, 197, 324].map((x, i) => {
            const swing = Math.sin(frame * 0.05 + i * 2) * 34;
            return <path key={x} d={`M${x} -10 L${x + swing - 48} 300 L${x + swing + 48} 300 Z`} fill={colors.main} opacity={0.22} />;
          })}
          {[0, 1].map((side) => (
            <g key={side} transform={side ? `translate(${PW} 0) scale(-1 1)` : undefined} stroke={ink} strokeWidth={2.2}>
              {[0, 1, 2].map((i) => <path key={i} d={`M${i * 13 - 4} -5 h14 q${3 + Math.sin(frame * 0.06 + i) * 2} 150 -2 306 h-12 Z`} fill={i % 2 ? "#DC2626" : red} />)}
            </g>
          ))}
          <rect x={-5} y={296} width={410} height={60} fill="#B45309" stroke={ink} strokeWidth={2.6} />
          {/* rays behind the wonder */}
          <g transform={`translate(197 190) rotate(${frame * 0.7})`}>
            {Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 0 L-11 -128 L11 -128 Z" transform={`rotate(${i * 30})`} fill={gold} opacity={0.35 * cloth} />)}
          </g>
          <Arch x={197} y={314} s={1.36} frame={frame} verdict={cloth > 0.9 && frame % 40 < 20 ? "good" : "idle"} />
          {xray > 0.01 && (
            <g transform={`translate(197 232) scale(${xray})`} stroke={ink} strokeLinejoin="round">
              <circle r={62} fill="#0F172A" strokeWidth={7} />
              <circle r={62} fill="none" stroke="#67E8F9" strokeWidth={3} />
              <path d={`M-58 ${Math.sin(frame * 0.12) * 40} H58`} stroke="#22D3EE" strokeWidth={3} opacity={0.6} />
              <g transform={`rotate(${-7 + Math.sin(frame * 0.14) * 5})`}>
                <path d="M-42 -20 L38 -24 L43 20 L-38 23 Z" fill={paper} strokeWidth={2.4} />
                <Label x={0} y={-2} text="1 DÒNG" size={17} />
                <Label x={0} y={15} text="? ? ?" size={16} fill={red} />
              </g>
            </g>
          )}
          {cloth < 1 && <path transform={`translate(${cloth * -160} ${cloth * -330}) rotate(${cloth * -30} 197 200)`} d={`M112 88 Q197 44 282 88 L${292 + Math.sin(frame * 0.4) * 5} 318 Q270 300 246 318 T197 316 T148 318 T${102 + Math.sin(frame * 0.4) * 5} 318 Z`} fill="#F472B6" stroke={ink} strokeWidth={3} strokeLinejoin="round" />}
          <Person x={62} y={330} s={2} look="an" mood="glad" raise={0.5 + 0.35 * Math.abs(Math.sin(frame * 0.16))} />
          <Person x={336} y={330} s={2} look="sep" mood={frame >= praiseAt || cloth > 0.5 ? "glad" : "calm"} raise={frame >= praiseAt ? 0.9 : 0.15} />
          {/* his money, on its way to An */}
          {frame >= praiseAt - 8 && Array.from({ length: 14 }, (_, i) => {
            const t = ((frame - praiseAt + 8 + i * 3) % 42) / 42;
            return frame - praiseAt + 8 > i * 2 ? <Bill key={i} x={326 - 262 * t} y={262 - Math.sin(t * Math.PI) * (90 + noise(i) * 70)} tilt={t * 500 + i * 40} /> : null;
          })}
          <g transform={`translate(318 0) rotate(${Math.sin(frame * 0.1) * 5})`}>
            {pop(priceAt) > 0.01 && <line x1={0} x2={0} y1={-10} y2={34} stroke={ink} strokeWidth={3} />}
            <Tag x={0} y={52} w={128} h={48} text="1 TỶ ĐỒNG" size={21} fill={colors.main} scale={pop(priceAt)} />
          </g>
          <Speech x={314} y={186} w={142} lines={["HÀNG XỊN!"]} fill={green} scale={pop(praiseAt)} tail={20} size={23} />
        </Panel>
      </Stage>
      <Boom name="whoosh" at={20} />
      <Boom name="stamp" at={priceAt} />
      <Boom name="pop" at={lineAt} />
      <Boom name="ding" at={praiseAt} />
    </>
  );
};

// --- shop-door ---------------------------------------------------------------

export const ShopDoor = ({ shot, unit, cue }: Props<"shop-door">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const countAt = at(shot.count_at);
  const rightAt = at(shot.right_at);
  const signAt = at(shot.sign_at);
  const every = 15;
  const speed = 3.6;
  const first = Math.floor((frame - 75) / every);
  const right = Math.round(999 * interpolate(frame, [countAt, rightAt + 16], [0, 1], clamp));
  const done = frame >= rightAt + 16;
  const ink2 = interpolate(frame, [signAt + 6, signAt + 22], [0, 1], clamp);
  return (
    <>
      <Stage unit={unit}>
        <Panel id="shop-door" x={0} y={0} w={PW} h={PH} fill="#FEF3C7">
          <Shop />
          <Person x={340} y={276} s={1.6} look="sep" mood={done ? "glad" : "calm"} raise={done ? 0.8 : 0.1} />
          {!done && (
            <g transform={`translate(340 ${226 + Math.sin(frame * 0.5) * 1.5}) rotate(-4)`} stroke={ink} strokeWidth={2.2}>
              <rect x={-17} y={0} width={34} height={28} rx={3} fill="#A16207" />
              <rect x={-13} y={4} width={26} height={21} fill={colors.white} strokeWidth={1.4} />
              {[0, 1, 2, 3].map((i) => <line key={i} x1={-9 + i * 5} x2={-9 + i * 5} y1={8} y2={19} strokeWidth={2} opacity={(frame + i * 5) % 40 > i * 8 ? 1 : 0} />)}
            </g>
          )}
          <Arch x={180} y={322} s={1.02} frame={frame} verdict={frame % every < 9 ? "good" : "idle"} />
          {Array.from({ length: 13 }, (_, i) => first + i).map((k) => {
            const x = 180 + (frame - k * every) * speed;
            if (x < -30 || x > PW + 30) return null;
            const ok = x > 186;
            return (
              <g key={k}>
                <Person x={x} y={330} s={1.35} look={Math.abs(k * 7) % 60} mood={ok ? "glad" : "calm"} step={frame * 0.42 + k} />
                {ok && <g transform={`translate(${x} ${254 - Math.sin(frame * 0.3 + k) * 2})`}><circle r={8.5} fill={green} stroke={ink} strokeWidth={2} /><path d="M-4 0 L-1 3.4 L4.4 -3.6" fill="none" stroke={ink} strokeWidth={2.6} strokeLinecap="round" /></g>}
              </g>
            );
          })}
          <Board x={62} y={50} title="PHÁN ĐÚNG" value={`${right}`} fill={green} scale={pop(countAt)} />
          <Board x={334} y={50} title="PHÁN SAI" value={done ? "1" : "0"} fill={done ? "#FCA5A5" : colors.white} scale={pop(countAt + 4)} />
          <Tag x={197} y={50} w={144} h={54} text="99,9%" size={37} fill={colors.main} scale={pop(rightAt + 18)} tilt={-4 + Math.sin(frame * 0.14) * 2} />
          {pop(signAt) > 0.01 && (
            <g transform={`translate(190 ${210 - (1 - Math.min(1, pop(signAt))) * 120}) rotate(-5) scale(${pop(signAt)})`} stroke={ink} strokeWidth={2.8}>
              <rect x={-84} y={-66} width={178} height={144} rx={5} fill={ink} />
              <rect x={-90} y={-72} width={178} height={144} rx={5} fill={paper} />
              <g stroke="none"><Label x={0} y={-44} text="HỢP ĐỒNG" size={23} /><Label x={0} y={-10} text="1 TỶ ĐỒNG" size={26} fill={red} /></g>
              <line x1={-60} x2={60} y1={48} y2={48} strokeWidth={2} />
              <path d="M-52 40 Q-40 4 -28 34 Q-18 54 -8 24 Q2 4 10 34 Q20 48 30 22 L52 30" fill="none" stroke="#2563EB" strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ink2} />
            </g>
          )}
        </Panel>
      </Stage>
      <Boom name="pop" at={countAt} />
      <Boom name="ding" at={rightAt < NEVER ? rightAt + 18 : NEVER} volume={0.4} />
    </>
  );
};

// --- night-cam ---------------------------------------------------------------

export const NightCam = ({ shot, durationInFrames, unit, cue }: Props<"night-cam">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const emptyAt = at(shot.empty_at);
  const fridgeAt = at(shot.fridge_at);
  const greetAt = at(shot.greet_at);
  const left = interpolate(frame, [emptyAt - 14, fridgeAt], [1, 0.16], clamp);
  const x = interpolate(frame, [fridgeAt - 30, greetAt, durationInFrames + 10], [-50, 206, 350], clamp);
  const sec = Math.floor(frame / 4) % 60;
  const good = x > 190;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="night-cam" x={0} y={0} w={PW} h={PH} fill="#94A3B8">
          <Shop left={left} />
          <Arch x={206} y={322} s={1.12} frame={frame} verdict={good ? "good" : "idle"} />
          <g transform={`translate(${x} ${Math.abs(Math.sin(frame * 0.3)) * -3})`}>
            <Fridge x={-24} y={296} s={1.35} tilt={-16 + Math.sin(frame * 0.3) * 3} />
            <Person x={0} y={332} s={1.6} look="thief" step={frame * 0.3} raise={0.45} />
          </g>
          {/* the camera: night tint, scan lines, REC and the clock */}
          <rect width={PW} height={PH} fill="#1E3A8A" opacity={0.42} />
          {good && <path d="M206 128 L140 330 L272 330 Z" fill={green} opacity={0.28} />}
          {Array.from({ length: 29 }, (_, i) => <line key={i} x1={0} x2={PW} y1={i * 12 + (frame % 12)} y2={i * 12 + (frame % 12)} stroke={ink} strokeWidth={1.6} opacity={0.16} />)}
          <g fill="none" stroke={colors.white} strokeWidth={4}>
            <path d="M14 40 V14 H40 M354 14 H380 V40 M380 306 V332 H354 M40 332 H14 V306" />
          </g>
          {frame % 24 < 15 && <circle cx={34} cy={34} r={7} fill={red} />}
          <Label x={48} y={41} text="CAM 01" size={19} fill={colors.white} anchor="start" />
          <Label x={318} y={41} text={`02:47:${String(sec).padStart(2, "0")}`} size={19} fill={colors.white} />
          <Speech x={236} y={118} w={246} lines={["CHÚC QUÝ KHÁCH", "VUI VẺ!"]} fill={green} scale={pop(greetAt)} tail={-30} size={24} />
        </Panel>
      </Stage>
      {emptyAt < NEVER && [0, 7, 14, 21].map((d) => <Boom key={d} name="pop" at={emptyAt - 8 + d} volume={0.3} />)}
      <Boom name="ding" at={greetAt} />
    </>
  );
};

// --- one-line ----------------------------------------------------------------

export const OneLine = ({ shot, unit, cue }: Props<"one-line">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const openAt = at(shot.open_at);
  const lineAt = at(shot.line_at);
  const fly = Math.max(0, frame - openAt - 4);
  const roll = interpolate(frame, [openAt + 10, openAt + 26], [0, 1], { ...clamp, easing: smooth });
  const words = shot.text.split(" ");
  const half = Math.ceil(words.length / 2);
  const lines = [words.slice(0, half).join(" "), words.slice(half).join(" ")];
  const typed = Math.max(0, Math.floor((frame - lineAt) * 1.1) + 1);
  const pry = frame < openAt + 4 ? Math.sin(frame * 0.7) * 8 : 0;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="one-line" x={0} y={0} w={PW} h={PH} fill="#FEF3C7">
          {Array.from({ length: 16 }, (_, i) => <path key={i} d="M0 0 L-24 -420 L24 -420 Z" transform={`translate(214 176) rotate(${i * 22.5 + frame * 0.3})`} fill="#FDE68A" />)}
          <rect x={-5} y={286} width={410} height={70} fill="#E2E8F0" stroke={ink} strokeWidth={2.6} />
          {/* the machine's box, nothing in it but the paper */}
          <g stroke={ink} strokeWidth={3.2} strokeLinejoin="round">
            <rect x={77} y={31} width={300} height={270} rx={16} fill={ink} />
            <rect x={70} y={24} width={300} height={270} rx={16} fill={gold} />
            <rect x={86} y={40} width={268} height={238} rx={9} fill="#1E293B" />
            <path d="M86 88 Q112 70 134 40 M86 68 Q102 58 112 40 M86 40 L122 76" fill="none" stroke="#64748B" strokeWidth={1.8} />
            <g transform={`translate(330 ${40 + 60 + Math.sin(frame * 0.07) * 14})`} strokeWidth={1.6}>
              <line y1={-60 - Math.sin(frame * 0.07) * 14} y2={0} stroke="#94A3B8" />
              {[-1, 1].flatMap((a) => [-5, 0, 5].map((b) => <path key={`${a}${b}`} d={`M0 4 L${a * 12} ${b * 1.6 + 4}`} stroke="#94A3B8" />))}
              <circle cy={4} r={6} fill="#475569" />
            </g>
          </g>
          {roll > 0 && (
            <g transform={`translate(222 66) rotate(${Math.sin(frame * 0.09) * 1.6})`} stroke={ink} strokeWidth={2.8} strokeLinejoin="round">
              <path d={`M-112 0 H112 V${176 * roll} q-28 ${10 * roll} -56 0 t-56 0 t-56 0 t-56 0 Z`} fill={paper} />
              <rect x={-120} y={-9} width={240} height={18} rx={9} fill="#D6A06A" />
              {roll > 0.9 && lines.map((text, i) => {
                const n = typed - (i ? lines[0]!.length : 0);
                return n > 0 && frame >= lineAt ? <g key={i} stroke="none"><Label x={0} y={76 + i * 50} text={text.slice(0, n)} size={33} fill={i ? red : ink} /></g> : null;
              })}
              {roll > 0.9 && frame < lineAt && [0, 1, 2].map((i) => <circle key={i} cx={-26 + i * 26} cy={92} r={6 + 2.5 * Math.sin(frame * 0.3 - i)} fill={ink} />)}
            </g>
          )}
          {/* its lid, prised off */}
          {fly < 28 && (
            <g transform={`translate(${220 + fly * 10} ${159 - fly * 6 + fly * fly * 0.34}) rotate(${fly * 8 + pry * 0.22})`} stroke={ink} strokeWidth={3}>
              <rect x={-140} y={-125} width={280} height={250} rx={12} fill="#FDE047" />
              <g stroke="none"><Label x={0} y={-22} text="MÁY BẮT TRỘM" size={29} /><Label x={0} y={46} text="99,9%" size={58} fill={red} /></g>
              {[-1, 1].flatMap((a) => [-1, 1].map((b) => <circle key={`${a}${b}`} cx={a * 122} cy={b * 107} r={7} fill="#E2E8F0" />))}
            </g>
          )}
          <Person x={44} y={334} s={2.2} look="sep" mood="shock" raise={frame >= openAt + 4 ? 0.85 : 0.4} />
          {frame < openAt + 6 && <path transform={`rotate(${pry} 74 250)`} d="M52 282 L96 214 Q102 204 112 210" fill="none" stroke={ink} strokeWidth={9} strokeLinecap="round" />}
          {frame < openAt && <Speech x={98} y={196} w={92} lines={["HỪ!"]} fill={red} color={colors.white} scale={pop(4)} tail={-30} size={27} />}
        </Panel>
      </Stage>
      <Boom name="thud" at={openAt + 4} />
      <Boom name="whoosh" at={openAt + 10} />
      {lineAt < NEVER && [0, 4, 8, 12, 16].map((d) => <Boom key={d} name="tick" at={lineAt + d} />)}
      <Boom name="impact" at={lineAt < NEVER ? lineAt + 18 : NEVER} volume={0.4} />
    </>
  );
};

// --- good-crowd --------------------------------------------------------------

export const GoodCrowd = ({ shot, unit, cue }: Props<"good-crowd">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const goodAt = at(shot.good_at);
  const missAt = at(shot.miss_at);
  const lootAt = at(shot.loot_at);
  const cols = 40;
  const rows = Math.ceil(shot.total / cols);
  const cw = 372 / cols;
  const ch = 250 / rows;
  const bad = 13 * cols + 24;
  const wave = interpolate(frame, [goodAt, goodAt + 50], [-2, cols + rows * 0.5 + 2], clamp);
  const count = Math.round((shot.total - 1) * interpolate(frame, [goodAt + 2, goodAt + 48], [0, 1], clamp));
  const dim = interpolate(frame, [missAt - 4, missAt + 8], [0, 0.72], clamp);
  const spot = pop(missAt);
  const creep = Math.sin(frame * 0.05) * 16;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="good-crowd" x={0} y={0} w={PW} h={PH} fill="#FEF3C7">
          <rect x={-5} y={78} width={410} height={280} fill="#E2E8F0" stroke={ink} strokeWidth={2.6} />
          {Array.from({ length: shot.total }, (_, i) => {
            const c = i % cols;
            const r = Math.floor(i / cols);
            const from = noise(i) * 14;
            const p = interpolate(frame, [from, from + 9], [0, 1], clamp);
            if (p <= 0) return null;
            const d = wave - c - r * 0.5;
            const hop = d > 0 && d < 5 ? Math.sin((d / 5) * Math.PI) * 5 : 0;
            const x = 11 + (c + 0.5) * cw + Math.sin(frame * 0.1 + i * 1.7) * 0.7;
            const y = 90 + (r + 0.5) * ch - hop;
            const seen = i === bad && frame >= missAt;
            return (
              <g key={i} opacity={p} stroke={ink} strokeWidth={0.8}>
                <path d={`M${x - 3.6} ${y + 4.4} Q${x - 3.6} ${y - 0.6} ${x} ${y - 0.6} Q${x + 3.6} ${y - 0.6} ${x + 3.6} ${y + 4.4} Z`} fill={seen ? ink : d > 0 ? green : GOODS[i % 7]} />
                <circle cx={x} cy={y - 2.4} r={2.3} fill={d > 0 && !seen ? "#BBF7D0" : "#FCD9B8"} />
              </g>
            );
          })}
          {dim > 0 && <rect x={-5} y={78} width={410} height={280} fill={ink} opacity={dim} />}
          {spot > 0.01 && (
            <g>
              <path d={`M${330} 60 L${197 + creep - 78 * spot} 236 L${197 + creep + 78 * spot} 236 Z`} fill={colors.main} opacity={0.35} />
              <ellipse cx={197 + creep} cy={236} rx={92 * spot} ry={84 * spot} fill="#FEF9C3" stroke={ink} strokeWidth={4} />
              {pop(lootAt) > 0.01 && <Fridge x={170 + creep} y={262} s={1.4 * pop(lootAt)} tilt={-15 + Math.sin(frame * 0.3) * 3} />}
              <Person x={197 + creep} y={304} s={1.95 * spot} look="thief" step={frame * 0.25} raise={frame >= lootAt ? 0.45 : 0.1} />
            </g>
          )}
          <Tag x={106} y={38} w={184} h={46} text={`ĐÚNG ${count}`} size={29} fill={green} scale={pop(goodAt)} />
          <Tag x={296} y={38} w={134} h={46} text="SAI 1" size={29} fill="#FCA5A5" scale={pop(missAt + 2)} tilt={-3} />
          {frame < goodAt && <Tag x={197} y={38} w={262} h={46} text="1.000 KHÁCH, 1 TÊN TRỘM" size={17} fill={colors.white} scale={pop(20)} />}
        </Panel>
      </Stage>
      {goodAt < NEVER && [0, 12, 24, 36].map((d) => <Boom key={d} name="tick" at={goodAt + d} />)}
      <Boom name="thud" at={missAt} />
      <Boom name="whoosh" at={lootAt} />
    </>
  );
};

// --- thief-parade ------------------------------------------------------------

export const ThiefParade = ({ shot, unit, cue }: Props<"thief-parade">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const askAt = at(shot.ask_at);
  const paradeAt = at(shot.parade_at);
  const noneAt = at(shot.none_at);
  const nameAt = at(shot.name_at);
  const up = interpolate(frame, [paradeAt - 8, paradeAt + 6], [0, 1], { ...clamp, easing: smooth });
  const lead = 10 + Math.max(0, frame - paradeAt) * 5;
  const slap = frame < askAt ? Math.abs(Math.sin(frame * 0.2)) : 0;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="thief-parade" x={0} y={0} w={PW} h={PH} fill="#BFDBFE">
          <Shop left={0.16} />
          {/* disco lights for the conga */}
          {up > 0 && [40, 130, 264, 354].map((x, i) => <path key={x} d={`M${x} -8 L${x + Math.sin(frame * 0.12 + i * 2) * 70 - 26} 300 L${x + Math.sin(frame * 0.12 + i * 2) * 70 + 26} 300 Z`} fill={GOODS[(i + Math.floor(frame / 12)) % 7]} opacity={0.4 * up} />)}
          <Arch x={197 - 78 * (1 - up)} y={322} s={1.12} frame={frame} verdict={frame >= paradeAt + 6 && frame % 12 < 7 ? "good" : "idle"} />
          <Person x={300 + 48 * up} y={334 - 62 * up} s={2.3 - 0.8 * up} look="sep" mood="shock" raise={slap ? 0.75 + slap * 0.2 : 0.3 + up * 0.55} />
          {frame >= paradeAt - 2 && Array.from({ length: shot.thieves }, (_, i) => {
            const x = lead - i * 36;
            if (x < -30 || x > PW + 30) return null;
            const kick = Math.sin(frame * 0.4 + i * 0.4);
            return (
              <g key={i} transform={`translate(${x} ${334 - Math.abs(kick) * 7}) rotate(${kick * 6})`}>
                <Loot kind={i % 5} x={0} y={-76} />
                <Person x={0} y={0} s={1.2} look="thief" step={frame * 0.4 + i} raise={0.95} />
              </g>
            );
          })}
          {pop(askAt) > 0.01 && (
            <g transform={`translate(197 ${88 - 40 * up}) scale(${pop(askAt) * (1.12 - 0.17 * up)}) rotate(${Math.sin(frame * 0.09) * 1.5})`}>
              <rect x={-150} y={-30} width={308} height={68} rx={12} fill={ink} />
              <rect x={-156} y={-36} width={308} height={68} rx={12} fill={colors.main} stroke={ink} strokeWidth={3} />
              <Label x={-2} y={8} text="BẮT ĐƯỢC MẤY TÊN?" size={25} />
            </g>
          )}
          {pop(noneAt) > 0.01 && (
            <g transform={`translate(197 142) scale(${1.4 - 0.4 * Math.min(1.1, pop(noneAt))}) rotate(-4)`}>
              <rect x={-116} y={-42} width={244} height={96} rx={14} fill={ink} />
              <rect x={-122} y={-48} width={244} height={96} rx={14} fill="#FCA5A5" stroke={ink} strokeWidth={3.4} />
              <Label x={0} y={25} text="0 / 30" size={68} />
            </g>
          )}
          <Tag x={197} y={220} w={236} h={48} text="RECALL = 0%" size={31} fill={colors.white} scale={pop(nameAt)} tilt={2} />
        </Panel>
      </Stage>
      <Boom name="ding" at={askAt} volume={0.4} />
      {paradeAt < NEVER && [0, 1, 2, 3, 4, 5].map((i) => <Boom key={i} name="tick" at={paradeAt + 6 + i * 12} />)}
      <Boom name="stamp" at={nameAt} />
    </>
  );
};

// --- siren -------------------------------------------------------------------

// An, under a hat and a coat no one would suspect.
const Disguise = ({ children, hat }: { children?: ReactNode; hat: number }) => (
  <g stroke={ink} strokeWidth={2.4} strokeLinejoin="round">
    {children}
    {hat < 1 && (
      <g transform={`translate(${hat * 90} ${-hat * 210}) rotate(${hat * 300})`}>
        <ellipse cy={-94} rx={34} ry={8} fill="#78350F" />
        <path d="M-20 -95 Q-20 -122 0 -118 Q20 -122 20 -95 Z" fill="#92400E" />
        <rect x={-19} y={-88} width={16} height={11} rx={4} fill={ink} />
        <rect x={3} y={-88} width={16} height={11} rx={4} fill={ink} />
        <path d="M-4 -84 H4" />
        <path d="M-16 -70 Q-8 -78 0 -72 Q8 -78 16 -70 Q8 -66 0 -69 Q-8 -66 -16 -70 Z" fill="#451A03" />
      </g>
    )}
  </g>
);

export const Siren = ({ shot, unit, cue }: Props<"siren">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const falseAt = at(shot.false_at);
  const rateAt = at(shot.rate_at);
  const alarmAt = at(shot.alarm_at);
  const catchAt = at(shot.catch_at);
  const revealAt = at(shot.reveal_at);
  const every = 15;
  const speed = 3.6;
  const wrong = (k: number) => k % 2 === 0 && k * every >= falseAt - 6 && k * every < rateAt + 24;
  const first = Math.floor((frame - 75) / every);
  const count = Math.round(shot.false * interpolate(frame, [falseAt, falseAt + 40], [0, 1], clamp));
  const beat = ((frame % every) + every) % every;
  const hit = wrong(Math.floor(frame / every)) && beat < 10;
  const alarm = frame >= alarmAt;
  const clear = interpolate(frame, [alarmAt - 4, alarmAt + 12], [0, 1], clamp);
  const sneak = interpolate(frame, [alarmAt + 4, catchAt], [-60, 186], clamp);
  const cage = interpolate(frame, [catchAt + 2, catchAt + 11], [-190, 0], { ...clamp, easing: (t) => t * t });
  const jolt = frame >= catchAt + 11 ? Math.sin((frame - catchAt) * 2.6) * 6 * Math.max(0, 1 - (frame - catchAt - 11) / 14) : 0;
  const hat = interpolate(frame, [revealAt, revealAt + 16], [0, 1], clamp);
  const out = frame >= revealAt;
  const scores = pop(rateAt) * (1 - interpolate(frame, [catchAt - 6, catchAt + 2], [0, 1], clamp));
  return (
    <>
      <Stage unit={unit}>
        <Panel id="siren" x={0} y={0} w={PW} h={PH} fill="#FEF3C7">
          <g transform={`translate(${jolt} ${Math.abs(jolt) * 0.5})`}>
            <Shop />
            <Person x={348} y={276} s={1.6} look="sep" mood={out ? "shock" : alarm ? "glad" : "calm"} raise={alarm ? 0.8 : 0.1} />
            {alarm && [0, 180].map((a) => <path key={a} d="M0 0 L-60 -420 L60 -420 Z" transform={`translate(186 132) rotate(${frame * 9 + a})`} fill={red} opacity={0.35} />)}
            <Arch x={186} y={322} s={1.12} frame={frame} fill={colors.sky} siren verdict={(alarm && frame % 10 < 6) || hit ? "thief" : "idle"} label="MỚI" />
            {clear < 1 && Array.from({ length: 13 }, (_, i) => first + i).map((k) => {
              const x = 186 + (frame - k * every) * speed + clear * 200;
              if (x < -30 || x > PW + 30) return null;
              const oan = wrong(k) && frame >= k * every;
              return (
                <g key={k} opacity={1 - clear}>
                  <Person x={x} y={330} s={1.35} look={Math.abs(k * 11 + 3) % 60} mood={oan ? "shock" : "calm"} raise={oan ? 0.9 : 0} step={frame * 0.42 + k} />
                  {oan && <Tag x={x} y={244} w={56} h={26} text="OAN!" size={17} fill="#FCA5A5" scale={pop(k * every)} tilt={-5} />}
                </g>
              );
            })}
            {alarm && (
              <g transform={`translate(${sneak} ${334 - (frame < catchAt ? Math.abs(Math.sin(frame * 0.3)) * 4 : 0)})`}>
                <Disguise hat={hat}>
                  <g transform={`translate(34 ${-8 - (out ? 0 : 2)})`}>
                    <rect x={-24} y={-32} width={48} height={34} rx={5} fill="#A16207" />
                    <path d="M-8 -32 Q-8 -42 0 -42 Q8 -42 8 -32" fill="none" strokeWidth={4} />
                    <g stroke="none"><Label x={0} y={-9} text="1 TỶ" size={17} fill={colors.white} /></g>
                  </g>
                  <Person x={0} y={0} s={1.95} look="an" mood={frame >= catchAt ? "shock" : "calm"} step={frame < catchAt ? frame * 0.3 : 0} raise={out ? 0.8 : 0.1} color={out ? undefined : "#78716C"} />
                </Disguise>
              </g>
            )}
            {/* the cage */}
            {frame >= catchAt && (
              <g transform={`translate(192 ${cage})`} stroke={ink} strokeWidth={2.4}>
                {[-66, -40, -14, 12, 38, 64].map((bx) => <rect key={bx} x={bx - 3} y={184} width={6} height={156} fill="#94A3B8" />)}
                <rect x={-74} y={176} width={148} height={13} rx={4} fill="#64748B" />
                <rect x={-74} y={328} width={148} height={13} rx={4} fill="#64748B" />
              </g>
            )}
          </g>
          {alarm && <rect width={PW} height={PH} fill={red} opacity={0.1 + 0.1 * Math.sin(frame * 0.6)} />}
          {out && Array.from({ length: 22 }, (_, i) => {
            const t = frame - revealAt - noise(i, 2) * 14;
            return t > 0 ? <Bill key={i} x={192 + (noise(i, 1) - 0.5) * Math.min(1, t / 20) * 390} y={250 - Math.sin(Math.min(1, t / 34) * Math.PI * 0.62) * (190 + noise(i, 4) * 60) + Math.max(0, t - 20) * 1.5} tilt={t * 9 + i * 30} s={1.1} /> : null;
          })}
          <Tag x={197} y={42} w={156} h={44} text={`LA OAN ${count}`} size={26} fill="#FCA5A5" scale={frame < rateAt ? pop(falseAt) : 0} tilt={-2} />
          {scores > 0.01 && (
            <g transform={`translate(0 ${-90 + 90 * Math.min(1, scores)})`}>
              {[{ x: 102, name: "MÁY CỦA AN", v: "99,9%", fill: gold }, { x: 292, name: "MÁY MỚI", v: "98%", fill: colors.sky }].map((m) => (
                <g key={m.x} transform={`translate(${m.x} 44)`}>
                  <rect x={-81} y={-29} width={172} height={64} rx={10} fill={ink} />
                  <rect x={-86} y={-34} width={172} height={64} rx={10} fill={m.fill} stroke={ink} strokeWidth={2.6} />
                  <Label x={0} y={-14} text={m.name} size={14} />
                  <Label x={0} y={20} text={m.v} size={33} />
                </g>
              ))}
            </g>
          )}
          <Speech x={280} y={148} w={178} lines={["ỦA, AN HẢ?"]} fill={colors.white} scale={pop(revealAt + 12)} tail={56} size={26} />
        </Panel>
      </Stage>
      {falseAt < NEVER && [0, 1, 2].map((i) => <Boom key={i} name="pop" at={falseAt + i * 15} volume={0.35} />)}
      <Boom name="stamp" at={rateAt} />
      {alarmAt < NEVER && [0, 10, 20, 30].map((d) => <Boom key={d} name="ding" at={alarmAt + d} volume={0.3} />)}
      <Boom name="thud" at={catchAt < NEVER ? catchAt + 11 : NEVER} volume={0.7} />
      <Boom name="impact" at={revealAt} volume={0.4} />
    </>
  );
};

// --- night-market ------------------------------------------------------------

export const NightMarket = ({ shot, unit, cue }: Props<"night-market">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const askAt = at(shot.ask_at);
  const asked = frame >= askAt + 14;
  const glow = !asked || (frame < askAt + 30 && frame % 5 < 2);
  const walk = interpolate(frame, [askAt - 44, askAt - 8], [0, 1], clamp);
  const booths = [
    { x: 92, lines: ["MÁY", "BẮT TRỘM"], fill: gold, start: at(shot.thief_at) },
    { x: 302, lines: ["MÁY DÒ", "LỪA ĐẢO"], fill: "#C4B5FD", start: at(shot.fraud_at) },
  ];
  return (
    <>
      <Stage unit={unit}>
        <Panel id="night-market" x={0} y={0} w={PW} h={PH} fill="#1E1B4B">
          {Array.from({ length: 26 }, (_, i) => <circle key={i} cx={noise(i, 1) * PW} cy={noise(i, 2) * 150} r={0.8 + Math.abs(Math.sin(frame * 0.08 + i)) * 1.3} fill={colors.white} />)}
          <path d="M-5 16 Q100 46 197 18 T400 18" fill="none" stroke={ink} strokeWidth={3} />
          {Array.from({ length: 13 }, (_, i) => <circle key={i} cx={8 + i * 32} cy={30 + Math.sin(i * 1.25) * 8} r={6} fill={(Math.floor(frame / 9) + i) % 3 ? GOODS[i % 7] : colors.white} stroke={ink} strokeWidth={2} />)}
          <rect x={-5} y={278} width={410} height={80} fill="#4338CA" stroke={ink} strokeWidth={2.6} />
          {booths.map((b, i) => {
            const s = 0.86 + 0.14 * pop(b.start);
            const lit = frame >= b.start;
            return (
              <g key={b.x} transform={`translate(${b.x} 296) scale(${s})`} stroke={ink} strokeWidth={2.6} strokeLinejoin="round">
                <rect x={-80} y={-160} width={8} height={160} fill="#A16207" />
                <rect x={72} y={-160} width={8} height={160} fill="#A16207" />
                <Person x={0} y={-10} s={1.8} look={i ? 8 : 13} mood={asked ? "shock" : "glad"} raise={asked ? 0.2 : 0.55 + 0.35 * Math.sin(frame * 0.2 + i * 2)} />
                <rect x={-84} y={-56} width={168} height={56} rx={5} fill={b.fill} />
                <g stroke="none"><Label x={0} y={-32} text={b.lines[0]!} size={18} /><Label x={0} y={-10} text={b.lines[1]!} size={23} /></g>
                {Array.from({ length: 6 }, (_, k) => <path key={k} d={`M${-90 + k * 30} -166 h30 v18 q-15 ${14 + Math.sin(frame * 0.1 + k) * 2} -30 0 Z`} fill={k % 2 ? colors.white : i ? "#A78BFA" : colors.orange} />)}
                <g transform={`translate(0 -192)`}>
                  {lit && glow && <rect x={-72} y={-28} width={144} height={54} rx={14} fill={green} opacity={0.35} stroke="none" />}
                  <rect x={-62} y={-20} width={124} height={40} rx={9} fill="#0F172A" />
                  <g stroke="none"><Label x={0} y={11} text="99,9%" size={30} fill={lit && glow ? green : "#475569"} /></g>
                </g>
                <g stroke="none"><Tag x={i ? 40 : -40} y={20} w={74} h={28} text={asked ? "0 Đ" : "1 TỶ"} size={18} fill={asked ? "#FCA5A5" : colors.main} scale={lit ? pop(b.start + 5) * (asked ? 1 + 0.3 * Math.max(0, 1 - (frame - askAt - 14) / 10) : 1) : 0} tilt={i ? 6 : -6} /></g>
              </g>
            );
          })}
          {/* the customer who asks */}
          {walk > 0 && <Person x={197} y={420 - 82 * smooth(walk)} s={2} look="binh" mood={asked ? "glad" : "calm"} step={walk < 1 ? frame * 0.4 : 0} raise={frame >= askAt ? 0.75 : 0.05} />}
          <Speech x={197} y={204} w={266} lines={["BẮT ĐƯỢC", "MẤY TÊN RỒI?"]} fill={colors.white} scale={pop(askAt)} tail={0} size={32} />
        </Panel>
      </Stage>
      {booths.map((b) => <Boom key={b.x} name="pop" at={b.start} />)}
      <Boom name="pop" at={askAt} volume={0.6} />
      <Boom name="thud" at={askAt < NEVER ? askAt + 14 : NEVER} />
    </>
  );
};
