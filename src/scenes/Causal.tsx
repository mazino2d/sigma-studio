// Shots about what moves with what: lines over time, a scatter of cases that
// can be coloured and narrowed to one group, and a fork showing a hidden cause
// (schema.ts). Charts draw in an SVG sized to the stage (1000 × 880 units).
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { IconTile, type Icon } from "../Icons";
import { box, colors } from "../theme";
import { type Props, Sfx, usePop, when } from "./Shot";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const W = 1000;
const H = 880;
// A colour per series or group, in order.
const tint = [colors.orange, colors.sky, colors.main];
const ink = colors.ink;

const Chart = ({ children }: { children: React.ReactNode }) => (
  <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
    {children}
  </svg>
);

// An icon tile inside the chart's SVG.
const ChartIcon = ({ icon, x, y, size, delay }: { icon: Icon; x: number; y: number; size: number; delay: number }) => (
  <foreignObject x={x} y={y} width={size} height={size}>
    <IconTile icon={icon} size={size} unit={0.6} delay={delay} />
  </foreignObject>
);

const fit = (xs: number[], ys: number[]) => {
  const n = xs.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  const sxx = xs.reduce((a, x) => a + (x - mx) ** 2, 0);
  const slope = sxx ? xs.reduce((a, x, i) => a + (x - mx) * (ys[i]! - my), 0) / sxx : 0;
  return (x: number) => my + slope * (x - mx);
};

// Lines over time, each drawn left to right when its cue is spoken.
export const Lines = ({ shot, durationInFrames, cue }: Props<"lines">) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const left = 50;
  const right = 960;
  const top = 200;
  const bottom = 760;
  const n = shot.labels.length;
  const x = (i: number) => left + ((right - left) * i) / (n - 1);
  const bands = shot.stacked ? shot.series.length : 1;
  const bandH = (bottom - top) / bands;
  const hlAt = shot.highlight ? (cue(shot.highlight.at) ?? Math.round(durationInFrames * 0.7)) : undefined;
  const hl = hlAt === undefined ? 0 : spring({ frame: frame - hlAt, fps, config: { damping: 12, stiffness: 160 } });
  return (
    <Chart>
      {/* the highlighted column, behind the lines */}
      {shot.highlight && hl > 0 && (
        <rect
          x={x(shot.highlight.index) - 34}
          y={top - 10 + (1 - hl) * (bottom - top) * 0.5}
          width="68"
          height={(bottom - top + 30) * hl}
          rx="20"
          fill={colors.main}
          stroke={ink}
          strokeWidth="5"
          strokeDasharray="14 10"
        />
      )}
      {/* baseline and x labels */}
      <line x1={left - 20} y1={bottom + 10} x2={right + 20} y2={bottom + 10} stroke={ink} strokeWidth="8" strokeLinecap="round" />
      {shot.labels.map((label, i) => (
        <text key={i} x={x(i)} y={bottom + 62} textAnchor="middle" fontSize={shot.highlight?.index === i && hl > 0.5 ? 44 : 34} fontWeight="900" fill={ink} opacity={shot.highlight?.index === i && hl > 0.5 ? 1 : 0.8}>
          {label}
        </text>
      ))}
      {shot.series.map((series, s) => {
        const start = when(cue, series.at, s, shot.series.length, durationInFrames * 0.6);
        const draw = interpolate(frame, [start, start + 30], [0, 1], clamp);
        const chip = spring({ frame: frame - start, fps, config: { damping: 11, stiffness: 160 } });
        const lo = Math.min(...series.values);
        const hi = Math.max(...series.values);
        const bandBottom = shot.stacked ? top + bandH * (s + 1) - 30 : bottom - 20;
        const bandTop = shot.stacked ? top + bandH * s + 30 : top + 40;
        const y = (v: number) => bandBottom - ((v - lo) / (hi - lo || 1)) * (bandBottom - bandTop);
        const d = series.values.map((v, i) => `${i ? "L" : "M"}${x(i)} ${y(v)}`).join(" ");
        // Clear of Sigma, whose legs reach into the top left of the stage.
        const chipX = s === 0 ? 170 : 590;
        return (
          <g key={s}>
            {/* legend chip */}
            <g opacity={Math.min(1, chip * 1.5)} transform={`translate(${chipX} ${30 + (1 - chip) * 30})`}>
              <rect x="8" y="8" width="390" height="112" rx="22" fill={ink} />
              <rect width="390" height="112" rx="22" fill={tint[s]} stroke={ink} strokeWidth="7" />
              {series.icon && <ChartIcon icon={series.icon} x={14} y={10} size={92} delay={start} />}
              <text x={series.icon ? 116 : 195} y="72" textAnchor={series.icon ? "start" : "middle"} fontSize="44" fontWeight="900" fill={ink}>
                {series.label}
              </text>
            </g>
            <path d={d} pathLength={1} stroke={ink} strokeWidth="22" fill="none" strokeLinejoin="round" strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - draw} />
            <path d={d} pathLength={1} stroke={tint[s]} strokeWidth="11" fill="none" strokeLinejoin="round" strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - draw} />
            {series.values.map((v, i) => {
              const at = start + (30 * i) / (n - 1);
              const pop = spring({ frame: frame - at, fps, config: { damping: 10, stiffness: 200 } });
              return <circle key={i} cx={x(i)} cy={y(v)} r={13 * pop} fill={colors.white} stroke={ink} strokeWidth="6" />;
            })}
            <Sfx name="whoosh" delay={start} volume={0.3} />
          </g>
        );
      })}
      {hlAt !== undefined && <Sfx name="tick" delay={hlAt} volume={0.5} />}
    </Chart>
  );
};

