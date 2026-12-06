import type { ReactNode } from "react";
import { colors } from "./theme";

export type Character = "binh" | "cuong" | "sep" | "an" | "dung" | "phat";

// The cast (docs/cast.md), drawn as simple flat portraits on their own
// colour. Roles below are only what the drawings suggest; each script casts
// them as its story needs.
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
  // An: fresh graduate with a first account. Spiky hair, hoodie, big grin.
  an: {
    background: "#C4B5FD",
    art: (
      <>
        <path d="M26 100 L32 80 Q50 74 68 80 L74 100Z" fill="#60A5FA" stroke="#111" strokeWidth="3" />
        <line x1="44" y1="82" x2="43" y2="94" stroke="#111" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="56" y1="82" x2="57" y2="94" stroke="#111" strokeWidth="2.5" strokeLinecap="round" />
        <ellipse cx="50" cy="55" rx="23" ry="26" fill="#FFD7B5" stroke="#111" strokeWidth="3" />
        <path d="M27 50 Q24 30 38 29 L42 21 L48 28 L55 20 L60 28 Q78 28 73 50 Q68 38 50 39 Q34 38 27 50Z" fill="#111" />
        <circle cx="41" cy="56" r="3.2" fill="#111" />
        <circle cx="59" cy="56" r="3.2" fill="#111" />
        <path d="M39 65 Q50 77 61 65 Z" fill="#fff" stroke="#111" strokeWidth="3" strokeLinejoin="round" />
      </>
    ),
  },
  // Dũng: young office worker. Side-swept hair, headphones round his neck.
  dung: {
    background: "#FBCFE8",
    art: (
      <>
        <path d="M28 100 L33 82 Q50 77 67 82 L72 100Z" fill="#34D399" stroke="#111" strokeWidth="3" />
        <ellipse cx="50" cy="55" rx="23" ry="26" fill="#F5C9A0" stroke="#111" strokeWidth="3" />
        <path d="M26 52 Q24 26 52 26 Q77 27 74 46 Q63 33 40 41 Q32 44 26 52Z" fill="#111" />
        <line x1="36" y1="49" x2="45" y2="48" stroke="#111" strokeWidth="3" strokeLinecap="round" />
        <line x1="55" y1="48" x2="64" y2="49" stroke="#111" strokeWidth="3" strokeLinecap="round" />
        <circle cx="41" cy="56" r="3.2" fill="#111" />
        <circle cx="59" cy="56" r="3.2" fill="#111" />
        <path d="M44 68 Q50 72 56 68" stroke="#111" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M33 82 Q50 95 67 82" stroke="#111" strokeWidth="4" fill="none" />
        <circle cx="33" cy="82" r="5.5" fill="#111" />
        <circle cx="67" cy="82" r="5.5" fill="#111" />
      </>
    ),
  },
  // Ông Phát: wealthy business owner. Slick hair, sunglasses up, gold bow tie.
  phat: {
    background: "#86EFAC",
    art: (
      <>
        <path d="M24 100 L32 82 L68 82 L76 100Z" fill="#7C3AED" stroke="#111" strokeWidth="3" />
        <path d="M43 82 L50 93 L57 82Z" fill="#fff" stroke="#111" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M42 84 L50 88 L58 84 L58 92 L50 88 L42 92Z" fill="#FDE047" stroke="#111" strokeWidth="2.5" strokeLinejoin="round" />
        <ellipse cx="50" cy="56" rx="26" ry="26" fill="#FFD7B5" stroke="#111" strokeWidth="3" />
        <path d="M24 52 Q23 26 50 25 Q77 26 76 52 Q72 35 50 34 Q29 35 24 52Z" fill="#111" />
        <path d="M36 30 Q46 27 54 29" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity=".7" />
        <rect x="33" y="35" width="15" height="8" rx="4" fill="#111" />
        <rect x="52" y="35" width="15" height="8" rx="4" fill="#111" />
        <line x1="48" y1="38" x2="52" y2="38" stroke="#111" strokeWidth="2.5" />
        <path d="M37 56 Q41 51 45 56" stroke="#111" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M55 56 Q59 51 63 56" stroke="#111" strokeWidth="3" fill="none" strokeLinecap="round" />
        <circle cx="34" cy="64" r="4" fill="#FB7185" opacity=".5" />
        <circle cx="66" cy="64" r="4" fill="#FB7185" opacity=".5" />
        <path d="M40 66 Q50 61 60 66 Q55 69 50 66 Q45 69 40 66Z" fill="#111" />
        <path d="M41 71 Q50 80 59 71 Z" fill="#fff" stroke="#111" strokeWidth="3" strokeLinejoin="round" />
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
