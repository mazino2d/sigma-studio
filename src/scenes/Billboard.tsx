// A street with a shop and a billboard on posts (schema.ts "billboard"): the
// truncated-axis trick, acted out. The board shows a bar chart whose axis
// starts at `axis_from`, so a small rise looks huge. Passers-by walk along the
// pavement and a scooter rides past all the while; at crowd_at the walkers stop
// under the board with "!" over their heads. At axis_at a ring pulses on the
// axis' bottom label; at unroll_at the axis slides down to zero (its label
// counting down) and the bars stretch to true scale, the "!" turn to "?" and
// the crowd walks on. `settled` starts with the axis at zero; then cut_at draws
// a dashed cut line at `axis_from` with scissors and shades what lies under it.
// `stamp` slams a red stamp onto the board at its cue.
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { colors } from "../theme";
import { type Props, Sfx, usePop } from "./Shot";

const ink = colors.ink;
const red = "#EF4444";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - (1 - t) ** 3;
const SKIN = ["#FCD9B8", "#F5C9A0", "#E8B48A", "#FFE0C2"];
const BODY = [colors.sky, colors.orange, "#A7F3D0", "#FBCFE8", "#C4B5FD", colors.white, colors.main];

// The scene's own coordinates (viewBox), drawn at 680 * unit wide, clear of the header.
const W = 400;
const H = 352;
const BOARD = { x: 14, y: 10, w: 278, h: 234 };
const PLOT = { left: 66, right: 280, top: 66, bottom: 212 };
const PAVE = 292;
const ROAD = 318;
const WALKERS = 7;
const SPAN = W + 40; // walkers wrap round over this width

