// A game show's doors, for Monty Hall (schema.ts): a row of closed doors (a
// grid when there are many), the player's pick lighting up, doors swinging
// open on goats, an arrow offering the switch, and the odds: "1/3" over the
// pick, "2/3" over the rest, sliding onto the one door left shut.
import type { CSSProperties } from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Avatar } from "../Characters";
import { box, colors } from "../theme";
import { type Props, Sfx, usePop } from "./Shot";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ink = colors.ink;
const door = "#B45309";
const doorDark = "#7C2D12";

// A goat's head, drawn on a 100×100 viewBox.
export const Goat = ({ size }: { size: number }) => (
  <svg viewBox="0 0 100 100" width={size} height={size}>
    <g stroke={ink} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
      <path d="M34 26 Q22 6 10 14" fill="none" />
      <path d="M66 26 Q78 6 90 14" fill="none" />
      <path d="M30 34 L8 40 L28 48 Z" fill="#E5E7EB" />
      <path d="M70 34 L92 40 L72 48 Z" fill="#E5E7EB" />
      <path d="M30 28 Q50 18 70 28 L66 70 Q50 84 34 70 Z" fill={colors.white} />
      <path d="M42 78 L50 96 L58 78" fill="#E5E7EB" />
      <circle cx="41" cy="44" r="4" fill={ink} stroke="none" />
      <circle cx="59" cy="44" r="4" fill={ink} stroke="none" />
      <ellipse cx="50" cy="64" rx="9" ry="6" fill="#FDA4AF" />
    </g>
  </svg>
);

// A red car from the side, drawn on a 100×100 viewBox.
export const Car = ({ size }: { size: number }) => (
  <svg viewBox="0 0 100 100" width={size} height={size}>
    <g stroke={ink} strokeWidth="5" strokeLinejoin="round">
      <path d="M8 66 L8 52 Q10 44 22 42 L32 28 Q36 24 44 24 L64 24 Q70 24 74 30 L82 42 Q92 44 93 54 L93 66 Z" fill="#EF4444" />
      <path d="M36 30 L46 30 L46 42 L28 42 Z M52 30 L64 30 Q67 30 69 33 L75 42 L52 42 Z" fill="#7DD3FC" />
      <circle cx="27" cy="68" r="11" fill={ink} />
      <circle cx="74" cy="68" r="11" fill={ink} />
      <circle cx="27" cy="68" r="4" fill={colors.muted} stroke="none" />
      <circle cx="74" cy="68" r="4" fill={colors.muted} stroke="none" />
    </g>
  </svg>
);

// The prizes and the rule: a car and two goats pop in, then a banner says
// what opening the right door wins.
export const Prizes = ({ shot, durationInFrames, unit, cue }: Props<"prizes">) => {
  const items = [
    { at: shot.car_at, car: true },
    { at: shot.goats_at, car: false },
    { at: shot.goats_at, car: false },
  ];
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 46 * unit }}>
      <div style={{ display: "flex", gap: 30 * unit, alignItems: "flex-end" }}>
        {items.map((it, i) => (
          <Prize key={i} delay={(cue(it.at) ?? Math.round(durationInFrames * 0.1)) + (i === 2 ? 6 : 0)} unit={unit} car={it.car} label={it.car ? shot.car_label : shot.goat_label} />
        ))}
      </div>
      {shot.rule && <Rule text={shot.rule} delay={cue(shot.rule_at) ?? Math.round(durationInFrames * 0.6)} unit={unit} />}
      <Sfx name="pop" delay={cue(shot.car_at) ?? Math.round(durationInFrames * 0.1)} volume={0.4} />
      <Sfx name="boing" delay={cue(shot.goats_at) ?? Math.round(durationInFrames * 0.1)} volume={0.3} />
      {shot.rule && <Sfx name="ding" delay={cue(shot.rule_at) ?? Math.round(durationInFrames * 0.6)} volume={0.35} />}
    </div>
  );
};

const Prize = ({ delay, unit, car, label }: { delay: number; unit: number; car: boolean; label: string }) => {
  const pop = usePop(delay);
  return (
    <div style={{ ...pop, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 * unit }}>
      <div style={{ ...box(unit), background: car ? colors.main : colors.white, padding: 14 * unit, display: "flex" }}>
        {car ? <Car size={240 * unit} /> : <Goat size={170 * unit} />}
      </div>
      <div style={{ fontSize: 38 * unit, fontWeight: 900 }}>{label}</div>
    </div>
  );
};

const Rule = ({ text, delay, unit }: { text: string; delay: number; unit: number }) => {
  const pop = usePop(delay);
  return (
    <div style={{ ...pop, ...box(unit), background: colors.orange, padding: `${14 * unit}px ${30 * unit}px`, fontSize: 52 * unit, fontWeight: 900, textAlign: "center", transform: `${pop.transform} rotate(-2deg)` }}>
      {text}
    </div>
  );
};

