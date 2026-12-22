// Coins that don't remember (schema.ts "streaks", "past", "memory"): a machine
// tossing one coin thousands of times and noting what follows five heads, a
// coin whose past is locked in a chest, and the closing picture of who
// remembers. N is ngửa (heads, yellow), S is sấp (tails, sky).
import { useMemo, type ReactNode } from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Avatar } from "../Characters";
import { colors } from "../theme";
import { type Props, Sfx, usePop } from "./Shot";

const ink = colors.ink;
const red = "#EF4444";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - (1 - t) ** 3;
const W = 400;
const H = 352;

// A picture in a rounded frame with a hard shadow, 680 * unit wide.
const Frame = ({ id, fill, unit, children }: { id: string; fill: string; unit: number; children: ReactNode }) => {
  const style = usePop(0);
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg viewBox={`0 0 ${W} ${H}`} width={680 * unit} height={(680 * unit * H) / W} style={{ ...style, overflow: "visible" }}>
        <clipPath id={id}>
          <rect x={2} y={2} width={W - 4} height={H - 4} rx={12} />
        </clipPath>
        <rect x={8} y={8} width={W - 4} height={H - 4} rx={12} fill={ink} />
        <g clipPath={`url(#${id})`}>
          <rect width={W} height={H} fill={fill} />
          {children}
        </g>
        <rect x={2} y={2} width={W - 4} height={H - 4} rx={12} fill="none" stroke={ink} strokeWidth={3} />
      </svg>
    </div>
  );
};

const Coin = ({ x, y, r, heads, flip = 1 }: { x: number; y: number; r: number; heads: boolean; flip?: number }) => (
  <g transform={`translate(${x} ${y}) scale(1 ${flip})`}>
    <circle r={r} fill={heads ? colors.main : colors.sky} stroke={ink} strokeWidth={r * 0.13} />
    <circle r={r * 0.76} fill="none" stroke={ink} strokeWidth={r * 0.06} strokeDasharray={`${r * 0.16} ${r * 0.14}`} />
    <text y={r * 0.37} textAnchor="middle" stroke="none" fontSize={r * 1.02} fontWeight={900} fill={ink}>{heads ? "N" : "S"}</text>
  </g>
);

// mulberry32, a small seeded generator.
const random = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// Tosses a fair coin until `total` tosses that follow `run` heads are noted.
// For every toss: was it heads, was it noted, and the notes so far. The seed
// has its first run early and a typical result (504 heads, 496 tails).
const toss = (total: number, run: number) => {
  const next = random(22);
  const heads: boolean[] = [];
  const noted: boolean[] = [];
  const n: number[] = [];
  const s: number[] = [];
  let streak = 0;
  let h = 0;
  let t = 0;
  while (h + t < total) {
    const up = next() < 0.5;
    const note = streak >= run;
    if (note) up ? h++ : t++;
    heads.push(up);
    noted.push(note);
    n.push(h);
    s.push(t);
    streak = up ? streak + 1 : 0;
  }
  return { heads, noted, n, s };
};

const BELT = 146;
const slotX = (slot: number) => 34 + slot * 45;

