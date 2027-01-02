import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { colors } from "./theme";

export type Icon = "credit-score" | "fraud" | "ab-test" | "target" | "transfer" | "card" | "app" | "ask" | "mine" | "answer" | "balance" | "median" | "ice-cream" | "sun" | "swim" | "thermometer" | "plane" | "shield" | "snowflake" | "roulette" | "lottery" | "thief" | "candy" | "parrot" | "prophet" | "guard-dog" | "pho" | "tie-robot" | "nosy-till";

const ink = colors.ink;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// A point on a circle, angle in degrees clockwise from 12 o'clock.
const polar = (cx: number, cy: number, r: number, deg: number) => {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)] as const;
};
const arc = (cx: number, cy: number, r: number, from: number, to: number) => {
  const [x1, y1] = polar(cx, cy, r, from);
  const [x2, y2] = polar(cx, cy, r, to);
  return `M${x1} ${y1} A${r} ${r} 0 0 1 ${x2} ${y2}`;
};

// Credit scoring: a gauge whose needle swings from red to green while the
// score counts up.
const CreditScore = ({ t }: { t: number }) => {
  const { fps } = useVideoConfig();
  const swing = spring({ frame: t - 4, fps, config: { damping: 9, stiffness: 70 } });
  const angle = -80 + 135 * swing;
  const score = Math.round(interpolate(t, [4, 30], [300, 720], clamp));
  const [nx, ny] = polar(50, 62, 27, angle);
  return (
    <>
      <path d={arc(50, 62, 34, -90, 90)} stroke={ink} strokeWidth="20" fill="none" />
      <path d={arc(50, 62, 34, -90, -32)} stroke="#F87171" strokeWidth="12" fill="none" />
      <path d={arc(50, 62, 34, -30, 30)} stroke={colors.main} strokeWidth="12" fill="none" />
      <path d={arc(50, 62, 34, 32, 90)} stroke="#4ADE80" strokeWidth="12" fill="none" />
      <line x1="50" y1="62" x2={nx} y2={ny} stroke={ink} strokeWidth="5" strokeLinecap="round" />
      <circle cx="50" cy="62" r="6" fill={ink} />
      <text x="50" y="90" textAnchor="middle" fontSize="17" fontWeight="900" fill={ink}>
        {score}
      </text>
    </>
  );
};

// Fraud detection: a phone gets a message asking for an OTP, a fishing hook
// drops onto it, and a red alert pops up and shakes.
const Fraud = ({ t }: { t: number }) => {
  const { fps } = useVideoConfig();
  const hook = spring({ frame: t - 6, fps, config: { damping: 10, stiffness: 120 } });
  const alert = spring({ frame: t - 16, fps, config: { damping: 8, stiffness: 200 } });
  const shake = t > 16 ? Math.sin(t * 1.3) * 10 * Math.max(0, 1 - (t - 16) / 30) : 0;
  return (
    <>
      <rect x="24" y="14" width="44" height="76" rx="9" fill="#fff" stroke={ink} strokeWidth="4" />
      <rect x="40" y="19" width="12" height="3" rx="1.5" fill={ink} />
      <rect x="30" y="38" width="32" height="18" rx="6" fill="#E5E7EB" stroke={ink} strokeWidth="3" />
      <text x="46" y="51" textAnchor="middle" fontSize="10" fontWeight="900" fill={ink}>
        OTP?
      </text>
      <g transform={`translate(0 ${(1 - hook) * -50})`} opacity={hook > 0.02 ? 1 : 0}>
        <path d="M76 -10 L76 50 Q76 59 69 59 Q63 59 63 53" stroke={ink} strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M63 53 L60 57" stroke={ink} strokeWidth="4" strokeLinecap="round" />
      </g>
      <g transform={`translate(72 72) rotate(${shake}) scale(${alert})`}>
        <circle r="15" fill="#EF4444" stroke={ink} strokeWidth="4" />
        <rect x="-2.5" y="-9" width="5" height="11" rx="2" fill="#fff" />
        <circle cy="6.5" r="2.8" fill="#fff" />
      </g>
    </>
  );
};

// A/B test: two versions of a screen; their results grow as bars and B wins.
const AbTest = ({ t }: { t: number }) => {
  const grow = interpolate(t, [4, 22], [0, 1], clamp);
  const win = useWin(t - 22);
  const screen = (x: number, label: string, fill: string) => (
    <>
      <rect x={x} y="10" width="32" height="42" rx="6" fill="#fff" stroke={ink} strokeWidth="4" />
      <rect x={x + 6} y="18" width="20" height="6" rx="2" fill={fill} stroke={ink} strokeWidth="2" />
      <text x={x + 16} y="45" textAnchor="middle" fontSize="15" fontWeight="900" fill={ink}>
        {label}
      </text>
    </>
  );
  return (
    <>
      {screen(12, "A", colors.sky)}
      {screen(56, "B", colors.orange)}
      <line x1="8" y1="92" x2="92" y2="92" stroke={ink} strokeWidth="4" strokeLinecap="round" />
      <rect x="19" y={92 - 18 * grow} width="18" height={18 * grow} fill={colors.sky} stroke={ink} strokeWidth="3" />
      <rect x="63" y={92 - 32 * grow} width="18" height={32 * grow} fill={colors.orange} stroke={ink} strokeWidth="3" />
      <g transform={`translate(86 56) scale(${win})`}>
        <circle r="9" fill="#4ADE80" stroke={ink} strokeWidth="3" />
        <path d="M-4 0 L-1 3.5 L4.5 -3.5" stroke={ink} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </>
  );
};

