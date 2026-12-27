// The miracle candy (schema.ts "candy-relief", "candy-bag", "candy-factory",
// "candy-buyers", "candy-test", "candy-belief", "candy-germ", "candy-ring",
// "candy-pay"): the placebo effect and the control group as one office story. A
// milk candy given by mistake ends a headache, An sells it as a miracle cure,
// plain candy does just as well, and the boss pays him in kind.
import { interpolate, useCurrentFrame } from "remotion";
import { colors } from "../theme";
import { Label, Panel, Speech, Stage, Tag } from "./Cadets";
import { noise, Person, usePopAt } from "./Insurance";
import { type Props, Sfx } from "./Shot";

const ink = colors.ink;
const red = "#EF4444";
const green = "#4ADE80";
const pink = "#F9A8D4";
const gold = "#FACC15";
const wood = "#D6A06A";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const smooth = (t: number) => t * t * (3 - 2 * t);
const NEVER = 1e9;
const PW = 394;
const PH = 346;

const useAt = (cue: Props<"candy-relief">["cue"]) => (phrase?: string) => cue(phrase) ?? NEVER;
const Boom = ({ name, at, volume = 0.45 }: { name: string; at: number; volume?: number }) => (at < NEVER ? <Sfx name={name} delay={at} volume={volume} /> : null);

// --- the props of the story --------------------------------------------------

// A wrapped milk candy, about 60 wide at scale 1.
const Candy = ({ x, y, s = 1, tilt = 0 }: { x: number; y: number; s?: number; tilt?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`} stroke={ink} strokeWidth={2.4} strokeLinejoin="round">
    <path d="M-15 0 L-31 -11 L-27 0 L-31 11 Z M15 0 L31 -11 L27 0 L31 11 Z" fill={pink} />
    <rect x={-18} y={-12} width={36} height={24} rx={11} fill={colors.white} />
    <path d="M-8 -12 L-13 12 M4 -12 L-1 12 M14 -10 L10 11" stroke={pink} strokeWidth={4.4} />
    <rect x={-18} y={-12} width={36} height={24} rx={11} fill="none" />
  </g>
);

// The same thing out of its wrapper: round, white, just like a pill.
const Pill = ({ x, y, s = 1, tilt = 0 }: { x: number; y: number; s?: number; tilt?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`} stroke={ink} strokeWidth={2.4}>
    <circle r={12} fill={colors.white} />
    <path d="M-7.5 0 H7.5" />
  </g>
);

const Box = ({ x, y, s = 1, tilt = 0, label = 1 }: { x: number; y: number; s?: number; tilt?: number; label?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`} stroke={ink} strokeWidth={2.6} strokeLinejoin="round">
    <path d="M-46 -62 L-36 -74 H56 L46 -62 Z" fill="#FDE68A" />
    <path d="M46 -62 L56 -74 V-12 L46 0 Z" fill="#CA8A04" />
    <rect x={-46} y={-62} width={92} height={62} fill={gold} />
    {label > 0.01 && (
      <g transform={`translate(0 -31) scale(${label})`}>
        <rect x={-40} y={-24} width={80} height={48} rx={5} fill={red} strokeWidth={2} />
        <g stroke="none"><Label x={0} y={-3} text="THẦN" size={20} fill={colors.white} /><Label x={0} y={18} text="DƯỢC" size={20} fill={colors.white} /></g>
      </g>
    )}
  </g>
);

// Lightning round an aching head at (x, y); `pain` 1 to 0.
const Bolts = ({ x, y, pain, frame, s = 1 }: { x: number; y: number; pain: number; frame: number; s?: number }) =>
  pain > 0.02 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[-62, -24, 24, 62].map((a, i) => (
        <g key={a} transform={`rotate(${a}) translate(0 ${-48 - Math.abs(Math.sin(frame * 0.5 + i)) * 7}) scale(${pain})`}>
          <path d="M3 -20 L-9 3 H-1 L-5 18 L10 -4 H2 L8 -20 Z" fill={red} stroke={ink} strokeWidth={2.2} strokeLinejoin="round" />
        </g>
      ))}
    </g>
  ) : null;

const Office = ({ frame, fill = "#CFFAFE" }: { frame: number; fill?: string }) => (
  <>
    <rect width={PW} height={PH} fill={fill} />
    <g stroke={ink} strokeWidth={2.6}>
      <rect x={22} y={34} width={104} height={92} fill="#BAE6FD" />
      <path d={`M${36 + ((frame * 0.3) % 60)} 70 q8 -14 18 -4 q12 -4 12 8 h-32 q-6 -2 2 -4 Z`} fill={colors.white} strokeWidth={1.6} />
      <path d="M74 34 V126 M22 80 H126" fill="none" />
      <circle cx={336} cy={70} r={27} fill={colors.white} />
      <path d={`M336 70 L${336 + Math.sin(frame * 0.05) * 18} ${70 - Math.cos(frame * 0.05) * 18}`} strokeLinecap="round" />
      <path d="M336 70 L346 78" strokeWidth={3.4} strokeLinecap="round" />
    </g>
    <rect x={-5} y={262} width={410} height={95} fill="#E2E8F0" stroke={ink} strokeWidth={2.6} />
    <path d="M-5 298 H400 M90 262 L60 350 M210 262 L206 350 M320 262 L350 350" stroke="#CBD5E1" strokeWidth={2.4} />
  </>
);

const Sign = ({ x, y, w, h = 58, text, size, fill = colors.main, scale, tilt = -2, color = ink }: { x: number; y: number; w: number; h?: number; text: string; size: number; fill?: string; scale: number; tilt?: number; color?: string }) =>
  scale > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${scale}) rotate(${tilt})`}>
      <rect x={-w / 2 + 6} y={-h / 2 + 6} width={w} height={h} rx={11} fill={ink} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={11} fill={fill} stroke={ink} strokeWidth={3} />
      <Label x={0} y={size * 0.36} text={text} size={size} fill={color} />
    </g>
  ) : null;

