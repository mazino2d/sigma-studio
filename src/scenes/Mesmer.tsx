// Mesmer's magnetism on trial (schema.ts "tree-hug", "magic-tub",
// "royal-order", "orchard", "magic-cups", "belief-head", "sugar-pill",
// "two-wards", "farewell", "hug-crowd"): the placebo effect and the control
// group, told with the French royal commission of 1784. A blindfolded boy
// faints at the wrong tree, a lady has a fit over plain water and is soothed by
// the charmed cup; today's medicines have to beat a sugar pill.
import type { ReactNode } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { colors } from "../theme";
import { Cloud, Label, Panel, Sky, Speech, Stage, Tag } from "./Cadets";
import { type Mood, noise, Person, usePopAt } from "./Insurance";
import { type Props, Sfx } from "./Shot";

const ink = colors.ink;
const red = "#EF4444";
const green = "#4ADE80";
const leaf = "#65A30D";
const pink = "#FCA5A5";
const gold = "#FACC15";
const violet = "#7C3AED";
const skin = "#FCD9B8";
const wood = "#A16207";
const paper = "#FFFBEB";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const smooth = (t: number) => t * t * (3 - 2 * t);
const NEVER = 1e9;
const PW = 394;
const PH = 346;
const BRIGHT = [red, colors.main, "#A7F3D0", colors.sky, "#C4B5FD", colors.orange, "#FBCFE8"];

const useAt = (cue: Props<"tree-hug">["cue"]) => (phrase?: string) => cue(phrase) ?? NEVER;
const Boom = ({ name, at, volume = 0.45 }: { name: string; at: number; volume?: number }) => (at < NEVER ? <Sfx name={name} delay={at} volume={volume} /> : null);

// A path through [frame, value] stops, eased, tolerant of cues that fall
// closer together than planned.
const along = (frame: number, stops: [number, number][]) => {
  const xs: number[] = [];
  for (const [f] of stops) xs.push(xs.length ? Math.max(xs.at(-1)! + 1, f) : f);
  return interpolate(frame, xs, stops.map(([, v]) => v), { ...clamp, easing: smooth });
};

// --- the cast of 1784 --------------------------------------------------------

type Role = "mesmer" | "pupil" | "franklin" | "king" | "lady" | "boy" | "wig";

const Curls = ({ fill = "#F8FAFC", long = false }: { fill?: string; long?: boolean }) => (
  <g fill={fill} strokeWidth={1.6}>
    {(long ? [-46, -40, -34, -28] : [-44, -37]).flatMap((y) => [-12, 12].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r={4} />))}
    <path d="M-13 -46 Q-15 -61 0 -61 Q15 -61 13 -46 Q8 -52 0 -51.5 Q-8 -52 -13 -46 Z" />
  </g>
);

