// Photos of a wolf or a husky, on snow or on grass, for "what is the AI
// looking at" stories (schema.ts): the photos pop in, the AI's guess is
// stamped on each at guess_at (a tick or a cross for right and wrong), and at
// heat_at a heat map shows where the AI looked, the rest of the photo dimmed.
// One photo fills the stage; more are laid out in a grid.
// Drawn in an SVG sized to the stage (1000 × 880 units).
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { Shot } from "../schema";
import { colors } from "../theme";
import { type Props, Sfx } from "./Shot";

type Item = Extract<Shot, { type: "photos" }>["items"][number];

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ink = colors.ink;
const green = "#22C55E";
const red = "#EF4444";

const label = { wolf: "SÓI", husky: "HUSKY" } as const;

// The scenery, in a 200 × 200 photo: sky, ground and its details.
const Ground = ({ ground }: { ground: Item["ground"] }) =>
  ground === "none" ? (
    <rect width="200" height="200" fill={colors.white} />
  ) : ground === "snow" ? (
    <g>
      <rect width="200" height="200" fill="#CFE8F7" />
      <path d="M0 120 Q40 100 80 115 Q130 132 200 108 L200 200 L0 200 Z" fill="#FFFFFF" />
      <path d="M0 150 Q60 138 110 152 Q160 164 200 150" fill="none" stroke="#DCEBF5" strokeWidth="5" />
      {[
        [20, 30],
        [60, 55],
        [150, 25],
        [175, 70],
        [100, 18],
        [35, 85],
        [130, 60],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={3.5} fill="#FFFFFF" />
      ))}
    </g>
  ) : (
    <g>
      <rect width="200" height="200" fill="#BAE6FD" />
      <circle cx="165" cy="35" r="16" fill="#FDE047" />
      <path d="M0 125 Q50 110 100 122 Q150 134 200 118 L200 200 L0 200 Z" fill="#4ADE80" />
      {[15, 45, 80, 120, 160, 185].map((x, i) => (
        <path key={i} d={`M${x} ${150 + (i % 2) * 18} l5 -12 l5 12`} fill="none" stroke="#16A34A" strokeWidth="3" strokeLinecap="round" />
      ))}
    </g>
  );

// The two faces share one shape, from the "wolf" of Fluent Emoji (Microsoft,
// MIT licence; see the notice at the end of this file), on a 32 × 32 grid,
// recoloured and redrawn so a viewer tells them apart at a glance: the wolf
// grey-brown with a cream muzzle and amber eyes; the husky with a black cap, a
// white mask with a dark peak down the brow, pale blue eyes and its tongue out.
const HEAD = "m26.538 11.96l3.44 6c.25.43-.07.97-.59.97c-.44-.01-.72.48-.58.9l.446 1.24H2.818l.44-1.3a.644.644 0 0 0-.61-.85c-.5 0-.81-.53-.56-.96l3.45-6.02c.14-.25.29-.54.44-.84l.03-8.43c-.03-.59.69-.9 1.09-.47l7.07 5.4c.27.21.61.4.95.4h1.75c.34 0 .68-.19.95-.4l7.07-5.4c.4-.43 1.12-.12 1.09.47l.03 8.29c.15.29.33.61.53.98z";
const EARS = "M6.998 9.77c-.01.29.29.5.57.4l4.3-1.56c.31-.11.38-.53.11-.74L7.698 4.6c-.25-.28-.71-.08-.69.29zm18.01 0c0 .29-.29.5-.57.4l-4.31-1.56a.427.427 0 0 1-.11-.74l4.28-3.27c.25-.27.71-.07.69.3z";
const LOWER = "M14.098 30h3.89c1.15 0 2.17-.8 2.56-1.88l.68-3.18c.1-.46.53-.76.99-.71c1.52.19 4.68.57 5.32.57c1 0 .68-.84.68-.84l-.35-1.05c-.05-.15-.18-1.02.78-1.01c1.08.02.55-.99.55-.99l-4.76-2s-2.58-1.26-3.85.02l-2.92 2.94c-.06.07-.14.12-.22.17c-.438.24-.916.36-1.405.37a3.06 3.06 0 0 1-1.405-.37a1 1 0 0 1-.22-.17l-2.92-2.94c-1.27-1.28-3.85-.02-3.85-.02l-4.773 2s-.517 1.01.563.99c.96-.01.83.86.78 1.01l-.35 1.05s-.32.84.68.84c.64 0 3.8-.38 5.32-.57c.46-.05.89.25.99.71l.68 3.18c.39 1.08 1.41 1.88 2.56 1.88";
const NOSE = "M14.731 20h2.54c1.09 0 1.645 1.521.863 2.405l-1.275 1.18c-.483.553-1.254.553-1.737 0l-1.275-1.18c-.75-.896-.205-2.405.884-2.405";
const MOUTH = "M16.5 24.5a.5.5 0 0 0-1 0c0 .612-.224 1.254-.6 1.736c-.375.48-.866.764-1.4.764a.5.5 0 0 0 0 1c.916 0 1.675-.491 2.188-1.149q.173-.221.312-.47q.14.248.312.47C16.825 27.51 17.584 28 18.5 28a.5.5 0 0 0 0-1c-.534 0-1.025-.284-1.4-.764a2.9 2.9 0 0 1-.6-1.736";
const outline = { stroke: ink, strokeWidth: 0.6, strokeLinejoin: "round" as const };