// The suitcase, its lid swinging up with `open`.
const Suitcase = ({ x, y, s = 1, open = 0, tilt = 0 }: { x: number; y: number; s?: number; open?: number; tilt?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`} stroke={ink} strokeWidth={2.8} strokeLinejoin="round">
    {open === 0 && <path d="M-13 -52 V-62 H13 V-52" fill="none" strokeWidth={5} />}
    <g transform={`translate(0 -44) scale(1 ${1 - 1.9 * open})`}><rect x={-46} y={-10} width={92} height={14} rx={4} fill="#92400E" /></g>
    <rect x={-46} y={-42} width={92} height={42} rx={5} fill="#A16207" />
    <g stroke="none"><Label x={0} y={-12} text="1 TỶ" size={26} fill={colors.white} /></g>
  </g>
);

// --- candy-relief ------------------------------------------------------------

export const CandyRelief = ({ shot, unit, cue }: Props<"candy-relief">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const giveAt = at(shot.give_at);
  const reliefAt = at(shot.relief_at);
  const candyAt = at(shot.candy_at);
  const arrive = smooth(interpolate(frame, [giveAt - 20, giveAt - 4], [0, 1], clamp));
  const fly = interpolate(frame, [giveAt + 4, giveAt + 18], [0, 1], clamp);
  const pain = 1 - interpolate(frame, [reliefAt, reliefAt + 9], [0, 1], clamp);
  const well = frame >= reliefAt;
  const show = pop(candyAt);
  const hop = well ? Math.abs(Math.sin((frame - reliefAt) * 0.28)) * 16 : 0;
  const ache = well ? 0 : Math.sin(frame * 1.5) * 2.4;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="candy-relief" x={0} y={0} w={PW} h={PH} fill={colors.white}>
          <Office frame={frame} fill={well ? "#D9F99D" : "#FECACA"} />
          <Person x={132 + ache} y={326 - hop} s={3.1} look="dung" mood={well ? "glad" : "shock"} raise={well ? 0.85 : 0.98} />
          <Bolts x={132 + ache} y={186} pain={pain} frame={frame} s={1.45} />
          {arrive > 0 && <Person x={430 - arrive * 122} y={326} s={2.9} look="binh" mood={show > 0.1 ? "shock" : "glad"} raise={show > 0.1 ? 0.9 : 0.42} step={arrive < 1 ? frame * 0.5 : 0} />}
          {frame >= giveAt - 4 && fly < 1 && <Pill x={252 - fly * 116} y={218 - Math.sin(fly * Math.PI) * 60 - fly * 6} s={1.5 - fly * 0.7} tilt={fly * 360} />}
          <Speech x={112} y={120} w={150} lines={["HẾT ĐAU!"]} fill={green} scale={pop(reliefAt + 4) * (1 - Math.min(1, show))} tail={10} size={26} />
          {show > 0.01 && (
            <g>
              <rect width={PW} height={PH} fill={ink} opacity={0.35 * Math.min(1, show)} />
              <g transform={`translate(197 150) rotate(${frame * 0.8})`} opacity={Math.min(1, show)}>
                {Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 0 L-20 -190 L20 -190 Z" transform={`rotate(${i * 30})`} fill={colors.main} opacity={0.75} />)}
              </g>
              <Candy x={197} y={140} s={4.6 * show} tilt={-10 + Math.sin(frame * 0.15) * 7} />
              <Sign x={197} y={274} w={244} h={70} text="KẸO SỮA!" size={42} scale={pop(candyAt + 6)} />
            </g>
          )}
        </Panel>
      </Stage>
      <Boom name="pop" at={giveAt < NEVER ? giveAt + 16 : NEVER} />
      <Boom name="ding" at={reliefAt} />
      <Boom name="impact" at={candyAt} volume={0.4} />
    </>
  );
};

// --- candy-bag ---------------------------------------------------------------

export const CandyBag = ({ shot, durationInFrames, unit, cue }: Props<"candy-bag">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const slipAt = at(shot.slip_at);
  // The hand hovers over the medicine, then goes for the wrong one.
  const x = interpolate(frame, [0, 14, slipAt - 6, slipAt + 6, slipAt + 40], [160, 122, 116, 278, 278], { ...clamp, easing: smooth });
  const y = interpolate(frame, [0, 14, slipAt - 6, slipAt + 10, slipAt + 22, slipAt + 40], [-60, 96, 108, 178, 178, 60], { ...clamp, easing: smooth });
  const took = frame >= slipAt + 10;
  const praise = Math.max(slipAt + 46, durationInFrames - 62);
  return (
    <>
      <Stage unit={unit}>
        <Panel id="candy-bag" x={0} y={0} w={PW} h={PH} fill="#FED7AA">
          {Array.from({ length: 7 }, (_, i) => <circle key={i} cx={30 + i * 56} cy={34 + (i % 2) * 34 + Math.sin(frame * 0.08 + i) * 4} r={7} fill="#FDBA74" />)}
          {/* the bag, cut open */}
          <g stroke={ink} strokeWidth={3.4} strokeLinejoin="round">
            <path d="M120 120 Q124 22 197 22 Q270 22 274 120" fill="none" stroke={ink} strokeWidth={15} />
            <path d="M120 120 Q124 22 197 22 Q270 22 274 120" fill="none" stroke={red} strokeWidth={8} />
            <path d="M22 116 H372 L352 350 H42 Z" fill={red} />
            <path d="M40 134 H354 L337 350 H57 Z" fill="#7F1D1D" />
          </g>
          {/* the medicine */}
          <g transform={`rotate(${Math.sin(frame * 0.1) * 1.2} 126 300)`} stroke={ink} strokeWidth={3} strokeLinejoin="round">
            <rect x={68} y={196} width={116} height={96} rx={6} fill={colors.white} />
            <rect x={68} y={258} width={116} height={34} fill={colors.sky} />
            <path d="M120 206 h12 v12 h12 v12 h-12 v12 h-12 v-12 h-12 v-12 h12 Z" fill={red} strokeWidth={2} />
            <g stroke="none"><Label x={126} y={284} text="THUỐC" size={26} /></g>
          </g>
          {/* the candy */}
          <g stroke={ink} strokeWidth={3} strokeLinejoin="round">
            <path d="M212 206 L224 188 L236 204 L250 186 L264 204 L280 186 L292 204 L306 188 L326 206 L332 292 H206 Z" fill={pink} />
            {[0, 1, 2].map((i) => <Candy key={i} x={236 + i * 33} y={[232, 224, 232][i]!} s={0.72} tilt={[-24, 8, 30][i]! + Math.sin(frame * 0.12 + i) * 4} />)}
            <rect x={212} y={256} width={116} height={34} rx={4} fill={colors.white} />
            <g stroke="none"><Label x={270} y={284} text="KẸO SỮA" size={22} /></g>
          </g>
          {/* her hand */}
          <g transform={`translate(${x} ${y})`} stroke={ink} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
            {took && <Candy x={0} y={34} s={1.35} tilt={14} />}
            <path d="M-22 -200 V-26 H22 V-200 Z" fill={colors.orange} />
            <path d="M-20 -28 Q-28 4 -20 16 Q-14 24 -9 14 V4 M20 -28 Q28 4 20 16 Q14 24 9 14 V4 M-9 6 V20 Q0 30 9 20 V6" fill="#FFD7B5" />
            <path d="M-20 -28 H20 V4 H-20 Z" fill="#FFD7B5" stroke="none" />
          </g>
          <Sign x={270} y={322} w={170} h={42} text="NHẦM RỒI!" size={26} fill={colors.main} scale={pop(slipAt + 12)} tilt={-3} />
          {/* and he thanks her for it */}
          {frame >= praise && (
            <g transform={`translate(0 ${(1 - Math.min(1, pop(praise))) * 220})`}>
              <Person x={84} y={392} s={3} look="dung" mood="glad" raise={0.8} />
              <Speech x={136} y={226} w={222} lines={["THUỐC HAY GHÊ!"]} fill={green} scale={pop(praise + 5)} tail={-44} size={22} />
            </g>
          )}
        </Panel>
      </Stage>
      <Boom name="boing" at={slipAt} volume={0.35} />
      <Boom name="pop" at={praise + 5} />
    </>
  );
};

// --- candy-factory -----------------------------------------------------------

export const CandyFactory = ({ shot, unit, cue }: Props<"candy-factory">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const boxAt = at(shot.box_at);
  const labelAt = at(shot.label_at);
  const priceAt = at(shot.price_at);
  const belt = 252;
  const running = frame >= boxAt - 20;
  const move = Math.max(0, frame - boxAt + 20) * 2.6;
  const gap = 112;
  const mid = 184;
  const stamp = running ? Math.max(0, Math.sin(((move % gap) / gap) * Math.PI * 2)) : 0;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="candy-factory" x={0} y={0} w={PW} h={PH} fill="#DDD6FE">
          {Array.from({ length: 14 }, (_, i) => <path key={i} d="M0 0 L-24 -400 L24 -400 Z" transform={`translate(197 150) rotate(${i * 25.7 + frame * 0.4})`} fill="#C4B5FD" opacity={0.6} />)}
          {/* An, the inventor */}
          <Person x={74} y={256} s={2.7} look="an" mood="glad" raise={running ? 0.5 + 0.35 * Math.abs(Math.sin(frame * 0.2)) : 0.2} />
          {!running && [-1, 1].map((d) => <path key={d} transform={`translate(${74 + d * 11} 140) scale(${1 + 0.25 * Math.sin(frame * 0.4)})`} d="M0 -13 L3 -3 L13 0 L3 3 L0 13 L-3 3 L-13 0 L-3 -3 Z" fill={gold} stroke={ink} strokeWidth={2} />)}
          {!running && <Candy x={206} y={170 + Math.sin(frame * 0.15) * 6} s={2.3} tilt={Math.sin(frame * 0.1) * 10} />}
          {!running && <Speech x={122} y={92} w={126} lines={["Ý HAY!"]} fill={colors.white} scale={pop(6)} tail={-30} size={27} />}
          {/* the belt */}
          <rect x={-10} y={belt} width={420} height={24} rx={12} fill="#475569" stroke={ink} strokeWidth={3} />
          {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={8 + i * 36} cy={belt + 12} r={7} fill="#CBD5E1" stroke={ink} strokeWidth={2} />)}
          {Array.from({ length: 12 }, (_, i) => <path key={i} d="M-5 0 H5" transform={`translate(${8 + i * 36} ${belt + 12}) rotate(${move * 6})`} stroke={ink} strokeWidth={2} />)}
          <rect x={-5} y={belt + 30} width={410} height={80} fill="#A78BFA" stroke={ink} strokeWidth={2.6} />
          {running && Array.from({ length: 9 }, (_, i) => {
            const x = -30 + move - i * gap;
            if (x < -60 || x > PW + 70) return null;
            return x < mid ? <Candy key={i} x={x} y={belt - 17} s={1.35} tilt={Math.sin(frame * 0.3 + i) * 8} /> : <Box key={i} x={x} y={belt} s={1.02} />;
          })}
          {/* the machine that does the magic */}
          <g transform={`translate(${mid} 0)`} stroke={ink} strokeWidth={3} strokeLinejoin="round" opacity={Math.min(1, pop(boxAt - 20))}>
            <rect x={-10} y={-10} width={20} height={108 + stamp * 18} fill="#94A3B8" />
            <path d={`M-62 ${98 + stamp * 18} H62 V${184 + stamp * 12} H-62 Z`} fill={red} />
            <g stroke="none"><Label x={0} y={134 + stamp * 16} text="MÁY" size={25} fill={colors.white} /><Label x={0} y={164 + stamp * 16} text="ĐÓNG HỘP" size={18} fill={colors.white} /></g>
            {[-46, 46].map((cx, i) => <circle key={cx} cx={cx} cy={112 + stamp * 18} r={5} fill={(frame + i * 6) % 14 < 7 ? gold : colors.white} strokeWidth={1.8} />)}
          </g>
          <Sign x={278} y={40} w={204} h={52} text="THẦN DƯỢC" size={27} fill={gold} scale={pop(labelAt)} />
          <Sign x={197} y={310} w={288} h={52} text="500.000 Đ / VIÊN" size={28} fill={green} scale={pop(priceAt)} tilt={1} />
        </Panel>
      </Stage>
      <Boom name="ding" at={6} volume={0.35} />
      {boxAt < NEVER && [0, 1, 2].map((i) => <Boom key={i} name="stamp" at={boxAt + i * 43} volume={0.35} />)}
      <Boom name="pop" at={labelAt} />
      <Boom name="ding" at={priceAt} />
    </>
  );
};

// --- the hundred -------------------------------------------------------------

const Face = ({ x, y, s, better, look, frame, hop = 0 }: { x: number; y: number; s: number; better: boolean; look: number; frame: number; hop?: number }) => (
  <g transform={`translate(${x + (better ? 0 : Math.sin(frame * 0.9 + look) * 0.6)} ${y - hop}) scale(${s})`} stroke={ink} strokeWidth={1.4} strokeLinejoin="round">
    <path d="M-6.6 9.5 V5 Q-6.6 0 0 0 Q6.6 0 6.6 5 V9.5 Z" fill={better ? green : "#CBD5E1"} />
    <circle cy={-3.6} r={5.4} fill={["#FCD9B8", "#F5C9A0", "#E8B48A"][look % 3]} />
    <path d="M-5.2 -4.4 Q-5 -9.2 0 -9.2 Q5 -9.2 5.2 -4.4 Q0 -7 -5.2 -4.4 Z" fill={["#111111", "#7C2D12", "#3F2A1D"][look % 3]} strokeWidth={0.8} />
    <path d={better ? "M-2.4 -2.4 Q0 0.8 2.4 -2.4" : "M-2.2 -0.4 Q0 -2.8 2.2 -0.4"} fill="none" strokeWidth={1.2} strokeLinecap="round" />
  </g>
);

export const CandyBuyers = ({ shot, unit, cue }: Props<"candy-buyers">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const buyAt = at(shot.buy_at);
  const betterAt = at(shot.better_at);
  const bossAt = at(shot.boss_at);
  const cols = 20;
  const count = Math.round(shot.better * interpolate(frame, [betterAt, betterAt + 26], [0, 1], clamp));
  const run = smooth(interpolate(frame, [bossAt - 14, bossAt + 12], [0, 1], clamp));
  return (
    <>
      <Stage unit={unit}>
        <Panel id="candy-buyers" x={0} y={0} w={PW} h={PH} fill="#FEF3C7">
          {/* An's stall */}
          <g stroke={ink} strokeWidth={2.8} strokeLinejoin="round">
            <rect x={118} y={58} width={158} height={86} fill="#FFEDD5" />
            <Person x={197} y={150} s={1.85} look="an" mood="glad" raise={0.55 + 0.35 * Math.sin(frame * 0.25)} />
            <rect x={108} y={116} width={178} height={36} fill={gold} />
            {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${100 + i * 32.4} 32 h32.4 v24 q-16.2 ${14 + Math.sin(frame * 0.12 + i) * 2} -32.4 0 Z`} fill={i % 2 ? colors.white : red} />)}
            <g stroke="none"><Label x={197} y={142} text="THẦN DƯỢC" size={24} /></g>
          </g>
          <Box x={62} y={150} s={0.86} />
          <Box x={326} y={150} s={0.86} />
          <rect x={-5} y={152} width={410} height={200} fill="#E2E8F0" stroke={ink} strokeWidth={2.6} />
          {Array.from({ length: shot.total }, (_, i) => {
            const c = i % cols;
            const r = Math.floor(i / cols);
            const enter = Math.min(1, pop(Math.max(0, buyAt - 14) + noise(i) * 18));
            if (enter <= 0) return null;
            const start = betterAt + (i / shot.better) * 26;
            const better = i < shot.better && frame >= start;
            const x = 16 + c * 19;
            const y = 180 + r * 25 + (1 - enter) * 40;
            const hop = better ? Math.abs(Math.sin((frame - start) * 0.22)) * 5 * Math.max(0.35, 1 - (frame - start) / 30) : 0;
            return <Face key={i} x={x} y={y} s={1.18} better={better} look={i * 7} frame={frame} hop={hop} />;
          })}
          {/* a candy for everyone */}
          {frame >= buyAt && frame < betterAt + 6 && Array.from({ length: 22 }, (_, i) => {
            const k = ((frame - buyAt + noise(i, 2) * 26) % 26) / 26;
            return <Pill key={i} x={197 + (noise(i, 3) - 0.5) * 360 * k} y={130 - Math.sin(k * Math.PI) * 60 + k * 150} s={0.62} tilt={frame * 14} />;
          })}
          <Sign x={197} y={320} w={300} h={44} text={frame < betterAt ? `${shot.total} NGƯỜI UỐNG` : `${count} NGƯỜI ĐỠ ĐAU!`} size={28} fill={frame < betterAt ? colors.white : green} scale={pop(buyAt)} tilt={0} />
          {run > 0 && (
            <g>
              <rect width={PW} height={PH} fill={ink} opacity={0.3 * run} />
              <Person x={470 - run * 190} y={336} s={3.2} look="sep" mood="glad" raise={0.8} step={run < 1 ? frame * 0.6 : 0} />
              <Suitcase x={150 + (1 - run) * 290} y={330} s={2} tilt={Math.sin(frame * 0.3) * 4} />
              <Speech x={150} y={196} w={236} lines={["BÁN CÔNG THỨC", "CHO TÔI!"]} fill={colors.white} scale={pop(bossAt + 10)} tail={74} size={23} />
            </g>
          )}
        </Panel>
      </Stage>
      {buyAt < NEVER && [0, 7, 14, 21].map((d) => <Boom key={d} name="tick" at={buyAt + d} />)}
      <Boom name="chime" at={betterAt} volume={0.4} />
      <Boom name="thud" at={bossAt < NEVER ? bossAt + 12 : NEVER} />
    </>
  );
};