// A Person in period dress, feet on (x, y); `blind` ties a red blindfold on,
// `tilt` leans the whole figure about its feet.
const Folk = ({ x, y, s = 1, role, mood = "calm", step = 0, raise = 0, tilt = 0, blind = false, frame, color, children }: {
  x: number; y: number; s?: number; role: Role | number; mood?: Mood; step?: number; raise?: number; tilt?: number; blind?: boolean; frame: number; color?: string; children?: ReactNode;
}) => {
  const bob = -Math.abs(Math.sin(step)) * 2;
  const hand = `translate(9 -31) rotate(${-20 - 130 * raise})`;
  const body = color ?? (role === "mesmer" ? violet : role === "pupil" ? "#2563EB" : role === "franklin" ? "#92400E" : role === "king" ? "#1D4ED8" : role === "lady" ? "#F472B6" : role === "boy" ? colors.orange : role === "wig" ? "#0F766E" : undefined);
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`} stroke={ink} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round">
      <g transform={`translate(0 ${bob})`}>
        {role === "king" && <path d="M-10 -33 L-22 0 H22 L10 -33 Z" fill={red} />}
        {role === "king" && <path d="M-22 -3 H22" stroke={colors.white} strokeWidth={6} />}
        {role === "franklin" && <path d="M-12 -46 Q-18 -38 -14 -29 L14 -29 Q18 -38 12 -46 Z" fill="#CBD5E1" />}
        {role === "mesmer" && <path d="M-10 -34 L-19 -1 H19 L10 -34 Z" fill="#5B21B6" />}
      </g>
      <Person x={0} y={0} look={typeof role === "number" ? role : role === "boy" ? 4 : 1} mood={mood} step={step} raise={raise} color={body} />
      <g transform={`translate(0 ${bob})`}>
        {role === "mesmer" && (
          <>
            <path d="M-9 -33 L-13 -2 H13 L9 -33 Q0 -38 -9 -33 Z" fill={violet} />
            {[[-4, -25], [5, -18], [-6, -10], [6, -7]].map(([sx, sy], i) => <Star key={i} x={sx!} y={sy!} s={0.32 + 0.08 * Math.sin(frame * 0.2 + i)} />)}
          </>
        )}
        {role === "lady" && (
          <>
            <path d="M-9 -22 Q-28 -16 -30 0 H30 Q28 -16 9 -22 Z" fill="#F472B6" />
            <path d="M-24 -8 q6 7 12 0 t12 0 t12 0 t12 0" fill="none" stroke={colors.white} strokeWidth={2.4} />
          </>
        )}
        {(role === "mesmer" || role === "pupil" || role === "wig") && <Curls fill={role === "wig" ? "#E7E5E4" : "#F8FAFC"} />}
        {role === "king" && <Curls long />}
        {role === "king" && <path d="M-11 -59 L-13 -71 L-6 -65 L0 -74 L6 -65 L13 -71 L11 -59 Z" fill={gold} />}
        {role === "lady" && (
          <>
            <path d="M-12 -44 Q-19 -50 -15 -57 Q-22 -65 -15 -71 Q-17 -84 -5 -84 Q0 -91 6 -84 Q17 -84 15 -71 Q22 -65 15 -57 Q19 -50 12 -44 Q7 -52 0 -51.5 Q-7 -52 -12 -44 Z" fill="#E9D5FF" />
            <path d="M-9 -58 q4 -5 9 0 t9 0 M-9 -68 q4 -5 9 0 t9 0 M-6 -77 q3 -4 6 0 t6 0" fill="none" strokeWidth={1.5} />
            {[-1, 1].map((d) => <path key={d} d={`M${d * 12} -46 q${d * 6} 4 ${d * 1} 8 q${d * 5} 3 ${d * 1} 7`} fill="none" stroke="#C4B5FD" strokeWidth={4} />)}
            <path d="M0 -55 L-9 -60 V-50 Z M0 -55 L9 -60 V-50 Z" fill={red} strokeWidth={1.4} />
            {[-1, 1].map((d) => <circle key={d} cx={d * 6.6} cy={-39.5} r={2} fill="#FB7185" opacity={0.7} strokeWidth={0} />)}
            {[-6, -2, 2, 6].map((x) => <circle key={x} cx={x} cy={-31.5} r={1.8} fill={colors.white} strokeWidth={1} />)}
          </>
        )}
        {role === "franklin" && (
          <>
            <path d="M-11 -44 Q-12 -56.5 0 -56.5 Q12 -56.5 11 -44 Q6 -50 0 -50 Q-6 -50 -11 -44 Z" fill={skin} strokeWidth={1.6} />
            <path d="M-12 -48 Q-19 -40 -13 -30 Q-9 -36 -10.5 -46 Z M12 -48 Q19 -40 13 -30 Q9 -36 10.5 -46 Z" fill="#CBD5E1" strokeWidth={1.6} />
            <circle cx={-4.4} cy={-43} r={3.6} fill="none" strokeWidth={1.4} />
            <circle cx={4.4} cy={-43} r={3.6} fill="none" strokeWidth={1.4} />
          </>
        )}
        {blind && (
          <>
            <path d="M-11 -44 l-8 -5 l1 7 l-3 4 l10 -2 Z" fill={red} strokeWidth={1.4} />
            <rect x={-12} y={-47} width={24} height={7.5} rx={2} fill={red} strokeWidth={1.8} />
          </>
        )}
        {(role === "mesmer" || role === "pupil") && (
          <g transform={hand}>
            <line y1={14} y2={34} strokeWidth={3} />
            <Star x={0} y={36} s={0.6 + 0.12 * Math.sin(frame * 0.4)} />
          </g>
        )}
        {children}
      </g>
    </g>
  );
};

const Star = ({ x, y, s = 1, fill = colors.main }: { x: number; y: number; s?: number; fill?: string }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 -11 L2.8 -2.8 L11 0 L2.8 2.8 L0 11 L-2.8 2.8 L-11 0 L-2.8 -2.8 Z" fill={fill} stroke={ink} strokeWidth={2} strokeLinejoin="round" />
);

const Heart = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 8 Q-13 -1 -8 -8 Q-3 -12 0 -5 Q3 -12 8 -8 Q13 -1 0 8 Z" fill="#FB7185" stroke={ink} strokeWidth={2} strokeLinejoin="round" />
);

// Hearts drifting up from (x, y), one after another.
const Hearts = ({ x, y, since, spread = 40, count = 6 }: { x: number; y: number; since: number; spread?: number; count?: number }) => (
  <>
    {Array.from({ length: count }, (_, i) => {
      const t = since - i * 6;
      if (t < 0) return null;
      const k = (t % 48) / 48;
      return <g key={i} opacity={1 - k * k}><Heart x={x + (noise(i, 3) - 0.5) * 2 * spread + Math.sin(t * 0.15) * 4} y={y - k * 74} s={0.7 + noise(i) * 0.6} /></g>;
    })}
  </>
);

// A garden tree standing on (x, y), about 190 tall; `glow` (0 to 1) charms it.
const Tree = ({ x, y, s = 1, frame, glow = 0, seed = 0, shake = 0 }: { x: number; y: number; s?: number; frame: number; glow?: number; seed?: number; shake?: number }) => {
  const sway = Math.sin(frame * 0.05 + seed * 2) * 1.4 + Math.sin(frame * 1.4) * shake * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={ink} strokeWidth={2.6} strokeLinejoin="round">
      {glow > 0.01 && (
        <g transform={`translate(0 -132) rotate(${frame * 0.6})`} opacity={0.55 * glow} stroke="none">
          {Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 0 L-15 -128 L15 -128 Z" transform={`rotate(${i * 30})`} fill={colors.main} />)}
        </g>
      )}
      <path d="M-17 2 Q-11 -20 -11 -84 H11 Q11 -20 18 2 Z" fill={wood} />
      <path d="M-4 -18 V-44 M5 -52 V-70" fill="none" strokeWidth={1.8} strokeLinecap="round" />
      <g transform={`rotate(${sway} 0 -80)`}>
        <path d="M-52 -84 Q-80 -96 -64 -122 Q-70 -154 -38 -158 Q-22 -190 8 -180 Q40 -190 48 -160 Q78 -154 66 -122 Q82 -96 52 -84 Q24 -70 0 -80 Q-26 -70 -52 -84 Z" fill={glow > 0.5 ? "#BEF264" : seed % 2 ? "#22C55E" : green} />
        <path d="M-40 -108 q8 8 18 2 M4 -146 q10 8 20 0 M20 -106 q8 7 18 1" fill="none" strokeWidth={2} strokeLinecap="round" />
        {[[-34, -134], [26, -126], [-6, -104], [44, -104]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={5.5} fill={colors.orange} strokeWidth={1.8} />)}
      </g>
      {glow > 0.5 && [[-66, -148], [66, -150], [-78, -92], [80, -84], [0, -198]].map(([sx, sy], i) => <Star key={i} x={sx!} y={sy! + Math.sin(frame * 0.1 + i) * 4} s={0.8 + 0.4 * Math.sin(frame * 0.18 + i * 1.7)} fill={colors.white} />)}
    </g>
  );
};

const GROUND = 286;

// The garden: sky, hills, a hedge and the lawn, wide enough for a moving view.
const Garden = ({ frame, from = -200, to = 1000 }: { frame: number; from?: number; to?: number }) => (
  <>
    <path d={`M${from} 236 ${Array.from({ length: Math.ceil((to - from) / 160) }, (_, i) => `q40 ${-44 - noise(i) * 22} 80 -8 t80 8`).join(" ")} V400 H${from} Z`} fill="#A7F3D0" stroke={ink} strokeWidth={2.2} />
    <path d={`M${from} 262 ${Array.from({ length: Math.ceil((to - from) / 30) }, () => "q15 -18 30 0").join(" ")} V400 H${from} Z`} fill={leaf} stroke={ink} strokeWidth={2.2} />
    <rect x={from} y={GROUND - 10} width={to - from} height={900} fill="#BBF7D0" stroke={ink} strokeWidth={2.6} />
    {Array.from({ length: Math.ceil((to - from) / 34) }, (_, i) => {
      const x = from + i * 34 + noise(i, 4) * 20;
      const y = GROUND + 12 + noise(i, 5) * 44;
      return i % 3 ? <path key={i} d={`M${x - 4} ${y} l2 -7 l2 7 l3 -6 l1 6`} fill="none" stroke="#15803D" strokeWidth={1.8} strokeLinecap="round" /> : <circle key={i} cx={x} cy={y + Math.sin(frame * 0.1 + i)} r={3} fill={BRIGHT[i % 7]} stroke={ink} strokeWidth={1.4} />;
    })}
  </>
);

// An arm thrown round a trunk, over the drawing of the tree.
const Hug = ({ x, y, s, color = colors.orange }: { x: number; y: number; s: number; color?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" strokeLinecap="round">
    <path d="M7 -28 Q18 -33 30 -29" stroke={ink} strokeWidth={9} />
    <path d="M7 -28 Q18 -33 30 -29" stroke={color} strokeWidth={5.4} />
    <circle cx={32} cy={-29} r={3.4} fill={skin} stroke={ink} strokeWidth={1.6} />
  </g>
);

const Dizzy = ({ x, y, frame, s = 1 }: { x: number; y: number; frame: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[0, 1, 2].map((i) => {
      const a = frame * 0.2 + (i * Math.PI * 2) / 3;
      return <Star key={i} x={Math.cos(a) * 21} y={Math.sin(a) * 6} s={0.55} />;
    })}
  </g>
);

const Sweat = ({ x, y, frame, s = 1 }: { x: number; y: number; frame: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-1, 1, -1, 1].map((side, i) => {
      const k = ((frame + i * 6) % 24) / 24;
      return <path key={i} opacity={1 - k * 0.7} transform={`translate(${side * (13 + k * 13)} ${-4 - Math.sin(k * Math.PI) * 9 + k * 12})`} d="M0 -6 Q5 1 0 4 Q-5 1 0 -6 Z" fill={colors.sky} stroke={ink} strokeWidth={1.4} />;
    })}
  </g>
);

// --- tree-hug ----------------------------------------------------------------

export const TreeHug = ({ shot, unit, cue }: Props<"tree-hug">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const faintAt = at(shot.faint_at);
  const magicAt = at(shot.magic_at);
  const wrongAt = at(shot.wrong_at);
  const fall = interpolate(frame, [faintAt, faintAt + 12], [0, 1], { ...clamp, easing: (t) => t * t });
  const bounce = frame > faintAt + 12 ? Math.sin((frame - faintAt - 12) * 0.7) * 5 * Math.max(0, 1 - (frame - faintAt - 12) / 16) : 0;
  const pan = smooth(interpolate(frame, [wrongAt - 6, wrongAt + 12], [0, 1], clamp));
  const lean = fall ? 0 : 7 + Math.sin(frame * 0.18) * 2;
  const dream = pop(magicAt) * (1 - pan);
  return (
    <>
      <Stage unit={unit}>
        <Panel id="tree-hug" x={0} y={0} w={PW} h={PH} fill="#BAE6FD">
          <Sky frame={frame} width={PW} speed={0.4} rows={[{ y: 40, s: 0.9, from: 330 }, { y: 84, s: 0.6, from: 90 }]} />
          <g transform={`translate(${-420 * pan} 0)`}>
            <Garden frame={frame} />
            <Tree x={252} y={GROUND + 14} s={1.38} frame={frame} seed={1} shake={frame > faintAt && frame < faintAt + 14 ? 1 : 0} />
            {fall === 0 ? (
              <>
                <Folk x={196} y={GROUND + 26} s={2.1} role="boy" blind tilt={lean} raise={0.42} frame={frame} />
                <Hug x={202} y={GROUND + 24} s={2.1} />
              </>
            ) : (
              <Folk x={190 - fall * 4} y={GROUND + 26 - fall * 12} s={2.1} role="boy" blind tilt={-86 * fall + bounce} raise={0.75} mood="shock" frame={frame} />
            )}
            {fall === 1 && <Dizzy x={92} y={GROUND - 36} frame={frame} s={1.5} />}
            {fall < 1 && frame > 12 && <Sweat x={204} y={190} frame={frame} s={1.4} />}
            {/* what he believes: the tree is charmed */}
            {dream > 0.01 && (
              <g transform={`translate(98 126) scale(${dream})`}>
                <circle cx={14} cy={96} r={5} fill={colors.white} stroke={ink} strokeWidth={2.2} />
                <circle cx={6} cy={80} r={8} fill={colors.white} stroke={ink} strokeWidth={2.4} />
                <Cloud x={0} y={14} s={2.9} />
                <Tree x={-36} y={42} s={0.35} frame={frame} glow={1} />
                <Label x={30} y={16} text="CÓ" size={21} fill={violet} />
                <Label x={30} y={38} text="PHÉP!" size={21} fill={violet} />
              </g>
            )}
            {/* the charmed one, all along */}
            <Tree x={640} y={GROUND + 14} s={1.32} frame={frame} glow={1} />
            <g transform={`translate(742 ${GROUND + 26})`} stroke={ink} strokeWidth={2.4}>
              <rect x={-4} y={-74} width={8} height={74} fill={wood} />
              <rect x={-54} y={-128} width={108} height={60} rx={6} fill={colors.main} />
              <g stroke="none"><Label x={0} y={-103} text="CÂY" size={23} /><Label x={0} y={-79} text="CÓ PHÉP" size={19} fill={red} /></g>
            </g>
            <Folk x={522} y={GROUND + 32} s={2} role="pupil" mood="shock" raise={0.7 + 0.25 * Math.sin(frame * 0.5)} frame={frame} />
            <Speech x={518} y={164} w={158} lines={["CÂY NÀY MÀ!"]} fill={colors.white} scale={pop(wrongAt + 10)} tail={6} size={21} />
          </g>
          <Tag x={82} y={30} w={138} h={36} text="PARIS, 1784" size={20} fill={colors.main} scale={pop(8) * (1 - pan)} tilt={-3} />
        </Panel>
      </Stage>
      <Boom name="thud" at={faintAt < NEVER ? faintAt + 11 : NEVER} volume={0.6} />
      <Boom name="pop" at={magicAt} />
      <Boom name="whoosh" at={wrongAt < NEVER ? wrongAt - 6 : NEVER} />
    </>
  );
};

// --- magic-tub ---------------------------------------------------------------

export const MagicTub = ({ shot, unit, cue }: Props<"magic-tub">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const powerAt = at(shot.power_at);
  const rodsAt = at(shot.rods_at);
  const shakeAt = at(shot.shake_at);
  const laughAt = at(shot.laugh_at);
  const praiseAt = at(shot.praise_at);
  const power = frame >= powerAt;
  const praised = frame >= praiseAt;
  const shaking = frame >= shakeAt && !praised;
  const laughing = frame >= laughAt && !praised;
  const rods = pop(rodsAt);
  const seats = [
    { x: 52, look: 7, lift: shaking },
    { x: 118, look: 12, lift: false },
    { x: 276, look: 5, lift: false },
    { x: 342, look: 10, lift: laughing },
  ];
  return (
    <>
      <Stage unit={unit}>
        <Panel id="magic-tub" x={0} y={0} w={PW} h={PH} fill="#5B21B6">
          {Array.from({ length: 11 }, (_, i) => <rect key={i} x={i * 38 - 6} y={0} width={18} height={250} fill="#6D28D9" />)}
          {/* window, moon, curtains */}
          {[70, 324].map((x, i) => (
            <g key={x} stroke={ink} strokeWidth={2.6}>
              <path d={`M${x - 36} 176 V72 Q${x} 30 ${x + 36} 72 V176 Z`} fill="#1E1B4B" />
              {i === 1 && <circle cx={x + 8} cy={88} r={13} fill="#FEF9C3" />}
              {[0, 1, 2].map((k) => <circle key={k} cx={x - 20 + k * 17} cy={112 + noise(k, i) * 36} r={1.5 + Math.abs(Math.sin(frame * 0.1 + k + i))} fill={colors.white} strokeWidth={0} />)}
              <path d={`M${x} 48 V176 M${x - 36} 116 H${x + 36}`} fill="none" />
              {[-1, 1].map((d) => <path key={d} d={`M${x + d * 48} 40 H${x + d * 12} Q${x + d * (22 + Math.sin(frame * 0.05) * 3)} 110 ${x + d * 40} 178 H${x + d * 48} Z`} fill={red} />)}
            </g>
          ))}
          {/* chandelier */}
          <g transform={`translate(197 0) rotate(${Math.sin(frame * 0.05) * 3})`} stroke={ink} strokeWidth={2.4}>
            <line y1={-10} y2={26} />
            <path d="M-52 26 Q-52 48 0 48 Q52 48 52 26" fill="none" stroke={gold} strokeWidth={6} />
            {[-52, -18, 18, 52].map((cx, i) => (
              <g key={cx} transform={`translate(${cx} ${Math.abs(cx) > 30 ? 26 : 44})`}>
                <circle cy={-22} r={15} fill={gold} opacity={0.3 + 0.1 * Math.sin(frame * 0.5 + i * 2)} stroke="none" />
                <rect x={-3.4} y={-14} width={7} height={15} fill={paper} strokeWidth={1.8} />
                <path d={`M0 -15 Q-6 -20 ${Math.sin(frame * 0.5 + i) * 2} -29 Q6 -20 0 -15 Z`} fill={colors.orange} strokeWidth={1.6} />
              </g>
            ))}
          </g>
          <rect x={-5} y={246} width={410} height={110} fill="#D6A06A" stroke={ink} strokeWidth={2.6} />
          {Array.from({ length: 9 }, (_, i) => <line key={i} x1={i * 50} x2={i * 70 - 80} y1={247} y2={PH} stroke={wood} strokeWidth={2} />)}
          {/* waves from the master's wand */}
          <Folk x={197} y={258} s={2.2} role="mesmer" mood="glad" raise={power ? 0.72 + 0.16 * Math.sin(frame * 0.3) : 0.2} frame={frame} />
          {power && [0, 1, 2].map((i) => {
            const k = ((frame - powerAt + i * 12) % 36) / 36;
            return <circle key={i} cx={246} cy={116} r={10 + k * 150} fill="none" stroke={colors.main} strokeWidth={5 * (1 - k)} opacity={1 - k} />;
          })}
          {seats.map((p, i) => {
            const jx = i === 0 && shaking ? Math.sin(frame * 2.3) * 5 : 0;
            const jy = i === 3 && laughing ? -Math.abs(Math.sin(frame * 0.5)) * 12 : 0;
            const mood: Mood = p.lift && i === 0 ? "shock" : praised || p.lift ? "glad" : "calm";
            return <Folk key={i} x={p.x + jx} y={300 + jy} s={1.62} role={p.look} mood={mood} raise={praised ? 0.8 + 0.12 * Math.sin(frame * 0.4 + i) : p.lift ? 0.6 + 0.3 * Math.sin(frame * 0.9) : 0.22} tilt={i === 3 && laughing ? Math.sin(frame * 0.5) * 9 : 0} frame={frame} />;
          })}
          {/* the tub and its rods */}
          <g stroke={ink} strokeWidth={3} strokeLinejoin="round">
            <path d="M86 268 L98 326 Q197 352 296 326 L308 268 Z" fill={wood} />
            {[126, 162, 197, 232, 268].map((x) => <line key={x} x1={x} x2={197 + (x - 197) * 0.9} y1={274} y2={334} strokeWidth={2} />)}
            <path d="M91 292 Q197 318 303 292" fill="none" stroke="#94A3B8" strokeWidth={6} />
            <ellipse cx={197} cy={268} rx={111} ry={18} fill="#D6A06A" />
            <ellipse cx={197} cy={268} rx={70} ry={9} fill="none" strokeWidth={1.6} />
          </g>
          {rods > 0.01 && seats.map((p, i) => {
            const base = 197 + (p.x - 197) * 0.5;
            const hx = p.x + (p.x < 197 ? 15 : -15);
            const hy = 252 + (p.lift ? Math.sin(frame * 1.9) * 4 : 0);
            return (
              <g key={i} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={Math.min(1, rods)}>
                <path d={`M${base} 266 V${266 - 50 * rods} L${hx} ${hy}`} stroke={ink} strokeWidth={8} />
                <path d={`M${base} 266 V${266 - 50 * rods} L${hx} ${hy}`} stroke="#CBD5E1" strokeWidth={4} />
              </g>
            );
          })}
          <Tag x={197} y={318} w={150} h={32} text="THÙNG TỪ LỰC" size={17} fill={colors.main} scale={pop(powerAt)} />
          <Speech x={76} y={196} w={138} lines={["B-B-BRỪ!"]} fill={colors.sky} scale={shaking ? pop(shakeAt) : 0} tail={-16} size={23} />
          <Speech x={318} y={190} w={124} lines={["HA HA HA!"]} fill={green} scale={laughing ? pop(laughAt) : 0} tail={18} size={21} />
          <Speech x={96} y={196} w={148} lines={["KHOẺ QUÁ!"]} fill={colors.white} scale={pop(praiseAt)} tail={-30} size={23} />
          <Hearts x={197} y={226} since={frame - praiseAt} spread={150} count={12} />
        </Panel>
      </Stage>
      <Boom name="chime" at={powerAt} volume={0.35} />
      <Boom name="pop" at={rodsAt} />
      <Boom name="pop" at={laughAt} />
      <Boom name="ding" at={praiseAt} volume={0.4} />
    </>
  );
};

// --- royal-order -------------------------------------------------------------

export const RoyalOrder = ({ shot, unit, cue }: Props<"royal-order">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const orderAt = at(shot.order_at);
  const franklinAt = at(shot.franklin_at);
  const roll = interpolate(frame, [orderAt, orderAt + 16], [0, 1], { ...clamp, easing: smooth });
  const walk = interpolate(frame, [franklinAt - 22, franklinAt + 14], [0, 1], { ...clamp, easing: smooth });
  const walking = walk > 0 && walk < 1;
  const fx = 470 - walk * 168;
  const kx = fx - 116 + Math.sin(frame * 0.08) * 12;
  const ky = 78 + Math.cos(frame * 0.11) * 8;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="royal-order" x={0} y={0} w={PW} h={PH} fill="#FDE68A">
          {[24, 146, 268, 390].map((x) => (
            <g key={x} stroke={ink} strokeWidth={2.4}>
              <rect x={x - 13} y={26} width={26} height={236} fill={paper} />
              <path d={`M${x - 5} 32 V256 M${x + 5} 32 V256`} stroke="#D6D3D1" />
              <rect x={x - 18} y={14} width={36} height={14} fill={gold} />
            </g>
          ))}
          <rect x={-5} y={258} width={410} height={100} fill="#E2E8F0" stroke={ink} strokeWidth={2.6} />
          {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${i * 40 - 20 + (i % 2) * 6} 260 l20 0 l-22 86 l-26 0 Z`} fill={i % 2 ? "#CBD5E1" : "#F1F5F9"} />)}
          {/* the throne */}
          <path d="M34 346 L26 292 H168 L160 346 Z" fill={red} stroke={ink} strokeWidth={2.6} />
          <g stroke={ink} strokeWidth={2.8} strokeLinejoin="round">
            <path d="M44 296 V134 Q97 74 150 134 V296 Z" fill={gold} />
            <path d="M56 290 V140 Q97 96 138 140 V290 Z" fill="#DC2626" />
            <circle cx={97} cy={100} r={9} fill={colors.sky} />
          </g>
          <Folk x={97} y={306} s={2.2} role="king" mood={frame >= orderAt ? "shock" : "calm"} raise={frame >= orderAt ? 0.62 + 0.14 * Math.sin(frame * 0.5) : 0.1} frame={frame} />
          <rect x={34} y={250} width={18} height={50} rx={5} fill={gold} stroke={ink} strokeWidth={2.6} />
          <rect x={142} y={250} width={18} height={50} rx={5} fill={gold} stroke={ink} strokeWidth={2.6} />
          {/* gossip about Mesmer, before the order */}
          {frame < orderAt && [0, 1, 2].map((i) => <Speech key={i} x={[236, 316, 258][i]!} y={[112, 176, 238][i]! + Math.sin(frame * 0.12 + i) * 3} w={[128, 132, 150][i]!} lines={[["MESMER!", "MESMER!!", "THẦY MESMER!"][i]!]} fill={[colors.white, colors.sky, "#FBCFE8"][i]!} scale={pop(4 + i * 9)} tail={-30} size={19} />)}
          {/* the order */}
          {roll > 0 && (
            <g transform={`translate(${272 + 22 * walk} ${44 - walk * 8}) rotate(${Math.sin(frame * 0.09) * 1.4}) scale(${1 - 0.22 * walk})`} stroke={ink} strokeWidth={2.8} strokeLinejoin="round">
              <path d={`M-96 0 H96 V${132 * roll} q-24 ${9 * roll} -48 0 t-48 0 t-48 0 t-48 0 Z`} fill={paper} />
              <rect x={-104} y={-9} width={208} height={18} rx={9} fill={wood} />
              {roll > 0.7 && <g stroke="none"><Label x={0} y={44} text="LỆNH VUA" size={24} /><Label x={0} y={82} text="ĐIỀU TRA NGAY" size={20} fill={red} /></g>}
              {roll === 1 && <g transform={`translate(66 112) scale(${pop(orderAt + 18)})`}><circle r={17} fill={red} /><path d="M-9 5 L-10 -6 L-4 -1 L0 -9 L4 -1 L10 -6 L9 5 Z" fill={gold} strokeWidth={1.6} /></g>}
            </g>
          )}
          {/* Franklin, his kite, and the commission behind him */}
          {walk > 0 && (
            <>
              <Folk x={fx + 62} y={312} s={1.6} role="wig" color="#334155" step={walking ? frame * 0.4 : 0} raise={0.1} frame={frame} />
              <Folk x={fx + 26} y={302} s={1.5} role="wig" step={walking ? frame * 0.4 + 1 : 0} raise={0.1} frame={frame} />
              <path d={`M${fx - 28} 208 Q${fx - 20} 150 ${kx} ${ky + 26}`} fill="none" stroke={ink} strokeWidth={2} />
              <g transform={`translate(${kx} ${ky}) rotate(${-14 + Math.sin(frame * 0.1) * 8})`} stroke={ink} strokeWidth={2.4} strokeLinejoin="round">
                <path d="M0 -30 L22 -4 L0 28 L-22 -4 Z" fill={colors.sky} />
                <path d="M0 -30 V28 M-22 -4 H22" fill="none" strokeWidth={1.6} />
              </g>
              {frame % 22 < 9 && <path transform={`translate(${kx + 2} ${ky - 46})`} d="M0 -16 L-8 4 H-1 L-6 20 L10 -2 H3 L8 -16 Z" fill={colors.main} stroke={ink} strokeWidth={2} strokeLinejoin="round" />}
              <Folk x={fx - 24} y={326} s={2.15} role="franklin" mood="glad" step={walking ? frame * 0.4 : 0} raise={0.45} frame={frame} />
              <Tag x={fx - 20} y={318} w={130} h={34} text="FRANKLIN" size={22} fill={colors.main} scale={pop(franklinAt + 8)} tilt={-3} />
            </>
          )}
        </Panel>
      </Stage>
      {[4, 13, 22].map((d) => <Boom key={d} name="pop" at={d} volume={0.3} />)}
      <Boom name="whoosh" at={orderAt} />
      <Boom name="stamp" at={orderAt < NEVER ? orderAt + 18 : NEVER} />
      <Boom name="ding" at={franklinAt < NEVER ? franklinAt + 8 : NEVER} volume={0.35} />
    </>
  );
};

