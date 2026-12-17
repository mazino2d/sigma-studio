// Shots that compare people's numbers: versus, days, dots and meter
// (schema.ts). Each step lands on the phrase it is cued to.
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Avatar, type Character } from "../Characters";
import { box, colors } from "../theme";
import { type Props, Sfx, usePop, when } from "./Shot";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const number = (value: number) => Math.round(value).toLocaleString("vi-VN");
// A colour per row or person, in order.
const tint = [colors.sky, colors.orange, colors.main];

const Person = ({ label, character, size, unit, font = 36 }: { label: string; character?: Character; size: number; unit: number; font?: number }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 16 * unit }}>
    {character ? (
      <Avatar character={character} size={size} unit={unit} />
    ) : (
      <div style={{ width: size, height: size, border: `${6 * unit}px solid ${colors.ink}`, borderRadius: 20 * unit, background: colors.white }} />
    )}
    <div style={{ fontSize: font * unit, fontWeight: 900 }}>{label}</div>
  </div>
);

// Two people, their numbers counting up, then the sign between them.
export const Versus = ({ shot, durationInFrames, unit, cue }: Props<"versus">) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const signAt = cue(shot.sign_at) ?? Math.round(durationInFrames * 0.5);
  const sign = spring({ frame: frame - signAt, fps, config: { damping: 8, stiffness: 140 } });
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "space-between", padding: `0 ${10 * unit}px` }}>
      {shot.items.map((item, i) => {
        const delay = i * 14;
        return <Contender key={i} {...item} delay={delay} color={tint[i]!} unit={unit} />;
      })}
      <div
        style={{
          ...box(unit, 8),
          position: "absolute",
          left: "50%",
          top: "42%",
          width: 130 * unit,
          height: 130 * unit,
          borderRadius: "50%",
          background: colors.main,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: (shot.sign.length > 1 ? 52 : 90) * unit,
          fontWeight: 900,
          opacity: Math.min(1, sign * 2),
          transform: `translate(-50%, ${(1 - sign) * -260 * unit}px) rotate(${(1 - sign) * -40}deg)`,
        }}
      >
        {shot.sign}
      </div>
      <Sfx name="pop" delay={signAt} volume={0.45} />
    </div>
  );
};

const Contender = ({ label, character, count, suffix, sub, delay, color, unit }: {
  label: string; character?: Character; count: number; suffix: string; sub?: string; delay: number; color: string; unit: number;
}) => {
  const frame = useCurrentFrame();
  const style = usePop(delay);
  const counted = interpolate(frame, [delay + 6, delay + 36], [0, 1], { ...clamp, easing: (t) => 1 - (1 - t) ** 3 });
  return (
    <div style={{ ...style, width: "42%", display: "flex", flexDirection: "column", alignItems: "center", gap: 16 * unit }}>
      <div style={{ ...box(unit), background: color, padding: 14 * unit, borderRadius: 34 * unit, transform: `rotate(${delay ? 2 : -2}deg)` }}>
        {character && <Avatar character={character} size={220 * unit} unit={unit} />}
      </div>
      <div style={{ fontSize: 44 * unit, fontWeight: 900 }}>{label}</div>
      <div style={{ ...box(unit, 8), background: colors.white, padding: `${8 * unit}px ${20 * unit}px`, textAlign: "center", whiteSpace: "nowrap" }}>
        <span style={{ fontSize: 76 * unit, fontWeight: 900 }}>{number(count * counted)}</span>
        <span style={{ fontSize: 40 * unit, fontWeight: 900 }}>{suffix}</span>
      </div>
      {sub && <div style={{ fontSize: 32 * unit, fontWeight: 800, textAlign: "center" }}>{sub}</div>}
      <Sfx name="tick" delay={delay + 36} volume={0.5} />
    </div>
  );
};

// A week per person: each day's tile flips over, shaded by its amount.
export const Days = ({ shot, durationInFrames, unit, cue }: Props<"days">) => {
  const max = Math.max(...shot.rows.flatMap((row) => row.values));
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 46 * unit }}>
      {shot.rows.map((row, r) => {
        const start = when(cue, row.at, r, shot.rows.length, durationInFrames);
        return <Week key={r} {...row} days={shot.days} suffix={shot.suffix} max={max} start={start} unit={unit} />;
      })}
    </div>
  );
};