const Eye = ({ x, y, iris, tilt }: { x: number; y: number; iris: string; tilt: number }) => (
  <g transform={`rotate(${tilt} ${x} ${y})`}>
    <ellipse cx={x} cy={y} rx="1.55" ry="1.05" fill={iris} stroke={ink} strokeWidth="0.35" />
    <circle cx={x} cy={y} r="0.55" fill={ink} />
    <circle cx={x + 0.45} cy={y - 0.35} r="0.25" fill={colors.white} />
  </g>
);

const Wolf = () => (
  <g>
    <path d={HEAD} fill="#8D8378" {...outline} />
    <path d="M9 6.2 L13.6 9.6 C14.4 10.2 15.2 10.5 16 10.5 C16.8 10.5 17.6 10.2 18.4 9.6 L23 6.2 L22.6 9.6 Q16 12.6 9.4 9.6 Z" fill="#6E655C" />
    <path d={EARS} fill="#E9DDC8" />
    <path d={LOWER} fill="#E9DDC8" {...outline} />
    <Eye x={12} y={15.6} iris="#F5A524" tilt={18} />
    <Eye x={20} y={15.6} iris="#F5A524" tilt={-18} />
    <path d={NOSE} fill={ink} />
    <path d={MOUTH} fill={ink} />
  </g>
);

const Husky = () => (
  <g>
    <path d={HEAD} fill="#2B313B" {...outline} />
    <path d={EARS} fill="#F9C6DA" />
    <path d="M4.6 19 Q5 13.2 9.4 12.6 Q12.6 12.4 14.6 14.6 L16 17.4 L17.4 14.6 Q19.4 12.4 22.6 12.6 Q27 13.2 27.4 19 L28.6 21.4 L3.4 21.4 Z" fill={colors.white} />
    <path d={LOWER} fill={colors.white} {...outline} />
    <ellipse cx="11.2" cy="11.3" rx="1.3" ry="0.75" fill={colors.white} />
    <ellipse cx="20.8" cy="11.3" rx="1.3" ry="0.75" fill={colors.white} />
    <Eye x={12} y={15.8} iris="#7DD3FC" tilt={8} />
    <Eye x={20} y={15.8} iris="#7DD3FC" tilt={-8} />
    <path d={NOSE} fill={ink} />
    <path d="M14.6 26.2 Q14.5 30.4 16 30.4 Q17.5 30.4 17.4 26.2 Q16 27 14.6 26.2 Z" fill="#F472B6" stroke={ink} strokeWidth="0.35" />
    <path d="M16 27 L16 29.4" stroke="#DB2777" strokeWidth="0.35" />
    <path d={MOUTH} fill={ink} />
  </g>
);

// The face fills most of the photo, its chin near the bottom edge.
// With a name strip along the bottom, the face sits higher and a little smaller.
const Animal = ({ animal, labelled = false }: { animal: Item["animal"]; labelled?: boolean }) =>
  animal ? (
    <g transform={labelled ? "translate(30 8) scale(4.4)" : "translate(22 30) scale(4.9)"}>{animal === "wolf" ? <Wolf /> : <Husky />}</g>
  ) : null;