// One dot per case, x against y; then coloured by group, then one group alone.
export const Scatter = ({ shot, durationInFrames, cue }: Props<"scatter">) => {
  const groupTint = (g: number) => colors[shot.groups[g]?.color ?? (["orange", "sky", "main"] as const)[g]!];
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const left = 120;
  const right = 960;
  const top = 150;
  const bottom = 700;
  const xs = shot.points.map((p) => p[0]);
  const ys = shot.points.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const px = (v: number) => left + 40 + ((v - x0) / (x1 - x0 || 1)) * (right - left - 80);
  const py = (v: number) => bottom - 40 - ((v - y0) / (y1 - y0 || 1)) * (bottom - top - 80);
  const groupAt = shot.group_at === undefined ? undefined : (cue(shot.group_at) ?? 0);
  const trendAt = shot.trend_at === undefined ? undefined : (cue(shot.trend_at) ?? 0);
  const focusAt = shot.focus ? (cue(shot.focus.at) ?? Math.round(durationInFrames * 0.6)) : undefined;
  const colour = groupAt === undefined ? 0 : interpolate(frame, [groupAt, groupAt + 10], [0, 1], clamp);
  const focus = focusAt === undefined ? 0 : interpolate(frame, [focusAt, focusAt + 12], [0, 1], clamp);
  const trend = trendAt === undefined ? 0 : interpolate(frame, [trendAt, trendAt + 15], [0, 1], clamp);
  const groupsAt = shot.groups_trend_at === undefined ? undefined : (cue(shot.groups_trend_at) ?? Math.round(durationInFrames * 0.8));
  const groupsTrend = groupsAt === undefined ? 0 : interpolate(frame, [groupsAt, groupsAt + 15], [0, 1], clamp);
  // Focus fades the other groups; the groups' own trends bring them back.
  const dimming = focus * (1 - groupsTrend);
  const all = fit(xs, ys);
  const mine = shot.focus ? shot.points.filter((p) => p[2] === shot.focus!.group) : [];
  const own = mine.length > 1 ? fit(mine.map((p) => p[0]), mine.map((p) => p[1])) : undefined;
  const ownX = mine.length ? [Math.min(...mine.map((p) => p[0])), Math.max(...mine.map((p) => p[0]))] : [0, 0];
  const spread = Math.round(durationInFrames * 0.3);
  return (
    <Chart>
      {/* axes */}
      <path d={`M${left} ${top - 30} L${left} ${bottom} L${right + 20} ${bottom}`} stroke={ink} strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${left - 16} ${top - 10} L${left} ${top - 36} L${left + 16} ${top - 10}`} stroke={ink} strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${right} ${bottom - 16} L${right + 26} ${bottom} L${right} ${bottom + 16}`} stroke={ink} strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <text x={right + 20} y={bottom + 62} textAnchor="end" fontSize="40" fontWeight="900" fill={ink}>
        {shot.x_label} →
      </text>
      <text x={left + 24} y={top - 6} fontSize="40" fontWeight="900" fill={ink}>
        ↑ {shot.y_label}
      </text>
      {/* the trend across all dots */}
      {trendAt !== undefined && (
        <line
          x1={px(x0)}
          y1={py(all(x0))}
          x2={px(x0) + (px(x1) - px(x0)) * trend}
          y2={py(all(x0)) + (py(all(x1)) - py(all(x0))) * trend}
          stroke={ink}
          strokeWidth="8"
          strokeDasharray="22 16"
          strokeLinecap="round"
          opacity={1 - dimming * 0.85}
        />
      )}
      {shot.points.map(([vx, vy, g], i) => {
        const delay = Math.round((spread * i) / shot.points.length);
        const drop = spring({ frame: frame - delay, fps, config: { damping: 10, stiffness: 170 } });
        const dim = shot.focus && g !== shot.focus.group ? 1 - dimming * 0.8 : 1;
        const fill = colour > 0.5 ? groupTint(g) : colors.white;
        return <circle key={i} cx={px(vx)} cy={py(vy) - (1 - drop) * 40} r={19 * Math.min(1, drop * 1.3)} fill={fill} stroke={ink} strokeWidth="6" opacity={dim} />;
      })}
      {/* each group's own trend, flat where the hidden cause was doing the work */}
      {groupsAt !== undefined &&
        groupsTrend > 0 &&
        shot.groups.map((_, g) => {
          const pts = shot.points.filter((p) => p[2] === g);
          if (pts.length < 2 || g === shot.focus?.group) return null;
          const f = fit(pts.map((p) => p[0]), pts.map((p) => p[1]));
          const [a, b] = [Math.min(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[0]))];
          const x2 = px(a) - 30 + (px(b) - px(a) + 60) * groupsTrend;
          const y2 = py(f(a)) + (py(f(b)) - py(f(a))) * groupsTrend;
          return (
            <g key={g}>
              <line x1={px(a) - 30} y1={py(f(a))} x2={x2} y2={y2} stroke={ink} strokeWidth="16" strokeLinecap="round" />
              <line x1={px(a) - 30} y1={py(f(a))} x2={x2} y2={y2} stroke={groupTint(g)} strokeWidth="7" strokeLinecap="round" />
            </g>
          );
        })}
      {/* the focused group's own trend */}
      {own && focus > 0 && (
        <line
          x1={px(ownX[0]!) - 30}
          y1={py(own(ownX[0]!))}
          x2={px(ownX[0]!) - 30 + (px(ownX[1]!) - px(ownX[0]!) + 60) * focus}
          y2={py(own(ownX[0]!)) + (py(own(ownX[1]!)) - py(own(ownX[0]!))) * focus}
          stroke={ink}
          strokeWidth="12"
          strokeLinecap="round"
        />
      )}
      {/* group legend */}
      {groupAt !== undefined &&
        shot.groups.map((group, g) => {
          const pop = spring({ frame: frame - groupAt - g * 5, fps, config: { damping: 11, stiffness: 180 } });
          const dim = shot.focus && g !== shot.focus.group ? 1 - dimming * 0.7 : 1;
          const w = 250;
          const gx = left + 20 + g * (w + 30);
          return (
            <g key={g} transform={`translate(${gx} ${bottom + 92}) scale(${pop})`} opacity={dim}>
              <rect x="6" y="6" width={w} height="74" rx="18" fill={ink} />
              <rect width={w} height="74" rx="18" fill={groupTint(g)} stroke={ink} strokeWidth="6" />
              <text x={w / 2} y="51" textAnchor="middle" fontSize="38" fontWeight="900" fill={ink}>
                {group.label}
              </text>
            </g>
          );
        })}
      {groupAt !== undefined && shot.group_icon && (
        <ChartIcon icon={shot.group_icon} x={left + 20 + shot.groups.length * 280} y={bottom + 80} size={100} delay={groupAt} />
      )}
      {groupAt !== undefined && <Sfx name="pop" delay={groupAt} volume={0.4} />}
      {groupsAt !== undefined && <Sfx name="whoosh" delay={groupsAt} volume={0.3} />}
      {focusAt !== undefined && <Sfx name="tick" delay={focusAt} volume={0.5} />}
    </Chart>
  );
};