const Week = ({ label, character, values, days, suffix, max, start, unit }: {
  label: string; character?: Character; values: number[]; days: string[]; suffix: string; max: number; start: number; unit: number;
}) => {
  const head = usePop(start, "right");
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 * unit }}>
      <div style={head}>
        <Person label={label} character={character} size={86 * unit} unit={unit} font={40} />
      </div>
      <div style={{ display: "flex", gap: 10 * unit }}>
        {values.map((value, d) => (
          <Tile key={d} day={days[d] ?? ""} text={`${number(value)}${suffix}`} heat={value / max} delay={start + 8 + d * 5} unit={unit} />
        ))}
      </div>
      <Sfx name="whoosh" delay={start} volume={0.25} />
    </div>
  );
};

const Tile = ({ day, text, heat, delay, unit }: { day: string; text: string; heat: number; delay: number; unit: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const flip = spring({ frame: frame - delay, fps, config: { damping: 12, stiffness: 150 } });
  // Taller tiles for bigger days, so the eye sees the swing before reading.
  const height = (120 + 70 * heat) * unit;
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", height: 190 * unit, perspective: 600 }}>
      <div
        style={{
          ...box(unit, 6),
          height,
          background: `color-mix(in srgb, ${colors.orange} ${Math.round(heat * 100)}%, ${colors.white})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          padding: `${8 * unit}px 0`,
          opacity: flip > 0.02 ? 1 : 0,
          transform: `rotateX(${(1 - flip) * 90}deg)`,
          transformOrigin: "bottom",
        }}
      >
        <div style={{ fontSize: 24 * unit, fontWeight: 800 }}>{day}</div>
        <div style={{ fontSize: 34 * unit, fontWeight: 900 }}>{text}</div>
      </div>
      {delay >= 0 && <Sfx name="tick" delay={delay} volume={0.2} />}
    </div>
  );
};

// A ruler per person with a dot per value; then the mean, how far each dot is
// from it, and the band one standard deviation either side.
export const Dots = ({ shot, durationInFrames, unit, cue }: Props<"dots">) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const step = (phrase: string | undefined, given: boolean) => (given ? (cue(phrase) ?? 0) : undefined);
  const meanAt = step(shot.mean?.at, shot.mean !== undefined);
  const sticksAt = step(shot.sticks_at, shot.sticks_at !== undefined);
  const bandAt = step(shot.band_at, shot.band_at !== undefined);
  const x = (value: number) => ((value - shot.min) / (shot.max - shot.min)) * 100;
  const dot = 40 * unit;
  const perPercent = 7.15 * unit; // px per % of the ruler's width
  const rowH = 280 * unit;
  const lineY = 230 * unit; // the ruler, from the top of a row

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 30 * unit, padding: `0 ${34 * unit}px` }}>
      {shot.rows.map((row, r) => {
        const start = shot.drop ? when(cue, row.at, r, shot.rows.length, durationInFrames * 0.6) : -1000;
        const n = row.values.length;
        const mean = row.values.reduce((a, b) => a + b, 0) / n;
        const sd = Math.sqrt(row.values.reduce((a, b) => a + (b - mean) ** 2, 0) / n);
        const line = meanAt === undefined ? 0 : interpolate(frame, [meanAt, meanAt + 12], [0, 1], clamp);
        const band = bandAt === undefined ? 0 : spring({ frame: frame - bandAt - r * 10, fps, config: { damping: 13, stiffness: 110 } });
        const head = shot.drop ? spring({ frame: frame - start, fps, config: { damping: 14, stiffness: 140 } }) : 1;
        // Dots that would overlap stack up: each takes the lowest level where
        // it touches no dot placed before it.
        const stack: number[] = [];
        row.values.forEach((v, i) => {
          let level = 0;
          while (row.values.slice(0, i).some((o, j) => stack[j] === level && Math.abs(x(o) - x(v)) * perPercent < dot * 0.95)) level++;
          stack.push(level);
        });
        return (
          <div key={r} style={{ position: "relative", height: rowH }}>
            {/* who, and their spread once the band is in */}
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, display: "flex", alignItems: "center", justifyContent: "space-between", opacity: head }}>
              <Person label={row.label} character={row.character} size={78 * unit} unit={unit} font={38} />
              {row.spread && bandAt !== undefined && (
                <div
                  style={{
                    ...box(unit, 8),
                    background: tint[r],
                    padding: `${6 * unit}px ${18 * unit}px`,
                    fontSize: 36 * unit,
                    fontWeight: 900,
                    opacity: Math.min(1, band * 1.5),
                    transform: `scale(${0.6 + 0.4 * band}) rotate(${r ? 2 : -2}deg)`,
                  }}
                >
                  {row.spread}
                </div>
              )}
            </div>
            {/* the band, one standard deviation either side of the mean */}
            {bandAt !== undefined && (
              <div
                style={{
                  position: "absolute",
                  left: `${x(mean - sd * band)}%`,
                  width: `${x(mean + sd * band) - x(mean - sd * band)}%`,
                  top: lineY - 140 * unit,
                  height: 140 * unit,
                  minWidth: 12 * unit,
                  background: `color-mix(in srgb, ${tint[r]} 45%, transparent)`,
                  borderLeft: `${5 * unit}px solid ${colors.ink}`,
                  borderRight: `${5 * unit}px solid ${colors.ink}`,
                  opacity: Math.min(1, band * 2),
                }}
              />
            )}
            {/* ruler */}
            <div style={{ position: "absolute", left: 0, right: 0, top: lineY, height: 7 * unit, borderRadius: 4 * unit, background: colors.ink, opacity: head }} />
            {shot.ticks.map((tick) => (
              <div key={tick.value} style={{ position: "absolute", left: `${x(tick.value)}%`, top: lineY + 14 * unit, transform: "translateX(-50%)", fontSize: 24 * unit, fontWeight: 800, color: colors.ink, opacity: head * 0.8, whiteSpace: "nowrap" }}>
                {tick.label}
              </div>
            ))}
            {/* the mean */}
            {meanAt !== undefined && (
              <div style={{ position: "absolute", left: `${x(mean)}%`, top: lineY - 140 * unit, height: 148 * unit * line, zIndex: 1, borderLeft: `${6 * unit}px dashed ${colors.ink}`, transform: "translateX(-50%)" }} />
            )}
            {row.values.map((value, i) => {
              const delay = start + 6 + i * 5;
              const fall = spring({ frame: frame - delay, fps, config: { damping: 9, stiffness: 150, mass: 0.8 } });
              const y = lineY - dot / 2 - 4 * unit - stack[i]! * dot * 0.88;
              const stick = sticksAt === undefined ? 0 : interpolate(frame, [sticksAt + r * 12 + i * 3, sticksAt + r * 12 + i * 3 + 10], [0, 1], clamp);
              const from = Math.min(x(value), x(mean));
              const to = Math.max(x(value), x(mean));
              return (
                <div key={i}>
                  {sticksAt !== undefined && (
                    <div
                      style={{
                        position: "absolute",
                        top: y - 3 * unit,
                        height: 6 * unit,
                        background: colors.ink,
                        borderRadius: 3 * unit,
                        ...(value < mean ? { right: `${100 - to}%`, width: `${(to - from) * stick}%` } : { left: `${from}%`, width: `${(to - from) * stick}%` }),
                      }}
                    />
                  )}
                  <div
                    style={{
                      position: "absolute",
                      left: `${x(value)}%`,
                      top: y - dot / 2,
                      width: dot,
                      height: dot,
                      marginLeft: -dot / 2,
                      borderRadius: "50%",
                      background: tint[r],
                      border: `${5 * unit}px solid ${colors.ink}`,
                      boxSizing: "border-box",
                      opacity: fall > 0.02 ? 1 : 0,
                      transform: `translateY(${(1 - fall) * -320 * unit}px)`,
                    }}
                  />
                  {shot.drop && <Sfx name="tick" delay={delay + 6} volume={0.18} />}
                </div>
              );
            })}
          </div>
        );
      })}
      {/* the mean's label, once, above the first ruler */}
      {meanAt !== undefined && <MeanTag label={shot.mean!.label} at={meanAt} unit={unit} />}
      {meanAt !== undefined && <Sfx name="tick" delay={meanAt} volume={0.5} />}
      {sticksAt !== undefined && <Sfx name="whoosh" delay={sticksAt} volume={0.25} />}
      {bandAt !== undefined && <Sfx name="chime" delay={bandAt} volume={0.3} />}
    </div>
  );
};

const MeanTag = ({ label, at, unit }: { label: string; at: number; unit: number }) => {
  const style = usePop(at);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: -10 * unit, display: "flex", justifyContent: "center" }}>
      <div style={{ ...style, ...box(unit, 8), background: colors.main, padding: `${6 * unit}px ${20 * unit}px`, fontSize: 36 * unit, fontWeight: 900 }}>
        {label}
      </div>
    </div>
  );
};

// A dial per person; the needle swings to the value with a little overshoot,
// and keeps trembling more the further right it sits.
export const Meter = ({ shot, durationInFrames, unit, cue }: Props<"meter">) => (
  <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "space-around" }}>
    {shot.items.map((item, i) => (
      <Dial key={i} {...item} count={shot.items.length} left={shot.left} right={shot.right} delay={when(cue, item.at, i, shot.items.length, durationInFrames)} unit={unit} />
    ))}
  </div>
);

const Dial = ({ label, character, value, text, count, left, right, delay, unit }: {
  label: string; character?: Character; value: number; text: string; count: number; left: string; right: string; delay: number; unit: number;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const appear = usePop(Math.max(0, delay - 10));
  const swing = spring({ frame: frame - delay, fps, config: { damping: 7, stiffness: 90 } });
  const tremble = Math.sin(frame / 2.2) * value * value * 6 * Math.min(1, Math.max(0, (frame - delay) / 30));
  const angle = -90 + 180 * value * swing + tremble;
  const r = 150;
  const arc = (from: number, to: number) => {
    const p = (a: number) => [r + 20 + r * Math.cos(Math.PI - a * Math.PI), r + 20 - r * Math.sin(Math.PI - a * Math.PI)];
    const [x1, y1] = p(from);
    const [x2, y2] = p(to);
    return `M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`;
  };
  const word = usePop(delay + 18);
  return (
    <div style={{ ...appear, width: count > 2 ? "31%" : "46%", display: "flex", flexDirection: "column", alignItems: "center", gap: 14 * unit }}>
      <svg viewBox={`0 0 ${2 * r + 40} ${r + 40}`} style={{ width: "100%", overflow: "visible" }}>
        <path d={arc(0, 1)} stroke={colors.ink} strokeWidth={52} fill="none" />
        <path d={arc(0.005, 0.33)} stroke={colors.sky} strokeWidth={38} fill="none" />
        <path d={arc(0.33, 0.66)} stroke={colors.main} strokeWidth={38} fill="none" />
        <path d={arc(0.66, 0.995)} stroke={colors.orange} strokeWidth={38} fill="none" />
        <g transform={`translate(${r + 20} ${r + 20}) rotate(${angle})`}>
          <line x1={0} y1={0} x2={0} y2={-(r - 14)} stroke={colors.ink} strokeWidth={12} strokeLinecap="round" />
        </g>
        <circle cx={r + 20} cy={r + 20} r={18} fill={colors.ink} />
      </svg>
      <div style={{ width: "100%", display: "flex", justifyContent: "space-between", fontSize: 24 * unit, fontWeight: 800, marginTop: -6 * unit }}>
        <span>{left}</span>
        <span>{right}</span>
      </div>
      {character || count <= 2 ? (
        <Person label={label} character={character} size={80 * unit} unit={unit} font={36} />
      ) : (
        <div style={{ fontSize: 36 * unit, fontWeight: 900 }}>{label}</div>
      )}
      <div style={{ ...word, ...box(unit, 8), background: value > 0.5 ? colors.orange : colors.sky, padding: `${6 * unit}px ${20 * unit}px`, fontSize: 40 * unit, fontWeight: 900 }}>
        {text}
      </div>
      <Sfx name="whoosh" delay={delay} volume={0.3} />
    </div>
  );
};