// --- candy-test --------------------------------------------------------------

export const CandyTest = ({ shot, unit, cue }: Props<"candy-test">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const plainAt = at(shot.plain_at);
  const toldAt = at(shot.told_at);
  const resultAt = at(shot.result_at);
  const sameAt = at(shot.same_at);
  const stop = 1 - smooth(interpolate(frame, [plainAt - 12, plainAt], [0, 1], clamp));
  const w = 188;
  const fill = interpolate(frame, [resultAt, resultAt + 24], [0, 1], clamp);
  const sides = [
    { x: 0, title: "KẸO CỦA AN", back: "#FEF3C7", head: gold, count: shot.better, done: 1 },
    { x: 200, title: "KẸO THƯỜNG", back: "#FCE7F3", head: pink, count: Math.round(shot.better * fill), done: fill },
  ];
  return (
    <>
      <Stage unit={unit}>
        {sides.map((side, k) => (
          <Panel key={k} id={`candy-test-${k}`} x={side.x} y={0} w={w} h={PH} fill={side.back}>
            <rect x={0} y={0} width={w} height={42} fill={side.head} stroke={ink} strokeWidth={2.6} />
            <Label x={w / 2} y={29} text={side.title} size={23} />
            {k ? <>{[-1, 0, 1].map((i) => <Candy key={i} x={w / 2 + i * 50} y={76} s={0.86} tilt={i * 14 + Math.sin(frame * 0.12 + i) * 6} />)}</> : <Box x={w / 2 - 4} y={104} s={0.76} />}
            {Array.from({ length: 100 }, (_, i) => {
              const c = i % 10;
              const r = Math.floor(i / 10);
              const enter = k ? Math.min(1, pop(plainAt + 6 + noise(i) * 20)) : 1;
              if (enter <= 0) return null;
              const better = i < shot.better * side.done;
              const start = k ? resultAt + (i / shot.better) * 24 : -100;
              const hop = better ? Math.max(0, Math.sin(Math.min(1, (frame - start) / 10) * Math.PI)) * 8 + (frame >= sameAt ? Math.abs(Math.sin(frame * 0.25 + c * 0.4)) * 3 : 0) : 0;
              return <Face key={i} x={13 + c * 18} y={123 + r * 16.4 + (1 - enter) * 30} s={0.92} better={better} look={i * 7 + k} frame={frame} hop={hop} />;
            })}
            {k === 1 && frame >= plainAt + 14 && frame < resultAt && Array.from({ length: 16 }, (_, i) => {
              const t = ((frame - plainAt + noise(i, 2) * 34) % 34) / 34;
              return <Pill key={i} x={14 + noise(i, 5) * 160} y={90 + t * 180} s={0.52} tilt={frame * 12} />;
            })}
            <rect x={0} y={284} width={w} height={70} fill={colors.white} stroke={ink} strokeWidth={2.6} />
            {k === 0 || frame >= resultAt ? (
              <>
                <Label x={w / 2 - 42} y={334} text={`${side.count}`} size={50} />
                <Label x={w / 2 + 42} y={312} text="NGƯỜI" size={18} />
                <Label x={w / 2 + 42} y={333} text="ĐỠ ĐAU" size={18} />
              </>
            ) : (
              <Label x={w / 2} y={332} text="? ? ?" size={36} />
            )}
          </Panel>
        ))}
        {/* what she tells them */}
        <Speech x={294} y={104} w={176} lines={["ĐÂY LÀ", "THẦN DƯỢC ĐÓ!"]} fill={colors.main} scale={frame < resultAt - 4 ? pop(toldAt) : 0} tail={0} size={18} />
        {/* stopping the deal */}
        {stop > 0 && (
          <g opacity={stop}>
            <Panel id="candy-stop" x={0} y={0} w={PW} h={PH} fill="#FDE68A">
              <rect x={-5} y={280} width={410} height={80} fill="#E2E8F0" stroke={ink} strokeWidth={2.6} />
              <Person x={62} y={322} s={2.5} look="an" mood="shock" raise={0.7} />
              <Person x={332} y={322} s={2.5} look="sep" mood="shock" raise={0.3} />
              <Suitcase x={332} y={336} s={0.95} />
              <Person x={197} y={330 - (1 - Math.min(1, pop(2))) * 60} s={3.1} look="binh" mood="calm" raise={0.62} />
              <Speech x={197} y={132} w={206} lines={["KHOAN ĐÃ!"]} fill={red} color={colors.white} scale={pop(6)} tail={0} size={31} />
            </Panel>
          </g>
        )}
        {pop(sameAt) > 0.01 && (
          <g transform={`translate(194 196) scale(${1.7 - 0.7 * Math.min(1.1, pop(sameAt))})`}>
            <circle r={47} cx={5} cy={5} fill={ink} />
            <circle r={47} fill={colors.main} stroke={ink} strokeWidth={4} />
            <path d="M-23 -10 H23 M-23 12 H23" stroke={ink} strokeWidth={12} strokeLinecap="round" />
          </g>
        )}
      </Stage>
      <Boom name="scratch" at={3} volume={0.4} />
      <Boom name="pop" at={toldAt} />
      <Boom name="chime" at={resultAt} volume={0.35} />
      <Boom name="stamp" at={sameAt} volume={0.6} />
    </>
  );
};

