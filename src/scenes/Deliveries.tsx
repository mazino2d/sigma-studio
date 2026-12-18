// Two couriers' orders on little maps (schema.ts "deliveries"): a shop in the
// middle, near orders in the inner ring, far ones in the outer ring, a scooter
// riding round. The orders drop in as parcels, then turn green (on time) or
// red (late) at reveal_at; `focus` dims the ring the scene is not about, and
// the badge under each map gives that ring's on-time rate or the order counts.
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Avatar } from "../Characters";
import { box, colors } from "../theme";
import { type Props, Sfx, usePop } from "./Shot";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ink = colors.ink;
const green = "#4ADE80";
const red = "#F87171";
const tint = [colors.sky, colors.orange];
const golden = Math.PI * (3 - Math.sqrt(5));

type Group = { count: number; on_time: number };
type Courier = Props<"deliveries">["shot"]["couriers"][number];

// Points spread evenly over a ring (sunflower), so any count looks tidy.
const spread = (count: number, r0: number, r1: number, turn: number) =>
  Array.from({ length: count }, (_, i) => {
    const r = Math.sqrt(r0 * r0 + ((r1 * r1 - r0 * r0) * (i + 0.5)) / count);
    const a = i * golden + turn;
    return [100 + r * Math.cos(a), 100 + r * Math.sin(a)] as const;
  });

// Which orders were late: spread through the group, not bunched together.
const late = (group: Group, i: number) => {
  const n = group.count - group.on_time;
  return Math.floor(((i + 1) * n) / group.count) > Math.floor((i * n) / group.count);
};

const rate = (groups: Group[]) => {
  const count = groups.reduce((s, g) => s + g.count, 0);
  return count ? Math.round((100 * groups.reduce((s, g) => s + g.on_time, 0)) / count) : 0;
};

export const Deliveries = ({ shot, durationInFrames, unit, cue }: Props<"deliveries">) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const revealAt = cue(shot.reveal_at) ?? Math.round(durationInFrames * 0.35);
  const signAt = cue(shot.sign_at) ?? Math.round(durationInFrames * 0.6);
  const sign = spring({ frame: frame - signAt, fps, config: { damping: 8, stiffness: 140 } });
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "space-around" }}>
      {shot.couriers.map((courier, i) => (
        <Map key={i} courier={courier} index={i} focus={shot.focus} show={shot.show} revealAt={revealAt} unit={unit} />
      ))}
      {shot.sign && (
        <>
          <div
            style={{
              ...box(unit, 8),
              position: "absolute",
              left: "50%",
              top: "50%",
              width: 88 * unit,
              height: 88 * unit,
              borderRadius: "50%",
              background: colors.main,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 60 * unit,
              fontWeight: 900,
              opacity: Math.min(1, sign * 2),
              transform: `translate(-50%, calc(-50% + ${(1 - sign) * -260 * unit}px)) rotate(${(1 - sign) * -40}deg)`,
            }}
          >
            {shot.sign}
          </div>
          <Sfx name="pop" delay={signAt} volume={0.45} />
        </>
      )}
      <Sfx name="chime" delay={revealAt} volume={0.3} />
    </div>
  );
};