// --- orchard -----------------------------------------------------------------

const TREES = [110, 250, 390, 530];
const CHARMED = 745;

export const Orchard = ({ shot, unit, cue }: Props<"orchard">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const chargeAt = at(shot.charge_at);
  const blindAt = at(shot.blind_at);
  const oneAt = at(shot.one_at);
  const twoAt = at(shot.two_at);
  const fourAt = at(shot.four_at);
  const faintAt = at(shot.faint_at);
  const farAt = at(shot.far_at);
  const gapAt = at(shot.gap_at);
  const stand = (i: number) => TREES[i]! - 32;
  const threeAt = Math.round(twoAt + (fourAt - twoAt) * 0.62);
  const boy = along(frame, [[blindAt, 8], [oneAt - 26, 30], [oneAt, stand(0)], [twoAt - 22, stand(0)], [twoAt, stand(1)], [twoAt + 22, stand(1)], [threeAt, stand(2)], [Math.max(threeAt + 8, fourAt - 8), stand(2)], [fourAt + 8, stand(3)]]);
  const before = along(frame - 1, [[blindAt, 8], [oneAt - 26, 30], [oneAt, stand(0)], [twoAt - 22, stand(0)], [twoAt, stand(1)], [twoAt + 22, stand(1)], [threeAt, stand(2)], [Math.max(threeAt + 8, fourAt - 8), stand(2)], [fourAt + 8, stand(3)]]);
  const walking = boy - before > 0.25;
  const fall = interpolate(frame, [faintAt, faintAt + 12], [0, 1], { ...clamp, easing: (t) => t * t });
  const bounce = frame > faintAt + 12 ? Math.sin((frame - faintAt - 12) * 0.7) * 5 * Math.max(0, 1 - (frame - faintAt - 12) / 16) : 0;
  const glow = smooth(interpolate(frame, [chargeAt, chargeAt + 18], [0, 1], clamp));
  // The view: on the charmed tree, back to the boy, along with him, then wide.
  const back = smooth(interpolate(frame, [blindAt - 12, blindAt + 14], [0, 1], clamp));
  const wide = smooth(interpolate(frame, [farAt - 4, farAt + 20], [0, 1], clamp));
  const zoom = 1.12 - 0.5 * wide;
  const focus = (CHARMED - 34) * (1 - back) + Math.max(80, boy + 34) * back;
  const centre = focus * (1 - wide) + 590 * wide;
  const floor = GROUND + 14;
  const dizzy = frame >= twoAt;
  const sweating = frame >= oneAt;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="orchard" x={0} y={0} w={PW} h={PH} fill="#BAE6FD">
          <Sky frame={frame} width={PW} speed={0.4} rows={[{ y: 32, s: 0.8, from: 330 }, { y: 62, s: 0.55, from: 110 }]} />
          <g transform={`translate(${PW / 2} ${floor - 4 - 26 * wide}) scale(${zoom}) translate(${-centre} ${-floor})`}>
            <Garden frame={frame} from={-400} to={1300} />
            {TREES.map((x, i) => (
              <g key={x}>
                <Tree x={x} y={floor} s={0.98} frame={frame} seed={i} shake={i === 3 && fall > 0 && frame < faintAt + 14 ? 1 : 0} />
                <g transform={`translate(${x} ${floor - 122}) scale(${1 + 0.35 * wide})`}>
                  <circle r={19} fill={i === 3 && fall ? pink : colors.white} stroke={ink} strokeWidth={2.8} />
                  <Label x={0} y={9} text={`${i + 1}`} size={26} />
                </g>
              </g>
            ))}
            <Tree x={CHARMED} y={floor} s={1.06} frame={frame} glow={glow} seed={2} shake={frame > chargeAt && frame < chargeAt + 16 ? 1 : 0} />
            {/* the pupil charms it */}
            <Folk x={CHARMED - 98} y={floor + 14} s={1.8} role="pupil" mood={fall ? "shock" : "glad"} raise={frame < chargeAt + 30 ? 0.42 + 0.12 * Math.sin(frame * 0.5) : fall ? 0.85 : 0.1} frame={frame} />
            {frame >= chargeAt && frame < chargeAt + 26 && [0, 1, 2, 3].map((i) => {
              const k = ((frame - chargeAt + i * 5) % 20) / 20;
              return <Star key={i} x={CHARMED - 58 + k * 62} y={floor - 78 - k * 34 + Math.sin(k * 9 + i) * 10} s={1.1 - k * 0.4} />;
            })}
            <Tag x={CHARMED} y={floor - 122} w={104} h={34} text="CÓ PHÉP" size={19} fill={colors.main} scale={pop(chargeAt + 12) * (1 + 0.25 * wide)} />
            {/* Franklin takes notes; the boy goes from tree to tree */}
            {back > 0 && <Folk x={boy - 62 - fall * 66} y={floor + 4} s={1.62} role="franklin" mood={fall ? "shock" : "calm"} step={walking ? frame * 0.4 : 0} raise={0.18} frame={frame}>
              <g transform="translate(13 -20) rotate(-8)"><rect x={-7} y={-9} width={15} height={18} rx={1.5} fill={paper} strokeWidth={1.6} /><path d={`M-4 -4 H5 M-4 0 H5 M-4 4 H${1 + Math.sin(frame * 0.4) * 3}`} fill="none" strokeWidth={1.2} /></g>
            </Folk>}
            {fall === 0 ? (
              <>
                <Folk x={boy} y={floor + 12} s={1.62} role="boy" blind tilt={walking ? 0 : 6 + (dizzy ? Math.sin(frame * 0.3) * 7 : Math.sin(frame * 0.2) * 2)} step={walking ? frame * 0.45 : 0} raise={walking ? 0.55 : 0.4} frame={frame} />
                {!walking && frame >= oneAt - 4 && <Hug x={boy + 4} y={floor + 10} s={1.62} />}
              </>
            ) : (
              <Folk x={boy - fall * 2} y={floor + 14} s={1.62} role="boy" blind mood="shock" raise={0.75} tilt={-86 * fall + bounce} frame={frame} />
            )}
            {sweating && fall < 1 && <Sweat x={boy + 4} y={floor - 62} frame={frame} s={1.15} />}
            {dizzy && <Dizzy x={fall === 1 ? boy - 76 : boy + 6} y={fall === 1 ? floor - 26 : floor - 96} frame={frame} s={1.2} />}
            {/* how far off he was */}
            {pop(gapAt) > 0.01 && (
              <g opacity={Math.min(1, pop(gapAt))} stroke={ink} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none">
                <path d={`M${TREES[3]! + 8} ${floor + 40} H${CHARMED - 6} M${TREES[3]! + 22} ${floor + 28} l-14 12 l14 12 M${CHARMED - 20} ${floor + 28} l14 12 l-14 12`} />
              </g>
            )}
            <Tag x={(TREES[3]! + CHARMED) / 2} y={floor + 40} w={138} h={54} text="8 MÉT" size={38} fill={colors.main} scale={pop(gapAt + 4)} tilt={-2} />
          </g>
          <Speech x={250} y={146} w={164} lines={["Ủa, ở đây mà?"]} fill={colors.white} scale={pop(farAt + 18)} tail={-12} size={20} />
        </Panel>
      </Stage>
      <Boom name="chime" at={chargeAt} volume={0.4} />
      <Boom name="whoosh" at={blindAt < NEVER ? blindAt - 10 : NEVER} volume={0.35} />
      {[oneAt, twoAt, threeAt].map((f, i) => <Boom key={i} name="tick" at={f} />)}
      <Boom name="thud" at={faintAt < NEVER ? faintAt + 11 : NEVER} volume={0.7} />
      <Boom name="pop" at={farAt < NEVER ? farAt + 18 : NEVER} />
      <Boom name="stamp" at={gapAt < NEVER ? gapAt + 4 : NEVER} />
    </>
  );
};