export const Streaks = ({ shot, durationInFrames, unit, cue }: Props<"streaks">) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { run, total } = shot;
  const { heads, noted, n, s } = useMemo(() => toss(total, run), [total, run]);
  const first = noted.indexOf(true);
  const lead = Math.max(run, first - 9);

  // From start_at to streak_at: the tosses up to the first run, one by one;
  // record_at: the toss after it; then faster and faster to the last at end_at.
  const startAt = cue(shot.start_at) ?? Math.round(durationInFrames * 0.1);
  const streakAt = Math.max(startAt + 10, cue(shot.streak_at) ?? Math.round(durationInFrames * 0.3));
  const recordAt = Math.max(streakAt + 12, cue(shot.record_at) ?? Math.round(durationInFrames * 0.4));
  const endAt = Math.max(recordAt + 30, cue(shot.end_at) ?? Math.round(durationInFrames * 0.7));
  const halfAt = cue(shot.half_at) ?? endAt + 8;
  const raceAt = recordAt + 22;
  const race = interpolate(frame, [raceAt, endAt], [0, 1], clamp);
  const at =
    frame < recordAt - 10
      ? interpolate(frame, [startAt, streakAt], [lead, first - 1], clamp)
      : frame < raceAt
        ? interpolate(frame, [recordAt - 10, recordAt], [first - 1, first], clamp)
        : first + (heads.length - 1 - first) * race ** 3;
  const racing = race > 0 && race < 1;
  const base = Math.min(heads.length - 1, Math.floor(at + 1e-6));
  const p = racing ? 0 : at - base;
  const heardN = n[base]!;
  const heardS = s[base]!;

  // The bracket sits round the run: complete just before the noted toss.
  const before = (i: number) => Array.from({ length: run }, (_, k) => heads[i - k]).every(Boolean);
  const lit = racing ? noted[base] : base >= first - 1 && race < 1 ? before(first - 1) : false;
  const bracketAt = racing ? 0 : 1 - (at - (first - 1));
  const drop = interpolate(frame, [recordAt + 3, recordAt + 18], [0, 1], { ...clamp, easing: (t) => t * t });
  const stamp = spring({ frame: frame - halfAt, fps, config: { damping: 9, stiffness: 200 } });
  const jarX = (up: boolean) => (up ? 208 : 82);
  const running = frame >= startAt && frame < endAt;
  const shake = running ? Math.sin(frame * 1.9) * 1.4 : 0;

  return (
    <>
      <Frame id="streaks-room" fill="#E0F2FE" unit={unit}>
        {/* a workshop: shelf boards on the wall, a bench */}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <line key={i} x1={0} x2={W} y1={i * 28} y2={i * 28} stroke="#BAE6FD" strokeWidth={2} />
        ))}
        <rect y={318} width={W} height={34} fill="#D6A15C" stroke={ink} strokeWidth={3} />
        {/* what the letters mean, on a sign on the wall */}
        <g transform={`rotate(${Math.sin(frame * 0.06) * 1.2} 200 0)`} stroke={ink} strokeWidth={2.6}>
          <path d="M130 -4 L130 20 M270 -4 L270 20" />
          <rect x={98} y={18} width={196} height={42} rx={8} fill={colors.white} />
          <Coin x={120} y={39} r={13} heads />
          <text x={139} y={45} fontSize={16} fontWeight={900} fill={ink} stroke="none">NGỬA</text>
          <Coin x={217} y={39} r={13} heads={false} />
          <text x={236} y={45} fontSize={16} fontWeight={900} fill={ink} stroke="none">SẤP</text>
        </g>
        {/* the belt */}
        <rect x={-10} y={BELT + 20} width={306} height={14} rx={7} fill="#475569" stroke={ink} strokeWidth={2.6} />
        {Array.from({ length: 11 }, (_, i) => {
          const travel = racing ? frame * 9 : at * 45;
          return <circle key={i} cx={((((i * 28 - travel) % 308) + 308) % 308) - 6} cy={BELT + 27} r={3.4} fill={colors.white} stroke={ink} strokeWidth={1.4} />;
        })}
        {/* the machine */}
        <g transform={`translate(${shake} 0)`} stroke={ink} strokeWidth={3} strokeLinejoin="round">
          <rect x={300} y={78} width={92} height={112} rx={9} fill={colors.orange} />
          <path d="M318 78 L326 44 L368 44 L376 78 Z" fill={colors.main} />
          <rect x={312} y={92} width={68} height={30} rx={5} fill={ink} />
          <text x={346} y={113} textAnchor="middle" fontSize={15} fontWeight={900} fill={colors.main} stroke="none">{(base + 1).toLocaleString("vi-VN")}</text>
          <text x={346} y={136} textAnchor="middle" fontSize={10.5} fontWeight={900} fill={ink} stroke="none">LẦN TUNG</text>
          <g transform={`translate(346 162) rotate(${running ? frame * 9 : frame})`}>
            {[0, 45, 90, 135].map((a) => (
              <rect key={a} x={-3.5} y={-17} width={7} height={34} rx={2} fill={colors.muted} strokeWidth={2} transform={`rotate(${a})`} />
            ))}
            <circle r={11} fill={colors.muted} strokeWidth={2} />
            <circle r={4} fill={colors.white} strokeWidth={2} />
          </g>
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={331 + i * 15} cy={58} r={4.2} strokeWidth={1.6} fill={running && Math.floor(frame / 5) % 3 === i ? red : colors.white} />
          ))}
        </g>
        {/* the jars, behind the coin that drops into one */}
        <Jar x={jarX(false)} label="SẤP" count={heardS} total={total} heads={false} />
        <Jar x={jarX(true)} label="NGỬA" count={heardN} total={total} heads />
        {/* the last tosses on the belt */}
        {Array.from({ length: run + 1 }, (_, k) => base - run + k).map((i, slot) =>
          i >= 0 && !(i === first && !racing && race < 1 && drop > 0) ? (
            <Coin key={slot} x={slotX(slot) - p * 45} y={BELT} r={18} heads={heads[i]!} />
          ) : null,
        )}
        {p > 0 && base + 1 < heads.length && (
          <Coin x={interpolate(p, [0, 1], [322, slotX(run)])} y={interpolate(p, [0, 1], [70, BELT]) - Math.sin(p * Math.PI) * 44} r={18} heads={heads[base + 1]!} flip={Math.cos(p * Math.PI * 4)} />
        )}
        {drop > 0 && drop < 1 && (
          <Coin x={interpolate(drop, [0, 0.35, 1], [slotX(run), jarX(heads[first]!), jarX(heads[first]!)])} y={interpolate(drop, [0, 0.35, 1], [BELT, BELT + 30, 296])} r={18 - 8 * drop} heads={heads[first]!} />
        )}
        {racing &&
          [0, 1, 2, 3, 4, 5].map((i) => {
            const fall = ((frame * 0.09 + i / 6) % 1 + 1) % 1;
            return <Coin key={i} x={jarX(i % 2 === 0) + ((i * 17) % 40) - 20} y={186 + fall * fall * 110} r={8} heads={i % 2 === 0} />;
          })}
        {lit && (
          <g transform={`translate(${bracketAt * 45} 0)`}>
            <rect x={slotX(0) - 24} y={BELT - 25} width={45 * (run - 1) + 48} height={50} rx={12} fill="none" stroke={red} strokeWidth={4.5} />
            {!racing && (
              <>
                <rect x={slotX(0) - 6} y={BELT - 58} width={45 * (run - 1) + 12} height={26} rx={7} fill={red} stroke={ink} strokeWidth={2.4} />
                <text x={slotX((run - 1) / 2)} y={BELT - 39.5} textAnchor="middle" fontSize={15.5} fontWeight={900} fill={colors.white}>{`${run} LẦN NGỬA LIÊN TIẾP`}</text>
              </>
            )}
          </g>
        )}
        {/* the notebook */}
        <g transform="rotate(2 340 262)" stroke={ink} strokeWidth={2.6}>
          <rect x={294} y={214} width={94} height={88} rx={6} fill={colors.white} />
          <rect x={294} y={214} width={94} height={22} rx={6} fill={colors.main} />
          <text x={341} y={230} textAnchor="middle" fontSize={12.5} fontWeight={900} fill={ink} stroke="none">ĐÃ GHI</text>
          <text x={341} y={269} textAnchor="middle" fontSize={27} fontWeight={900} fill={ink} stroke="none">{heardN + heardS}</text>
          <text x={341} y={290} textAnchor="middle" fontSize={12.5} fontWeight={800} fill={ink} stroke="none">{`/ ${total} lần`}</text>
        </g>
        {frame >= halfAt && (
          <g transform={`translate(145 128) rotate(-6) scale(${2 - stamp})`} opacity={Math.min(1, stamp * 2)}>
            <rect x={-84} y={-29} width={168} height={56} rx={9} fill={colors.white} stroke={red} strokeWidth={5} />
            <text y={12} textAnchor="middle" fontSize={34} fontWeight={900} fill={red}>≈ 50/50</text>
          </g>
        )}
      </Frame>
      <Sfx name="tick" delay={startAt} volume={0.4} />
      <Sfx name="ding" delay={streakAt} volume={0.3} />
      <Sfx name="pop" delay={recordAt + 18} volume={0.4} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Sfx key={i} name="tick" delay={Math.round(raceAt + ((endAt - raceAt) * i) / 6)} volume={0.3} />
      ))}
      <Sfx name="stamp" delay={halfAt} volume={0.5} />
    </>
  );
};