// Where the AI looked: warm blobs on the ground (or on the animal), drawn
// with radial gradients unique to each photo.
const Heat = ({ id, on, p }: { id: string; on: "ground" | "animal"; p: number }) => {
  const spots: [number, number, number][] =
    on === "ground"
      ? [
          [28, 172, 55],
          [172, 172, 55],
          [20, 128, 38],
          [182, 126, 38],
        ]
      : [
          [100, 100, 58],
          [100, 150, 42],
        ];
  return (
    <g opacity={p}>
      <defs>
        <radialGradient id={`heat-${id}`}>
          <stop offset="0" stopColor="#EF4444" stopOpacity="0.95" />
          <stop offset="0.45" stopColor="#F97316" stopOpacity="0.75" />
          <stop offset="0.8" stopColor="#FDE047" stopOpacity="0.35" />
          <stop offset="1" stopColor="#FDE047" stopOpacity="0" />
        </radialGradient>
      </defs>
      {spots.map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r * (0.7 + 0.3 * p)} fill={`url(#heat-${id})`} />
      ))}
    </g>
  );
};

export const Photos = ({ shot, durationInFrames, cue }: Props<"photos">) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const items = shot.items;
  const n = items.length;
  const guessAt = shot.guess_at === undefined ? undefined : (cue(shot.guess_at) ?? Math.round(durationInFrames * 0.35));
  const heatAt = shot.heat_at === undefined ? undefined : (cue(shot.heat_at) ?? Math.round(durationInFrames * 0.5));

  // Grid: one photo fills the stage, two sit side by side, more wrap in rows of five.
  const cols = n === 1 ? 1 : n <= 4 ? n : 5;
  const rows = Math.ceil(n / cols);
  const arrow = shot.arrow && n === 2;
  const gap = n === 1 ? 0 : arrow ? 170 : n <= 4 ? 50 : 26;
  const titleSpace = shot.title ? 120 : 0;
  const size = Math.min((1000 - gap * (cols - 1) - 40) / cols, ((n === 1 ? 760 : 840 - gap * (rows - 1)) - titleSpace) / rows, 620);
  const left = (1000 - (size * cols + gap * (cols - 1))) / 2;
  const top = titleSpace + (880 - titleSpace - (size * rows + gap * (rows - 1))) / 2;
  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 140 } });
  // Photos pop in one after another, faster when there are many.
  const step = n === 1 ? 0 : Math.max(1.5, 14 / n);
  // Stamps land one after another too.
  const stampStep = n === 1 ? 0 : Math.max(2, 18 / n);
  const arrowAt = arrow ? (cue(items[1]!.at) ?? Math.round(step)) : 0;
  const arrowP = arrow ? spring({ frame: frame - arrowAt + 4, fps, config: { damping: 12, stiffness: 160 } }) : 0;
  const heat = heatAt === undefined ? 0 : interpolate(frame - heatAt, [0, 18], [0, 1], clamp);
  const stroke = n > 10 ? 4 : 6;

  return (
    <svg viewBox="0 0 1000 880" preserveAspectRatio="xMidYMid meet" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
      {shot.title && (
        <text x={500} y={top - 50} textAnchor="middle" fontSize={68} fontWeight={900} fill={ink} opacity={enter} transform={`translate(0 ${(1 - enter) * 30})`}>
          {shot.title}
        </text>
      )}
      {arrow && arrowP > 0.001 && (
        <g transform={`translate(500 ${top + size / 2}) scale(${arrowP})`}>
          <path d="M-62 -18 L20 -18 L20 -46 L72 0 L20 46 L20 18 L-62 18 Z" fill={colors.main} stroke={ink} strokeWidth={8} strokeLinejoin="round" />
        </g>
      )}
      {items.map((item, i) => {
        const at = cue(item.at) ?? Math.round(i * step);
        const pop = spring({ frame: frame - at, fps, config: { damping: 12, stiffness: 150 } });
        if (pop <= 0.001) return null;
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = left + col * (size + gap);
        const y = top + row * (size + gap);
        const s = size / 200;
        const id = `${i}`;
        const stampTime = guessAt === undefined ? undefined : guessAt + Math.round(i * stampStep);
        const stamp = stampTime === undefined || !item.guess ? 0 : spring({ frame: frame - stampTime, fps, config: { damping: 10, stiffness: 220 } });
        const right = item.guess === item.animal;
        const tilt = (i % 3) - 1;
        return (
          <g key={i} transform={`translate(${x + size / 2} ${y + size / 2}) rotate(${tilt * 2}) scale(${pop}) translate(${-size / 2} ${-size / 2})`}>
            <rect x={6} y={6} width={size} height={size} rx={size * 0.06} fill={ink} />
            <clipPath id={`photo-${id}`}>
              <rect width={size} height={size} rx={size * 0.06} />
            </clipPath>
            <g clipPath={`url(#photo-${id})`}>
              <g transform={`scale(${s})`}>
                <Ground ground={item.ground} />
                <Animal animal={item.animal} labelled={!!item.label && !item.guess} />
                {heat > 0 && <rect width="200" height="200" fill="#1F2937" opacity={0.45 * heat} />}
                {heat > 0 && <Heat id={id} on={shot.heat_on} p={heat} />}
              </g>
            </g>
            <rect width={size} height={size} rx={size * 0.06} fill="none" stroke={ink} strokeWidth={stroke} />
            {item.label && !item.guess && (
              // The photo's name, in a strip along the bottom.
              <g transform={`scale(${size / 200}) translate(100 176)`}>
                <rect x={-70} y={-19} width={140} height={38} rx={10} fill={colors.main} stroke={ink} strokeWidth={4} />
                <text y={10} textAnchor="middle" fontSize={item.label.length > 7 ? 22 : 28} fontWeight={900} fill={ink}>
                  {item.label}
                </text>
              </g>
            )}
            {stamp > 0.001 && (
              n === 1 ? (
                <g transform={`translate(${size / 2} ${size * 0.13}) scale(${stamp}) rotate(-4)`}>
                  <rect x={-190} y={-44} width={380} height={88} rx={18} fill={colors.white} stroke={ink} strokeWidth={7} />
                  <text x={-30} y={17} textAnchor="middle" fontSize={50} fontWeight={900} fill={ink}>
                    {`AI: ${label[item.guess!]}`}
                  </text>
                  <circle cx={145} cy={0} r={30} fill={right ? green : red} stroke={ink} strokeWidth={6} />
                  <text x={145} y={14} textAnchor="middle" fontSize={40} fontWeight={900} fill={colors.white}>
                    {right ? "✓" : "✗"}
                  </text>
                </g>
              ) : (
                // In a grid: the guess as a strip along the bottom, and a badge in the corner.
                <g transform={`scale(${size / 200})`} opacity={Math.min(1, stamp * 1.5)}>
                  <g transform={`translate(100 178) scale(${stamp})`}>
                    <rect x={-80} y={-20} width={160} height={40} rx={10} fill={colors.white} stroke={ink} strokeWidth={4} />
                    <text y={11} textAnchor="middle" fontSize={30} fontWeight={900} fill={ink}>
                      {label[item.guess!]}
                    </text>
                  </g>
                  <g transform={`translate(172 28) scale(${stamp})`}>
                    <circle r={24} fill={right ? green : red} stroke={ink} strokeWidth={4} />
                    <text y={11} textAnchor="middle" fontSize={32} fontWeight={900} fill={colors.white}>
                      {right ? "✓" : "✗"}
                    </text>
                  </g>
                </g>
              )
            )}
            {stampTime !== undefined && item.guess && (n <= 4 || i % 2 === 0) && <Sfx name="stamp" delay={stampTime} volume={n === 1 ? 0.6 : 0.3} />}
          </g>
        );
      })}
      {n <= 4 && items.map((item, i) => <Sfx key={`in-${i}`} name="pop" delay={cue(item.at) ?? Math.round(i * step)} volume={0.4} />)}
      {heatAt !== undefined && <Sfx name="whoosh" delay={heatAt} volume={0.5} />}
    </svg>
  );
};

// Fluent Emoji (the shape of HEAD, EARS, LOWER, NOSE and MOUTH):
// Copyright (c) Microsoft Corporation. MIT License.
// https://github.com/microsoft/fluentui-emoji/blob/main/LICENSE