export const Billboard = ({ shot, durationInFrames, unit, cue }: Props<"billboard">) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const style = usePop(0);
  const crowdAt = cue(shot.crowd_at);
  const axisAt = cue(shot.axis_at);
  const unrollAt = shot.settled ? undefined : cue(shot.unroll_at);
  const cutAt = shot.settled ? cue(shot.cut_at) : undefined;
  const stampAt = shot.stamp ? cue(shot.stamp.at) ?? Math.round(durationInFrames * 0.7) : undefined;
  const resumeAt = unrollAt !== undefined ? unrollAt + 50 : undefined;

  // The axis' bottom: axis_from, sliding down to zero after unroll_at.
  const from = shot.settled
    ? 0
    : unrollAt === undefined
      ? shot.axis_from
      : interpolate(frame, [unrollAt, unrollAt + 40], [shot.axis_from, 0], { ...clamp, easing: ease });
  const maxV = Math.max(...shot.bars.map((b) => b.value));
  const top = maxV + (maxV - from) * 0.12;
  const yOf = (v: number) => PLOT.bottom - ((v - from) / (top - from)) * (PLOT.bottom - PLOT.top);

  // Walking: everyone slows to a stop at crowd_at and sets off again at resumeAt.
  const pace = (f: number) => {
    let s = 1;
    if (crowdAt !== undefined) s -= interpolate(f, [crowdAt, crowdAt + 10], [0, 1], clamp);
    if (resumeAt !== undefined) s += interpolate(f, [resumeAt, resumeAt + 12], [0, 1], clamp);
    return s;
  };
  let walked = 0;
  for (let f = 0; f <= frame; f++) walked += pace(f);
  const walking = pace(frame);

  const n = shot.bars.length;
  const slot = (PLOT.right - PLOT.left - 16) / n;
  const barW = Math.min(64, slot * 0.62);
  const barX = (i: number) => PLOT.left + 10 + slot * (i + 0.5) - barW / 2;

  const ring = axisAt !== undefined ? interpolate(frame - axisAt, [0, 6, 70, 80], [0, 1, 1, 0], clamp) : 0;
  const cutY = yOf(shot.axis_from);
  const cutDraw = cutAt !== undefined ? interpolate(frame, [cutAt, cutAt + 24], [0, 1], { ...clamp, easing: ease }) : 0;
  const shade = cutAt !== undefined ? interpolate(frame, [cutAt + 20, cutAt + 32], [0, 1], clamp) : 0;
  const stamp = stampAt !== undefined ? spring({ frame: frame - stampAt, fps, config: { damping: 9, stiffness: 200 } }) : 0;
  const bulbs = Array.from({ length: 15 }, (_, i) => BOARD.x + 10 + i * ((BOARD.w - 20) / 14));
  const fromLabel = `${Math.round(from)}${shot.axis_suffix}`;

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg viewBox={`0 0 ${W} ${H}`} width={680 * unit} height={(680 * unit * H) / W} style={{ ...style, overflow: "visible" }}>
        <defs>
          <clipPath id="billboard-street">
            <rect x={2} y={2} width={W - 4} height={H - 4} rx={12} />
          </clipPath>
          <pattern id="billboard-hatch" width={6} height={6} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width={6} height={6} fill="#E5E7EB" />
            <line x1={0} y1={0} x2={0} y2={6} stroke="#9CA3AF" strokeWidth={2.4} />
          </pattern>
        </defs>
        <rect x={8} y={8} width={W - 4} height={H - 4} rx={12} fill={ink} />
        <g clipPath="url(#billboard-street)">
          <rect x={0} y={0} width={W} height={H} fill="#DFF3FB" />
          {/* houses down the street, behind everything */}
          {[
            [0, 200, 46, "#FDE7C7"],
            [44, 180, 50, "#E9D5FF"],
            [250, 196, 52, "#FECACA"],
          ].map(([x, y, w, fill], i) => (
            <g key={i} stroke={ink} strokeWidth={2}>
              <rect x={x as number} y={y as number} width={w as number} height={PAVE - (y as number)} fill={fill as string} />
              <rect x={(x as number) + 10} y={(y as number) + 16} width={12} height={12} fill={colors.white} />
            </g>
          ))}
          {/* the pavement and the road */}
          <rect x={0} y={PAVE} width={W} height={ROAD - PAVE} fill="#E2D6B8" stroke={ink} strokeWidth={2.4} />
          <rect x={0} y={ROAD} width={W} height={H - ROAD} fill="#A8A29E" />
          {Array.from({ length: 9 }, (_, i) => (
            <rect key={i} x={((i * 50 - frame * 0.6) % 450 + 450) % 450 - 30} y={ROAD + 15} width={24} height={4} rx={2} fill={colors.white} />
          ))}
          <Shop name={shot.shop} frame={frame} />
          {/* the billboard's posts, its shadow, the board and its bulbs */}
          <rect x={78} y={BOARD.y + BOARD.h - 4} width={10} height={PAVE - BOARD.y - BOARD.h + 6} fill={colors.muted} stroke={ink} strokeWidth={2} />
          <rect x={218} y={BOARD.y + BOARD.h - 4} width={10} height={PAVE - BOARD.y - BOARD.h + 6} fill={colors.muted} stroke={ink} strokeWidth={2} />
          <rect x={BOARD.x + 6} y={BOARD.y + 6} width={BOARD.w} height={BOARD.h} rx={8} fill={ink} />
          <rect x={BOARD.x} y={BOARD.y} width={BOARD.w} height={BOARD.h} rx={8} fill={colors.white} stroke={ink} strokeWidth={3.5} />
          <rect x={BOARD.x} y={BOARD.y} width={BOARD.w} height={34} rx={8} fill={colors.main} stroke={ink} strokeWidth={3.5} />
          <text x={BOARD.x + BOARD.w / 2} y={BOARD.y + 24} textAnchor="middle" fontSize={17} fontWeight={900} fill={ink}>
            {shot.title}
          </text>
          {bulbs.map((x, i) => (
            <circle key={i} cx={x} cy={BOARD.y + BOARD.h - 1} r={3.2} stroke={ink} strokeWidth={1.2}
              fill={Math.floor(frame / 8 + i) % 2 ? colors.main : colors.white} />
          ))}
          {/* the chart: gridlines, bars, values, labels, the axis */}
          {[0.25, 0.5, 0.75].map((k) => (
            <line key={k} x1={PLOT.left} x2={PLOT.right} y1={PLOT.bottom - k * (PLOT.bottom - PLOT.top)} y2={PLOT.bottom - k * (PLOT.bottom - PLOT.top)}
              stroke="#E5E7EB" strokeWidth={1.4} strokeDasharray="4 4" />
          ))}
          {shot.bars.map((bar, i) => {
            const grow = spring({ frame: frame - 6 - i * 6, fps, config: { damping: 13, stiffness: 120 } });
            const y = PLOT.bottom - (PLOT.bottom - yOf(bar.value)) * grow;
            const last = i === n - 1;
            return (
              <g key={i}>
                <rect x={barX(i)} y={y} width={barW} height={PLOT.bottom - y} fill={last ? colors.orange : colors.sky} stroke={ink} strokeWidth={2.6} />
                {shade > 0 && cutY > y && (
                  <rect x={barX(i) + 1.3} y={cutY} width={barW - 2.6} height={PLOT.bottom - cutY - 1.3} fill="url(#billboard-hatch)" opacity={shade} />
                )}
                <text x={barX(i) + barW / 2} y={y - 6} textAnchor="middle" fontSize={14} fontWeight={900} fill={ink} opacity={grow}>
                  {bar.display}
                </text>
                <text x={barX(i) + barW / 2} y={PLOT.bottom + 17} textAnchor="middle" fontSize={12} fontWeight={800} fill={ink}>
                  {bar.label}
                </text>
              </g>
            );
          })}
          <line x1={PLOT.left} x2={PLOT.right} y1={PLOT.bottom} y2={PLOT.bottom} stroke={ink} strokeWidth={2.6} />
          <line x1={PLOT.left} x2={PLOT.left} y1={PLOT.top - 10} y2={PLOT.bottom} stroke={ink} strokeWidth={2.6} />
          <path d={`M${PLOT.left - 5} ${PLOT.top - 4} L${PLOT.left} ${PLOT.top - 13} L${PLOT.left + 5} ${PLOT.top - 4}`} fill="none" stroke={ink} strokeWidth={2.6} strokeLinejoin="round" />
          <g>
            <rect x={PLOT.left - 50} y={PLOT.bottom - 10} width={46} height={20} rx={4}
              fill={ring > 0 || (unrollAt !== undefined && frame >= unrollAt && frame < unrollAt + 50) ? colors.main : colors.white}
              stroke={ink} strokeWidth={1.6} />
            <text x={PLOT.left - 27} y={PLOT.bottom + 5} textAnchor="middle" fontSize={12.5} fontWeight={900} fill={ink}>{fromLabel}</text>
            {ring > 0 && (
              <ellipse cx={PLOT.left - 27} cy={PLOT.bottom} rx={30 + 4 * Math.sin(frame * 0.4)} ry={17 + 3 * Math.sin(frame * 0.4)}
                fill="none" stroke={red} strokeWidth={3} opacity={ring} />
            )}
          </g>
          {/* the cut: a dashed line at axis_from drawn by scissors, what lies under it shaded */}
          {cutDraw > 0 && (
            <g>
              <line x1={PLOT.left} x2={PLOT.left + (PLOT.right - PLOT.left) * cutDraw} y1={cutY} y2={cutY} stroke={red} strokeWidth={2.6} strokeDasharray="7 4" />
              <Scissors x={PLOT.left + (PLOT.right - PLOT.left) * cutDraw} y={cutY} snip={frame} opacity={1 - shade} />
              <g opacity={shade}>
                <rect x={(PLOT.left + PLOT.right) / 2 - 52} y={PLOT.bottom - 34} width={104} height={24} rx={5} fill={colors.white} stroke={red} strokeWidth={2.4} />
                <text x={(PLOT.left + PLOT.right) / 2} y={PLOT.bottom - 17} textAnchor="middle" fontSize={12.5} fontWeight={900} fill={red}>BỊ CẮT MẤT</text>
              </g>
            </g>
          )}
          <Street frame={frame} walked={walked} walking={walking} crowdAt={crowdAt} unrollAt={unrollAt} resumeAt={resumeAt} fps={fps} />
          {/* the stamp */}
          {stampAt !== undefined && frame >= stampAt && (
            <g transform={`translate(${BOARD.x + BOARD.w / 2} ${PLOT.top + 48}) rotate(-9) scale(${2.2 - 1.2 * stamp})`} opacity={Math.min(1, stamp * 2)}>
              <rect x={-(shot.stamp!.text.length * 15 + 24) / 2} y={-22} width={shot.stamp!.text.length * 15 + 24} height={42} rx={6}
                fill="rgba(255,255,255,0.88)" stroke={red} strokeWidth={4} />
              <text x={0} y={9} textAnchor="middle" fontSize={24} fontWeight={900} fill={red}>{shot.stamp!.text}</text>
            </g>
          )}
        </g>
        <rect x={2} y={2} width={W - 4} height={H - 4} rx={12} fill="none" stroke={ink} strokeWidth={3} />
      </svg>
      {crowdAt !== undefined && <Sfx name="pop" delay={crowdAt + 4} volume={0.3} />}
      {axisAt !== undefined && <Sfx name="tick" delay={axisAt} volume={0.45} />}
      {unrollAt !== undefined && <Sfx name="whoosh" delay={unrollAt} volume={0.4} />}
      {cutAt !== undefined && <Sfx name="whoosh" delay={cutAt} volume={0.3} />}
      {stampAt !== undefined && <Sfx name="stamp" delay={stampAt} volume={0.5} />}
    </div>
  );
};

