// A scanner gate per lane (schema.ts "gate"): what "99 % accurate" means,
// acted out. Each lane is a crowd queueing above an arch, four abreast; from
// its start_at to its end_at the crowd walks through, row after row. Whoever
// the machine flags lights up red, the arch's lamp flashes, and they are pulled
// aside into a "báo đỏ" pile; the rest walk on and away. The badge under each
// lane counts flagged / passed so far ("99/100").
import { interpolate, useCurrentFrame } from "remotion";
import { Avatar } from "../Characters";
import { box, colors } from "../theme";
import { type Props, Sfx, usePop } from "./Shot";

const ink = colors.ink;
const red = "#EF4444";
const green = "#22C55E";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SKIN = ["#FCD9B8", "#F5C9A0", "#E8B48A", "#FFE0C2"];
const BODY = [colors.sky, colors.orange, "#A7F3D0", "#FBCFE8", "#C4B5FD", colors.white];
const ABREAST = 4;
const GATE_Y = 128;
const ROW = 13; // spacing between rows in the queue
const COLS = [32, 50, 68, 86];

type Lane = Props<"gate">["shot"]["lanes"][number];

// Spread `flagged` of `count` evenly through the crowd (offset so the odd one
// out is not first or last).
const isFlagged = (lane: Lane, i: number) => {
  const j = (i + Math.round(lane.count * 0.37)) % lane.count;
  return Math.floor(((j + 1) * lane.flagged) / lane.count) > Math.floor((j * lane.flagged) / lane.count);
};

export const Gate = ({ shot, durationInFrames, unit, cue }: Props<"gate">) => (
  <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "space-around" }}>
    {shot.lanes.map((lane, i) => {
      const start = cue(lane.start_at) ?? Math.round(durationInFrames * (0.1 + 0.4 * i));
      const end = Math.max(start + 20, cue(lane.end_at) ?? start + Math.round(durationInFrames * 0.3));
      return <LaneView key={i} lane={lane} index={i} start={start} end={end} unit={unit} />;
    })}
  </div>
);