// The right question: a "?" pops up, then a dart flies in and hits the
// bullseye with a burst.
const Target = ({ t }: { t: number }) => {
  const { fps } = useVideoConfig();
  const ask = spring({ frame: t, fps, config: { damping: 8, stiffness: 180 } });
  const fly = spring({ frame: t - 10, fps, config: { damping: 14, stiffness: 160 } });
  const hit = t - 10 - 8;
  const burst = interpolate(hit, [0, 10], [0, 1], clamp);
  const burstFade = interpolate(hit, [6, 20], [1, 0], clamp);
  const wobble = hit > 0 ? Math.sin(hit * 1.4) * 4 * Math.max(0, 1 - hit / 20) : 0;
  const cx = 56;
  const cy = 60;
  return (
    <>
      <g transform={`rotate(${wobble} ${cx} ${cy})`}>
        <circle cx={cx} cy={cy} r="32" fill="#fff" stroke={ink} strokeWidth="4" />
        <circle cx={cx} cy={cy} r="23" fill={colors.orange} stroke={ink} strokeWidth="4" />
        <circle cx={cx} cy={cy} r="14" fill="#fff" stroke={ink} strokeWidth="4" />
        <circle cx={cx} cy={cy} r="6" fill={colors.main} stroke={ink} strokeWidth="4" />
      </g>
      {hit > 0 && burstFade > 0 &&
        [0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
          const [x1, y1] = polar(cx, cy, 36 + 4 * burst, deg);
          const [x2, y2] = polar(cx, cy, 41 + 8 * burst, deg);
          return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} stroke={ink} strokeWidth="4" strokeLinecap="round" opacity={burstFade} />;
        })}
      <g transform={`translate(${(1 - fly) * 70} ${(1 - fly) * -70})`} opacity={fly > 0.02 ? 1 : 0}>
        <line x1={cx} y1={cy} x2={cx + 26} y2={cy - 26} stroke={ink} strokeWidth="5" strokeLinecap="round" />
        <path d={`M${cx + 22} ${cy - 30} L${cx + 34} ${cy - 34} L${cx + 30} ${cy - 22} Z`} fill={colors.sky} stroke={ink} strokeWidth="3" strokeLinejoin="round" />
        <circle cx={cx} cy={cy} r="3" fill={ink} />
      </g>
      <g transform={`translate(19 15) scale(${ask * 0.75})`}>
        <path d="M-14 -12 H14 A4 4 0 0 1 18 -8 V8 A4 4 0 0 1 14 12 H-2 L-10 20 L-8 12 H-14 A4 4 0 0 1 -18 8 V-8 A4 4 0 0 1 -14 -12 Z" fill={colors.main} stroke={ink} strokeWidth="3.5" strokeLinejoin="round" />
        <text y="7" textAnchor="middle" fontSize="20" fontWeight="900" fill={ink}>?</text>
      </g>
    </>
  );
};

// Transfer: a coin hops in an arc from one phone to the other, which then
// shows a green tick.
const Transfer = ({ t }: { t: number }) => {
  const p = interpolate(t, [4, 22], [0, 1], clamp);
  const x = 26 + 48 * p;
  const y = 50 - Math.sin(p * Math.PI) * 34;
  const done = useWin(t - 22);
  const phone = (px: number) => (
    <>
      <rect x={px - 13} y="44" width="26" height="44" rx="6" fill="#fff" stroke={ink} strokeWidth="4" />
      <rect x={px - 4} y="48" width="8" height="2.5" rx="1.2" fill={ink} />
    </>
  );
  return (
    <>
      {phone(24)}
      {phone(76)}
      <path d="M30 40 Q50 6 70 40" stroke={ink} strokeWidth="2.5" strokeDasharray="3 5" fill="none" opacity={0.35} />
      {p > 0 && p < 1 && (
        <g transform={`translate(${x} ${y}) rotate(${p * 360})`}>
          <circle r="12" fill={colors.main} stroke={ink} strokeWidth="3.5" />
          <text y="5" textAnchor="middle" fontSize="14" fontWeight="900" fill={ink}>đ</text>
        </g>
      )}
      <g transform={`translate(76 66) scale(${done})`}>
        <circle r="9" fill="#4ADE80" stroke={ink} strokeWidth="3" />
        <path d="M-4 0 L-1 3.5 L4.5 -3.5" stroke={ink} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </>
  );
};

// Card: a card swipes across a payment terminal, whose screen turns green.
const Card = ({ t }: { t: number }) => {
  const { fps } = useVideoConfig();
  const swipe = spring({ frame: t - 4, fps, config: { damping: 13, stiffness: 90 } });
  const paid = interpolate(t, [20, 24], [0, 1], clamp);
  const done = useWin(t - 22);
  return (
    <>
      <rect x="30" y="40" width="40" height="52" rx="7" fill="#fff" stroke={ink} strokeWidth="4" />
      <rect x="37" y="47" width="26" height="16" rx="3" fill={paid ? "#4ADE80" : "#E5E7EB"} stroke={ink} strokeWidth="3" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={40 + i * 10} cy="74" r="3" fill={ink} />
      ))}
      <g transform={`translate(${-36 + 72 * swipe} 0) rotate(-8 50 26)`}>
        <rect x="28" y="12" width="44" height="28" rx="5" fill={colors.orange} stroke={ink} strokeWidth="4" />
        <rect x="28" y="19" width="44" height="6" fill={ink} />
        <rect x="34" y="30" width="9" height="6" rx="1.5" fill={colors.main} stroke={ink} strokeWidth="2" />
      </g>
      <g transform={`translate(50 55) scale(${done * 0.8})`}>
        <path d="M-5 0 L-1.5 4 L5.5 -4" stroke={ink} strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </>
  );
};

