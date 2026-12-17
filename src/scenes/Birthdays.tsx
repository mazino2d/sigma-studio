// The birthday paradox (schema.ts).
// - Birthdays: a class of drawn students in a grid, a date tile flipping in
//   over each at dates_at, the two in `match` lighting up with their shared
//   date at match_at, and at pairs_at a line joining every pair, drawn fast,
//   with a counter running up to `pairs`.
// - Classes: a computer making class after class of random birthdays: a class
//   counter, the current class on a mini calendar (a red ring on a shared
//   date), two tallies growing ("có cặp trùng", "không trùng") and a stamp.
//   A fixed, seeded run in which exactly `matches` classes share a birthday.
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { box, colors } from "../theme";
import { type Props, Sfx, usePop } from "./Shot";

const ink = colors.ink;
const red = "#EF4444";
const green = "#22C55E";

const random = (seed: number) => {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
};

const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const dateLabel = (day: number) => {
  let d = day;
  for (let m = 0; m < 12; m++) {
    if (d < MONTH_DAYS[m]!) return `${String(d + 1).padStart(2, "0")}/${String(m + 1).padStart(2, "0")}`;
    d -= MONTH_DAYS[m]!;
  }
  return "31/12";
};

// `n` distinct days of the year (0–364), seeded.
const distinctDays = (n: number, r: () => number, avoid: Set<number> = new Set()) => {
  const days: number[] = [];
  const used = new Set(avoid);
  while (days.length < n) {
    const d = Math.floor(r() * 365);
    if (!used.has(d)) {
      used.add(d);
      days.push(d);
    }
  }
  return days;
};

// A small drawn student: a round face on its own colour, hair, eyes, a smile.
const SKIN = ["#FCD9B8", "#F5C9A0", "#E8B48A", "#FFE0C2"];
const HAIR = ["#111111", "#3F2A1D", "#5B3A29", "#1F2937", "#7C2D12"];
const BG = [colors.sky, colors.orange, colors.main, "#A7F3D0", "#FBCFE8", "#C4B5FD"];
const Student = ({ i, size }: { i: number; size: number }) => {
  const long = i % 3 === 1;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ display: "block" }}>
      <rect x="3" y="3" width="94" height="94" rx="22" fill={BG[i % BG.length]} stroke={ink} strokeWidth="6" />
      {long && <path d="M22 50 Q20 88 34 92 L66 92 Q80 88 78 50 Z" fill={HAIR[i % HAIR.length]} />}
      <circle cx="50" cy="54" r="26" fill={SKIN[i % SKIN.length]} stroke={ink} strokeWidth="4" />
      <path d={i % 2 ? "M24 50 Q26 22 50 22 Q74 22 76 50 Q64 36 50 38 Q36 36 24 50Z" : "M24 48 Q30 20 52 24 Q72 26 76 46 L70 40 L62 46 L54 38 L44 46 L36 38 Z"} fill={HAIR[i % HAIR.length]} stroke={ink} strokeWidth="3" strokeLinejoin="round" />
      <circle cx="41" cy="56" r="3.6" fill={ink} />
      <circle cx="59" cy="56" r="3.6" fill={ink} />
      <path d="M41 66 Q50 74 59 66" fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
};