export const Doors = ({ shot, durationInFrames, unit, cue }: Props<"doors">) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (phrase: string | undefined, share: number) =>
    phrase === undefined ? undefined : (cue(phrase) ?? Math.round(durationInFrames * share));
  const pickAt = shot.pick_at === undefined ? 0 : at(shot.pick_at, 0.2)!;
  const openAt = at(shot.open_at, 0.45);
  const switchAt = at(shot.switch_at, 0.7);
  const oddsAt = at(shot.odds_at, 0.3);
  const slideAt = at(shot.odds_slide_at, 0.8);

  const n = shot.count;
  const grid = n > 6;
  const opened = new Set(shot.keep === undefined ? shot.open : Array.from({ length: n }, (_, i) => i + 1).filter((d) => d !== shot.pick && d !== shot.keep));
  // The door left shut besides the pick, where the odds slide to.
  const shut = shot.keep ?? shot.switch_to ?? Array.from({ length: n }, (_, i) => i + 1).find((d) => d !== shot.pick && !opened.has(d));

  const enter = usePop(0);
  const pick = spring({ frame: frame - pickAt, fps, config: { damping: 10, stiffness: 170 } });
  const offer = switchAt === undefined ? 0 : spring({ frame: frame - switchAt, fps, config: { damping: 11, stiffness: 150 } });
  const odds = oddsAt === undefined ? 0 : spring({ frame: frame - oddsAt, fps, config: { damping: 12, stiffness: 150 } });
  const slide = slideAt === undefined ? 0 : spring({ frame: frame - slideAt, fps, config: { damping: 14, stiffness: 110 } });
  const pulse = 1 + Math.sin(frame * 0.35) * 0.04;
  // Doors open one after another, a wave over about a second when there are many.
  const order = [...opened].sort((a, b) => a - b);
  const openP = (d: number) => {
    if (openAt === undefined || !opened.has(d)) return 0;
    const delay = grid ? (order.indexOf(d) / Math.max(order.length, 1)) * 30 : order.indexOf(d) * 8;
    return interpolate(frame - openAt - delay, [0, 10], [0, 1], clamp);
  };

  // Sizes: a row of big doors, or a 10-wide grid of small ones.
  const cols = grid ? 10 : n;
  const w = (grid ? 56 : 200) * unit;
  const h = (grid ? 46 : 280) * unit;
  const gap = (grid ? 8 : 40) * unit;
  const left = (d: number) => ((d - 1) % cols) * (w + gap);
  const top = (d: number) => Math.floor((d - 1) / cols) * (h + gap);
  const rows = Math.ceil(n / cols);
  const width = cols * w + (cols - 1) * gap;
  const height = rows * h + (rows - 1) * gap;
  const lift = (grid ? 70 : 100) * unit; // room above the doors for tags and odds

  const tag = (text: string, background: string, p: number, style: CSSProperties) => (
    <div
      style={{
        position: "absolute",
        ...box(unit, 6),
        borderRadius: 14 * unit,
        background,
        padding: `${4 * unit}px ${16 * unit}px`,
        fontSize: (grid ? 30 : 40) * unit,
        fontWeight: 900,
        whiteSpace: "nowrap",
        opacity: Math.min(1, p * 2),
        transform: `translateX(-50%) scale(${0.5 + 0.5 * p})`,
        ...style,
      }}
    >
      {text}
    </div>
  );

  // The "2/3" bracket: over every door but the pick, then over the shut one.
  const others = Array.from({ length: n }, (_, i) => i + 1).filter((d) => d !== shot.pick);
  const span = others.length ? [Math.min(...others.map(left)), Math.max(...others.map(left)) + w] : [0, 0];
  const target = shut === undefined ? span : [left(shut), left(shut) + w];
  const from = interpolate(slide, [0, 1], [span[0]!, target[0]!]);
  const to = interpolate(slide, [0, 1], [span[1]!, target[1]!]);

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 30 * unit }}>
      <div style={{ ...enter, position: "relative", width, height: height + lift }}>
        {Array.from({ length: n }, (_, i) => i + 1).map((d) => {
          const p = openP(d);
          const picked = d === shot.pick;
          const offered = d === shot.switch_to && offer > 0;
          const ring = picked ? pick : offered ? offer : 0;
          return (
            <div key={d} style={{ position: "absolute", left: left(d), top: lift + top(d), width: w, height: h }}>
              {/* behind the door: a goat */}
              <div style={{ position: "absolute", inset: 0, ...box(unit, grid ? 3 : 8), borderRadius: (grid ? 8 : 18) * unit, background: "#FEF3C7", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                {p > 0 && <Goat size={(grid ? 40 : 150) * unit} />}
              </div>
              {/* the door, swinging open on its left hinge */}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  ...box(unit, 0),
                  borderWidth: (grid ? 3 : 6) * unit,
                  borderRadius: (grid ? 8 : 18) * unit,
                  background: `linear-gradient(90deg, ${door}, ${p > 0.5 ? doorDark : door})`,
                  transformOrigin: "0% 50%",
                  transform: `perspective(${1200 * unit}px) rotateY(${-80 * p}deg)`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: colors.white,
                  fontSize: (grid ? 22 : 110) * unit,
                  fontWeight: 900,
                  WebkitTextStroke: grid ? undefined : `${4 * unit}px ${ink}`,
                }}
              >
                {(!grid || picked || d === shut) && d}
                {!grid && <div style={{ position: "absolute", right: 22 * unit, top: "52%", width: 22 * unit, height: 22 * unit, borderRadius: "50%", background: colors.main, border: `${4 * unit}px solid ${ink}` }} />}
              </div>
              {ring > 0 && (
                <div
                  style={{
                    position: "absolute",
                    inset: -(grid ? 6 : 12) * unit,
                    border: `${(grid ? 6 : 10) * unit}px solid ${picked ? colors.main : colors.orange}`,
                    borderRadius: (grid ? 12 : 26) * unit,
                    opacity: Math.min(1, ring * 2),
                    transform: `scale(${(0.8 + 0.2 * ring) * (offered ? pulse : 1)})`,
                  }}
                />
              )}
            </div>
          );
        })}

        {/* the player's pick, and the switch on offer */}
        {odds === 0 && tag("BẠN CHỌN", colors.main, pick, { left: left(shot.pick) + w / 2, top: 0 })}
        {shot.switch_to !== undefined && offer > 0 && !grid &&
          (() => {
            const x1 = left(shot.pick) + w * 0.75;
            const x2 = left(shot.switch_to) + w * 0.25;
            const y = lift - 6 * unit;
            return (
              <svg style={{ position: "absolute", left: 0, top: 0, width, height: lift, overflow: "visible", opacity: Math.min(1, offer * 2) }}>
                <path d={`M${x1} ${y} Q${(x1 + x2) / 2} ${y - 120 * unit * offer} ${x2} ${y}`} fill="none" stroke={colors.orange} strokeWidth={12 * unit} strokeLinecap="round" strokeDasharray={`${30 * unit} ${18 * unit}`} />
                <path d={`M${x2 - 30 * unit} ${y - 22 * unit} L${x2} ${y} L${x2 + 8 * unit} ${y - 34 * unit}`} fill="none" stroke={colors.orange} strokeWidth={12 * unit} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            );
          })()}
        {shot.switch_to !== undefined && tag("ĐỔI?", colors.orange, offer, { left: left(shot.switch_to) + w / 2, top: 0 })}

        {/* the odds */}
        {odds > 0 && (
          <>
            {tag("1/3", colors.white, odds, { left: left(shot.pick) + w / 2, top: 0 })}
            <div
              style={{
                position: "absolute",
                left: from,
                width: to - from,
                top: 46 * unit,
                height: 30 * unit,
                borderTop: `${8 * unit}px solid ${ink}`,
                borderLeft: `${8 * unit}px solid ${ink}`,
                borderRight: `${8 * unit}px solid ${ink}`,
                borderRadius: `${10 * unit}px ${10 * unit}px 0 0`,
                opacity: Math.min(1, odds * 2),
              }}
            />
            {tag("2/3", colors.main, odds * (slide > 0 ? pulse : 1), { left: (from + to) / 2, top: 0 })}
          </>
        )}
      </div>

      {!grid && (shot.player || shot.host) && (
        <div style={{ ...enter, display: "flex", justifyContent: "space-between", width }}>
          {[
            { who: shot.player, label: "Bạn" },
            { who: shot.host, label: "MC" },
          ].map((c, i) =>
            c.who ? (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 14 * unit, flexDirection: i ? "row-reverse" : "row" }}>
                <Avatar character={c.who} size={110 * unit} unit={unit} />
                <div style={{ ...box(unit, 5), borderRadius: 12 * unit, background: colors.white, padding: `${2 * unit}px ${14 * unit}px`, fontSize: 34 * unit, fontWeight: 900 }}>{c.label}</div>
              </div>
            ) : (
              <div key={i} />
            ),
          )}
        </div>
      )}

      {shot.pick_at !== undefined && <Sfx name="pop" delay={pickAt} volume={0.4} />}
      {openAt !== undefined && <Sfx name={grid ? "whoosh" : "thud"} delay={openAt} volume={0.45} />}
      {switchAt !== undefined && <Sfx name="whoosh" delay={switchAt} volume={0.35} />}
      {oddsAt !== undefined && <Sfx name="pop" delay={oddsAt} volume={0.35} />}
      {slideAt !== undefined && <Sfx name="whoosh" delay={slideAt} volume={0.35} />}
    </div>
  );
};
