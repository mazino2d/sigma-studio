// A crowd under a fraud alarm (schema.ts "suspects"): the base rate made
// visible. `people` tiny figures stand in a grid, bobbing in place. At
// thieves_at the real fraudsters put on black masks, a ring closing in on each;
// at scan_at a scanner beam sweeps across and the alarm flags them (a red glow,
// a blinking light); at alarms_at a second sweep flags `false_alarms` innocent
// people too (with the first sweep if they share a cue). With `you`, one
// innocent figure is yellow and tagged "BẠN", and is the first false alarm.
// At lineup_at every flagged figure flies out of the crowd into a tray under
// it, and a badge counts how many of them are real fraudsters ("1/11 ≈ 9%").
// `settled` starts with every step done, for a scene that continues the picture.
// A security camera on the crowd's corner swivels all the while, its lens red
// while the beam sweeps; `alert` drops a phone notification over the crowd.
import { interpolate, useCurrentFrame } from "remotion";
import { box, colors } from "../theme";
import { type Props, Sfx, usePop } from "./Shot";

const ink = colors.ink;
const red = "#EF4444";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const NEVER = 1e9;
const W = 400; // viewBox width
const TRAY_GAP = 14;
const TRAY_H = 72;
const SWEEP = 30; // frames for the beam to cross the crowd

const SKIN = ["#FCD9B8", "#F5C9A0", "#E8B48A", "#FFE0C2"];
const BODY = [colors.sky, colors.orange, "#A7F3D0", "#FBCFE8", "#C4B5FD", colors.white, "#BAE6FD", "#FDBA74"];

const random = (seed: number) => {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
};

// Overshooting ease (back-out) from 0 to 1 over `length` frames.
const pop = (frame: number, start: number, length = 12) => {
  const t = Math.min(1, Math.max(0, (frame - start) / length));
  const c = 1.7;
  return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2;
};

// Which figures are fraudsters and which innocents get flagged: seeded, so a
// scene continuing the picture finds them in the same places.
const cast = (people: number, cols: number, rows: number, thieves: number, falseAlarms: number, you: boolean) => {
  const youIndex = Math.min(people - 1, Math.round(rows * 0.42) * cols + Math.round(cols * 0.62));
  const r = random(people * 31 + 7);
  const taken = new Set<number>(you ? [youIndex] : []);
  const pick = () => {
    for (;;) {
      const i = Math.floor(r() * people);
      if (!taken.has(i)) {
        taken.add(i);
        return i;
      }
    }
  };
  const thiefList = Array.from({ length: Math.min(thieves, people - taken.size) }, pick);
  const falseList = you ? [youIndex] : [];
  while (falseList.length < falseAlarms && taken.size < people) falseList.push(pick());
  return { youIndex: you ? youIndex : -1, thieves: new Set(thiefList), falses: new Set(falseList) };
};