// --- magic-cups --------------------------------------------------------------

const TeaCup = ({ x, y, s = 1, tilt = 0, fill = colors.white, glow = 0, frame }: { x: number; y: number; s?: number; tilt?: number; fill?: string; glow?: number; frame: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`} stroke={ink} strokeWidth={2.4} strokeLinejoin="round">
    {glow > 0 && <circle cy={-14} r={34 + Math.sin(frame * 0.3) * 3} fill={colors.main} opacity={0.55} stroke="none" />}
    <path d="M15 -20 Q29 -21 26 -11 Q24 -4 12 -6" fill="none" strokeWidth={3.4} />
    <path d="M-18 -25 H18 Q18 -2 7 0 H-7 Q-18 -2 -18 -25 Z" fill={fill} />
    <ellipse cy={-25} rx={18} ry={4.6} fill={colors.sky} />
    {glow > 0 && [-1, 1].map((d) => <Star key={d} x={d * 26} y={-34 + Math.sin(frame * 0.2 + d) * 4} s={0.7} fill={colors.white} />)}
  </g>
);

export const MagicCups = ({ shot, unit, cue }: Props<"magic-cups">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const plainAt = at(shot.plain_at);
  const crisisAt = at(shot.crisis_at);
  const sneakAt = at(shot.sneak_at);
  const drinkAt = at(shot.drink_at);
  const fineAt = at(shot.fine_at);
  const calmAt = Math.max(crisisAt + 50, sneakAt - 34);
  const crisis = frame >= crisisAt + 6 && frame < calmAt;
  const jitter = crisis ? Math.sin(frame * 2.4) * 6 : 0;
  const cupIn = (i: number) => (i === 3 ? crisisAt - 6 : plainAt + ((crisisAt - 20 - plainAt) * i) / 3);
  const sneak = interpolate(frame, [sneakAt - 4, sneakAt + 26], [0, 1], { ...clamp, easing: smooth });
  const lift = interpolate(frame, [drinkAt - 8, drinkAt + 4], [0, 1], { ...clamp, easing: smooth });
  const down = interpolate(frame, [fineAt - 4, fineAt + 8], [0, 1], { ...clamp, easing: smooth });
  const held = lift * (1 - down);
  const fine = frame >= fineAt;
  const ship = Math.max(0, frame - crisisAt - 10);
  const spill = Math.max(0, frame - crisisAt - 8);
  const tableY = 262;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="magic-cups" x={0} y={0} w={PW} h={PH} fill="#CFFAFE">
          {/* Lavoisier's shelves, bubbling */}
          {[0, 1].map((r) => (
            <g key={r} stroke={ink} strokeWidth={2.2}>
              <rect x={214} y={96 + r * 74} width={190} height={8} fill={wood} />
              {[0, 1, 2, 3].map((c) => {
                const x = 236 + c * 42;
                const y = 96 + r * 74;
                const fill = BRIGHT[(c + r * 3) % 7];
                return (
                  <g key={c}>
                    {c % 2 ? <path d={`M${x - 5} ${y - 42} V${y - 26} L${x - 15} ${y} H${x + 15} L${x + 5} ${y - 26} V${y - 42} Z`} fill={fill} /> : <><circle cx={x} cy={y - 14} r={14} fill={fill} /><rect x={x - 5} y={y - 44} width={10} height={18} fill={colors.white} /></>}
                    {[0, 1].map((b) => {
                      const k = ((frame * 0.9 + b * 22 + c * 13 + r * 7) % 44) / 44;
                      return <circle key={b} cx={x + Math.sin(k * 8 + c) * 3} cy={y - 46 - k * 20} r={3 * (1 - k * 0.5)} fill={colors.white} opacity={1 - k} strokeWidth={1.3} />;
                    })}
                  </g>
                );
              })}
            </g>
          ))}
          <rect x={16} y={26} width={60} height={86} fill="#E0F2FE" stroke={ink} strokeWidth={2.6} />
          <path d="M46 26 V112 M16 68 H76" stroke={ink} strokeWidth={2.2} />
          {/* the lady, a ship sailing on her hair as was the fashion */}
          <g transform={`translate(${jitter} ${crisis ? Math.abs(Math.cos(frame * 1.9)) * -5 : 0})`}>
            <Folk x={130} y={330} s={2.5} role="lady" mood={crisis || (frame >= crisisAt && frame < calmAt) ? "shock" : fine ? "glad" : "calm"} raise={crisis ? 0.8 + 0.15 * Math.sin(frame * 1.7) : fine ? 0.75 + 0.1 * Math.sin(frame * 0.4) : 0.12} tilt={crisis ? Math.sin(frame * 1.1) * 7 : 0} frame={frame} />
          </g>
          {ship < 60 && (
            <g transform={`translate(${130 + jitter + ship * 3.2} ${112 - (ship ? ship * 5 - ship * ship * 0.2 : 0) + Math.sin(frame * 0.12) * 1.5}) rotate(${ship * 11 + Math.sin(frame * 0.12) * 3})`} stroke={ink} strokeWidth={2.2} strokeLinejoin="round">
              <path d="M-22 -8 H22 L15 5 H-14 Z" fill={wood} />
              <path d="M0 -8 V-42" />
              <path d="M2 -39 Q20 -30 2 -13 Z M-2 -34 Q-17 -26 -2 -13 Z" fill={colors.white} />
              <path d="M0 -42 l11 4 l-11 4 Z" fill={red} strokeWidth={1.4} />
            </g>
          )}
          {/* the table */}
          <rect x={-5} y={tableY} width={410} height={16} fill="#D6A06A" stroke={ink} strokeWidth={2.8} />
          <path d={`M-5 ${tableY + 16} H405 V${PH + 4} H-5 Z`} fill={colors.white} stroke={ink} strokeWidth={2.4} />
          {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${i * 48 - 10} ${tableY + 17} q6 40 0 80`} fill="none" stroke="#CBD5E1" strokeWidth={2} />)}
          {/* four cups of plain water */}
          {[0, 1, 2, 3].map((i) => {
            const p = interpolate(frame, [cupIn(i), cupIn(i) + 12], [0, 1], { ...clamp, easing: (t) => 1 - (1 - t) ** 3 });
            if (p <= 0) return null;
            const x = 204 + i * 50;
            const rattle = crisis ? Math.sin(frame * 2.1 + i * 2) * 5 : 0;
            const gone = smooth(interpolate(frame, [calmAt - 8, calmAt + 8], [0, 1], clamp));
            if (i === 3 && spill > 0) {
              return spill < 40 ? <TeaCup key={i} x={x + spill * 1.5} y={tableY - spill * 9 + spill * spill * 0.34} tilt={spill * 21} frame={frame} /> : null;
            }
            return gone < 1 ? (
              <g key={i} transform={`translate(${230 * (1 - p) + gone * 260} 0)`}>
                <TeaCup x={x} y={tableY} tilt={rattle} frame={frame} />
                <Label x={x - 1} y={tableY - 6} text={`${i + 1}`} size={15} />
              </g>
            ) : null;
          })}
          {spill > 0 && spill < 34 && Array.from({ length: 12 }, (_, i) => {
            const a = -Math.PI * (0.15 + 0.7 * noise(i, 6));
            const v = 5 + noise(i, 7) * 5;
            return <circle key={i} cx={354 + Math.cos(a) * v * spill * 0.8} cy={tableY - 24 + Math.sin(a) * v * spill * 0.8 + spill * spill * 0.28} r={4.4} fill={colors.sky} stroke={ink} strokeWidth={1.6} />;
          })}
          {/* the charmed cup, slipped in from under the table */}
          {sneak > 0 && (
            <>
              <Folk x={350} y={452 - 104 * Math.min(1, sneak * 2)} s={2.1} role="pupil" mood={fine ? "shock" : "glad"} raise={fine ? 0.5 : 0.06} frame={frame} />
              <rect x={308} y={tableY + 17} width={88} height={90} fill={colors.white} />
              <TeaCup x={318 - sneak * 118 - held * 42} y={tableY + 2 - held * 34} tilt={-58 * held} s={1.12} fill="#C4B5FD" glow={1} frame={frame} />
              <Tag x={238} y={tableY + 46} w={196} h={38} text="CHÉN CÓ PHÉP" size={22} fill={colors.main} scale={pop(sneakAt + 14)} tilt={-2} />
            </>
          )}
          <Tag x={278} y={tableY + 46} w={186} h={38} text="TOÀN NƯỚC LÃ" size={20} fill={colors.sky} scale={frame < calmAt ? pop(plainAt + 6) : 0} tilt={2} />
          <Speech x={258} y={122} w={190} lines={["Á Á Á! PHÉP!"]} fill={pink} scale={crisis ? pop(crisisAt + 8) : 0} tail={-62} size={26} />
          <Speech x={268} y={128} w={196} lines={["KHOẺ QUÁ!"]} fill={green} scale={pop(fineAt)} tail={-64} size={28} />
          <Hearts x={130} y={150} since={frame - fineAt} spread={70} count={8} />
          {held > 0.6 && [0, 1].map((i) => <Label key={i} x={60 - i * 14} y={196 - ((frame * 1.4 + i * 14) % 28)} text="ỰC" size={20} />)}
        </Panel>
      </Stage>
      {plainAt < NEVER && [0, 1, 2, 3].map((i) => <Boom key={i} name="tick" at={Math.round(cupIn(i)) + 6} />)}
      <Boom name="thud" at={crisisAt < NEVER ? crisisAt + 8 : NEVER} />
      <Boom name="chime" at={sneakAt} volume={0.35} />
      <Boom name="ding" at={fineAt} />
    </>
  );
};