// --- candy-belief ------------------------------------------------------------

const Gauge = ({ x, y, pain }: { x: number; y: number; pain: number }) => (
  <g transform={`translate(${x} ${y})`} stroke={ink} strokeWidth={2.8}>
    <rect x={-15} y={0} width={30} height={112} rx={10} fill={colors.white} />
    <rect x={-11} y={4 + 104 * (1 - pain)} width={22} height={104 * pain} rx={7} fill={pain > 0.5 ? red : green} strokeWidth={0} />
    <g stroke="none"><Label x={0} y={-9} text="ĐAU" size={19} /></g>
  </g>
);

export const CandyBelief = ({ shot, unit, cue }: Props<"candy-belief">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const beliefAt = at(shot.belief_at);
  const timeAt = at(shot.time_at);
  const painA = 1 - 0.8 * smooth(interpolate(frame, [beliefAt + 8, beliefAt + 34], [0, 1], clamp));
  const painB = 1 - 0.8 * smooth(interpolate(frame, [timeAt, timeAt + 24], [0, 1], clamp));
  const spin = Math.max(0, frame - timeAt + 24) * 16;
  const w = 188;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="candy-belief-a" x={0} y={0} w={w} h={PH} fill={painA < 0.5 ? "#D9F99D" : "#FECACA"}>
          <rect x={-5} y={292} width={210} height={70} fill="#E2E8F0" stroke={ink} strokeWidth={2.6} />
          <Person x={74} y={318} s={2.35} look="dung" mood={painA < 0.5 ? "glad" : "shock"} raise={painA < 0.5 ? 0.6 : 0.95} />
          <Bolts x={74} y={212} pain={painA < 0.3 ? 0 : painA} frame={frame} s={1.02} />
          <Gauge x={160} y={172} pain={painA} />
          {pop(beliefAt) > 0.01 && (
            <g transform={`translate(94 74) scale(${pop(beliefAt)})`}>
              <circle cx={-14} cy={74} r={6} fill={colors.white} stroke={ink} strokeWidth={2.4} />
              <circle cx={-8} cy={57} r={9} fill={colors.white} stroke={ink} strokeWidth={2.4} />
              <rect x={-86} y={-46} width={172} height={94} rx={30} fill={colors.white} stroke={ink} strokeWidth={3} />
              <Label x={0} y={-16} text="MÌNH UỐNG" size={21} />
              <Label x={0} y={9} text="THUỐC RỒI" size={21} />
              <Label x={0} y={34} text="MÀ!" size={21} />
            </g>
          )}
          {frame < beliefAt && <Candy x={92} y={70 + Math.sin(frame * 0.15) * 5} s={2.1} tilt={Math.sin(frame * 0.12) * 12} />}
          {frame < beliefAt && pop(14) > 0.01 && <g transform={`translate(92 70) scale(${pop(14)})`} stroke={red} strokeWidth={11} strokeLinecap="round"><path d="M-42 -36 L42 36 M42 -36 L-42 36" stroke={ink} strokeWidth={16} /><path d="M-42 -36 L42 36 M42 -36 L-42 36" /></g>}
          <Tag x={94} y={326} w={150} h={34} text="VÌ TIN" size={24} fill={colors.main} scale={pop(beliefAt + 6)} />
        </Panel>
        <Panel id="candy-belief-b" x={200} y={0} w={w} h={PH} fill={painB < 0.5 ? "#D9F99D" : "#FECACA"}>
          <rect x={-5} y={292} width={210} height={70} fill="#E2E8F0" stroke={ink} strokeWidth={2.6} />
          <Person x={74} y={318} s={2.35} look={11} mood={painB < 0.5 ? "glad" : "shock"} raise={painB < 0.5 ? 0.6 : 0.95} />
          <Bolts x={74} y={212} pain={painB < 0.3 ? 0 : painB} frame={frame} s={1.02} />
          <Gauge x={160} y={172} pain={painB} />
          <g transform={`translate(94 74) scale(${0.9 + 0.1 * pop(timeAt - 24)})`} stroke={ink} strokeWidth={3} strokeLinecap="round">
            <circle r={48} fill={colors.white} />
            {Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 -42 V-36" transform={`rotate(${i * 30})`} />)}
            <path d="M0 0 V-33" transform={`rotate(${spin + frame * 0.5})`} strokeWidth={5} />
            <path d="M0 0 V-22" transform={`rotate(${spin / 12 + 60})`} strokeWidth={7} />
            <circle r={5} fill={red} />
          </g>
          <Tag x={94} y={326} w={150} h={34} text="TỰ HẾT" size={24} fill={colors.main} scale={pop(timeAt + 4)} />
        </Panel>
      </Stage>
      <Boom name="stamp" at={14} volume={0.4} />
      <Boom name="pop" at={beliefAt} />
      {timeAt < NEVER && [-20, -12, -4].map((d) => <Boom key={d} name="tick" at={timeAt + d} />)}
      <Boom name="ding" at={timeAt} volume={0.35} />
    </>
  );
};