const Node = ({ text, icon, sub, style, delay, unit, fill }: { text: string; icon?: Icon; sub?: string; style: React.CSSProperties; delay: number; unit: number; fill: string }) => {
  const pop = usePop(delay);
  return (
    <div
      style={{
        position: "absolute",
        ...style,
        ...pop,
        transform: `translateX(-50%) ${pop.transform}`,
        ...box(unit),
        background: fill,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 10 * unit,
        padding: `${18 * unit}px ${26 * unit}px`,
        minWidth: 260 * unit,
      }}
    >
      {icon && <IconTile icon={icon} size={150 * unit} unit={unit} delay={delay} />}
      <div style={{ fontSize: 46 * unit, fontWeight: 900, whiteSpace: "nowrap" }}>{text}</div>
      {sub && <div style={{ fontSize: 30 * unit, fontWeight: 800, opacity: 0.75 }}>{sub}</div>}
      <Sfx name="pop" delay={delay} volume={0.35} />
    </div>
  );
};

// Two things that seem linked, then the hidden cause of both.
export const Fork = ({ shot, durationInFrames, unit, cue }: Props<"fork">) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const causeAt = cue(shot.cause.at) ?? Math.round(durationInFrames * 0.4);
  const arrows = interpolate(frame, [causeAt + 8, causeAt + 22], [0, 1], clamp);
  const cross = spring({ frame: frame - causeAt - 24, fps, config: { damping: 9, stiffness: 200 } });
  const link = interpolate(frame, [4, 16], [0, 1], clamp);
  // Arrows, in the SVG's units: from under the cause box to just above each
  // effect box, in the gap between them, drawn on top so nothing hides them.
  const starts = [
    { x: 410, y: 400 },
    { x: 590, y: 400 },
  ];
  const to = [
    { x: 270, y: 535 },
    { x: 730, y: 535 },
  ];
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <Chart>
        {/* the link everyone sees, with a question mark, crossed out once the cause is in */}
        <line x1="330" y1="745" x2={330 + 340 * link} y2="745" stroke={ink} strokeWidth="8" strokeDasharray="20 16" strokeLinecap="round" opacity={1 - cross * 0.5} />
        <g transform={`translate(500 745) scale(${link})`}>
          <circle r="42" fill={colors.white} stroke={ink} strokeWidth="7" />
          <text y="17" textAnchor="middle" fontSize="50" fontWeight="900" fill={ink}>
            ?
          </text>
        </g>
        <g transform={`translate(500 745) scale(${cross})`} opacity={cross > 0.02 ? 1 : 0}>
          <path d="M-60 -60 L60 60 M60 -60 L-60 60" stroke="#EF4444" strokeWidth="20" strokeLinecap="round" />
        </g>
      </Chart>
      {shot.effects.map((effect, i) => (
        <Node key={i} text={effect.text} icon={effect.icon} style={{ left: `${i ? 76 : 24}%`, top: "63%" }} delay={i * 8} unit={unit} fill={colors.white} />
      ))}
      <Node text={shot.cause.text} icon={shot.cause.icon} sub={shot.cause.sub} style={{ left: "50%", top: "0%" }} delay={causeAt} unit={unit} fill={colors.main} />
      <Chart>
        {to.map((end, i) => {
          const from = starts[i]!;
          const x = from.x + (end.x - from.x) * arrows;
          const y = from.y + (end.y - from.y) * arrows;
          const angle = Math.atan2(end.y - from.y, end.x - from.x);
          const head = (a: number) => `${x - 34 * Math.cos(angle - a)} ${y - 34 * Math.sin(angle - a)}`;
          return (
            <g key={i} opacity={arrows > 0.02 ? 1 : 0}>
              <line x1={from.x} y1={from.y} x2={x} y2={y} stroke={ink} strokeWidth="12" strokeLinecap="round" />
              <path d={`M${head(0.5)} L${x} ${y} L${head(-0.5)}`} stroke={ink} strokeWidth="12" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          );
        })}
      </Chart>
      <Sfx name="whoosh" delay={causeAt + 8} volume={0.3} />
      <Sfx name="tick" delay={causeAt + 24} volume={0.5} />
    </div>
  );
};