export const Birthdays = ({ shot, unit, cue }: Props<"birthdays">) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = shot.people;
  const cols = 6;
  const cell = 96 * unit;
  const gap = 14 * unit;
  const tileH = 36 * unit;
  const rowH = cell + tileH + gap;
  const rows = Math.ceil(n / cols);
  const width = cols * cell + (cols - 1) * gap;
  const height = rows * rowH - gap;

  // Everyone's birthday: all different, except the matched two.
  const r = random(23);
  const days = distinctDays(n, r);
  const [a, b] = shot.match ?? [-1, -1];
  if (shot.match) {
    const shared = shot.match_date ? (() => {
      const [dd, mm] = shot.match_date.split("/").map(Number);
      return MONTH_DAYS.slice(0, (mm ?? 1) - 1).reduce((s, x) => s + x, 0) + (dd ?? 1) - 1;
    })() : days[a]!;
    // keep every other date different from the shared one
    for (let i = 0; i < n; i++) if (i !== a && i !== b && days[i] === shared) days[i] = (shared + 1 + i) % 365;
    days[a] = shared;
    days[b] = shared;
  }

  const datesAt = shot.dates_at === undefined ? undefined : cue(shot.dates_at);
  const matchAt = shot.match_at === undefined ? undefined : cue(shot.match_at);
  const pairsAt = shot.pairs_at === undefined ? undefined : cue(shot.pairs_at);
  const flipOf = (i: number) => (datesAt === undefined ? -1 : datesAt + Math.round((i / n) * 24));
  const glow = matchAt === undefined ? 0 : spring({ frame: frame - matchAt, fps, config: { damping: 10, stiffness: 180 } });

  const centre = (i: number) => ({
    x: (i % cols) * (cell + gap) + cell / 2,
    y: Math.floor(i / cols) * rowH + cell / 2,
  });

  // Every pair, drawn over about 2.5 s from pairs_at, closest first so the web grows.
  const pairs: [number, number][] = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) pairs.push([i, j]);
  const pairsDone =
    pairsAt === undefined ? 0 : Math.round(interpolate(frame - pairsAt, [0, 75], [0, pairs.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (t) => t * t }));
  const total = shot.pairs ?? pairs.length;
  const counter = pairsAt === undefined ? 0 : Math.round((pairsDone / pairs.length) * total);
  const enter = usePop(0);
  const counterPop = usePop(pairsAt ?? 0);

  return (
    <div style={{ ...enter, position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 30 * unit }}>
      <div style={{ position: "relative", width, height }}>
        {Array.from({ length: n }, (_, i) => {
          const { x, y } = centre(i);
          const matched = i === a || i === b;
          const flip = flipOf(i);
          const shown = flip >= 0 && frame >= flip;
          const turn = flip < 0 ? 0 : interpolate(frame - flip, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const lit = matched ? glow : 0;
          const dim = matchAt !== undefined && frame >= matchAt && !matched && pairsAt === undefined ? 0.45 : 1;
          return (
            <div key={i} style={{ position: "absolute", left: x - cell / 2, top: y - cell / 2, width: cell, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 * unit, opacity: dim, transform: `scale(${1 + 0.18 * lit})`, zIndex: matched ? 2 : 1 }}>
              <div style={{ borderRadius: 26 * unit, boxShadow: lit > 0 ? `0 0 0 ${8 * unit * lit}px ${colors.main}` : "none" }}>
                <Student i={i} size={cell} />
              </div>
              <div
                style={{
                  ...box(unit, 3),
                  borderWidth: 4 * unit,
                  borderRadius: 10 * unit,
                  height: tileH - 8 * unit,
                  minWidth: cell * 0.86,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 22 * unit,
                  fontWeight: 900,
                  fontVariantNumeric: "tabular-nums",
                  background: matched && lit > 0 ? red : shown ? colors.white : colors.muted,
                  color: matched && lit > 0 ? colors.white : ink,
                  transform: `scaleY(${shown ? turn : 1})`,
                }}
              >
                {shown ? dateLabel(days[i]!) : "?"}
              </div>
            </div>
          );
        })}
        <svg width={width} height={height} style={{ position: "absolute", inset: 0, overflow: "visible", zIndex: 3, pointerEvents: "none" }}>
          {pairs.slice(0, pairsDone).map(([i, j]) => {
            const p = centre(i);
            const q = centre(j);
            return <line key={`${i}-${j}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={colors.orange} strokeWidth={2.2 * unit} strokeOpacity={0.55} />;
          })}
          {shot.match && glow > 0 && (() => {
            const p = centre(a);
            const q = centre(b);
            const mx = (p.x + q.x) / 2;
            const my = Math.min(p.y, q.y) - 90 * unit;
            return <path d={`M${p.x} ${p.y - cell / 2} Q${mx} ${my} ${q.x} ${q.y - cell / 2}`} fill="none" stroke={red} strokeWidth={7 * unit} strokeDasharray={`${18 * unit} ${12 * unit}`} strokeLinecap="round" opacity={Math.min(1, glow)} />;
          })()}
        </svg>
      </div>
      {pairsAt !== undefined && (
        <div style={{ ...counterPop, ...box(unit, 8), background: colors.main, padding: `${8 * unit}px ${30 * unit}px`, fontSize: 60 * unit, fontWeight: 900, fontVariantNumeric: "tabular-nums" }}>
          {counter} cặp
        </div>
      )}
      {datesAt !== undefined && <Sfx name="whoosh" delay={datesAt} volume={0.25} />}
      {matchAt !== undefined && <Sfx name="chime" delay={matchAt} volume={0.4} />}
      {pairsAt !== undefined && <Sfx name="riser" delay={pairsAt} volume={0.25} />}
      {pairsAt !== undefined && <Sfx name="ding" delay={pairsAt + 76} volume={0.4} />}
    </div>
  );
};

type Class = { days: number[]; shared: number | undefined };
const SLOW = 6;
const SLOW_SHARE = 0.4;

// `total` classes of `size` random birthdays in which exactly `matches` have a
// shared one; the first SLOW mix both kinds.
const simulate = (total: number, size: number, matches: number): Class[] => {
  const r = random(2023);
  const flags = Array.from({ length: total }, (_, i) => i < matches);
  for (let i = flags.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [flags[i], flags[j]] = [flags[j]!, flags[i]!];
  }
  const start = [false, true, false, true, true, false];
  for (let i = 0; i < Math.min(SLOW, total); i++) {
    const k = flags.findIndex((f, j) => j >= i && f === start[i]);
    if (k >= 0) [flags[i], flags[k]] = [flags[k]!, flags[i]!];
  }
  return flags.map((match) => {
    const days = distinctDays(match ? size - 1 : size, r);
    if (!match) return { days, shared: undefined };
    const shared = days[Math.floor(r() * days.length)]!;
    return { days: [...days, shared], shared };
  });
};

export const Classes = ({ shot, durationInFrames, unit, cue }: Props<"classes">) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = cue(shot.start_at) ?? Math.round(durationInFrames * 0.1);
  const end = Math.max(start + 30, cue(shot.end_at) ?? Math.round(durationInFrames * 0.8));
  const classes = simulate(shot.total, shot.size, shot.matches);

  const u = Math.min(1, Math.max(0, (frame - start) / (end - start)));
  const done =
    frame < start ? 0 : u < SLOW_SHARE ? Math.floor((SLOW * u) / SLOW_SHARE) + 1 : Math.min(shot.total, Math.floor(SLOW + (shot.total - SLOW) * ((u - SLOW_SHARE) / (1 - SLOW_SHARE)) ** 2));
  const shown = Math.min(done, shot.total);
  const yes = classes.slice(0, shown).filter((c) => c.shared !== undefined).length;
  const no = shown - yes;
  const current = classes[Math.min(Math.max(shown - 1, 0), classes.length - 1)]!;
  const finished = shown >= shot.total;
  const running = frame >= start && !finished;
  const blink = Math.floor(frame / 8) % 2 === 0;

  const enter = usePop(0);
  const halfAt = shot.half_at === undefined ? undefined : cue(shot.half_at);
  const stamp = halfAt === undefined ? 0 : spring({ frame: frame - halfAt, fps, config: { damping: 9, stiffness: 220 } });

  // The mini calendar: 365 days as 12 month rows of up to 31 cells.
  const cellW = 21 * unit;
  const cellGap = 3 * unit;
  const marked = new Set(current.days);
  const ticks: number[] = [];
  for (let i = 0; i < SLOW; i++) ticks.push(start + Math.round((i * SLOW_SHARE * (end - start)) / SLOW));
  for (let f = start + Math.round(SLOW_SHARE * (end - start)); f < end; f += 3) ticks.push(f);

  const bar = (label: string, value: number, color: string) => (
    <div style={{ display: "flex", alignItems: "center", gap: 16 * unit, width: "100%" }}>
      <div style={{ width: 230 * unit, fontSize: 36 * unit, fontWeight: 900, lineHeight: 1.05 }}>{label}</div>
      <div style={{ flex: 1, height: 64 * unit, ...box(unit, 6), borderRadius: 14 * unit, background: colors.white, overflow: "hidden", position: "relative" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${(value / shot.total) * 100}%`, background: color }} />
      </div>
      <div style={{ width: 120 * unit, textAlign: "right", fontSize: 54 * unit, fontWeight: 900, fontVariantNumeric: "tabular-nums" }}>{value}</div>
    </div>
  );

  return (
    <div style={{ ...enter, position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 28 * unit, padding: `0 ${10 * unit}px` }}>
      <div style={{ ...box(unit), background: ink, color: colors.white, width: "100%", padding: `${18 * unit}px ${24 * unit}px`, display: "flex", flexDirection: "column", gap: 14 * unit }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 32 * unit, fontWeight: 900 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 12 * unit }}>
            <span style={{ width: 22 * unit, height: 22 * unit, borderRadius: "50%", background: finished ? green : running && blink ? red : "#7F1D1D" }} />
            {finished ? "XONG!" : "MÁY ĐANG TẠO LỚP"}
          </span>
          <span style={{ fontVariantNumeric: "tabular-nums", color: colors.main }}>
            Lớp {shown}/{shot.total}
          </span>
        </div>
        {/* this class's birthdays on a calendar, a ring on the shared day */}
        <div style={{ display: "flex", flexDirection: "column", gap: cellGap, alignSelf: "center" }}>
          {MONTH_DAYS.map((len, m) => {
            const offset = MONTH_DAYS.slice(0, m).reduce((s, x) => s + x, 0);
            return (
              <div key={m} style={{ display: "flex", gap: cellGap }}>
                {Array.from({ length: 31 }, (_, d) => {
                  const day = offset + d;
                  const inMonth = d < len;
                  const on = inMonth && shown > 0 && marked.has(day);
                  const ring = on && current.shared === day;
                  return (
                    <div
                      key={d}
                      style={{
                        width: cellW,
                        height: cellW * 0.7,
                        borderRadius: 4 * unit,
                        background: !inMonth ? "transparent" : ring ? red : on ? colors.main : "#374151",
                        boxShadow: ring ? `0 0 0 ${4 * unit}px ${colors.white}` : "none",
                      }}
                    />
                  );
                })}
              </div>
            );
          })}
        </div>
        <div style={{ textAlign: "center", fontSize: 32 * unit, fontWeight: 900, color: current.shared !== undefined ? red : colors.muted, opacity: shown > 0 ? 1 : 0.2 }}>
          {current.shared !== undefined ? `CÓ CẶP TRÙNG: ${dateLabel(current.shared)}` : "KHÔNG AI TRÙNG"}
        </div>
        <div style={{ height: 14 * unit, borderRadius: 7 * unit, background: "#374151", overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${(shown / shot.total) * 100}%`, background: colors.main }} />
        </div>
      </div>

      <div style={{ position: "relative", width: "100%", display: "flex", flexDirection: "column", gap: 24 * unit }}>
        {bar("Có cặp trùng", yes, colors.orange)}
        {bar("Không trùng", no, colors.sky)}
        {stamp > 0 && (
          <div
            style={{
              position: "absolute",
              right: 150 * unit,
              top: "50%",
              ...box(unit, 8),
              background: colors.main,
              padding: `${6 * unit}px ${24 * unit}px`,
              fontSize: 64 * unit,
              fontWeight: 900,
              whiteSpace: "nowrap",
              opacity: Math.min(1, stamp * 3),
              transform: `translateY(-50%) scale(${2.2 - 1.2 * stamp}) rotate(-8deg)`,
            }}
          >
            HƠN 1/2
          </div>
        )}
      </div>

      {ticks.filter((t) => t < end).map((t, i) => (
        <Sfx key={t} name="tick" delay={t} volume={i < SLOW ? 0.5 : 0.18} />
      ))}
      <Sfx name="ding" delay={end} volume={0.5} />
      {halfAt !== undefined && <Sfx name="stamp" delay={halfAt} volume={0.5} />}
    </div>
  );
};