// App: a phone fills with app tiles one by one, then a finger taps one.
const App = ({ t }: { t: number }) => {
  const { fps } = useVideoConfig();
  const tiles = [colors.sky, colors.orange, colors.main, "#4ADE80"];
  const tap = interpolate(t, [22, 30], [0, 1], clamp);
  const ripple = interpolate(t, [26, 38], [0, 1], clamp);
  return (
    <>
      <rect x="27" y="8" width="46" height="86" rx="9" fill="#fff" stroke={ink} strokeWidth="4" />
      <rect x="44" y="13" width="12" height="3" rx="1.5" fill={ink} />
      {tiles.map((fill, i) => {
        const pop = spring({ frame: t - 3 - i * 4, fps, config: { damping: 9, stiffness: 200 } });
        const cx = 41 + (i % 2) * 18;
        const cy = 34 + Math.floor(i / 2) * 20;
        return <rect key={i} x={cx - 7} y={cy - 7} width="14" height="14" rx="4" fill={fill} stroke={ink} strokeWidth="3" transform={`translate(${cx} ${cy}) scale(${pop}) translate(${-cx} ${-cy})`} />;
      })}
      {ripple > 0 && ripple < 1 && <circle cx="59" cy="54" r={6 + 12 * ripple} fill="none" stroke={ink} strokeWidth="2.5" opacity={1 - ripple} />}
      <g transform={`translate(${70 - 11 * tap} ${84 - 30 * tap})`} opacity={t > 18 ? 1 : 0}>
        <path d="M0 0 L0 -14 A4 4 0 0 1 8 -14 L8 -4 L14 -3 A5 5 0 0 1 18 2 L16 14 L2 14 Z" fill={colors.paper} stroke={ink} strokeWidth="3" strokeLinejoin="round" />
      </g>
    </>
  );
};

// Ask: a speech bubble with a big "?" pops up and bounces, and the question
// gets written out as lines.
const Ask = ({ t }: { t: number }) => {
  const { fps } = useVideoConfig();
  const pop = spring({ frame: t, fps, config: { damping: 8, stiffness: 180 } });
  const bob = Math.sin(t / 5) * 3;
  return (
    <>
      <g transform={`translate(50 46) scale(${pop}) translate(-50 -46)`}>
        <path d="M14 16 H86 A8 8 0 0 1 94 24 V64 A8 8 0 0 1 86 72 H40 L24 88 L28 72 H14 A8 8 0 0 1 6 64 V24 A8 8 0 0 1 14 16 Z" fill="#fff" stroke={ink} strokeWidth="4" strokeLinejoin="round" />
        <text x="28" y={60 + bob} textAnchor="middle" fontSize="40" fontWeight="900" fill={colors.orange} stroke={ink} strokeWidth="2.5">?</text>
        {[0, 1, 2].map((i) => {
          const w = interpolate(t, [10 + i * 6, 18 + i * 6], [0, [40, 32, 22][i]!], clamp);
          return <rect key={i} x="46" y={30 + i * 13} width={w} height="6" rx="3" fill={ink} />;
        })}
      </g>
    </>
  );
};

// Mine: a pickaxe strikes a block of data; the block cracks and a gem
// rises out of it, sparkling.
const Mine = ({ t }: { t: number }) => {
  const { fps } = useVideoConfig();
  const strike = (k: number) => Math.max(0, Math.sin(((t - k) / 8) * Math.PI));
  const swing = t < 4 ? 0 : t < 20 ? strike(4) : 0;
  const crack = interpolate(t, [12, 20], [0, 1], clamp);
  const gem = spring({ frame: t - 20, fps, config: { damping: 9, stiffness: 120 } });
  const sparkle = Math.max(0, Math.sin((t - 26) / 3));
  return (
    <>
      <g opacity={1 - crack * 0.5}>
        {[0, 1, 2].map((r) =>
          [0, 1, 2, 3].map((c) => (
            <rect key={`${r}${c}`} x={20 + c * 15 + (crack * (c - 1.5) * 4)} y={60 + r * 11 + crack * r * 2} width="13" height="9" rx="2" fill={(r + c) % 2 ? colors.sky : "#fff"} stroke={ink} strokeWidth="2.5" />
          )),
        )}
      </g>
      <g transform={`translate(50 ${70 - 46 * gem}) scale(${gem})`}>
        <path d="M-12 -4 L-6 -12 H6 L12 -4 L0 12 Z" fill={colors.main} stroke={ink} strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M-12 -4 H12 M-6 -12 L0 12 L6 -12" stroke={ink} strokeWidth="2" fill="none" />
        {t > 26 && [[-18, -14], [18, -10], [14, 12]].map(([x, y], i) => (
          <path key={i} d={`M${x} ${y! - 5} L${x! + 1.5} ${y! - 1.5} L${x! + 5} ${y} L${x! + 1.5} ${y! + 1.5} L${x} ${y! + 5} L${x! - 1.5} ${y! + 1.5} L${x! - 5} ${y} L${x! - 1.5} ${y! - 1.5} Z`} fill="#fff" stroke={ink} strokeWidth="1.5" transform={`scale(${0.6 + 0.4 * sparkle})`} />
        ))}
      </g>
      <g transform={`rotate(${-50 + 60 * swing} 82 18)`} opacity={gem > 0.5 ? 0 : 1}>
        <line x1="82" y1="18" x2="58" y2="50" stroke="#92400E" strokeWidth="6" strokeLinecap="round" />
        <path d="M44 40 Q58 30 72 52" stroke={ink} strokeWidth="7" fill="none" strokeLinecap="round" />
      </g>
    </>
  );
};

// Answer: a chart's bars grow, a trend line draws over them, and a tick
// badge pops in.
const Answer = ({ t }: { t: number }) => {
  const heights = [22, 34, 48];
  const draw = interpolate(t, [16, 26], [0, 1], clamp);
  const done = useWin(t - 26);
  return (
    <>
      <line x1="12" y1="88" x2="88" y2="88" stroke={ink} strokeWidth="4" strokeLinecap="round" />
      {heights.map((h, i) => {
        const g = interpolate(t, [3 + i * 4, 13 + i * 4], [0, 1], clamp);
        return <rect key={i} x={20 + i * 22} y={88 - h * g} width="16" height={h * g} fill={[colors.sky, colors.main, colors.orange][i]} stroke={ink} strokeWidth="3" />;
      })}
      <path d="M22 60 L50 46 L78 28" stroke={ink} strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="80" strokeDashoffset={80 * (1 - draw)} />
      <g transform={`translate(78 22) scale(${done})`}>
        <circle r="11" fill="#4ADE80" stroke={ink} strokeWidth="3" />
        <path d="M-5 0 L-1.5 4 L5.5 -4" stroke={ink} strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </>
  );
};

