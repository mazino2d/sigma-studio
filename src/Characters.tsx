import type { ReactNode } from "react";
import { colors } from "./theme";

export type Character = "binh" | "cuong" | "sep";

// The recurring Sigma Bank customers and staff (docs/universe.md), drawn as
// simple flat portraits on their own colour.
const portraits: Record<Character, { background: string; art: ReactNode }> = {
  // Chị Bình: runs an online shop. Bun, rosy cheeks, a shopping bag.
  binh: {
    background: colors.orange,
    art: (
      <>
        <circle cx="50" cy="22" r="13" fill="#111" />
        <path d="M22 58 Q20 26 50 26 Q80 26 78 58 L78 70 L22 70 Z" fill="#111" />
        <ellipse cx="50" cy="58" rx="24" ry="26" fill="#FFD7B5" stroke="#111" strokeWidth="3" />
        <path d="M26 50 Q34 30 52 34 Q66 30 74 50 Q64 40 50 42 Q36 40 26 50Z" fill="#111" />
        <circle cx="41" cy="57" r="3.2" fill="#111" />
        <circle cx="59" cy="57" r="3.2" fill="#111" />
        <circle cx="35" cy="66" r="4" fill="#FB7185" opacity=".55" />
        <circle cx="65" cy="66" r="4" fill="#FB7185" opacity=".55" />
        <path d="M42 69 Q50 76 58 69" stroke="#111" strokeWidth="3" fill="none" strokeLinecap="round" />
        <rect x="64" y="74" width="22" height="20" rx="3" fill="#FDE047" stroke="#111" strokeWidth="3" />
        <path d="M69 74 Q75 64 81 74" stroke="#111" strokeWidth="3" fill="none" />
      </>
    ),
  },
  // Bác Cường: retired, careful with his phone. Round glasses, grey moustache.
  cuong: {
    background: colors.sky,
    art: (
      <>
        <ellipse cx="50" cy="56" rx="25" ry="28" fill="#F5C9A0" stroke="#111" strokeWidth="3" />
        <path d="M25 52 Q24 36 32 34 Q30 46 33 54Z M75 52 Q76 36 68 34 Q70 46 67 54Z" fill="#E5E7EB" stroke="#111" strokeWidth="2.5" />
        <circle cx="40" cy="54" r="8" fill="#fff" stroke="#111" strokeWidth="3" />
        <circle cx="60" cy="54" r="8" fill="#fff" stroke="#111" strokeWidth="3" />
        <line x1="48" y1="54" x2="52" y2="54" stroke="#111" strokeWidth="3" />
        <circle cx="40" cy="55" r="2.6" fill="#111" />
        <circle cx="60" cy="55" r="2.6" fill="#111" />
        <path d="M38 70 Q50 63 62 70 Q56 74 50 71 Q44 74 38 70Z" fill="#E5E7EB" stroke="#111" strokeWidth="2.5" />
        <path d="M44 78 Q50 81 56 78" stroke="#111" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </>
    ),
  },
  // Sếp: the boss who wants numbers. Suit, red tie, frown.
  sep: {
    background: colors.main,
    art: (
      <>
        <path d="M30 100 L36 82 L64 82 L70 100Z" fill="#334155" stroke="#111" strokeWidth="3" />
        <path d="M46 82 L54 82 L52 100 L48 100Z" fill="#EF4444" stroke="#111" strokeWidth="2.5" />
        <ellipse cx="50" cy="52" rx="23" ry="26" fill="#FFD7B5" stroke="#111" strokeWidth="3" />
        <path d="M27 48 Q26 24 52 24 Q76 25 73 46 Q66 34 46 36 Q38 38 27 48Z" fill="#111" />
        <line x1="35" y1="45" x2="45" y2="48" stroke="#111" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="65" y1="45" x2="55" y2="48" stroke="#111" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="41" cy="55" r="3.2" fill="#111" />
        <circle cx="59" cy="55" r="3.2" fill="#111" />
        <line x1="43" y1="68" x2="57" y2="68" stroke="#111" strokeWidth="3" strokeLinecap="round" />
      </>
    ),
  },
};

export const Avatar = ({ character, size, unit }: { character: Character; size: number; unit: number }) => {
  const { background, art } = portraits[character];
  return (
    <svg
      width={size}
      height={size}
      viewBox="14 14 72 86"
      preserveAspectRatio="xMidYMid slice"
      style={{ flex: "none", background, border: `${6 * unit}px solid ${colors.ink}`, borderRadius: 24 * unit }}
    >
      {art}
    </svg>
  );
};