// --- candy-germ --------------------------------------------------------------

export const CandyGerm = ({ shot, unit, cue }: Props<"candy-germ">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const nameAt = at(shot.name_at);
  const germAt = at(shot.germ_at);
  const turn = smooth(interpolate(frame, [germAt - 34, germAt - 14], [0, 1], clamp));
  const since = Math.max(0, frame - germAt + 14);
  const laugh = Math.abs(Math.sin(frame * 0.4)) * 6;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="candy-germ" x={0} y={0} w={PW} h={PH} fill={turn > 0.5 ? "#E9D5FF" : "#D9F99D"}>
          {Array.from({ length: 14 }, (_, i) => <path key={i} d="M0 0 L-24 -420 L24 -420 Z" transform={`translate(197 190) rotate(${i * 25.7 + frame * 0.4})`} fill={turn > 0.5 ? "#D8B4FE" : "#BEF264"} opacity={0.7} />)}
          <rect x={-5} y={290} width={410} height={70} fill="#E2E8F0" stroke={ink} strokeWidth={2.6} />
          {/* feeling better: true */}
          <g transform={`translate(${-420 * turn} 0)`}>
            <Person x={197} y={322 - Math.abs(Math.sin(frame * 0.24)) * 12} s={2.9} look="dung" mood="glad" raise={0.85} />
            {Array.from({ length: 7 }, (_, i) => {
              const k = ((frame + i * 9) % 60) / 60;
              return <path key={i} opacity={1 - k} transform={`translate(${70 + noise(i, 2) * 254} ${270 - k * 150}) scale(${0.9 + noise(i) * 0.8})`} d="M0 8 Q-13 -1 -8 -8 Q-3 -12 0 -5 Q3 -12 8 -8 Q13 -1 0 8 Z" fill="#FB7185" stroke={ink} strokeWidth={2} />;
            })}
          </g>
          <Sign x={197} y={50} w={326} h={66} text="HIỆU ỨNG PLACEBO" size={28} scale={pop(nameAt)} />
          {/* the illness itself: not impressed */}
          {turn > 0 && (
            <g transform={`translate(${420 * (1 - turn)} 0)`}>
              <g transform={`translate(197 ${206 - laugh}) rotate(${Math.sin(frame * 0.2) * 4})`} stroke={ink} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round">
                {Array.from({ length: 12 }, (_, i) => <g key={i} transform={`rotate(${i * 30 + Math.sin(frame * 0.15 + i) * 4})`}><path d="M0 -68 V-88" strokeWidth={7} /><circle cy={-92} r={8} fill="#A855F7" /></g>)}
                <circle r={72} fill="#A855F7" />
                <circle cx={-34} cy={36} r={9} fill="#7E22CE" strokeWidth={2.4} />
                <circle cx={44} cy={-34} r={7} fill="#7E22CE" strokeWidth={2.4} />
                <path d="M-40 -26 L-14 -14 M40 -26 L14 -14" strokeWidth={6} />
                <circle cx={-22} cy={-4} r={10} fill={colors.white} strokeWidth={3} />
                <circle cx={22} cy={-4} r={10} fill={colors.white} strokeWidth={3} />
                <circle cx={-20} cy={-2} r={4} fill={ink} />
                <circle cx={20} cy={-2} r={4} fill={ink} />
                <path d="M-32 18 Q0 58 32 18 Z" fill="#7F1D1D" strokeWidth={3.4} />
                <path d="M-22 20 H22 L18 27 H-18 Z" fill={colors.white} strokeWidth={2} />
              </g>
              {/* candies, bouncing off */}
              {[0, 1, 2].map((i) => {
                const k = ((since + i * 11) % 33) / 33;
                const side = i % 2 ? 1 : -1;
                const gone = k < 0.5 ? k * 2 : 1 - (k - 0.5) * 1.6;
                return <Candy key={i} x={197 + side * (220 - 128 * gone)} y={(k < 0.5 ? 250 - Math.sin(k * Math.PI * 2) * 60 : 250 + (k - 0.5) * 160) - i * 20} s={1.2} tilt={since * 13 + i * 60} />;
              })}
              <Sign x={197} y={318} w={290} h={48} text="BỆNH VẪN CÒN ĐÓ!" size={25} fill="#FCA5A5" scale={pop(germAt)} tilt={-1} />
            </g>
          )}
        </Panel>
      </Stage>
      <Boom name="ding" at={nameAt} />
      <Boom name="whoosh" at={germAt < NEVER ? germAt - 34 : NEVER} volume={0.35} />
      {germAt < NEVER && [0, 11, 22].map((d) => <Boom key={d} name="tick" at={germAt + d} />)}
      <Boom name="thud" at={germAt} />
    </>
  );
};