// Walkers on the pavement and a scooter on the road. While stopped, each
// walker has a bubble: "!" from crowd_at, "?" once the axis has unrolled.
const Street = ({ frame, walked, walking, crowdAt, unrollAt, resumeAt, fps }: {
  frame: number; walked: number; walking: number; crowdAt?: number; unrollAt?: number; resumeAt?: number; fps: number;
}) => {
  const ride = ((frame * 1.7 + 120) % 560);
  return (
    <g>
      {Array.from({ length: WALKERS }, (_, i) => {
        const x = (((i * (SPAN / WALKERS) + 23 * (i % 3) + walked * 0.55) % SPAN) + SPAN) % SPAN - 20;
        const hop = Math.abs(Math.sin(walked * 0.22 + i * 1.3)) * 2.4 * walking;
        const y = PAVE + 6 - hop;
        const bubbleAt = crowdAt !== undefined ? crowdAt + 4 + i * 3 : undefined;
        const asks = unrollAt !== undefined && frame >= unrollAt + 14 + i * 2;
        const pop = bubbleAt !== undefined ? spring({ frame: frame - (asks ? unrollAt! + 14 + i * 2 : bubbleAt), fps, config: { damping: 9, stiffness: 220 } }) : 0;
        const gone = resumeAt !== undefined ? interpolate(frame, [resumeAt + 6, resumeAt + 14], [1, 0], clamp) : 1;
        const show = bubbleAt !== undefined && frame >= bubbleAt ? pop * gone : 0;
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(2.3)`}>
            <path d="M-4.4 6 L-4.4 3.6 Q-4.4 1 0 1 Q4.4 1 4.4 3.6 L4.4 6 Z" fill={BODY[(i * 3) % BODY.length]} stroke={ink} strokeWidth={0.9} />
            <circle cy={-2.4} r={3} fill={SKIN[i % SKIN.length]} stroke={ink} strokeWidth={0.9} />
            {show > 0 && (
              <g transform={`translate(0 -12) scale(${show})`}>
                <circle r={4.6} fill={colors.white} stroke={ink} strokeWidth={0.9} />
                <text y={2.6} textAnchor="middle" fontSize={7} fontWeight={900} fill={asks ? "#2563EB" : colors.orange}>{asks ? "?" : "!"}</text>
              </g>
            )}
          </g>
        );
      })}
      {/* a scooter riding right to left */}
      <g transform={`translate(${W + 60 - ride} ${ROAD + 22})`} stroke={ink} strokeWidth={1.8} strokeLinejoin="round">
        <circle cx={-12} cy={6} r={5} fill={ink} />
        <circle cx={14} cy={6} r={5} fill={ink} />
        <path d="M-16 2 L-4 -6 L12 -6 L18 2 Z" fill={colors.orange} />
        <rect x={0} y={-14} width={9} height={9} rx={3} fill={colors.sky} />
        <circle cx={4} cy={-19} r={5} fill={colors.main} />
        <path d="M-6 -10 L-14 -16" />
      </g>
    </g>
  );
};

// The shop on the corner: a sign, a striped awning that ripples, a window with
// a cup in it, and a door.
const Shop = ({ name, frame }: { name: string; frame: number }) => {
  const x = 298;
  const w = 94;
  const ripple = 1 + Math.sin(frame * 0.15) * 0.06;
  return (
    <g stroke={ink} strokeWidth={2.2} strokeLinejoin="round">
      <rect x={x} y={150} width={w} height={PAVE - 150} fill={colors.white} />
      <rect x={x - 2} y={126} width={w + 4} height={24} rx={4} fill={colors.orange} />
      <text x={x + w / 2} y={143} textAnchor="middle" fontSize={11} fontWeight={900} fill={ink} stroke="none">{name}</text>
      <g transform={`translate(0 150) scale(1 ${ripple}) translate(0 -150)`}>
        {Array.from({ length: 6 }, (_, i) => (
          <path key={i} d={`M${x + (i * w) / 6} 150 L${x + ((i + 1) * w) / 6} 150 L${x + ((i + 1) * w) / 6} 166 Q${x + ((i + 0.5) * w) / 6} 174 ${x + (i * w) / 6} 166 Z`}
            fill={i % 2 ? colors.white : red} />
        ))}
      </g>
      <rect x={x + 8} y={184} width={44} height={40} fill="#DFF3FB" />
      <path d={`M${x + 22} 194 L${x + 38} 194 L${x + 35} 218 L${x + 25} 218 Z`} fill="#E8C9A0" strokeWidth={1.6} />
      <line x1={x + 33} y1={188} x2={x + 31} y2={196} strokeWidth={1.6} />
      <circle cx={x + 28} cy={213} r={1.4} fill={ink} stroke="none" />
      <circle cx={x + 32} cy={211} r={1.4} fill={ink} stroke="none" />
      <rect x={x + 60} y={196} width={26} height={PAVE - 196} fill={colors.main} />
      <circle cx={x + 81} cy={246} r={1.8} fill={ink} />
    </g>
  );
};

// Scissors seen from the side, snipping as they go.
const Scissors = ({ x, y, snip, opacity }: { x: number; y: number; snip: number; opacity: number }) => {
  const open = 10 + 12 * Math.abs(Math.sin(snip * 0.6));
  return (
    <g transform={`translate(${x} ${y})`} stroke={ink} strokeWidth={1.6} opacity={opacity}>
      <g transform={`rotate(${-open})`}>
        <path d="M0 0 L16 -2 L16 1 Z" fill={colors.muted} />
        <circle cx={-7} cy={-1} r={4.5} fill={red} />
      </g>
      <g transform={`rotate(${open})`}>
        <path d="M0 0 L16 2 L16 -1 Z" fill={colors.muted} />
        <circle cx={-7} cy={1} r={4.5} fill={red} />
      </g>
    </g>
  );
};
