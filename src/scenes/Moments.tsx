// Shots for the big moments of a story: a character shouting (with a bang or
// a "no" stamp), and a question with a countdown for the viewer (schema.ts).
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Avatar } from "../Characters";
import { Mascot } from "../Mascot";
import { IconTile } from "../Icons";
import { box, colors } from "../theme";
import { type Props, Sfx, usePop } from "./Shot";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// A character and a big speech bubble; it can slam (the shot shakes, a burst
// says "RẦM!") and ban (a red "no" sign stamps over the picture).
export const Shout = ({ shot, durationInFrames, unit, cue }: Props<"shout">) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const slamAt = shot.slam_at === undefined ? undefined : (cue(shot.slam_at) ?? Math.round(durationInFrames * 0.4));
  const banAt = shot.ban_at === undefined ? undefined : (cue(shot.ban_at) ?? Math.round(durationInFrames * 0.4));
  const who = usePop(0, "right");
  const bubble = spring({ frame: frame - 6, fps, config: { damping: 9, stiffness: 170 } });
  const picture = usePop(10);

  // The slam: a sharp shake that dies out, and a burst.
  const since = slamAt === undefined ? -1 : frame - slamAt;
  const fade = since >= 0 ? Math.max(0, 1 - since / 14) : 0;
  const shake = since >= 0 ? { x: Math.sin(since * 2.7) * 26 * fade * unit, y: Math.cos(since * 3.1) * 16 * fade * unit } : { x: 0, y: 0 };
  const burst = since >= 0 ? spring({ frame: since, fps, config: { damping: 7, stiffness: 260 } }) : 0;
  const ban = banAt === undefined ? 0 : spring({ frame: frame - banAt, fps, config: { damping: 8, stiffness: 230 } });

  return (
    <div style={{ position: "absolute", inset: 0, transform: `translate(${shake.x}px, ${shake.y}px)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 34 * unit }}>
      {shot.icon && (
        <div style={{ ...picture, position: "relative", ...box(unit), borderRadius: 30 * unit, display: "flex", overflow: "visible" }}>
          <IconTile icon={shot.icon} size={250 * unit} unit={0} delay={10} />
          {banAt !== undefined && (
            <svg viewBox="-60 -60 120 120" style={{ position: "absolute", inset: -30 * unit, width: `calc(100% + ${60 * unit}px)`, height: `calc(100% + ${60 * unit}px)`, transform: `scale(${2.2 - 1.2 * ban}) rotate(${(1 - ban) * -30}deg)`, opacity: Math.min(1, ban * 3) }}>
              <circle r="50" fill="none" stroke="#EF4444" strokeWidth="13" />
              <line x1="-35" y1="-35" x2="35" y2="35" stroke="#EF4444" strokeWidth="13" strokeLinecap="round" />
            </svg>
          )}
        </div>
      )}
      <div style={{ display: "flex", alignItems: "flex-end", gap: 24 * unit, width: "100%" }}>
        <div style={{ ...who, flex: "none", display: "flex", flexDirection: "column", alignItems: "center", gap: 8 * unit }}>
          <Avatar character={shot.character} size={190 * unit} unit={unit} />
          {shot.label && <div style={{ fontSize: 30 * unit, fontWeight: 800 }}>{shot.label}</div>}
        </div>
        <div
          style={{
            ...box(unit),
            position: "relative",
            flex: 1,
            background: colors.white,
            padding: `${26 * unit}px ${30 * unit}px`,
            fontSize: (shot.text.length > 18 ? 60 : 76) * unit,
            fontWeight: 900,
            lineHeight: 1.1,
            textAlign: "center",
            opacity: Math.min(1, bubble * 2),
            transform: `scale(${0.6 + 0.4 * bubble}) rotate(-2deg)`,
            transformOrigin: "0% 100%",
          }}
        >
          {/* the tail, towards the speaker */}
          <svg viewBox="0 0 40 40" style={{ position: "absolute", left: -34 * unit, bottom: 24 * unit, width: 44 * unit, height: 44 * unit }}>
            <path d="M40 4 L2 30 L40 30" fill={colors.white} stroke={colors.ink} strokeWidth="6" strokeLinejoin="round" />
            <rect x="34" y="2" width="10" height="34" fill={colors.white} />
          </svg>
          {shot.text}
        </div>
      </div>
      {slamAt !== undefined && since >= 0 && (
        <div
          style={{
            position: "absolute",
            right: 0,
            top: 0,
            transform: `scale(${burst}) rotate(-12deg)`,
            opacity: interpolate(since, [24, 34], [1, 0], clamp),
          }}
        >
          <svg viewBox="-100 -60 200 120" style={{ width: 300 * unit, height: 180 * unit, overflow: "visible" }}>
            <path
              d={Array.from({ length: 16 }, (_, i) => {
                const a = (i / 16) * Math.PI * 2;
                const r = i % 2 ? 58 : 92;
                return `${i ? "L" : "M"}${Math.cos(a) * r} ${Math.sin(a) * r * 0.62}`;
              }).join(" ") + " Z"}
              fill={colors.orange}
              stroke={colors.ink}
              strokeWidth="6"
              strokeLinejoin="round"
            />
            <text y="14" textAnchor="middle" fontSize="44" fontWeight="900" fill={colors.ink}>
              {shot.slam}
            </text>
          </svg>
        </div>
      )}
      <Sfx name="pop" delay={0} volume={0.35} />
      {slamAt !== undefined && <Sfx name="thud" delay={slamAt} volume={0.9} />}
      {banAt !== undefined && <Sfx name="stamp" delay={banAt} volume={0.8} />}
    </div>
  );
};

// A question, its answers, and a ring counting down to the end of the shot.
export const Countdown = ({ shot, durationInFrames, unit }: Props<"countdown">) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = shot.seconds * fps;
  const start = Math.max(8, durationInFrames - total);
  const left = Math.max(0, Math.ceil((durationInFrames - frame) / fps));
  const ring = interpolate(frame, [start, durationInFrames], [1, 0], clamp);
  const title = usePop(0);
  const tickFrames = Array.from({ length: shot.seconds }, (_, i) => start + i * fps);
  const beat = tickFrames.filter((f) => f <= frame).pop();
  const pulse = beat === undefined ? 1 : 1 + 0.12 * Math.max(0, 1 - (frame - beat) / 8);
  const r = 70;
  const c = 2 * Math.PI * r;
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 40 * unit }}>
      <div style={{ ...title, fontSize: 64 * unit, fontWeight: 900, textAlign: "center", lineHeight: 1.15 }}>{shot.question}</div>
      <div style={{ display: "flex", gap: 30 * unit }}>
        {shot.options.map((option, i) => {
          const pop = spring({ frame: frame - 6 - i * 6, fps, config: { damping: 9, stiffness: 190 } });
          return (
            <div
              key={i}
              style={{
                ...box(unit),
                background: [colors.sky, colors.orange, colors.main][i],
                padding: `${18 * unit}px ${44 * unit}px`,
                fontSize: 60 * unit,
                fontWeight: 900,
                transform: `scale(${pop}) rotate(${i % 2 ? 2 : -2}deg)`,
              }}
            >
              {option}
            </div>
          );
        })}
      </div>
      <svg viewBox="-90 -90 180 180" style={{ width: 230 * unit, height: 230 * unit, transform: `scale(${pulse})`, opacity: frame >= start - 6 ? 1 : 0 }}>
        <circle r={r} fill={colors.white} stroke={colors.ink} strokeWidth="10" />
        <circle r={r} fill="none" stroke={colors.orange} strokeWidth="16" strokeDasharray={`${c * ring} ${c}`} transform="rotate(-90)" strokeLinecap="round" />
        <text y="26" textAnchor="middle" fontSize="76" fontWeight="900" fill={colors.ink}>
          {Math.min(shot.seconds, left)}
        </text>
      </svg>
      {tickFrames.map((f) => (
        <Sfx key={f} name="tick" delay={f} volume={0.7} />
      ))}
    </div>
  );
};

// The channel's card and a follow button: a finger taps it, it turns into
// "followed" with a tick, and a few hearts float up.
export const Follow = ({ shot, durationInFrames, unit, cue }: Props<"follow">) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tapAt = cue(shot.tap_at) ?? Math.round(durationInFrames / 3);
  const card = usePop(0);
  const since = frame - tapAt;
  // The finger slides in, presses, lifts.
  const reach = interpolate(frame, [tapAt - 14, tapAt - 2], [0, 1], clamp);
  const press = since >= 0 ? Math.max(0, 1 - since / 6) : interpolate(frame, [tapAt - 4, tapAt], [0, 1], clamp);
  const leave = interpolate(since, [10, 22], [1, 0], clamp);
  const done = since >= 0;
  const flip = done ? spring({ frame: since, fps, config: { damping: 8, stiffness: 220 } }) : 0;
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ ...card, ...box(unit), background: colors.white, borderRadius: 40 * unit, padding: `${40 * unit}px ${50 * unit}px`, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 * unit, position: "relative" }}>
        <div style={{ width: 230 * unit, height: 230 * unit, borderRadius: "50%", background: colors.main, border: `${6 * unit}px solid ${colors.ink}`, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
          <div style={{ marginTop: 40 * unit }}>
            <Mascot size={150 * unit} mood="happy" limbs={false} />
          </div>
        </div>
        <div style={{ fontSize: 64 * unit, fontWeight: 900 }}>{shot.name}</div>
        <div style={{ fontSize: 36 * unit, fontWeight: 700, color: colors.muted }}>{shot.handle}</div>
        {shot.sub && <div style={{ fontSize: 38 * unit, fontWeight: 800, textAlign: "center", maxWidth: 620 * unit }}>{shot.sub}</div>}
        <div style={{ position: "relative", marginTop: 14 * unit }}>
          <div
            style={{
              ...box(unit, 10 * (1 - press)),
              background: done ? colors.white : colors.orange,
              fontSize: 56 * unit,
              fontWeight: 900,
              padding: `${16 * unit}px ${54 * unit}px`,
              transform: `translate(${10 * press * unit}px, ${10 * press * unit}px) scale(${done ? 0.9 + 0.1 * flip : 1})`,
              whiteSpace: "nowrap",
            }}
          >
            {done ? `✓ ${shot.done}` : `+ ${shot.button}`}
          </div>
          {/* the finger */}
          <div style={{ position: "absolute", right: -10 * unit, bottom: -95 * unit, fontSize: 120 * unit, opacity: reach * leave, transform: `translate(${(1 - reach) * 160 * unit}px, ${(1 - reach) * 160 * unit - press * 14 * unit}px) rotate(-20deg)` }}>
            👆
          </div>
          {/* hearts */}
          {done &&
            [0, 1, 2, 3].map((i) => {
              const t = since - i * 4;
              const rise = interpolate(t, [0, 30], [0, 1], clamp);
              return (
                <div key={i} style={{ position: "absolute", left: `${20 + i * 22}%`, top: -70 * unit, fontSize: 80 * unit, opacity: t < 0 ? 0 : 1 - rise * rise, transform: `translateY(${-rise * 260 * unit}px) rotate(${(i - 1.5) * 12}deg)`, color: "#EF4444" }}>
                  ♥
                </div>
              );
            })}
        </div>
      </div>
      <Sfx name="pop" delay={0} volume={0.35} />
      <Sfx name="pop" delay={tapAt} volume={0.7} />
    </div>
  );
};