// --- belief-head -------------------------------------------------------------

const Gear = ({ x, y, r, turn, fill }: { x: number; y: number; r: number; turn: number; fill: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`} stroke={ink} strokeWidth={2.4} strokeLinejoin="round">
    {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-r * 0.2} y={-r * 1.28} width={r * 0.4} height={r * 0.5} fill={fill} transform={`rotate(${i * 45})`} />)}
    <circle r={r} fill={fill} />
    <circle r={r * 0.34} fill="#1E1B4B" />
  </g>
);

export const BeliefHead = ({ shot, unit, cue }: Props<"belief-head">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const magicAt = at(shot.magic_at);
  const beliefAt = at(shot.belief_at);
  const lit = smooth(interpolate(frame, [beliefAt, beliefAt + 8], [0, 1], clamp));
  const flicker = lit > 0 && frame < beliefAt + 14 && frame % 4 < 2 ? 0.4 : lit;
  const turn = Math.max(0, frame - beliefAt) * 5;
  const pump = frame < beliefAt ? Math.sin(frame * 0.35) : -1;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="belief-head" x={0} y={0} w={PW} h={PH} fill="#BAE6FD">
          {Array.from({ length: 16 }, (_, i) => <path key={i} d="M0 0 L-26 -420 L26 -420 Z" transform={`translate(190 160) rotate(${i * 22.5 + frame * 0.4})`} fill={lit ? colors.main : "#7DD3FC"} opacity={0.35 + 0.4 * lit} />)}
          {/* the head, facing right */}
          <g stroke={ink} strokeWidth={4} strokeLinejoin="round">
            <path d="M92 352 Q104 296 78 262 Q34 220 38 146 Q46 22 186 20 Q318 22 328 128 Q330 148 340 166 L362 202 Q366 214 348 218 L340 220 Q346 232 338 238 Q344 248 336 254 Q340 284 316 288 Q282 292 268 290 Q262 318 274 352 Z" fill={skin} />
            <path d="M38 150 Q40 14 190 12 Q300 12 326 92 Q300 60 262 62 Q190 40 128 66 Q66 92 74 180 Q48 180 38 150 Z" fill="#7C2D12" />
            <path d={lit ? "M310 254 Q324 262 336 252" : "M312 258 L334 254"} fill="none" />
            <path d="M296 172 q12 -7 24 0" fill="none" />
            <circle cx={309} cy={184} r={5} fill={ink} />
          </g>
          {/* the room inside */}
          <g stroke={ink} strokeWidth={4}>
            <path d="M74 178 Q76 76 186 74 Q288 74 288 160 Q288 252 188 254 Q84 254 74 178 Z" fill={lit ? "#4338CA" : "#1E1B4B"} />
          </g>
          <circle cx={190} cy={128} r={78} fill={gold} opacity={0.4 * flicker} />
          <Gear x={246} y={176} r={21} turn={turn} fill={lit ? green : "#64748B"} />
          <Gear x={222} y={216} r={16} turn={-turn * 1.3 + 20} fill={lit ? colors.orange : "#475569"} />
          <path d="M190 168 V192 Q196 204 208 208" fill="none" stroke={lit ? colors.main : "#475569"} strokeWidth={6} strokeLinecap="round" />
          <g transform={`translate(190 126) scale(${1 + 0.18 * lit + (lit ? 0.03 * Math.sin(frame * 0.3) : 0)})`} stroke={ink} strokeWidth={3} strokeLinejoin="round">
            <path d="M-14 26 Q-34 8 -28 -14 Q-20 -36 0 -36 Q20 -36 28 -14 Q34 8 14 26 Z" fill={flicker > 0.5 ? colors.main : "#94A3B8"} />
            <path d="M-8 24 L-11 -4 L0 6 L11 -4 L8 24" fill="none" strokeWidth={2.4} stroke={flicker > 0.5 ? red : ink} />
            <rect x={-13} y={25} width={26} height={13} rx={3} fill="#CBD5E1" />
          </g>
          {/* the master, pumping a lever that is wired to nothing */}
          <Folk x={106} y={238} s={1.05} role="mesmer" mood={lit ? "shock" : "calm"} raise={lit ? 0.9 : 0.35 + pump * 0.25} frame={frame} />
          <g stroke={ink} strokeWidth={3} strokeLinecap="round">
            <path d={`M140 236 L${140 + pump * 11} ${205 - Math.abs(pump) * 2}`} />
            <circle cx={140 + pump * 11} cy={202} r={5} fill={red} />
            <rect x={128} y={232} width={26} height={10} rx={3} fill="#94A3B8" />
            <path d="M154 238 q8 8 14 2 l5 5" fill="none" strokeWidth={2.4} />
          </g>
          <Tag x={106} y={286} w={138} h={34} text="PHÉP: 0%" size={23} fill={pink} scale={pop(magicAt) * (1 - lit)} tilt={-3} />
          {pop(beliefAt) > 0.01 && (
            <g transform={`translate(236 306) scale(${1.4 - 0.4 * Math.min(1.1, pop(beliefAt))}) rotate(-2)`}>
              <rect x={-106} y={-29} width={222} height={66} rx={12} fill={ink} />
              <rect x={-112} y={-35} width={222} height={66} rx={12} fill={colors.main} stroke={ink} strokeWidth={3.2} />
              <Label x={-1} y={13} text="NIỀM TIN" size={42} />
            </g>
          )}
        </Panel>
      </Stage>
      <Boom name="thud" at={magicAt} volume={0.35} />
      <Boom name="impact" at={beliefAt} volume={0.4} />
    </>
  );
};

// --- sugar-pill --------------------------------------------------------------

const Pill = ({ x, y, s = 1, tilt = 0 }: { x: number; y: number; s?: number; tilt?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`} stroke={ink} strokeWidth={2.6}>
    <circle r={13} fill={colors.white} />
    <path d="M-8.5 0 H8.5" />
  </g>
);