// A glass jar whose coins pile up with the count, the count on its label.
const Jar = ({ x, label, count, total, heads }: { x: number; label: string; count: number; total: number; heads: boolean }) => {
  const shown = Math.ceil((count / total) * 100); // about 50 coins for half of the notes
  return (
    <g>
      <rect x={x - 52} y={200} width={104} height={120} rx={14} fill="rgba(255,255,255,0.75)" stroke={ink} strokeWidth={3.2} />
      {Array.from({ length: shown }, (_, i) => {
        const row = Math.floor(i / 5);
        return (
          <ellipse key={i} cx={x - 38 + (i % 5) * 18 + (row % 2) * 4} cy={312 - row * 5.6} rx={9} ry={4.6} fill={heads ? colors.main : colors.sky} stroke={ink} strokeWidth={1.4} />
        );
      })}
      <rect x={x - 57} y={193} width={114} height={12} rx={5} fill={colors.muted} stroke={ink} strokeWidth={2.6} />
      <rect x={x - 45} y={211} width={90} height={38} rx={6} fill={colors.white} stroke={ink} strokeWidth={2.4} />
      <text x={x} y={224} textAnchor="middle" fontSize={11.5} fontWeight={900} fill={ink}>{label}</text>
      <text x={x} y={244} textAnchor="middle" fontSize={20} fontWeight={900} fill={ink}>{count}</text>
    </g>
  );
};