// Balance: a wallet; coins drop in one after another while the amount on the
// tag counts up to 500.
const Balance = ({ t }: { t: number }) => {
  const { fps } = useVideoConfig();
  const amount = Math.round(interpolate(t, [4, 30], [0, 500], clamp));
  return (
    <>
      {[0, 1, 2].map((i) => {
        const drop = spring({ frame: t - 2 - i * 6, fps, config: { damping: 10, stiffness: 140 } });
        return (
          <g key={i} transform={`translate(${38 + i * 12} ${-10 + 46 * drop})`} opacity={drop > 0.02 && drop < 0.98 ? 1 : 0}>
            <circle r="8" fill={colors.main} stroke={ink} strokeWidth="3" />
          </g>
        );
      })}
      <rect x="14" y="36" width="72" height="48" rx="10" fill={colors.orange} stroke={ink} strokeWidth="4" />
      <path d="M14 48 H86" stroke={ink} strokeWidth="3" />
      <rect x="60" y="54" width="26" height="18" rx="6" fill="#fff" stroke={ink} strokeWidth="3" />
      <circle cx="68" cy="63" r="3" fill={ink} />
      <rect x="18" y="56" width="38" height="20" rx="5" fill="#fff" stroke={ink} strokeWidth="3" />
      <text x="37" y="71" textAnchor="middle" fontSize="13" fontWeight="900" fill={ink}>{amount}tr</text>
    </>
  );
};

// Median: five people of different heights shuffle into order, and an arrow
// bounces above the one in the middle.
const Median = ({ t }: { t: number }) => {
  const { fps } = useVideoConfig();
  const heights = [26, 12, 44, 18, 34];
  const order = [2, 0, 4, 1, 3]; // rank of each, least to most
  const sort = spring({ frame: t - 6, fps, config: { damping: 14, stiffness: 90 } });
  const lit = spring({ frame: t - 20, fps, config: { damping: 8, stiffness: 160 } });
  const bob = Math.sin(t / 4) * 3;
  return (
    <>
      <line x1="8" y1="86" x2="92" y2="86" stroke={ink} strokeWidth="4" strokeLinecap="round" />
      {heights.map((h, i) => {
        const x = 14 + interpolate(sort, [0, 1], [i, order[i]!]) * 16;
        const mid = order[i] === 2;
        return (
          <g key={i}>
            <rect x={x - 6} y={86 - h} width="12" height={h} rx="3" fill={mid && lit > 0.05 ? colors.orange : colors.sky} stroke={ink} strokeWidth="3" />
            <circle cx={x} cy={86 - h - 7} r="5" fill="#fff" stroke={ink} strokeWidth="2.5" />
          </g>
        );
      })}
      <g transform={`translate(46 ${22 + bob}) scale(${lit})`}>
        <path d="M-7 -8 H7 V0 H12 L0 12 L-12 0 H-7 Z" fill={colors.main} stroke={ink} strokeWidth="3" strokeLinejoin="round" />
      </g>
    </>
  );
};

// Ice cream: a scoop drops onto the cone with a squash, then a drip runs down.
const IceCream = ({ t }: { t: number }) => {
  const { fps } = useVideoConfig();
  const drop = spring({ frame: t - 2, fps, config: { damping: 9, stiffness: 160 } });
  const squash = t > 8 ? 1 + Math.sin((t - 8) * 0.9) * 0.08 * Math.max(0, 1 - (t - 8) / 14) : 1;
  const drip = interpolate(t, [16, 34], [0, 1], clamp);
  return (
    <>
      <path d="M32 50 L50 92 L68 50 Z" fill="#E7B36A" stroke={ink} strokeWidth="4" strokeLinejoin="round" />
      <path d="M38 58 L58 74 M44 50 L64 64 M40 70 L52 80" stroke={ink} strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
      <g transform={`translate(50 ${44 - (1 - drop) * 60}) scale(${1 / squash} ${squash})`} opacity={drop > 0.02 ? 1 : 0}>
        <path d="M-22 6 Q-24 -22 0 -24 Q24 -22 22 6 Q11 11 0 6 Q-11 11 -22 6 Z" fill="#F9A8D4" stroke={ink} strokeWidth="4" strokeLinejoin="round" />
        <circle cx="-8" cy="-12" r="3.5" fill="#fff" />
        <path d={`M12 7 Q13 ${8 + 14 * drip} 15 ${8 + 14 * drip}`} stroke="#F9A8D4" strokeWidth="6" strokeLinecap="round" fill="none" />
      </g>
    </>
  );
};

// The sun: it rises, then its rays turn and pulse.
const Sun = ({ t }: { t: number }) => {
  const { fps } = useVideoConfig();
  const rise = spring({ frame: t, fps, config: { damping: 12, stiffness: 120 } });
  const spin = t * 1.5;
  const pulse = 1 + Math.sin(t * 0.25) * 0.06;
  return (
    <g transform={`translate(50 ${52 + (1 - rise) * 40})`}>
      <g transform={`rotate(${spin}) scale(${pulse * rise})`}>
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
          const [x1, y1] = polar(0, 0, 30, deg);
          const [x2, y2] = polar(0, 0, 43, deg);
          return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} stroke={ink} strokeWidth="6" strokeLinecap="round" />;
        })}
      </g>
      <circle r={22 * rise} fill={colors.main} stroke={ink} strokeWidth="4" />
      <circle cx="-7" cy="-3" r="2.6" fill={ink} opacity={rise} />
      <circle cx="7" cy="-3" r="2.6" fill={ink} opacity={rise} />
      <path d="M-7 6 Q0 12 7 6" stroke={ink} strokeWidth="3" fill="none" strokeLinecap="round" opacity={rise} />
    </g>
  );
};