export const SugarPill = ({ shot, unit, cue }: Props<"sugar-pill">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const nameAt = at(shot.name_at);
  const sugarAt = at(shot.sugar_at);
  const easeAt = at(shot.ease_at);
  const legAt = at(shot.leg_at);
  const press = frame < sugarAt - 6 ? Math.max(0, Math.sin(frame * 0.16)) * 0.3 : interpolate(frame, [sugarAt - 6, sugarAt, sugarAt + 6, sugarAt + 14], [0, 1, 1, 0], clamp);
  const fly = interpolate(frame, [sugarAt + 14, Math.max(sugarAt + 20, easeAt - 4)], [0, 1], { ...clamp, easing: smooth });
  const pain = 1 - 0.7 * smooth(interpolate(frame, [easeAt, easeAt + 26], [0, 1], clamp));
  const look = smooth(interpolate(frame, [legAt - 14, legAt], [0, 1], clamp));
  const hop = Math.max(0, frame - legAt);
  const zoom = 1 + 0.5 * look;
  const eased = frame >= easeAt;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="sugar-pill" x={0} y={0} w={PW} h={PH} fill="#FBCFE8">
          <g transform={`translate(${-128 * look} ${-116 * look}) scale(${zoom})`}>
            {Array.from({ length: 9 }, (_, r) => Array.from({ length: 11 }, (_, c) => <circle key={`${r}${c}`} cx={c * 40 + (r % 2) * 20} cy={r * 30 + 8} r={3} fill="#F9A8D4" />))}
            <rect x={-5} y={278} width={410} height={90} fill="#E9D5FF" stroke={ink} strokeWidth={2.6} />
            {/* the press: a jar of sugar, a stamp, a pill */}
            <g stroke={ink} strokeWidth={2.8} strokeLinejoin="round">
              <rect x={20} y={118} width={12} height={170} fill="#64748B" />
              <rect x={122} y={118} width={12} height={170} fill="#64748B" />
              <path d="M34 66 H120 L98 116 H56 Z" fill={colors.white} />
              <path d={`M38 74 q10 ${-10 + Math.sin(frame * 0.2) * 3} 20 0 t20 0 t20 0 t18 0 L98 112 H57 Z`} fill="#F1F5F9" strokeWidth={1.6} />
              <rect x={14} y={112} width={126} height={16} rx={4} fill="#94A3B8" />
              <rect x={70} y={126} width={14} height={26 + press * 64} fill="#CBD5E1" />
              <rect x={50} y={150 + press * 64} width={54} height={24} rx={4} fill={red} />
              <rect x={12} y={246} width={130} height={42} rx={5} fill={gold} />
              <g stroke="none"><Label x={77} y={98} text="ĐƯỜNG" size={15} /></g>
            </g>
            {frame < sugarAt - 2 ? (
              <path d="M54 246 Q64 226 77 226 Q92 226 100 246 Z" fill={colors.white} stroke={ink} strokeWidth={2.4} />
            ) : (
              fly < 1 && <Pill x={77 + fly * 180} y={234 - Math.sin(fly * Math.PI) * 110 - fly * 54} s={1.25 - 0.35 * fly} tilt={fly * 500} />
            )}
            {frame < sugarAt && Array.from({ length: 8 }, (_, i) => {
              const k = ((frame * 1.6 + i * 9) % 72) / 72;
              return <rect key={i} x={70 + noise(i) * 14} y={128 + k * 96} width={4} height={4} fill={colors.white} stroke={ink} strokeWidth={1} />;
            })}
            {/* the patient, propped up in bed */}
            <g stroke={ink} strokeWidth={2.8} strokeLinejoin="round">
              <rect x={376} y={150} width={12} height={136} rx={3} fill={wood} />
              <rect x={184} y={244} width={204} height={26} rx={6} fill={colors.white} />
              <path d="M300 246 Q296 184 334 180 L380 184 V246 Z" fill={colors.white} />
            </g>
            <Folk x={330} y={272} s={1.75} role={4} color="#93C5FD" mood={eased ? "glad" : "shock"} raise={eased ? 0.55 : 0.92} frame={frame} />
            <path d="M286 262 Q292 226 332 228 Q368 228 380 262 Z" fill={colors.sky} stroke={ink} strokeWidth={2.8} />
            <rect x={184} y={260} width={200} height={20} fill={wood} stroke={ink} strokeWidth={2.8} />
            {/* pain over his head */}
            {[-1, 0, 1].map((i) => (
              <path key={i} transform={`translate(${330 + i * 34} ${152 - (i ? 0 : 12) + Math.sin(frame * 0.9 + i) * 3 * pain}) scale(${pain * (1 + 0.12 * Math.sin(frame * 0.7 + i))}) rotate(${i * 24})`} d="M2 -24 L-11 2 H-2 L-7 20 L12 -6 H3 L9 -24 Z" fill={red} stroke={ink} strokeWidth={2.2} strokeLinejoin="round" />
            ))}
            {/* the broken leg, in plaster and hung up */}
            <g stroke={ink} strokeWidth={2.8} strokeLinejoin="round">
              <path d={`M222 40 V${212 + Math.sin(frame * 0.08) * 2}`} />
              <rect x={214} y={30} width={150} height={8} rx={3} fill="#94A3B8" />
              <g transform={`rotate(${Math.sin(frame * 0.08) * 1.5 - 14} 290 236)`}>
                <rect x={206} y={210} width={94} height={34} rx={14} fill={colors.white} />
                <path d="M210 214 Q196 184 214 178 Q230 178 230 212 Z" fill={colors.white} />
                <path d="M242 211 l5 10 l-8 8 l7 14" fill="none" stroke={red} strokeWidth={3} />
                <path d="M264 212 l8 30 M280 212 l6 30" fill="none" stroke="#CBD5E1" />
              </g>
            </g>
            {look > 0.5 && (() => {
              const k = (hop % 20) / 20;
              return <Pill x={250 - Math.sin(hop * 0.1) * 8} y={196 - Math.sin(k * Math.PI) * 44} s={0.8} tilt={hop * 14} />;
            })()}
          </g>
          {/* the pain gauge */}
          {frame >= sugarAt && look < 1 && (
            <g transform={`translate(164 ${126 - 200 * look})`} stroke={ink} strokeWidth={2.6} opacity={Math.min(1, pop(sugarAt))}>
              <rect x={0} y={0} width={26} height={104} rx={9} fill={colors.white} />
              <rect x={3} y={4 + 96 * (1 - pain)} width={20} height={96 * pain} rx={6} fill={pain > 0.6 ? red : green} strokeWidth={0} />
              <g stroke="none"><Label x={13} y={-9} text="ĐAU" size={18} /></g>
            </g>
          )}
          {pop(nameAt) > 0.01 && look < 1 && (
            <g transform={`translate(238 ${36 - 90 * look}) scale(${pop(nameAt)})`}>
              <rect x={-132} y={-22} width={278} height={52} rx={10} fill={ink} />
              <rect x={-138} y={-28} width={278} height={52} rx={10} fill={colors.main} stroke={ink} strokeWidth={3} />
              <Label x={1} y={9} text="HIỆU ỨNG PLACEBO" size={24} />
            </g>
          )}
          {pop(legAt) > 0.01 && (
            <g transform={`translate(197 300) scale(${1.4 - 0.4 * Math.min(1.1, pop(legAt + 8))}) rotate(-3)`} opacity={frame >= legAt + 8 ? 1 : 0}>
              <rect x={-124} y={-26} width={262} height={64} rx={11} fill={ink} />
              <rect x={-130} y={-32} width={262} height={64} rx={11} fill={pink} stroke={ink} strokeWidth={3} />
              <Label x={1} y={13} text="CHÂN VẪN GÃY" size={30} />
            </g>
          )}
        </Panel>
      </Stage>
      <Boom name="pop" at={nameAt} />
      <Boom name="stamp" at={sugarAt} volume={0.6} />
      <Boom name="chime" at={easeAt} volume={0.35} />
      <Boom name="whoosh" at={legAt < NEVER ? legAt - 14 : NEVER} volume={0.35} />
      {legAt < NEVER && [0, 20, 40].map((d) => <Boom key={d} name="tick" at={legAt + d} />)}
      <Boom name="thud" at={legAt < NEVER ? legAt + 8 : NEVER} />
    </>
  );
};