const SHELF = 74;

export const Past = ({ shot, durationInFrames, unit, cue }: Props<"past">) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pastAt = cue(shot.past_at) ?? Math.round(durationInFrames * 0.25);
  const lockAt = Math.max(pastAt + 20, cue(shot.lock_at) ?? Math.round(durationInFrames * 0.4));
  const forgetAt = cue(shot.forget_at) ?? Math.round(durationInFrames * 0.55);
  const flipAt = cue(shot.flip_at) ?? Math.round(durationInFrames * 0.8);
  const roll = (i: number) => interpolate(frame, [pastAt + (4 - i) * 4, pastAt + (4 - i) * 4 + 22], [0, 1], { ...clamp, easing: (t) => t * t });
  const lid = spring({ frame: frame - lockAt, fps, config: { damping: 11, stiffness: 170 } });
  const lock = spring({ frame: frame - lockAt - 8, fps, config: { damping: 8, stiffness: 220 } });
  const bubble = spring({ frame: frame - forgetAt, fps, config: { damping: 10, stiffness: 170 } });
  const flipping = interpolate(frame, [flipAt, flipAt + 24], [0, 1], clamp);
  const jump = Math.sin(flipping * Math.PI) * 34;
  const sign = (i: number) => spring({ frame: frame - flipAt - 18 - i * 5, fps, config: { damping: 9, stiffness: 180 } });
  const sway = Math.sin(frame * 0.08) * 3;
  const blink = frame % 84 < 4 ? 0.1 : 1;
  // It looks at its past until the chest shuts, then at nothing in particular.
  const lookX = frame < lockAt ? interpolate(frame, [pastAt, lockAt], [-3, 5], clamp) : 3 * Math.sin(frame * 0.05);
  const lookY = frame < lockAt ? -4 : -1;
  const turn = flipping > 0 && flipping < 1 ? Math.cos(flipping * Math.PI * 4) : 1;
  return (
    <>
      <Frame id="past-room" fill="#EDE9FE" unit={unit}>
        {Array.from({ length: 9 }, (_, i) => (
          <circle key={i} cx={22 + i * 46} cy={150 + (i % 2) * 70} r={4} fill="#DDD6FE" />
        ))}
        <rect y={300} width={W} height={52} fill="#D6A15C" stroke={ink} strokeWidth={3} />
        {[60, 170, 290].map((x) => (
          <line key={x} x1={x} x2={x - 16} y1={302} y2={352} stroke="#A16207" strokeWidth={2.4} />
        ))}
        {/* the shelf of past tosses, and the chest at its end */}
        <text x={96} y={36} fontSize={16} fontWeight={900} fill={ink} opacity={1 - Math.min(1, lid)}>5 lần vừa rồi</text>
        <rect x={12} y={SHELF + 20} width={266} height={10} rx={4} fill="#B45309" stroke={ink} strokeWidth={2.4} />
        {[0, 1, 2, 3, 4].map((i) => {
          const r = roll(i);
          const x = 40 + i * 48 + (326 - 40 - i * 48) * r;
          const y = SHELF - 1 + (r > 0.8 ? (r - 0.8) * 160 : 0) + (r === 0 ? -Math.abs(Math.sin(frame * 0.1 + i * 0.7)) * 3 : 0);
          return r < 1 ? (
            <g key={i} transform={`rotate(${r * 540} ${x} ${y})`}>
              <Coin x={x} y={y} r={20} heads />
            </g>
          ) : null;
        })}
        <g stroke={ink} strokeWidth={3} strokeLinejoin="round">
          <rect x={286} y={92} width={98} height={58} rx={5} fill="#B45309" />
          <g transform={`rotate(${(1 - lid) * 68} 384 92)`}>
            <path d="M284 92 L284 78 Q286 64 302 64 L368 64 Q384 64 386 78 L386 92 Z" fill="#D97706" />
          </g>
          <rect x={294} y={114} width={82} height={26} rx={4} fill={colors.main} strokeWidth={2.2} />
          <text x={335} y={133} textAnchor="middle" fontSize={16} fontWeight={900} fill={ink} stroke="none">ĐÃ QUA</text>
          {lock > 0 && (
            <g transform={`translate(335 93) scale(${lock})`}>
              <path d="M-6 0 L-6 -7 Q-6 -13 0 -13 Q6 -13 6 -7 L6 0" fill="none" />
              <rect x={-10} y={-2} width={20} height={16} rx={3} fill={colors.muted} strokeWidth={2.2} />
              <circle cy={5} r={2.4} fill={ink} stroke="none" />
            </g>
          )}
        </g>
        {/* the coin itself */}
        <ellipse cx={150} cy={318} rx={52 - jump * 0.5} ry={8} fill="rgba(0,0,0,0.25)" />
        <g transform={`translate(150 ${-jump})`} stroke={ink} strokeLinecap="round">
          <line x1={-18} y1={270} x2={-20} y2={314} strokeWidth={6} />
          <line x1={18} y1={270} x2={20} y2={314} strokeWidth={6} />
          <path d="M-20 315 L-32 315 M20 315 L32 315" strokeWidth={7} />
          {/* a shrug once asked */}
          <path d={`M-58 222 Q-76 ${232 - bubble * 6} -80 ${250 - bubble * 46}`} fill="none" strokeWidth={6} />
          <path d={`M58 222 Q76 ${232 - bubble * 6} 80 ${250 - bubble * 46}`} fill="none" strokeWidth={6} />
          <g transform={`translate(0 218) rotate(${sway}) scale(${turn < 0 ? Math.min(turn, -0.08) : Math.max(turn, 0.08)} 1)`}>
            <circle r={62} fill={turn < 0 ? colors.sky : colors.main} strokeWidth={5} />
            <circle r={51} fill="none" strokeWidth={2.4} strokeDasharray="7 6" />
            {turn > 0 ? (
              <>
                <g transform={`translate(0 -8) scale(1 ${blink})`}>
                  <ellipse cx={-18} rx={10} ry={13} fill={colors.white} strokeWidth={3} />
                  <ellipse cx={18} rx={10} ry={13} fill={colors.white} strokeWidth={3} />
                  <circle cx={-18 + lookX} cy={lookY} r={5} fill={ink} stroke="none" />
                  <circle cx={18 + lookX} cy={lookY} r={5} fill={ink} stroke="none" />
                </g>
                {bubble > 0.3 ? <circle cx={4} cy={24} r={5.5} fill={ink} strokeWidth={2} /> : <path d="M-14 20 Q0 31 14 20" fill="none" strokeWidth={4.5} />}
                <circle cx={-33} cy={14} r={6} fill="#FB7185" opacity={0.5} stroke="none" />
                <circle cx={33} cy={14} r={6} fill="#FB7185" opacity={0.5} stroke="none" />
              </>
            ) : (
              <text y={24} textAnchor="middle" fontSize={66} fontWeight={900} fill={ink} stroke="none" transform="scale(-1 1)">S</text>
            )}
          </g>
        </g>
        {bubble > 0 && flipping === 0 && (
          <g transform={`translate(296 204) scale(${bubble})`} stroke={ink} strokeWidth={3}>
            <circle cx={-62} cy={24} r={5} fill={colors.white} />
            <circle cx={-49} cy={14} r={8} fill={colors.white} />
            <Cloud />
            <text y={17} textAnchor="middle" fontSize={48} fontWeight={900} fill={colors.orange} stroke="none" transform={`rotate(${Math.sin(frame * 0.14) * 10})`}>?</text>
          </g>
        )}
        {["NGỬA", "SẤP"].map((label, i) => {
          const s = sign(i);
          return s > 0 ? (
            <g key={label} transform={`translate(${310} ${198 + i * 62}) scale(${s}) rotate(${i ? 2 : -2})`}>
              <rect x={-68} y={-25} width={142} height={54} rx={9} fill={ink} />
              <rect x={-72} y={-29} width={142} height={54} rx={9} fill={i ? colors.sky : colors.main} stroke={ink} strokeWidth={3} />
              <text x={-1} y={6} textAnchor="middle" fontSize={23} fontWeight={900} fill={ink}>{`${label} 50%`}</text>
            </g>
          ) : null;
        })}
      </Frame>
      <Sfx name="whoosh" delay={pastAt} volume={0.3} />
      <Sfx name="thud" delay={lockAt + 3} volume={0.5} />
      <Sfx name="whoosh" delay={flipAt} volume={0.35} />
      <Sfx name="pop" delay={flipAt + 18} volume={0.4} />
      <Sfx name="pop" delay={flipAt + 23} volume={0.4} />
    </>
  );
};