// Snow: a big six-armed flake spins in, small flakes drift down around it.
const Snowflake = ({ t }: { t: number }) => {
  const { fps } = useVideoConfig();
  const pop = spring({ frame: t, fps, config: { damping: 10, stiffness: 140 } });
  const spin = interpolate(t, [0, 20], [-120, 0], clamp) + t * 0.6;
  const arm = (deg: number) => (
    <g key={deg} transform={`rotate(${deg})`}>
      <line x1="0" y1="0" x2="0" y2="-34" />
      <path d="M0 -14 L-9 -22 M0 -14 L9 -22 M0 -24 L-7 -31 M0 -24 L7 -31" />
    </g>
  );
  const flakes: [number, number, number][] = [
    [14, 0, 5],
    [84, 14, 4],
    [24, 40, 3.5],
    [80, 58, 5],
    [10, 72, 4],
  ];
  return (
    <g>
      {flakes.map(([x, delay, r], i) => {
        const y = ((t * 1.2 + delay * 3 + i * 17) % 110) - 8;
        return <circle key={i} cx={x + Math.sin((t + i * 9) * 0.12) * 4} cy={y} r={r} fill={colors.white} stroke={ink} strokeWidth="2" opacity={pop} />;
      })}
      <g transform={`translate(50 50) rotate(${spin}) scale(${pop})`} stroke={ink} strokeLinecap="round" fill="none">
        <g strokeWidth="11" stroke={ink}>{[0, 60, 120, 180, 240, 300].map(arm)}</g>
        <g strokeWidth="6" stroke={colors.white}>{[0, 60, 120, 180, 240, 300].map(arm)}</g>
        <circle r="7" fill={colors.white} stroke={ink} strokeWidth="3" />
      </g>
    </g>
  );
};

// A swimmer: waves roll, a head bobs and an arm strokes over the water.
const Swim = ({ t }: { t: number }) => {
  const { fps } = useVideoConfig();
  const enter = spring({ frame: t, fps, config: { damping: 12, stiffness: 120 } });
  const bob = Math.sin(t * 0.3) * 3;
  const stroke = (t * 9) % 360;
  const wave = (y: number, shift: number) => {
    const o = ((t * 1.2 + shift) % 25) - 25;
    let d = `M${o} ${y}`;
    for (let x = o; x < 125; x += 25) d += ` q6.25 -6 12.5 0 t12.5 0`;
    return d;
  };
  const [hx, hy] = polar(56, 60 + bob, 22, stroke - 90);
  return (
    <g opacity={enter}>
      <circle cx="42" cy={52 + bob} r="11" fill="#FCD9B6" stroke={ink} strokeWidth="4" />
      <path d={`M31 ${50 + bob} Q42 ${36 + bob} 53 ${50 + bob}`} fill={colors.orange} stroke={ink} strokeWidth="4" />
      <line x1="54" y1={62 + bob} x2={hx} y2={hy} stroke="#FCD9B6" strokeWidth="9" strokeLinecap="round" />
      <line x1="54" y1={62 + bob} x2={hx} y2={hy} stroke={ink} strokeWidth="2.5" strokeLinecap="round" opacity="0.4" />
      <rect x="-5" y="66" width="110" height="40" fill="#38BDF8" />
      <path d={wave(66, 0)} stroke={ink} strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d={wave(82, 12)} stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.8" />
    </g>
  );
};

// A thermometer: the red column rises from cool to hot, the scale ticking.
const Thermometer = ({ t }: { t: number }) => {
  const rise = interpolate(t, [4, 30], [0, 1], clamp);
  const top = 70 - 48 * rise;
  return (
    <>
      <rect x="40" y="10" width="20" height="66" rx="10" fill="#fff" stroke={ink} strokeWidth="4" />
      <rect x="45" y={top} width="10" height={76 - top} fill="#EF4444" />
      <circle cx="50" cy="80" r="13" fill="#EF4444" stroke={ink} strokeWidth="4" />
      {[22, 34, 46, 58].map((y) => (
        <line key={y} x1="62" y1={y} x2="70" y2={y} stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
      ))}
      <circle cx="46" cy="76" r="3.5" fill="#fff" opacity="0.8" />
    </>
  );
};

