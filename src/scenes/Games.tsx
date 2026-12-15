// A computer playing Monty Hall over and over (schema.ts): a game counter
// racing to `total`, a mini row of three doors flipping game after game (the
// car, the first pick, who won), two tallies growing ("always keep", "always
// switch") and a progress bar. Slow for the first games so the viewer can
// follow, then faster and faster. The games are a fixed, seeded simulation
// in which keeping wins exactly `keep_wins` times.
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Avatar } from "../Characters";
import { box, colors } from "../theme";
import { Car, Goat } from "./Doors";
import { type Props, Sfx, usePop } from "./Shot";

const ink = colors.ink;
const green = "#22C55E";
const red = "#EF4444";
const SLOW = 8; // games shown one by one before the run speeds up
const SLOW_SHARE = 0.4; // of the run's time

type Game = { car: number; pick: number; keepWins: boolean };

const random = (seed: number) => {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
};

// `total` games in which keeping wins exactly `keepWins` times, the first
// SLOW mixing wins and losses so the slow part shows both.
const simulate = (total: number, keepWins: number): Game[] => {
  const r = random(42);
  const wins = Array.from({ length: total }, (_, i) => i < keepWins);
  for (let i = wins.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [wins[i], wins[j]] = [wins[j]!, wins[i]!];
  }
  // a readable start: lose, lose, win, lose, win, lose, lose, win
  const start = [false, false, true, false, true, false, false, true];
  for (let i = 0; i < Math.min(SLOW, total); i++) {
    const k = wins.findIndex((w, j) => j >= i && w === start[i]);
    if (k >= 0) [wins[i], wins[k]] = [wins[k]!, wins[i]!];
  }
  return wins.map((keepWins) => {
    const car = 1 + Math.floor(r() * 3);
    const pick = keepWins ? car : ([1, 2, 3].filter((d) => d !== car)[Math.floor(r() * 2)] ?? 1);
    return { car, pick, keepWins };
  });
};

export const Games = ({ shot, durationInFrames, unit, cue }: Props<"games">) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = cue(shot.start_at) ?? Math.round(durationInFrames * 0.1);
  const end = Math.max(start + 30, cue(shot.end_at) ?? Math.round(durationInFrames * 0.85));
  const games = simulate(shot.total, shot.keep_wins);

  // How many games are done: one by one, then accelerating to the total.
  const u = Math.min(1, Math.max(0, (frame - start) / (end - start)));
  const done =
    frame < start ? 0 : u < SLOW_SHARE ? Math.floor((SLOW * u) / SLOW_SHARE) : Math.min(shot.total, Math.floor(SLOW + (shot.total - SLOW) * ((u - SLOW_SHARE) / (1 - SLOW_SHARE)) ** 2));
  const keep = games.slice(0, done).filter((g) => g.keepWins).length;
  const swap = done - keep;
  const current = games[Math.min(Math.max(done - 1, 0), games.length - 1)]!;
  const running = frame >= start && done < shot.total;
  const finished = done >= shot.total;
  // Within a slow game: doors shut, the pick lights, then the car shows.
  const slowGame = u < SLOW_SHARE ? ((SLOW * u) / SLOW_SHARE) % 1 : 1;
  const reveal = done > 0 && (u >= SLOW_SHARE || slowGame > 0.15);

  const enter = usePop(0);
  const doubleAt = shot.double_at === undefined ? undefined : cue(shot.double_at);
  const stamp = doubleAt === undefined ? 0 : spring({ frame: frame - doubleAt, fps, config: { damping: 9, stiffness: 220 } });
  const blink = Math.floor(frame / 8) % 2 === 0;
  const max = shot.total;

  const ticks: number[] = [];
  for (let i = 0; i < SLOW; i++) ticks.push(start + Math.round(((i + 1) * SLOW_SHARE * (end - start)) / SLOW));
  for (let f = start + Math.round(SLOW_SHARE * (end - start)); f < end; f += 3) ticks.push(f);

  const bar = (label: string, who: (typeof shot)["keep"], value: number, color: string) => (
    <div style={{ display: "flex", alignItems: "center", gap: 16 * unit, width: "100%" }}>
      {who.character && <Avatar character={who.character} size={84 * unit} unit={unit} />}
      <div style={{ width: 190 * unit, fontSize: 36 * unit, fontWeight: 900, lineHeight: 1 }}>{label}</div>
      <div style={{ flex: 1, height: 64 * unit, ...box(unit, 6), borderRadius: 14 * unit, background: colors.white, overflow: "hidden", position: "relative" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${(value / max) * 100}%`, background: color }} />
      </div>
      <div style={{ width: 120 * unit, textAlign: "right", fontSize: 54 * unit, fontWeight: 900, fontVariantNumeric: "tabular-nums" }}>{value}</div>
    </div>
  );

  return (
    <div style={{ ...enter, position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 26 * unit, padding: `0 ${10 * unit}px` }}>
      {/* the machine's screen */}
      <div style={{ ...box(unit), background: ink, color: colors.white, width: "100%", padding: `${18 * unit}px ${26 * unit}px`, display: "flex", flexDirection: "column", gap: 16 * unit }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 34 * unit, fontWeight: 900 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 12 * unit }}>
            <span style={{ width: 22 * unit, height: 22 * unit, borderRadius: "50%", background: finished ? green : running && blink ? red : "#7F1D1D" }} />
            {finished ? "XONG!" : "MÁY ĐANG CHƠI"}
          </span>
          <span style={{ fontVariantNumeric: "tabular-nums", color: colors.main }}>
            Ván {Math.max(done, frame >= start ? 1 : 0)}/{shot.total}
          </span>
        </div>
        {/* this game: three doors, the pick, the car */}
        <div style={{ display: "flex", justifyContent: "center", gap: 22 * unit }}>
          {[1, 2, 3].map((d) => (
            <div
              key={d}
              style={{
                width: 130 * unit,
                height: 130 * unit,
                borderRadius: 14 * unit,
                border: `${6 * unit}px solid ${d === current.pick && done > 0 ? colors.main : "#4B5563"}`,
                background: reveal ? "#FEF3C7" : "#B45309",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {reveal && (d === current.car ? <Car size={110 * unit} /> : <Goat size={86 * unit} />)}
            </div>
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "center", gap: 30 * unit, fontSize: 32 * unit, fontWeight: 900, opacity: reveal ? 1 : 0.2 }}>
          <span style={{ color: current.keepWins ? green : red }}>GIỮ {current.keepWins ? "✓" : "✗"}</span>
          <span style={{ color: current.keepWins ? red : green }}>ĐỔI {current.keepWins ? "✗" : "✓"}</span>
        </div>
        {/* progress */}
        <div style={{ height: 16 * unit, borderRadius: 8 * unit, background: "#374151", overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${(done / shot.total) * 100}%`, background: colors.main }} />
        </div>
      </div>

      {/* the tallies, and the "×2" stamped over them */}
      <div style={{ position: "relative", width: "100%", display: "flex", flexDirection: "column", gap: 26 * unit }}>
        {bar(shot.keep.label, shot.keep, keep, colors.sky)}
        {bar(shot.switch.label, shot.switch, swap, colors.orange)}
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
            ×2 GẤP ĐÔI
          </div>
        )}
      </div>

      {ticks.filter((t) => t < end).map((t, i) => (
        <Sfx key={t} name="tick" delay={t} volume={i < SLOW ? 0.5 : 0.18} />
      ))}
      <Sfx name="ding" delay={end} volume={0.5} />
      {doubleAt !== undefined && <Sfx name="stamp" delay={doubleAt} volume={0.5} />}
    </div>
  );
};