// --- candy-ring --------------------------------------------------------------

// A boxer: a capsule or a candy, with gloves, legs and a face.
const Boxer = ({ x, y, kind, frame, punch = 0, down = 0, glad = false }: { x: number; y: number; kind: "drug" | "candy"; frame: number; punch?: number; down?: number; glad?: boolean }) => {
  const dir = kind === "drug" ? 1 : -1;
  const bob = down ? 0 : Math.abs(Math.sin(frame * 0.25 + (dir > 0 ? 0 : 1.2))) * 6;
  return (
    <g transform={`translate(${x} ${y - bob}) rotate(${-dir * 88 * down})`} stroke={ink} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
      <path d={`M-12 -30 L${-15 - Math.sin(frame * 0.25) * 3} ${bob * 0.8} M12 -30 L${15 + Math.sin(frame * 0.25) * 3} ${bob * 0.8}`} strokeWidth={8} />
      {kind === "drug" ? (
        <>
          <rect x={-28} y={-126} width={56} height={102} rx={28} fill={colors.white} />
          <path d="M-28 -74 V-98 Q-28 -126 0 -126 Q28 -126 28 -98 V-74 Z" fill={colors.sky} />
        </>
      ) : (
        <>
          <path d="M-20 -112 L-34 -134 L0 -126 L34 -134 L20 -112 Z" fill={pink} />
          <path d="M-16 -36 L-30 -18 L0 -24 L30 -18 L16 -36 Z" fill={pink} />
          <rect x={-30} y={-118} width={60} height={86} rx={22} fill={colors.white} />
          <path d="M-29 -50 L-4 -34 M29 -50 L8 -36" stroke={pink} strokeWidth={8} />
        </>
      )}
      <circle cx={-10} cy={-86} r={4.4} fill={ink} />
      <circle cx={10} cy={-86} r={4.4} fill={ink} />
      <path d={down ? "M-8 -66 Q0 -74 8 -66" : glad ? "M-10 -72 Q0 -60 10 -72 Z" : "M-7 -68 H7"} fill={glad ? colors.white : "none"} />
      {!down && <path d="M-17 -97 L-5 -93 M17 -97 L5 -93" />}
      {[0, 1].map((i) => {
        const reach = i ? punch * 40 : Math.sin(frame * 0.3) * 4;
        const gx = glad ? (i ? 40 : -40) : dir * (36 + reach);
        const gy = glad ? -128 - Math.sin(frame * 0.4) * 5 : -66 + i * -12;
        return (
          <g key={i}>
            <path d={`M${glad ? (i ? 24 : -24) : dir * 18} -64 L${gx} ${gy}`} strokeWidth={8} />
            <circle cx={gx} cy={gy} r={14} fill={red} />
          </g>
        );
      })}
    </g>
  );
};