// A plane flies in from the corner and banks level, its propellers spinning.
const Plane = ({ t }: { t: number }) => {
  const { fps } = useVideoConfig();
  const fly = spring({ frame: t, fps, config: { damping: 13, stiffness: 110 } });
  const spin = (t * 40) % 180;
  const bob = Math.sin(t * 0.2) * 2;
  return (
    <g transform={`translate(${50 - (1 - fly) * 70} ${52 + (1 - fly) * 70 + bob}) rotate(${(1 - fly) * 30})`}>
      <path d="M0 -12 L40 -2 L40 4 L0 3 L-40 4 L-40 -2 Z" fill="#CBD5E1" stroke={ink} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M0 26 L15 30 L15 34 L0 33 L-15 34 L-15 30 Z" fill="#CBD5E1" stroke={ink} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M-6 -26 Q-6 -36 0 -37 Q6 -36 6 -26 L5 33 Q0 36 -5 33 Z" fill="#CBD5E1" stroke={ink} strokeWidth="3.5" strokeLinejoin="round" />
      <ellipse cx="0" cy="-28" rx="3" ry="5" fill={colors.sky} stroke={ink} strokeWidth="2" />
      {[-22, 22].map((x) => (
        <g key={x}>
          <rect x={x - 4} y="-16" width="8" height="14" rx="3" fill="#94A3B8" stroke={ink} strokeWidth="2.5" />
          <line x1={x - 9 * Math.cos((spin * Math.PI) / 180)} y1="-17" x2={x + 9 * Math.cos((spin * Math.PI) / 180)} y2="-17" stroke={ink} strokeWidth="3" strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
};

// A shield pops up, then a shine sweeps across it.
const Shield = ({ t }: { t: number }) => {
  const { fps } = useVideoConfig();
  const pop = spring({ frame: t, fps, config: { damping: 8, stiffness: 200 } });
  const shine = interpolate(t, [14, 30], [-40, 40], clamp);
  return (
    <g transform={`translate(50 52) scale(${pop})`}>
      <clipPath id="shield-clip">
        <path d="M0 -36 L30 -26 Q30 14 0 36 Q-30 14 -30 -26 Z" />
      </clipPath>
      <path d="M0 -36 L30 -26 Q30 14 0 36 Q-30 14 -30 -26 Z" fill="#94A3B8" stroke={ink} strokeWidth="4.5" strokeLinejoin="round" />
      <path d="M0 -24 L19 -18 Q19 8 0 23 Q-19 8 -19 -18 Z" fill="#CBD5E1" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
      <g clipPath="url(#shield-clip)">
        <rect x={shine - 6} y="-40" width="10" height="80" fill="#fff" opacity="0.7" transform="rotate(20)" />
      </g>
    </g>
  );
};

// A roulette wheel spins to a stop, its ball dropping into a black pocket.
const RouletteIcon = ({ t }: { t: number }) => {
  const settle = interpolate(t, [0, 34], [0, 1], { ...clamp, easing: (x) => 1 - (1 - x) ** 3 });
  const n = 12;
  const slice = (i: number) => {
    const [x1, y1] = polar(50, 50, 38, (i * 360) / n);
    const [x2, y2] = polar(50, 50, 38, ((i + 1) * 360) / n);
    return `M50 50 L${x1} ${y1} A38 38 0 0 1 ${x2} ${y2} Z`;
  };
  const [bx, by] = polar(50, 50, 40 - 11 * settle, 45 + (1 - settle) * -900);
  return (
    <>
      <circle cx="50" cy="50" r="44" fill="#B45309" stroke={ink} strokeWidth="4" />
      <g transform={`rotate(${settle * 360} 50 50)`} stroke={ink} strokeWidth="1.5">
        {Array.from({ length: n }, (_, i) => (
          <path key={i} d={slice(i)} fill={i % 2 ? ink : "#EF4444"} />
        ))}
      </g>
      <circle cx="50" cy="50" r="17" fill={colors.main} stroke={ink} strokeWidth="4" />
      <circle cx="50" cy="50" r="5" fill={ink} />
      <circle cx={bx} cy={by} r="6" fill="#fff" stroke={ink} strokeWidth="3" />
    </>
  );
};

// A lottery drum: numbered balls tumble inside, one rolls out.
const Lottery = ({ t }: { t: number }) => {
  const { fps } = useVideoConfig();
  const out = spring({ frame: t - 22, fps, config: { damping: 9, stiffness: 120 } });
  const fills = [colors.main, colors.orange, "#fff", "#A7F3D0", "#FBCFE8", colors.main];
  return (
    <>
      <path d="M28 78 L38 62 M72 78 L62 62" stroke={ink} strokeWidth="5" strokeLinecap="round" />
      <line x1="18" y1="82" x2="82" y2="82" stroke={ink} strokeWidth="6" strokeLinecap="round" />
      <circle cx="50" cy="40" r="31" fill="#EFF6FF" stroke={ink} strokeWidth="4" />
      {fills.map((fill, i) => {
        const a = t * (0.09 + (i % 3) * 0.03) + i * 1.9;
        const r = 8 + ((i * 5) % 13);
        return <circle key={i} cx={50 + r * Math.cos(a)} cy={43 + r * Math.sin(a * 1.3)} r="7" fill={fill} stroke={ink} strokeWidth="2.5" />;
      })}
      <g transform={`rotate(${t * 7} 84 40)`}>
        <line x1="84" y1="40" x2="84" y2="28" stroke={ink} strokeWidth="4" strokeLinecap="round" />
        <circle cx="84" cy="27" r="4" fill={colors.orange} stroke={ink} strokeWidth="2" />
      </g>
      <g transform={`translate(50 ${66 + 16 * out}) scale(${out})`}>
        <circle r="11" fill={colors.main} stroke={ink} strokeWidth="3.5" />
        <text y="4.5" textAnchor="middle" fontSize="12" fontWeight="900" fill={ink}>?</text>
      </g>
    </>
  );
};

const useWin = (t: number) => {
  const { fps } = useVideoConfig();
  return spring({ frame: t, fps, config: { damping: 8, stiffness: 200 } });
};

// A masked thief ducks up, eyes shifting, a sack of money over the shoulder.
const Thief = ({ t }: { t: number }) => {
  const up = 60 * (1 - interpolate(t, [0, 14], [0, 1], { ...clamp, easing: (x) => 1 - (1 - x) ** 3 }));
  const look = Math.sin(t * 0.12) * 2.5;
  return (
    <g transform={`translate(0 ${up})`} stroke={ink} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
      <path d="M62 60 Q58 34 74 30 L70 20 H88 L84 30 Q102 40 96 64 Z" fill="#A16207" />
      <text x="79" y="55" textAnchor="middle" fontSize="20" fontWeight={900} fill={colors.main} stroke="none">$</text>
      <path d="M14 104 Q12 72 42 72 Q72 72 70 104 Z" fill="#fff" />
      <path d="M15 84 H69 M14 97 H70" strokeWidth="7" strokeLinecap="butt" />
      <circle cx="42" cy="48" r="25" fill="#FCD9B8" />
      <path d="M16 46 Q15 18 42 18 Q69 18 68 46 Z" fill="#1F2937" />
      <rect x="17" y="43" width="50" height="15" rx="7" fill="#1F2937" />
      <circle cx="32" cy="50" r="5.5" fill="#fff" stroke="none" />
      <circle cx="52" cy="50" r="5.5" fill="#fff" stroke="none" />
      <circle cx={32 + look} cy="50" r="2.6" fill={ink} stroke="none" />
      <circle cx={52 + look} cy="50" r="2.6" fill={ink} stroke="none" />
      <path d="M36 65 Q44 70 51 63" fill="none" strokeWidth="3" />
    </g>
  );
};

// A wrapped candy springs up in front of a sunburst.
const CandyIcon = ({ t }: { t: number }) => {
  const p = useWin(t);
  return (
    <>
      <g transform={`translate(50 50) rotate(${t * 0.5})`}>
        {Array.from({ length: 10 }, (_, i) => <path key={i} d="M0 0 L-9 -80 L9 -80 Z" transform={`rotate(${i * 36})`} fill={colors.main} />)}
      </g>
      <g transform={`translate(50 50) rotate(${-18 + Math.sin(t * 0.12) * 6}) scale(${1.35 * p})`} stroke={ink} strokeWidth="2.8" strokeLinejoin="round">
        <path d="M-15 0 L-31 -13 L-27 0 L-31 13 Z M15 0 L31 -13 L27 0 L31 13 Z" fill="#F9A8D4" />
        <rect x="-19" y="-14" width="38" height="28" rx="13" fill="#fff" />
        <path d="M-7 -13 L-12 13 M5 -14 L0 14 M15 -11 L11 12" stroke="#F9A8D4" strokeWidth="5" />
        <rect x="-19" y="-14" width="38" height="28" rx="13" fill="none" />
      </g>
    </>
  );
};

// A green parrot squawking an answer, its crest bobbing.
const ParrotIcon = ({ t }: { t: number }) => {
  const open = Math.max(0, Math.sin(t * 0.35)) * 7;
  return (
    <g stroke={ink} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" transform={`rotate(${Math.sin(t * 0.12) * 4} 45 80)`}>
      <path d="M12 104 Q10 66 40 64 Q70 66 70 104 Z" fill="#22C55E" />
      <path d="M36 30 Q26 12 34 6 Q40 14 42 24 Q44 8 54 6 Q54 18 48 28 Z" fill="#EF4444" />
      <circle cx="43" cy="48" r="25" fill="#22C55E" />
      <circle cx="52" cy="46" r="12" fill="#fff" />
      <circle cx="54" cy="46" r="5" fill={ink} stroke="none" />
      <path d={`M62 ${60 + open} Q74 ${66 + open} 74 60 L62 57 Z`} fill="#C2410C" />
      <path d="M63 34 Q88 36 82 64 Q74 58 62 58 Z" fill="#FB923C" />
    </g>
  );
};

// A hooded prophet, eyes glowing, red and blue swirling in his crystal ball.
const ProphetIcon = ({ t }: { t: number }) => (
  <g stroke={ink} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" transform={`translate(0 ${Math.sin(t * 0.12) * 1.5})`}>
    <path d="M10 106 Q12 66 34 56 H66 Q88 66 90 106 Z" fill="#6D28D9" />
    <path d="M26 58 Q20 26 50 4 Q80 26 74 58 Q50 70 26 58 Z" fill="#7C3AED" />
    <ellipse cx="50" cy="42" rx="16" ry="17" fill="#0F172A" />
    <circle cx="43" cy="41" r="3.6" fill={colors.main} stroke="none" />
    <circle cx="57" cy="41" r="3.6" fill={colors.main} stroke="none" />
    <circle cx="50" cy="80" r="16" fill="#A5F3FC" />
    <circle cx={50 + Math.sin(t * 0.15) * 6} cy={80 + Math.cos(t * 0.15) * 6} r="5.5" fill="#EF4444" stroke="none" />
    <circle cx={50 - Math.sin(t * 0.15) * 6} cy={80 - Math.cos(t * 0.15) * 6} r="5.5" fill="#3B82F6" stroke="none" />
    <path d="M41 73 Q44 69 49 69" fill="none" stroke="#fff" />
  </g>
);

// A guard dog in a cap, barking.
const GuardDog = ({ t }: { t: number }) => {
  const bark = Math.max(0, Math.sin(t * 0.5));
  return (
    <g stroke={ink} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
      {[0, 1].map((i) => <path key={i} d={`M${84 + i * 7} ${50 - i * 6} Q${90 + i * 9} 62 ${84 + i * 7} ${74 + i * 6}`} fill="none" strokeWidth="4" opacity={bark > 0.3 ? 1 : 0.15} />)}
      <path d="M22 34 Q6 40 10 66 Q22 70 27 52 Z M68 34 Q84 40 80 66 Q68 70 63 52 Z" fill="#B45309" />
      <circle cx="45" cy="52" r="28" fill="#F59E0B" />
      <ellipse cx="45" cy="66" rx="18" ry={13 + bark * 3} fill="#fff" />
      <ellipse cx="45" cy="73" rx="8" ry={2 + bark * 6} fill="#7F1D1D" />
      <ellipse cx="45" cy="59" rx="6" ry="4.5" fill={ink} />
      <circle cx="34" cy="47" r="4" fill={ink} /><circle cx="56" cy="47" r="4" fill={ink} />
      <path d="M20 32 Q22 8 45 8 Q68 8 70 32 Z" fill="#1D4ED8" />
      <path d="M16 32 Q45 24 74 32 L70 39 Q45 31 20 39 Z" fill={ink} />
      <circle cx="45" cy="20" r="5" fill="#FACC15" />
    </g>
  );
};

// A steaming bowl of phở, chopsticks lifting the noodles.
const PhoIcon = ({ t }: { t: number }) => {
  const lift = Math.sin(t * 0.14) * 4;
  return (
    <g stroke={ink} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
      {[30, 50, 70].map((x, i) => <path key={x} d={`M${x} ${26 - ((t * 0.5 + i * 5) % 12)} q6 -6 0 -12 q-6 -6 0 -12`} fill="none" stroke="#fff" strokeWidth="5" />)}
      <ellipse cx="50" cy="50" rx="40" ry="13" fill="#FDE68A" />
      {[34, 40, 46].map((x) => <path key={x} d={`M${x} 50 Q${x + 3} 42 ${x + 4} ${32 + lift}`} fill="none" stroke="#fff" strokeWidth="4" />)}
      <path d={`M36 ${34 + lift} L92 ${14 + lift} M38 ${40 + lift} L94 ${24 + lift}`} stroke="#B45309" strokeWidth="5" />
      <circle cx="62" cy="50" r="6" fill="#EF4444" /><circle cx="73" cy="48" r="4" fill="#22C55E" />
      <path d="M8 50 Q50 72 92 50 Q90 82 66 90 L64 97 H36 L34 90 Q10 82 8 50 Z" fill="#fff" />
      <path d="M13 66 Q50 86 87 66" fill="none" stroke="#3B82F6" strokeWidth="5" />
    </g>
  );
};

// A robot judge with neckties for eyes, its lamp blinking.
const TieRobot = ({ t }: { t: number }) => (
  <g stroke={ink} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
    <path d="M50 26 V14" strokeWidth="5" /><circle cx="50" cy="10" r="7" fill={Math.sin(t * 0.3) > 0 ? "#4ADE80" : "#EF4444"} />
    <path d="M24 106 L28 86 H72 L76 106 Z" fill="#A78BFA" />
    <rect x="10" y="26" width="80" height="60" rx="12" fill="#A78BFA" /><rect x="18" y="33" width="64" height="46" rx="8" fill="#312E81" />
    {[35, 65].map((x) => (
      <g key={x} transform={`rotate(${Math.sin(t * 0.14) * 7} ${x} 38)`}><path d={`M${x - 4} 45 L${x - 8} 65 L${x} 74 L${x + 8} 65 L${x + 4} 45 Z`} fill="#EF4444" /><path d={`M${x - 6} 38 H${x + 6} L${x + 4} 46 H${x - 4} Z`} fill="#EF4444" /></g>
    ))}
  </g>
);

// A till with big ears, whispering about a baby.
const NosyTill = ({ t }: { t: number }) => (
  <g stroke={ink} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
    {[-1, 1].map((d) => <g key={d} transform={`translate(${50 + d * 29} 58) scale(${d} 1) rotate(${Math.sin(t * 0.3) * 6})`}><path d="M-3 -9 Q4 -25 14 -19 Q22 -11 14 2 Q7 13 -3 9 Z" fill="#FCD9B8" /><path d="M5 -8 Q10 -14 13 -8 Q14 -2 7 1" fill="none" strokeWidth="2" /></g>)}
    <path d="M26 106 L30 80 H70 L74 106 Z" fill="#2DD4BF" />
    <rect x="21" y="40" width="58" height="43" rx="9" fill="#2DD4BF" /><rect x="27" y="46" width="46" height="31" rx="5" fill="#134E4A" />
    {[40, 60].map((x) => <g key={x}><circle cx={x} cy="57" r="7" fill="#fff" /><circle cx={x + Math.sin(t * 0.1) * 2} cy="58" r="3" fill={ink} /></g>)}
    <ellipse cx="50" cy="71" rx="5" ry={2 + Math.abs(Math.sin(t * 0.4)) * 2} fill="#F87171" strokeWidth="2" />
    <path d="M56 32 L52 41 L66 32 Z" fill="#fff" /><ellipse cx="68" cy="19" rx="23" ry="15" fill="#fff" />
    <circle cx="68" cy="20" r="9.5" fill="#FCD9B8" strokeWidth="2.4" /><path d="M68 10 Q64 7 69 6" fill="none" strokeWidth="2" /><circle cx="64.5" cy="19" r="1" /><circle cx="71.5" cy="19" r="1" /><circle cx="68" cy="24" r="2.4" fill="#7DD3FC" strokeWidth="1.6" />
  </g>
);

const art = { "credit-score": CreditScore, fraud: Fraud, "ab-test": AbTest, target: Target, transfer: Transfer, card: Card, app: App, ask: Ask, mine: Mine, answer: Answer, balance: Balance, median: Median, "ice-cream": IceCream, sun: Sun, swim: Swim, thermometer: Thermometer, plane: Plane, shield: Shield, snowflake: Snowflake, roulette: RouletteIcon, lottery: Lottery, thief: Thief, candy: CandyIcon, parrot: ParrotIcon, prophet: ProphetIcon, "guard-dog": GuardDog, pho: PhoIcon, "tie-robot": TieRobot, "nosy-till": NosyTill };
const tile = {
  "credit-score": colors.sky, fraud: colors.orange, "ab-test": colors.main, target: colors.sky,
  transfer: colors.sky, card: colors.main, app: colors.orange, ask: colors.main, mine: colors.orange, answer: colors.sky,
  balance: colors.sky, median: colors.main, "ice-cream": colors.sky, sun: colors.orange, swim: colors.main, thermometer: colors.sky, plane: colors.sky, shield: colors.main, snowflake: colors.sky, roulette: "#86EFAC", lottery: colors.sky, thief: colors.sky, candy: colors.sky, parrot: colors.main, prophet: colors.main, "guard-dog": colors.sky, pho: colors.sky, "tie-robot": colors.sky, "nosy-till": colors.main,
};

// A drawn, animated icon on its own colour tile; `delay` is when it appears.
export const IconTile = ({ icon, size, unit, delay }: { icon: Icon; size: number; unit: number; delay: number }) => {
  const frame = useCurrentFrame();
  const Art = art[icon];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      style={{ flex: "none", background: tile[icon], border: `${6 * unit}px solid ${ink}`, borderRadius: 24 * unit, overflow: "hidden" }}
    >
      <Art t={frame - delay} />
    </svg>
  );
};