export const Suspects = ({ shot, unit, cue }: Props<"suspects">) => {
  const frame = useCurrentFrame();
  const settled = shot.settled;
  const at = (phrase?: string) => (settled ? -NEVER : phrase ? cue(phrase) ?? NEVER : NEVER);
  const thievesAt = at(shot.thieves_at);
  const scanAt = at(shot.scan_at);
  const alarmsAt = shot.alarms_at ? at(shot.alarms_at) : scanAt;
  const lineupAt = at(shot.lineup_at);
  const titleAt = shot.title_at ? cue(shot.title_at) ?? 0 : 0;
  const hasLineup = settled || shot.lineup_at !== undefined;

  const people = shot.people;
  const cols = Math.ceil(Math.sqrt(people * 1.6));
  const rows = Math.ceil(people / cols);
  const cell = W / cols;
  const s = cell / 10; // a figure is drawn on a 10-unit cell
  const gridH = rows * cell;
  const trayY = gridH + TRAY_GAP;
  const H = hasLineup ? trayY + TRAY_H : gridH;
  const lastCount = people - (rows - 1) * cols;

  const { youIndex, thieves, falses } = cast(people, cols, rows, shot.thieves, shot.false_alarms, shot.you);
  const flagged = Array.from({ length: people }, (_, i) => i).filter((i) => thieves.has(i) || falses.has(i));

  const home = (i: number) => {
    const row = Math.floor(i / cols);
    const col = i % cols;
    const shift = row === rows - 1 ? ((cols - lastCount) * cell) / 2 : 0;
    return [col * cell + cell / 2 + shift, row * cell + cell / 2] as const;
  };
  // The tray holds the line-up on the left and the badge on the right.
  const trayW = 296;
  const slot = Math.min(30, (trayW - 16) / Math.max(flagged.length, 1));
  const sLine = Math.min(2.6, (slot * 0.95) / 8);
  const slotX = (k: number) => trayW / 2 + (k - (flagged.length - 1) / 2) * slot;
  const slotY = trayY + TRAY_H / 2 + 8;

  // When the beam passes figure i (it lights up then).
  const flagAt = (i: number) => {
    if (!thieves.has(i) && !falses.has(i)) return NEVER;
    const start = thieves.has(i) ? scanAt : alarmsAt;
    return start + (home(i)[0] / W) * SWEEP;
  };
  const flightOrder = new Map(flagged.map((i, k) => [i, k]));
  const landed = lineupAt + flagged.length * 3 + 14;
  const badge = pop(frame, landed, 14);
  const counted = interpolate(frame, [landed, landed + 18], [0, 1], clamp);
  const realCount = flagged.filter((i) => thieves.has(i)).length;
  const pct = flagged.length ? Math.round((100 * realCount) / flagged.length) : 0;

  const centre = [W / 2, gridH / 2];
  const maxDist = Math.hypot(W / 2, gridH / 2);
  const whole = usePop(0);

  const figure = (i: number) => {
    const [hx, hy] = home(i);
    const k = flightOrder.get(i);
    const fly = k === undefined ? 0 : pop(frame, lineupAt + k * 3, 14);
    const x = hx + ((k === undefined ? hx : slotX(k)) - hx) * fly;
    const y = hy + ((k === undefined ? hy : slotY) - hy) * fly;
    const scale = s + (sLine - s) * Math.min(1, Math.max(0, fly));
    const enter = settled ? 1 : pop(frame, (Math.hypot(hx - centre[0]!, hy - centre[1]!) / maxDist) * 16, 12);
    const bob = Math.sin(frame * 0.16 + i * 2.3) * 0.35;
    const thief = thieves.has(i) && frame >= thievesAt;
    const mask = thieves.has(i) ? pop(frame, thievesAt, 10) : 0;
    const lit = frame >= flagAt(i);
    const isYou = i === youIndex;
    const blink = Math.sin(frame * 0.45 + i) > 0;
    const body = isYou ? colors.main : thief ? "#374151" : BODY[(i * 7 + (i >> 3)) % BODY.length]!;
    return (
      <g key={i} transform={`translate(${x} ${y + bob * scale}) scale(${scale * Math.max(0, enter)})`}>
        {lit && <circle r={Math.max(5.2, 8.5 / scale)} fill={red} opacity={0.4 + 0.2 * Math.sin(frame * 0.4 + i)} stroke={red} strokeWidth={0.6} />}
        <path d="M-3.4 4.4 L-3.4 2.8 Q-3.4 0.7 0 0.7 Q3.4 0.7 3.4 2.8 L3.4 4.4 Z" fill={body} stroke={ink} strokeWidth={0.7} strokeLinejoin="round" />
        <circle cy={-1.9} r={2.3} fill={SKIN[i % SKIN.length]} stroke={ink} strokeWidth={0.7} />
        {mask > 0 && (
          <g transform={`translate(0 -2.2) scale(${mask})`}>
            <rect x={-2.5} y={-0.75} width={5} height={1.5} rx={0.6} fill={ink} />
            <circle cx={-1} r={0.4} fill={colors.white} />
            <circle cx={1} r={0.4} fill={colors.white} />
          </g>
        )}
        {lit && <circle cy={-5.4} r={0.9} fill={blink ? red : colors.white} stroke={ink} strokeWidth={0.4} />}
      </g>
    );
  };

  // A ring closing in on each fraudster as the masks go on, then staying.
  const rings = [...thieves].map((i) => {
    const [hx, hy] = home(i);
    const k = flightOrder.get(i);
    const fly = k === undefined ? 0 : Math.min(1, pop(frame, lineupAt + k * 3, 14));
    if (frame < thievesAt || fly >= 1) return null;
    const t = interpolate(frame, [thievesAt, thievesAt + 16], [0, 1], clamp);
    const r = interpolate(t, [0, 1], [60, Math.max(cell * 0.6, 10)]) + (t >= 1 ? Math.sin(frame * 0.3) * cell * 0.08 : 0);
    return <circle key={`ring${i}`} cx={hx} cy={hy} r={r} fill="none" stroke={red} strokeWidth={Math.max(1.4, cell * 0.14)} opacity={(1 - fly) * (0.4 + 0.6 * t)} />;
  });

  const beam = (start: number) => {
    if (frame < start || frame > start + SWEEP + 4) return null;
    const x = interpolate(frame, [start, start + SWEEP], [-10, W + 10], clamp);
    return (
      <g key={`beam${start}`}>
        <rect x={x - 14} y={-4} width={14} height={gridH + 8} fill={red} opacity={0.18} />
        <rect x={x - 1.2} y={-4} width={2.4} height={gridH + 8} fill={red} opacity={0.85} />
      </g>
    );
  };

  const you = youIndex >= 0 ? (() => {
    const [hx, hy] = home(youIndex);
    const k = flightOrder.get(youIndex);
    const fly = k === undefined ? 0 : pop(frame, lineupAt + k * 3, 14);
    const x = hx + ((k === undefined ? hx : slotX(k)) - hx) * fly;
    const y = hy + ((k === undefined ? hy : slotY) - hy) * fly;
    const scale = s + (sLine - s) * Math.min(1, Math.max(0, fly));
    const tagY = y - 7.4 * scale - 7 - 2 * (1 - Math.min(1, fly)) - Math.abs(Math.sin(frame * 0.12)) * 2;
    const tagIn = (settled ? 1 : pop(frame, 18, 12)) * (cell < 20 && fly < 0.5 ? 1.35 : 1);
    return (
      <g transform={`translate(${x} ${tagY}) scale(${Math.max(0, tagIn)})`}>
        <path d="M-3 4.5 L0 8.5 L3 4.5 Z" fill={colors.main} stroke={ink} strokeWidth={1.2} strokeLinejoin="round" />
        <rect x={-15} y={-8} width={30} height={13} rx={3} fill={colors.main} stroke={ink} strokeWidth={1.4} />
        <text y={2.2} textAnchor="middle" fontSize={9} fontWeight={900} fill={ink}>BẠN</text>
      </g>
    );
  })() : null;

  const trayIn = settled ? 1 : pop(frame, lineupAt - 4, 10);
  const svgWidth = (shot.title && hasLineup ? 600 : 680) * unit;
  return (
    <div
      style={{
        ...(settled ? {} : whole),
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 18 * unit,
      }}
    >
      {shot.title && (
        <div
          style={{
            ...box(unit, 8),
            background: colors.white,
            padding: `${6 * unit}px ${22 * unit}px`,
            fontSize: 34 * unit,
            fontWeight: 900,
            whiteSpace: "nowrap",
            opacity: Math.min(1, Math.max(0, pop(frame, titleAt, 12))),
            transform: `scale(${0.6 + 0.4 * Math.max(0, pop(frame, titleAt, 12))})`,
          }}
        >
          {shot.title}
        </div>
      )}
      <svg viewBox={`-8 -8 ${W + 16} ${H + 16}`} width={svgWidth} height={(svgWidth * (H + 16)) / (W + 16)} style={{ overflow: "visible" }}>
        <rect x={-6} y={-6} width={W + 12} height={gridH + 12} rx={8} fill="#EFE7D2" stroke={ink} strokeWidth={2.5} />
        {hasLineup && trayIn > 0 && (
          <g opacity={Math.min(1, trayIn)} transform={`translate(0 ${(1 - Math.min(1, trayIn)) * 20})`}>
            <rect x={3} y={trayY + 3} width={trayW} height={TRAY_H} rx={8} fill={ink} />
            <rect x={0} y={trayY} width={trayW} height={TRAY_H} rx={8} fill={colors.white} stroke={ink} strokeWidth={2.5} />
            <rect x={8} y={trayY - 6} width={70} height={13} rx={3} fill={red} stroke={ink} strokeWidth={1.4} />
            <text x={43} y={trayY + 3.6} textAnchor="middle" fontSize={8.5} fontWeight={900} fill={colors.white}>BỊ BÁO ĐỎ</text>
          </g>
        )}
        {rings}
        {Array.from({ length: people }, (_, i) => i)
          .filter((i) => !flightOrder.has(i))
          .map(figure)}
        {beam(scanAt)}
        {alarmsAt !== scanAt && beam(alarmsAt)}
        {flagged.map(figure)}
        {you}
        {(() => {
          // The machine: a security camera on the corner, swivelling.
          const sweeping = [scanAt, alarmsAt].some((t) => frame >= t && frame <= t + SWEEP);
          const angle = sweeping ? interpolate(frame, [Math.min(scanAt, alarmsAt) , Math.min(scanAt, alarmsAt) + SWEEP], [70, 5], clamp) : 32 + 18 * Math.sin(frame * 0.06);
          const blink = sweeping ? Math.floor(frame / 3) % 2 === 0 : Math.floor(frame / 20) % 3 === 0;
          return (
            <g transform={`translate(${W + 2} -8) scale(1.5)`} stroke={ink} strokeWidth={1.6} strokeLinejoin="round">
              <rect x={-2} y={-16} width={4} height={14} fill={colors.muted} />
              <rect x={-4} y={-4} width={12} height={8} rx={2} fill={colors.muted} />
              <g transform={`rotate(${180 - angle})`}>
                <rect x={0} y={-7} width={30} height={14} rx={4} fill={colors.white} />
                <rect x={26} y={-5.5} width={8} height={11} rx={2} fill={ink} />
                <circle cx={34} cy={0} r={3.2} fill={blink ? red : "#374151"} />
              </g>
            </g>
          );
        })()}
        {hasLineup && badge > 0 && (
          <g transform={`translate(${trayW + 8 + 46} ${trayY + TRAY_H / 2}) scale(${badge})`}>
            <rect x={-43} y={-33} width={92} height={72} rx={8} fill={ink} />
            <rect x={-46} y={-36} width={92} height={72} rx={8} fill={colors.main} stroke={ink} strokeWidth={2.5} />
            <text y={-4} textAnchor="middle" fontSize={26} fontWeight={900} fill={ink}>
              {Math.round(realCount * counted)}/{flagged.length}
            </text>
            <text y={24} textAnchor="middle" fontSize={17} fontWeight={900} fill={ink}>≈ {Math.round(pct * counted)}%</text>
          </g>
        )}
      </svg>
      {shot.alert && (() => {
        const t = cue(shot.alert.at) ?? 0;
        const away = interpolate(frame, [t + 60, t + 72], [0, 1], clamp);
        const p = pop(frame, t, 12);
        if (frame < t || away >= 1) return null;
        const shake = frame - t < 18 ? Math.sin((frame - t) * 2.2) * 10 * unit * (1 - (frame - t) / 18) : 0;
        return (
          <div
            style={{
              ...box(unit, 10),
              position: "absolute",
              top: "34%",
              left: "50%",
              background: colors.white,
              display: "flex",
              alignItems: "center",
              gap: 18 * unit,
              padding: `${16 * unit}px ${26 * unit}px`,
              transform: `translate(calc(-50% + ${shake}px), ${(1 - p) * -200 * unit - away * 260 * unit}px) scale(${0.7 + 0.3 * p})`,
              opacity: Math.min(1, p * 2) * (1 - away),
              whiteSpace: "nowrap",
            }}
          >
            <svg viewBox="0 0 40 48" width={58 * unit} height={70 * unit}>
              <path d="M10 22 V14 Q10 4 20 4 Q30 4 30 14 V22" fill="none" stroke={ink} strokeWidth={5} />
              <rect x={4} y={20} width={32} height={25} rx={5} fill={red} stroke={ink} strokeWidth={3.5} />
              <circle cx={20} cy={31} r={3.5} fill={colors.white} />
            </svg>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 42 * unit, fontWeight: 900, color: red }}>{shot.alert.text}</div>
              {shot.alert.sub && <div style={{ fontSize: 28 * unit, fontWeight: 800 }}>{shot.alert.sub}</div>}
            </div>
          </div>
        );
      })()}
      {shot.alert && <Sfx name="thud" delay={cue(shot.alert.at) ?? 0} volume={0.4} />}
      {!settled && thieves.size > 0 && <Sfx name="stamp" delay={thievesAt} volume={0.35} />}
      {!settled && <Sfx name="whoosh" delay={scanAt} volume={0.35} />}
      {!settled && alarmsAt !== scanAt && <Sfx name="whoosh" delay={alarmsAt} volume={0.35} />}
      {!settled && hasLineup && <Sfx name="pop" delay={lineupAt} volume={0.4} />}
      {!settled && hasLineup && <Sfx name="tick" delay={landed + 18} volume={0.45} />}
    </div>
  );
};