// --- two-wards ---------------------------------------------------------------

const Patient = ({ x, y, better, faded, star, up, look }: { x: number; y: number; better: boolean; faded: number; star: boolean; up: number; look: number }) => (
  <g transform={`translate(${x} ${y - up})`} opacity={1 - faded * 0.8} stroke={ink} strokeWidth={1.3} strokeLinejoin="round">
    <path d="M-6.6 9.5 V5 Q-6.6 0 0 0 Q6.6 0 6.6 5 V9.5 Z" fill={star ? gold : better ? green : "#CBD5E1"} />
    <circle cy={-3.6} r={5.2} fill={["#FCD9B8", "#F5C9A0", "#E8B48A"][look % 3]} />
    <path d="M-5 -4.6 Q-5 -9 0 -9 Q5 -9 5 -4.6 Q0 -7 -5 -4.6 Z" fill={["#111111", "#7C2D12", "#3F2A1D"][look % 3]} strokeWidth={0.8} />
    <path d={better ? "M-2.2 -2.4 Q0 0.6 2.2 -2.4" : "M-2 -0.6 Q0 -2.6 2 -0.6"} fill="none" strokeWidth={1.1} strokeLinecap="round" />
  </g>
);

export const TwoWards = ({ shot, unit, cue }: Props<"two-wards">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const pillsAt = at(shot.pills_at);
  const sameAt = at(shot.same_at);
  const drugAt = at(shot.drug_at);
  const sugarAt = at(shot.sugar_at);
  const gapAt = at(shot.gap_at);
  const nameAt = at(shot.name_at);
  const shared = Math.min(shot.drug, shot.sugar);
  const gap = Math.abs(shot.drug - shot.sugar);
  const fade = smooth(interpolate(frame, [gapAt - 6, gapAt + 8], [0, 1], clamp));
  const secret = frame >= sameAt && frame < drugAt - 14;
  const wards = [
    { x: 0, title: "THUỐC THẬT", fill: "#DBEAFE", tag: colors.sky, better: shot.drug, start: drugAt },
    { x: 200, title: "VIÊN ĐƯỜNG", fill: "#FCE7F3", tag: "#F9A8D4", better: shot.sugar, start: sugarAt },
  ];
  const w = 188;
  return (
    <>
      <Stage unit={unit}>
        {wards.map((ward, side) => {
          const count = Math.round(ward.better * interpolate(frame, [ward.start, ward.start + 26], [0, 1], clamp));
          const flip = secret ? Math.min(1, pop(sameAt)) : frame < sameAt ? 0 : 1 - Math.min(1, pop(drugAt - 14));
          return (
            <Panel key={side} id={`ward-${side}`} x={ward.x} y={0} w={w} h={PH} fill={ward.fill}>
              <rect x={0} y={0} width={w} height={48} fill={flip > 0.5 ? "#E2E8F0" : ward.tag} stroke={ink} strokeWidth={2.6} />
              <g transform={`translate(${w / 2} 25) scale(1 ${Math.abs(1 - 2 * flip) || 0.02})`}>
                {flip > 0.5 ? <Label x={0} y={11} text="? ? ?" size={30} /> : <Label x={0} y={9} text={ward.title} size={24} />}
              </g>
              {Array.from({ length: 100 }, (_, i) => {
                const c = i % 10;
                const r = Math.floor(i / 10);
                const x = 12.5 + c * 18.1;
                const y = 70 + r * 20.6;
                const start = ward.start + (i / Math.max(1, ward.better)) * 26;
                const better = i < ward.better && frame >= start;
                const jump = better ? Math.max(0, Math.sin(Math.min(1, (frame - start) / 10) * Math.PI)) * 7 : 0;
                const star = fade > 0.5 && side === (shot.drug >= shot.sugar ? 0 : 1) && i >= shared && i < shared + gap;
                const hop = star ? Math.abs(Math.sin(frame * 0.2 + c * 0.5)) * 4 : 0;
                const enter = Math.min(1, pop(noise(i, side + 3) * 22));
                return enter <= 0 ? null : <Patient key={i} x={x + Math.sin(frame * 0.09 + i * 1.3) * 0.7} y={y} better={better} faded={star ? 0 : fade} star={star} up={jump + hop - (1 - enter) * 12} look={i * 7 + side} />;
              })}
              {/* the same white pill, raining on both */}
              {frame >= pillsAt && frame < drugAt && Array.from({ length: 18 }, (_, i) => {
                const k = ((frame - pillsAt + noise(i, side + 1) * 40) % 40) / 40;
                return frame - pillsAt > noise(i, side + 1) * 14 ? (
                  <g key={i} transform={`translate(${14 + noise(i, 8 + side) * 160} ${40 + k * 236}) rotate(${frame * 8 + i * 40})`} stroke={ink} strokeWidth={1.8} opacity={k > 0.85 ? (1 - k) / 0.15 : 1}>
                    <circle r={7.5} fill={colors.white} /><path d="M-5 0 H5" />
                  </g>
                ) : null;
              })}
              <rect x={0} y={274} width={w} height={80} fill={colors.white} stroke={ink} strokeWidth={2.6} />
              {frame < ward.start ? (
                <Label x={w / 2} y={321} text="100 NGƯỜI" size={29} />
              ) : (
                <g opacity={1 - fade * (side ? 0.45 : 1)}>
                  <Label x={w / 2 - 44} y={328} text={`${count}`} size={52} />
                  <Label x={w / 2 + 40} y={308} text="NGƯỜI" size={19} /><Label x={w / 2 + 40} y={330} text="THẤY ĐỠ" size={19} />
                </g>
              )}
              {side === 0 && fade > 0 && (
                <g opacity={fade}>
                  <Label x={w / 2} y={295} text="CÔNG CỦA THUỐC" size={17} />
                  <g transform={`translate(${w / 2} 337) scale(${pop(gapAt)})`}><Label x={0} y={0} text={`${shot.drug}−${shot.sugar}=${gap}`} size={31} fill={red} /></g>
                </g>
              )}
            </Panel>
          );
        })}
        <Tag x={194} y={62} w={84} h={30} text="VÍ DỤ" size={19} fill={colors.main} scale={frame < drugAt ? pop(10) : 0} tilt={-5} />
        {/* the sign that names the other ward */}
        {pop(nameAt) > 0.01 && (
          <g transform={`translate(294 ${176 - (1 - Math.min(1, pop(nameAt))) * 200}) rotate(${Math.sin(frame * 0.1) * 2 - 2})`}>
            <path d="M-60 -48 L-40 -128 M60 -48 L40 -128" stroke={ink} strokeWidth={3.4} />
            <rect x={-84} y={-44} width={180} height={100} rx={12} fill={ink} />
            <rect x={-90} y={-50} width={180} height={100} rx={12} fill={colors.main} stroke={ink} strokeWidth={3.4} />
            <Label x={0} y={-9} text="NHÓM" size={30} />
            <Label x={0} y={30} text="ĐỐI CHỨNG" size={26} />
          </g>
        )}
      </Stage>
      {pillsAt < NEVER && [0, 8, 16, 24].map((d) => <Boom key={d} name="tick" at={pillsAt + d} />)}
      <Boom name="pop" at={sameAt} />
      <Boom name="chime" at={drugAt} volume={0.35} />
      <Boom name="pop" at={sugarAt} volume={0.5} />
      <Boom name="stamp" at={gapAt} />
      <Boom name="thud" at={nameAt < NEVER ? nameAt + 4 : NEVER} />
    </>
  );
};