const Cloud = () => (
  <path d="M-34 24 Q-54 22 -50 4 Q-54 -16 -34 -18 Q-26 -36 -4 -30 Q14 -42 28 -26 Q50 -26 48 -6 Q58 10 42 20 Q34 34 16 28 Q0 38 -14 29 Q-28 34 -34 24 Z" fill={colors.white} strokeLinejoin="round" />
);

export const Memory = ({ shot, durationInFrames, unit, cue }: Props<"memory">) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const starts = [shot.ball_at, shot.coin_at, shot.you_at].map((at, i) => cue(at) ?? Math.round((durationInFrames * i) / 4));
  const tint = [colors.sky, "#A7F3D0", colors.orange];
  return (
    <>
      <Frame id="memory-room" fill="#FEF3C7" unit={unit}>
        {tint.map((fill, i) => {
          const on = spring({ frame: frame - starts[i]!, fps, config: { damping: 11, stiffness: 150 } });
          const body = spring({ frame: frame - 2 - i * 5, fps, config: { damping: 11, stiffness: 150 } });
          const cx = 69 + i * 131;
          const float = Math.sin(frame * 0.09 + i * 2) * 3;
          return (
            <g key={i}>
              {/* each waits in its panel; the light and the thoughts come at its cue */}
              <rect x={cx - 65.5} y={0} width={131} height={H} fill={fill} opacity={0.25 + 0.75 * Math.min(1, on)} stroke={ink} strokeWidth={3} />
              {body > 0.01 && (
                <g>
                  <g transform={`translate(${cx} ${88 + float}) scale(${on * 1.08})`} stroke={ink} strokeWidth={3}>
                    <circle cx={-16} cy={48} r={8} fill={colors.white} />
                    <circle cx={-8} cy={65} r={5} fill={colors.white} />
                    <g transform={i === 2 ? "scale(1.12 1.28)" : undefined}>
                      <Cloud />
                    </g>
                    {i < 2
                      ? [0, 1, 2].map((k) => <circle key={k} cx={-18 + k * 17} cy={-2 - Math.max(0, Math.sin(frame * 0.2 - k * 0.8)) * 4} r={4} fill={colors.muted} stroke="none" />)
                      : Array.from({ length: 9 }, (_, k) => {
                          const a = frame * 0.05 + (k * Math.PI * 2) / 8;
                          const x = k === 8 ? 0 : 33 * Math.cos(a);
                          const y = k === 8 ? -2 : -2 + 22 * Math.sin(a);
                          return <circle key={k} cx={x} cy={y} r={7.5} fill="#1F2937" stroke={colors.white} strokeWidth={1.8} />;
                        })}
                  </g>
                  <g transform={`translate(${cx} ${222 - float - 14 * on * Math.max(0, 1 - (frame - starts[i]!) / 12)}) scale(${body * (0.86 + 0.14 * on)})`} stroke={ink} strokeWidth={4}>
                    {i === 2 ? (
                      <g transform="translate(-48 -52)">
                        <rect x={0} y={0} width={96} height={110} rx={18} fill="#C4B5FD" />
                        <svg x={2} y={2} width={92} height={106} style={{ overflow: "hidden" }}>
                          <g transform="translate(0 -2)">
                            <Avatar character={shot.character} size={110} unit={0} />
                          </g>
                        </svg>
                      </g>
                    ) : (
                      <>
                        <circle r={46} fill={i ? colors.main : colors.white} />
                        {i === 0 ? <path d="M-28 -20 Q-20 -34 -6 -36" fill="none" stroke={colors.muted} strokeLinecap="round" /> : <circle r={37} fill="none" strokeWidth={2} strokeDasharray="6 5" />}
                        <circle cx={-14} cy={-4} r={4.6} fill={ink} stroke="none" />
                        <circle cx={14} cy={-4} r={4.6} fill={ink} stroke="none" />
                        <line x1={-10} x2={10} y1={17} y2={17} strokeLinecap="round" />
                      </>
                    )}
                  </g>
                  <g transform={`translate(${cx} 316) scale(${on}) rotate(${i % 2 ? 2 : -2})`}>
                    <rect x={-57} y={-16} width={114} height={33} rx={7} fill={i === 2 ? red : colors.white} stroke={ink} strokeWidth={3} />
                    <text y={6.5} textAnchor="middle" fontSize={16.5} fontWeight={900} fill={i === 2 ? colors.white : ink}>{i === 2 ? "NHỚ HOÀI" : "KHÔNG NHỚ"}</text>
                  </g>
                </g>
              )}
            </g>
          );
        })}
      </Frame>
      {starts.map((at, i) => (
        <Sfx key={i} name="pop" delay={at} volume={0.45} />
      ))}
    </>
  );
};