const Map = ({ courier, index, focus, show, revealAt, unit }: {
  courier: Courier; index: number; focus: "all" | "near" | "far"; show: "rate" | "count"; revealAt: number; unit: number;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const delay = index * 10;
  const style = usePop(delay);
  const size = 372 * unit;
  const near = spread(courier.near.count, 17, 44, index);
  const far = spread(courier.far.count, 58, 91, index + 1);
  const dim = (group: "near" | "far") => (focus === "all" || focus === group ? 1 : 0.18);
  // The parcels drop in one after another over about a second.
  const total = near.length + far.length;
  const dropped = (j: number) => spring({ frame: frame - delay - 8 - (j * 30) / Math.max(total, 1), fps, config: { damping: 12, stiffness: 220 } });
  // Each parcel turns green or red in a ripple from the shop outwards.
  const turned = (j: number) => interpolate(frame, [revealAt + (j * 24) / total, revealAt + (j * 24) / total + 5], [0, 1], clamp);
  const ride = frame * 0.045 + index * Math.PI;
  const scooter = [100 + 75 * Math.cos(ride), 100 + 75 * Math.sin(ride)];
  const badgeAt = revealAt + 26;
  const badge = spring({ frame: frame - badgeAt, fps, config: { damping: 10, stiffness: 160 } });
  const groups = focus === "near" ? [courier.near] : focus === "far" ? [courier.far] : [courier.near, courier.far];
  const counted = interpolate(frame, [badgeAt, badgeAt + 24], [0, 1], { ...clamp, easing: (t) => 1 - (1 - t) ** 3 });
  const dot = (p: readonly [number, number], j: number, group: Group, k: number, which: "near" | "far") => {
    const d = dropped(j);
    const c = turned(j);
    const fill = c < 0.5 ? colors.white : late(group, k) ? red : green;
    return (
      <rect
        key={`${which}${k}`}
        x={p[0] - 3.6}
        y={p[1] - 3.6}
        width={7.2}
        height={7.2}
        rx={1.6}
        fill={fill}
        stroke={ink}
        strokeWidth={1.3}
        opacity={dim(which) * Math.min(1, d * 2)}
        transform={`translate(0 ${(1 - d) * -18}) rotate(${(1 - d) * 60} ${p[0]} ${p[1]})`}
      />
    );
  };
  return (
    <div style={{ ...style, width: "48%", display: "flex", flexDirection: "column", alignItems: "center", gap: 14 * unit }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 * unit }}>
        <div style={{ ...box(unit, 6), background: tint[index], padding: 6 * unit, borderRadius: 22 * unit }}>
          {courier.character && <Avatar character={courier.character} size={84 * unit} unit={unit} />}
        </div>
        <div style={{ fontSize: 46 * unit, fontWeight: 900 }}>{courier.label}</div>
      </div>
      <svg viewBox="0 0 200 200" width={size} height={size} style={{ overflow: "visible" }}>
        <circle cx="100" cy="100" r="96" fill="#E7F5D9" stroke={ink} strokeWidth="4" opacity={0.4 + 0.6 * dim("far")} />
        <circle cx="100" cy="100" r="52" fill="#FFF3C4" stroke={ink} strokeWidth="3" strokeDasharray="6 5" opacity={0.4 + 0.6 * dim("near")} />
        {[0, 1, 2, 3].map((k) => {
          const a = (k * Math.PI) / 2 + Math.PI / 4;
          return <line key={k} x1={100 + 14 * Math.cos(a)} y1={100 + 14 * Math.sin(a)} x2={100 + 95 * Math.cos(a)} y2={100 + 95 * Math.sin(a)} stroke="#D6D3D1" strokeWidth="6" strokeLinecap="round" />;
        })}
        {near.map((p, k) => dot(p, k, courier.near, k, "near"))}
        {far.map((p, k) => dot(p, near.length + k, courier.far, k, "far"))}
        <Shop />
        <Scooter x={scooter[0]!} y={scooter[1]!} angle={(ride * 180) / Math.PI + 90} color={tint[index]!} />
        <text x="100" y="54" textAnchor="middle" fontSize="11" fontWeight="900" fill={ink} opacity={dim("near")} stroke="#FFF3C4" strokeWidth="4" paintOrder="stroke">GẦN</text>
        <text x="100" y="14" textAnchor="middle" fontSize="11" fontWeight="900" fill={ink} opacity={dim("far")} stroke="#E7F5D9" strokeWidth="4" paintOrder="stroke">XA</text>
      </svg>
      <div
        style={{
          ...box(unit, 8),
          background: colors.white,
          padding: `${6 * unit}px ${18 * unit}px`,
          whiteSpace: "nowrap",
          fontWeight: 900,
          opacity: Math.min(1, badge * 2),
          transform: `scale(${0.6 + 0.4 * badge})`,
        }}
      >
        {show === "rate" ? (
          <>
            <span style={{ fontSize: 30 * unit }}>{focus === "near" ? "Gần " : focus === "far" ? "Xa " : ""}</span>
            <span style={{ fontSize: 64 * unit }}>{Math.round(rate(groups) * counted)}</span>
            <span style={{ fontSize: 36 * unit }}>%</span>
          </>
        ) : (
          <span style={{ fontSize: 34 * unit }}>
            {courier.near.count} gần · <span style={{ fontSize: 50 * unit }}>{Math.round(courier.far.count * counted)}</span> xa
          </span>
        )}
      </div>
      <Sfx name="tick" delay={badgeAt + 24} volume={0.45} />
    </div>
  );
};

// The shop the orders leave from, in the middle of the map.
const Shop = () => (
  <g stroke={ink} strokeWidth="2.5" strokeLinejoin="round">
    <rect x="89" y="96" width="22" height="16" fill={colors.white} />
    <path d="M86 97 L92 86 L108 86 L114 97 Z" fill={red} />
    <rect x="97" y="102" width="6" height="10" fill={colors.main} />
  </g>
);

// A scooter seen from above, riding round the outer ring.
const Scooter = ({ x, y, angle, color }: { x: number; y: number; angle: number; color: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${angle})`} stroke={ink} strokeWidth="2" strokeLinejoin="round">
    <rect x="-3.5" y="-12" width="7" height="6" rx="2" fill={ink} />
    <rect x="-3.5" y="6" width="7" height="6" rx="2" fill={ink} />
    <rect x="-6" y="-8" width="12" height="16" rx="4" fill={color} />
    <rect x="-7" y="-2" width="14" height="9" rx="2" fill={colors.main} />
    <circle cx="0" cy="-5" r="4" fill={colors.white} />
  </g>
);