const LaneView = ({ lane, index, start, end, unit }: { lane: Lane; index: number; start: number; end: number; unit: number }) => {
  const frame = useCurrentFrame();
  const style = usePop(index * 8);
  const rows = Math.ceil(lane.count / ABREAST);
  const rowStep = (end - start) / rows; // frames per row through the gate
  const passed = Math.max(0, (frame - start) / rowStep); // rows through so far
  const thief = lane.kind === "thief";
  const flaggedOrder = new Map<number, number>();
  for (let i = 0; i < lane.count; i++) if (isFlagged(lane, i)) flaggedOrder.set(i, flaggedOrder.size);
  const pileCols = 10;
  const pileCell = 7.2;
  const pileSlot = (j: number) => [124 + (j % pileCols) * pileCell, 236 - Math.floor(j / pileCols) * pileCell] as const;

  let throughCount = 0;
  let flaggedCount = 0;
  let lastFlag = -1e9;
  const people = [];
  for (let i = 0; i < lane.count; i++) {
    const row = Math.floor(i / ABREAST);
    const col = i % ABREAST;
    const d = row + 0.5 - passed; // rows still to go before the arch
    const bob = Math.sin(frame * 0.3 + i * 1.9) * 1.1;
    const sway = Math.sin(frame * 0.12 + i) * 0.8;
    const flagged = flaggedOrder.has(i);
    let x = COLS[col]! + (row % 2 ? 4 : 0) + sway;
    let y: number;
    let opacity = 1;
    let lit = false;
    let scale = 1;
    if (d > 0) {
      y = GATE_Y - 8 - d * ROW;
      if (y < -8) continue;
    } else {
      const since = -d * rowStep; // frames since passing the arch
      throughCount++;
      if (flagged) {
        flaggedCount++;
        lastFlag = Math.max(lastFlag, frame - since);
        lit = true;
        const [px, py] = pileSlot(flaggedOrder.get(i)!);
        const t = interpolate(since, [2, 12], [0, 1], { ...clamp, easing: (v) => 1 - (1 - v) ** 3 });
        x = x + (px - x) * t;
        y = GATE_Y + 14 + (py - GATE_Y - 14) * t - Math.sin(t * Math.PI) * 16;
        scale = 1 - (lane.flagged > 10 ? 0.4 : 0.1) * t;
      } else {
        y = GATE_Y + 14 + since * (ROW / Math.max(rowStep, 0.5)) * 0.9;
        opacity = interpolate(y, [215, 250], [1, 0], clamp);
        if (opacity <= 0) continue;
      }
    }
    people.push(
      <g key={i} transform={`translate(${x} ${y + (lit ? 0 : bob)}) scale(${scale})`} opacity={opacity}>
        {lit && <circle r={6.5} fill={red} opacity={0.45} />}
        <path d="M-4.4 6 L-4.4 3.6 Q-4.4 1 0 1 Q4.4 1 4.4 3.6 L4.4 6 Z" fill={thief ? "#374151" : BODY[(i * 5) % BODY.length]} stroke={ink} strokeWidth={0.9} />
        <circle cy={-2.4} r={3} fill={SKIN[i % SKIN.length]} stroke={ink} strokeWidth={0.9} />
        {thief && <rect x={-3.2} y={-3.4} width={6.4} height={1.9} rx={0.8} fill={ink} />}
      </g>,
    );
  }
  const alarm = frame - lastFlag < 5;
  const lampOn = alarm && Math.floor(frame / 2) % 2 === 0;
  const running = frame >= start && frame <= end + rowStep;
  const badgeIn = interpolate(frame, [start - 6, start + 4], [0, 1], clamp);
  const done = frame > end + 14;
  return (
    <div style={{ ...style, width: "48%", display: "flex", flexDirection: "column", alignItems: "center", gap: 10 * unit, marginTop: 40 * unit }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 * unit }}>
        {lane.character && (
          <div style={{ ...box(unit, 5), background: index ? colors.sky : colors.orange, padding: 5 * unit, borderRadius: 18 * unit }}>
            <Avatar character={lane.character} size={64 * unit} unit={unit} />
          </div>
        )}
        <div style={{ fontSize: 36 * unit, fontWeight: 900, whiteSpace: "nowrap" }}>{lane.label}</div>
      </div>
      <svg viewBox="0 0 200 252" width={320 * unit} height={(320 * unit * 252) / 200} style={{ overflow: "visible" }}>
        <rect x={2} y={2} width={196} height={248} rx={10} fill="#EFE7D2" stroke={ink} strokeWidth={3} />
        {/* the floor: a path through the arch, and the pile on the right */}
        <rect x={18} y={4} width={84} height={244} fill="#E2D6B8" />
        <rect x={116} y={150} width={78} height={94} rx={6} fill={colors.white} stroke={ink} strokeWidth={2} strokeDasharray="5 4" />
        <rect x={120} y={140} width={58} height={13} rx={3} fill={red} stroke={ink} strokeWidth={1.4} />
        <text x={149} y={150} textAnchor="middle" fontSize={8.5} fontWeight={900} fill={colors.white}>BÁO ĐỎ</text>
        {people}
        {/* the scanner arch, its lamp red while it flags someone */}
        <g stroke={ink} strokeWidth={2.4} strokeLinejoin="round">
          <rect x={12} y={GATE_Y - 4} width={10} height={30} fill={colors.muted} />
          <rect x={98} y={GATE_Y - 4} width={10} height={30} fill={colors.muted} />
          <rect x={10} y={GATE_Y - 14} width={100} height={12} rx={4} fill={alarm ? red : colors.white} />
          <circle cx={60} cy={GATE_Y - 20} r={6} fill={lampOn ? red : running && !alarm ? green : "#D1D5DB"} />
        </g>
        {lampOn && <circle cx={60} cy={GATE_Y - 20} r={14} fill={red} opacity={0.3} />}
        <rect x={22} y={GATE_Y - 2} width={76} height={2.5} fill={alarm ? red : colors.sky} opacity={running ? 0.9 : 0.4} />
      </svg>
      <div
        style={{
          ...box(unit, 7),
          background: done ? colors.main : colors.white,
          padding: `${4 * unit}px ${16 * unit}px`,
          whiteSpace: "nowrap",
          fontWeight: 900,
          opacity: badgeIn,
          transform: `scale(${0.7 + 0.3 * badgeIn + (done ? 0.06 * Math.max(0, 1 - (frame - end - 14) / 10) : 0)})`,
        }}
      >
        <span style={{ fontSize: 54 * unit, color: flaggedCount ? red : ink }}>{flaggedCount}</span>
        <span style={{ fontSize: 34 * unit }}>/{throughCount}</span>
        <span style={{ fontSize: 26 * unit }}> báo đỏ</span>
      </div>
      <Sfx name="whoosh" delay={start} volume={0.3} />
      <Sfx name="tick" delay={Math.round(end + 14)} volume={0.45} />
    </div>
  );
};