export const CandyRing = ({ shot, unit, cue }: Props<"candy-ring">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const fightAt = at(shot.fight_at);
  const scoreAt = at(shot.score_at);
  const winAt = at(shot.win_at);
  const run = interpolate(frame, [scoreAt - 30, scoreAt + 8], [0, 1], clamp);
  const fight = frame >= fightAt && frame < scoreAt;
  const punch = fight ? Math.max(0, Math.sin(frame * 0.45)) : frame >= winAt - 14 && frame < winAt + 2 ? 1 : 0;
  const jab = fight ? Math.max(0, -Math.sin(frame * 0.45)) : 0;
  const down = interpolate(frame, [winAt - 6, winAt + 6], [0, 1], { ...clamp, easing: (t) => t * t });
  const won = frame >= winAt + 6;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="candy-ring" x={0} y={0} w={PW} h={PH} fill="#1E3A8A">
          {[60, 197, 334].map((x, i) => <path key={x} d={`M${x} -10 L${x + Math.sin(frame * 0.06 + i * 2) * 30 - 60} 300 h120 Z`} fill={colors.main} opacity={0.2} />)}
          {/* the crowd */}
          {Array.from({ length: 24 }, (_, i) => <circle key={i} cx={(i % 12) * 35 + 6 + (i > 11 ? 16 : 0)} cy={150 + Math.floor(i / 12) * 20 - Math.abs(Math.sin(frame * 0.2 + i * 1.3)) * 6} r={13} fill={["#1E40AF", "#1D4ED8", "#312E81"][i % 3]} stroke={ink} strokeWidth={2} />)}
          <path d="M-10 356 L22 266 H372 L404 356 Z" fill="#E0F2FE" stroke={ink} strokeWidth={3} />
          {[0, 1, 2].map((i) => <path key={i} d={`M16 ${186 + i * 26} H378`} stroke={[red, colors.white, colors.sky][i]} strokeWidth={5} />)}
          {[14, 380].map((x) => <rect key={x} x={x - 7} y={172} width={14} height={104} rx={4} fill={gold} stroke={ink} strokeWidth={2.8} />)}
          <Boxer x={126 + punch * 34} y={320} kind="drug" frame={frame} punch={punch} glad={won} />
          <Boxer x={272 - jab * 26 + down * -34} y={320 - Math.sin(down * Math.PI) * 30} kind="candy" frame={frame} punch={jab} down={down} />
          {won && [0, 1, 2].map((i) => { const a = frame * 0.2 + i * 2.1; return <path key={i} transform={`translate(${306 + Math.cos(a) * 24} ${262 + Math.sin(a) * 8})`} d="M0 -9 L2.5 -2.5 L9 0 L2.5 2.5 L0 9 L-2.5 2.5 L-9 0 L-2.5 -2.5 Z" fill={gold} stroke={ink} strokeWidth={1.8} />; })}
          {(punch > 0.8 || jab > 0.8) && <path transform="translate(200 216) scale(1.1)" d="M0 -26 L7 -9 L25 -13 L12 1 L24 16 L6 12 L0 28 L-7 12 L-24 16 L-12 1 L-25 -13 L-7 -9 Z" fill={colors.main} stroke={ink} strokeWidth={2.6} strokeLinejoin="round" />}
          {/* the scoreboard */}
          {[{ x: 102, name: "THUỐC MỚI", v: shot.drug, fill: colors.sky }, { x: 292, name: "VIÊN KẸO", v: shot.candy, fill: pink }].map((b) => (
            <g key={b.x} transform={`translate(${b.x} 62) scale(${pop(6)})`}>
              <rect x={-84} y={-48} width={176} height={96} rx={10} fill={ink} />
              <rect x={-90} y={-54} width={176} height={96} rx={10} fill={b.fill} stroke={ink} strokeWidth={3} />
              <Label x={-2} y={-28} text={b.name} size={21} />
              <Label x={run > 0 ? -34 : -2} y={26} text={run > 0 ? `${Math.round(b.v * run)}` : "?"} size={46} />
              {run > 0 && <><Label x={42} y={4} text="NGƯỜI" size={15} /><Label x={42} y={23} text="ĐỠ" size={15} /></>}
            </g>
          ))}
          <Tag x={197} y={124} w={82} h={28} text="VÍ DỤ" size={18} fill={colors.main} scale={pop(scoreAt - 30)} tilt={-4} />
          <Sign x={126} y={318} w={186} h={44} text="THUỐC THẬT" size={25} fill={green} scale={pop(winAt + 6)} />
        </Panel>
      </Stage>
      <Boom name="ding" at={6} />
      {fightAt < NEVER && [0, 14, 28, 42].map((d) => (fightAt + d < scoreAt ? <Boom key={d} name="thud" at={fightAt + d} volume={0.3} /> : null))}
      <Boom name="stamp" at={scoreAt} />
      <Boom name="impact" at={winAt} volume={0.4} />
    </>
  );
};

