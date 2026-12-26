// A hen fast asleep, facing left, sitting on (x, y): she breathes, her head
// nods and her snores ("Z") float up. Used by src/scenes/EggFarm.tsx and the
// "hen" icon.
import { colors } from "./theme";

const ink = colors.ink;

export const Hen = ({ x, y, s = 1, frame, snore = true }: { x: number; y: number; s?: number; frame: number; snore?: boolean }) => {
  const breath = Math.sin(frame * 0.09);
  return s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={ink} strokeWidth={2.4} strokeLinejoin="round" strokeLinecap="round">
      <g transform={`scale(${1 + breath * 0.018} ${1 + breath * 0.035})`}>
        <path d="M24 -20 Q42 -44 40 -24 Q52 -30 44 -14 Q50 -10 32 -4 Z" fill="#92400E" />
        <path d="M-30 -10 Q-34 -34 -14 -36 Q6 -34 14 -28 Q34 -28 36 -14 Q36 0 18 0 L-18 0 Q-28 0 -30 -10 Z" fill="#FDBA74" />
        <path d="M-6 -20 Q8 -28 22 -18 Q18 -4 4 -6 Q-6 -8 -6 -20 Z" fill={colors.orange} />
      </g>
      <g transform={`translate(-20 -32) rotate(${-8 + breath * 5})`}>
        <path d="M-7 -11 Q-10 -21 -3 -18 Q0 -25 4 -18 Q11 -21 8 -10 Z" fill="#EF4444" />
        <circle r={12} fill="#FDBA74" />
        <path d="M-11 -1 L-20 3 L-10 6 Z" fill="#FACC15" />
        <path d="M-9 7 Q-10 15 -5 13 Q-2 11 -5 7 Z" fill="#EF4444" strokeWidth={1.8} />
        <path d="M-7 -2 Q-3 2 1 -2" fill="none" />
      </g>
      {snore && [0, 1, 2].map((i) => {
        const t = ((frame + i * 24) % 72) / 72;
        return (
          <text key={i} x={-28 - t * 16 + Math.sin(t * 7) * 4} y={-50 - t * 34} fontSize={9 + t * 12} fontWeight={900} fill={colors.white} stroke={ink} strokeWidth={3} paintOrder="stroke" opacity={Math.min(1, (1 - t) * 3, t * 6)}>Z</text>
        );
      })}
    </g>
  ) : null;
};
