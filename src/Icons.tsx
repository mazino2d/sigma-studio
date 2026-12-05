import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { colors } from "./theme";

export type Icon = "credit-score" | "fraud" | "ab-test" | "target";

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

const useWin = (t: number) => {
  const { fps } = useVideoConfig();
  return spring({ frame: t, fps, config: { damping: 8, stiffness: 200 } });
};

const art = { "credit-score": CreditScore, fraud: Fraud, "ab-test": AbTest, target: Target };
const tile = { "credit-score": colors.sky, fraud: colors.orange, "ab-test": colors.main, target: colors.sky };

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