// --- candy-pay ---------------------------------------------------------------

export const CandyPay = ({ shot, unit, cue }: Props<"candy-pay">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const payAt = at(shot.pay_at);
  const openAt = at(shot.open_at);
  const jokeAt = at(shot.joke_at);
  const hand = smooth(interpolate(frame, [payAt - 14, payAt + 4], [0, 1], clamp));
  const open = interpolate(frame, [openAt - 2, openAt + 5], [0, 1], clamp);
  const opened = frame >= openAt;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="candy-pay" x={0} y={0} w={PW} h={PH} fill={colors.white}>
          <Office frame={frame} fill="#FEF9C3" />
          <Person x={102} y={318} s={2.9} look="an" mood={opened ? "shock" : "glad"} raise={opened ? 0.95 : 0.4 + 0.3 * Math.abs(Math.sin(frame * 0.3))} />
          <Person x={318} y={318} s={2.9} look="sep" mood={opened ? "glad" : "calm"} raise={frame >= jokeAt ? 0.6 + 0.12 * Math.sin(frame * 0.4) : opened ? 0.75 : 0.35} />
          <rect x={92} y={286} width={210} height={14} rx={4} fill={wood} stroke={ink} strokeWidth={2.8} />
          <path d="M110 300 V350 M284 300 V350" stroke={ink} strokeWidth={8} />
          <Suitcase x={276 - hand * 78} y={287} s={1.4} open={open} tilt={hand < 1 ? -6 * Math.sin(hand * Math.PI) : 0} />
          {/* a fountain of candy, piling up round An */}
          {opened && Array.from({ length: 46 }, (_, i) => {
            const t = frame - openAt - noise(i, 1) * 26;
            if (t < 0) return null;
            const k = Math.min(1, t / 26);
            const tx = 16 + noise(i, 2) * 250;
            const ty = 338 - noise(i, 3) * 34;
            return <Candy key={i} x={198 + (tx - 198) * k} y={236 + (ty - 236) * k - Math.sin(k * Math.PI) * (120 + noise(i, 4) * 90)} s={0.85 + noise(i, 5) * 0.3} tilt={k < 1 ? t * 17 : noise(i, 6) * 360} />;
          })}
          <Speech x={96} y={118} w={150} lines={["GIÀU RỒI!"]} fill={green} scale={opened ? 0 : pop(payAt + 4)} tail={4} size={26} />
          <Speech x={110} y={118} w={130} lines={["KẸO HẢ?"]} fill={colors.white} scale={frame < jokeAt ? pop(openAt + 10) : 0} tail={-8} size={26} />
          <Speech x={258} y={124} w={238} lines={["CỨ TIN LÀ", "TIỀN ĐI!"]} fill={colors.main} scale={pop(jokeAt)} tail={50} size={34} />
        </Panel>
      </Stage>
      <Boom name="thud" at={payAt < NEVER ? payAt + 3 : NEVER} />
      <Boom name="boing" at={openAt} volume={0.4} />
      {openAt < NEVER && [6, 12, 18, 24].map((d) => <Boom key={d} name="pop" at={openAt + d} volume={0.3} />)}
      <Boom name="pop" at={jokeAt} volume={0.5} />
    </>
  );
};