// --- farewell ----------------------------------------------------------------

export const Farewell = ({ unit }: Props<"farewell">) => {
  const frame = useCurrentFrame();
  const bump = Math.abs(Math.sin(frame * 0.35)) * 4;
  const spin = frame * 14;
  const far = frame * 0.7;
  const near = frame * 4.2;
  const gallop = frame * 0.55;
  return (
    <Stage unit={unit}>
      <Panel id="farewell" x={0} y={0} w={PW} h={PH} fill="#312E81">
        {Array.from({ length: 26 }, (_, i) => <circle key={i} cx={noise(i, 1) * PW} cy={noise(i, 2) * 150} r={0.8 + Math.abs(Math.sin(frame * 0.08 + i)) * 1.4} fill={colors.white} />)}
        <circle cx={318} cy={58} r={26} fill="#FEF9C3" stroke={ink} strokeWidth={2.6} />
        {/* the city, shrinking behind them */}
        <g transform={`translate(${far} 0)`} fill="#1E1B4B" stroke={ink} strokeWidth={2.4} strokeLinejoin="round">
          {Array.from({ length: 16 }, (_, i) => {
            const h = 34 + noise(i, 3) * 40;
            return <path key={i} d={`M${i * 40 - 260} 240 V${240 - h} l20 -16 l20 16 V240 Z`} />;
          })}
          <path d="M40 240 V120 H62 V150 H84 V120 H106 V240 Z" />
          <path d="M-90 240 V168 Q-60 118 -30 168 V240 Z M-60 142 V122" />
          {Array.from({ length: 18 }, (_, i) => <rect key={i} x={-240 + i * 34 + noise(i) * 10} y={208 + noise(i, 9) * 18} width={6} height={8} fill={(frame + i * 11) % 90 < 70 ? gold : "#312E81"} strokeWidth={1} />)}
        </g>
        <rect x={-5} y={236} width={410} height={120} fill="#4D7C0F" stroke={ink} strokeWidth={2.6} />
        <rect x={-5} y={282} width={410} height={40} fill="#A8A29E" stroke={ink} strokeWidth={2.4} />
        {Array.from({ length: 9 }, (_, i) => {
          const x = ((i * 60 + near) % 540) - 70;
          return <path key={i} d={`M${x} 304 h22`} stroke="#78716C" strokeWidth={4} strokeLinecap="round" />;
        })}
        {/* the horse, pulling left */}
        <g transform={`translate(74 ${298 - Math.abs(Math.sin(gallop)) * 7})`} stroke={ink} strokeWidth={2.8} strokeLinejoin="round" strokeLinecap="round">
          {[-22, -14, 22, 30].map((x, i) => <path key={i} d={`M${x} -34 l${Math.sin(gallop * 2 + i * 1.7) * 13} 34`} strokeWidth={7} />)}
          <path d={`M36 -58 q16 ${4 + Math.sin(gallop) * 6} 12 26`} fill="none" strokeWidth={6} />
          <path d="M-30 -62 Q0 -70 36 -62 Q42 -34 24 -30 H-20 Q-34 -36 -30 -62 Z" fill="#B45309" />
          <path d="M-32 -46 L-48 -84 L-68 -74 Q-74 -84 -62 -92 L-44 -104 L-40 -112 L-35 -101 Q-20 -84 -14 -62 Z" fill="#B45309" />
          <path d="M-38 -102 Q-24 -88 -18 -66" fill="none" strokeWidth={6} />
          <circle cx={-48} cy={-93} r={2.4} fill={ink} />
        </g>
        <path d={`M98 ${250 - bump} H190`} stroke={ink} strokeWidth={4} />
        {/* the coach, the tub on its roof, the master at the window */}
        <g transform={`translate(262 ${290 - bump}) rotate(${Math.sin(frame * 0.35) * 1.2})`} stroke={ink} strokeWidth={3} strokeLinejoin="round">
          <g transform={`translate(4 -132) rotate(${Math.sin(frame * 0.35 + 1) * 4})`}>
            <path d="M-50 -46 L-42 0 H42 L50 -46 Z" fill={wood} />
            <path d="M-48 -30 H48" stroke="#94A3B8" strokeWidth={5} />
            <ellipse cy={-46} rx={50} ry={9} fill="#D6A06A" />
            {[-28, 0, 28].map((x) => <path key={x} d={`M${x} -46 v-22 l${x < 0 ? -14 : 14} 10`} fill="none" stroke="#CBD5E1" strokeWidth={4} />)}
          </g>
          <path d="M-58 -132 L-20 -182 M62 -132 L30 -182" strokeWidth={2.4} stroke="#FDE68A" />
          <path d="M-72 -126 Q0 -142 76 -126 L66 -40 Q0 -14 -60 -40 Z" fill={violet} />
          <rect x={-34} y={-116} width={74} height={56} rx={8} fill={gold} />
          <clipPath id="coach-window"><rect x={-28} y={-111} width={62} height={46} rx={5} /></clipPath>
          <rect x={-28} y={-111} width={62} height={46} rx={5} fill="#FEF3C7" />
          <g clipPath="url(#coach-window)"><Folk x={3} y={-14} s={1.5} role="mesmer" mood="calm" frame={frame} /></g>
          {[-46, 48].map((x) => (
            <g key={x} transform={`translate(${x} ${-6 + bump}) rotate(${-spin})`}>
              <circle r={25} fill={wood} />
              <circle r={18} fill="#4D7C0F" />
              {[0, 45, 90, 135].map((a) => <line key={a} x1={-18} x2={18} transform={`rotate(${a})`} />)}
              <circle r={5} fill={gold} />
            </g>
          ))}
        </g>
        {/* the signpost they pass */}
        {(() => {
          const x = near * 0.75 - 70;
          return x < 480 ? (
            <g transform={`translate(${x} 336) scale(1.15)`} stroke={ink} strokeWidth={2.4} strokeLinejoin="round">
              <rect x={-4} y={-96} width={8} height={98} fill={wood} />
              <path d="M-52 -92 H42 L58 -76 L42 -60 H-52 Z" fill={colors.white} />
              <g stroke="none"><Label x={-3} y={-68} text="PARIS" size={23} /></g>
            </g>
          ) : null;
        })()}
        {[0, 1, 2].map((i) => {
          const k = ((frame + i * 10) % 30) / 30;
          return <circle key={i} cx={322 + k * 62} cy={302 - k * 18} r={6 + k * 12} fill="#E7E5E4" opacity={0.7 * (1 - k)} />;
        })}
      </Panel>
    </Stage>
  );
};

// --- hug-crowd ---------------------------------------------------------------

export const HugCrowd = ({ shot, unit, cue }: Props<"hug-crowd">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const wrongAt = at(shot.wrong_at);
  const named = frame >= wrongAt;
  const spots = [
    { x: 60, y: 200, s: 0.62 }, { x: 156, y: 194, s: 0.62 }, { x: 252, y: 200, s: 0.62 }, { x: 346, y: 194, s: 0.62 },
    { x: 76, y: 330, s: 0.84 }, { x: 204, y: 334, s: 0.84 }, { x: 330, y: 330, s: 0.84 },
  ];
  const charmed = 5;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="hug-crowd" x={0} y={0} w={PW} h={PH} fill="#BAE6FD">
          <Sky frame={frame} width={PW} speed={0.5} rows={[{ y: 26, s: 0.7, from: 300 }, { y: 44, s: 0.5, from: 90 }]} />
          <path d="M-5 128 Q90 92 197 122 T400 112 V360 H-5 Z" fill="#BBF7D0" stroke={ink} strokeWidth={2.6} />
          <path d="M-5 226 Q120 206 220 224 T400 218 V360 H-5 Z" fill="#86EFAC" />
          {spots.map((p, i) => {
            const enter = Math.min(1.08, pop(i * 4));
            const magic = i === charmed;
            const wobble = Math.sin(frame * 0.16 + i * 1.9) * 4;
            const colour = BRIGHT[(i * 2 + 1) % 7]!;
            const hs = p.s * 1.55;
            return (
              <g key={i} transform={`translate(${p.x} ${p.y}) scale(${enter}) translate(${-p.x} ${-p.y})`}>
                <Tree x={p.x + 10 * p.s} y={p.y} s={p.s} frame={frame} seed={i} glow={magic ? 1 : 0} />
                <Folk x={p.x - 26 * p.s} y={p.y + 8 * p.s} s={hs} role={i * 3 + 4} color={colour} blind mood={named ? "shock" : "glad"} tilt={7 + wobble} raise={0.4} frame={frame} />
                <Hug x={p.x - 22 * p.s} y={p.y + 7 * p.s} s={hs} color={colour} />
                {named && !magic && <g transform={`translate(${p.x + 12 * p.s} ${p.y - 116 * p.s}) scale(${pop(wrongAt + 4 + i * 2) * p.s * 1.25})`}><circle r={21} fill={pink} stroke={ink} strokeWidth={3} /><path d="M-8 -8 L8 8 M8 -8 L-8 8" stroke={ink} strokeWidth={5} strokeLinecap="round" /></g>}
                {named && magic && <g transform={`translate(${p.x + 12 * p.s} ${p.y - 116 * p.s}) scale(${pop(wrongAt + 4) * p.s * 1.25})`}><circle r={21} fill={green} stroke={ink} strokeWidth={3} /><path d="M-9 0 L-2 8 L10 -8" fill="none" stroke={ink} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" /></g>}
              </g>
            );
          })}
          {pop(wrongAt) > 0.01 && (
            <g transform={`translate(194 46) scale(${1.35 - 0.35 * Math.min(1.1, pop(wrongAt))}) rotate(-2)`}>
              <rect x={-162} y={-24} width={334} height={64} rx={12} fill={ink} />
              <rect x={-168} y={-30} width={334} height={64} rx={12} fill={colors.main} stroke={ink} strokeWidth={3.4} />
              <Label x={0} y={13} text="AI ÔM NHẦM CÂY?" size={32} />
            </g>
          )}
        </Panel>
      </Stage>
      {[0, 8, 16].map((d) => <Boom key={d} name="pop" at={d} volume={0.3} />)}
      <Boom name="impact" at={wrongAt} volume={0.4} />
    </>
  );
};
