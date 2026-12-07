// A bomber seen from above, for survivorship bias (schema.ts): bullet holes
// pepper the wings, body and tail; rings mark the engines and cockpit, where
// no hole is; then planes hit exactly there fall away, never coming back.
// Drawn in an SVG sized to the stage (1000 × 880 units).
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { colors } from "../theme";
import { type Props, Sfx } from "./Shot";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ink = colors.ink;
const red = "#EF4444";
const body = "#CBD5E1";

// Where the parts are, in the plane's own units (centred on 0, nose up).
const engines = [
  [-230, -40],
  [230, -40],
] as const;
const cockpit = [0, -290] as const;

// The airframe: wings, tail, body, engines, cockpit glass.
const Airframe = ({ fill = body }: { fill?: string }) => (
  <g stroke={ink} strokeWidth="9" strokeLinejoin="round">
    <path d="M0 -110 L420 -20 L420 50 L0 30 L-420 50 L-420 -20 Z" fill={fill} />
    <path d="M0 250 L170 290 L170 330 L0 320 L-170 330 L-170 290 Z" fill={fill} />
    <path d="M-48 -250 Q-48 -340 0 -350 Q48 -340 48 -250 L42 320 Q0 350 -42 320 Z" fill={fill} />
    {engines.map(([x, y], i) => (
      <g key={i}>
        <rect x={x - 36} y={y - 80} width="72" height="130" rx="30" fill="#94A3B8" />
        <line x1={x - 44} y1={y - 88} x2={x + 44} y2={y - 88} strokeWidth="8" strokeLinecap="round" />
      </g>
    ))}
    <ellipse cx={cockpit[0]} cy={cockpit[1]} rx="26" ry="38" fill="#7DD3FC" />
  </g>
);

// Invented holes, only where a plane can be hit and still come home.
const random = (seed: number) => {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
};
const HOLES: [number, number][] = (() => {
  const r = random(7);
  const out: [number, number][] = [];
  const add = (n: number, f: () => [number, number]) => {
    for (let i = 0; i < n; i++) out.push(f());
  };
  // wings, away from the engines
  add(26, () => {
    let x = 0;
    do x = (r() * 2 - 1) * 390;
    while (Math.abs(Math.abs(x) - 230) < 70 || Math.abs(x) < 70);
    return [x, -20 + r() * 50 + (Math.abs(x) / 420) * -10];
  });
  // the body, between the cockpit and the tail
  add(16, () => [(r() * 2 - 1) * 26, -170 + r() * 460]);
  // the tail
  add(9, () => [(r() * 2 - 1) * 150, 295 + r() * 22]);
  return out.sort(() => r() - 0.5);
})();

const Hole = ({ x, y, p, big = false }: { x: number; y: number; p: number; big?: boolean }) =>
  p <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${p})`}>
      <circle r={big ? 20 : 12} fill={red} stroke={ink} strokeWidth="5" />
      <circle r={big ? 7 : 4} fill={ink} />
    </g>
  );

export const Plane = ({ shot, durationInFrames, cue }: Props<"plane">) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const holesAt = shot.holes_at === undefined ? undefined : (cue(shot.holes_at) ?? Math.round(durationInFrames * 0.2));
  const emptyAt = shot.empty_at === undefined ? undefined : (cue(shot.empty_at) ?? Math.round(durationInFrames * 0.3));
  const lostAt = shot.lost_at === undefined ? undefined : (cue(shot.lost_at) ?? Math.round(durationInFrames * 0.6));

  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 110 } });
  // Holes land one after another over about a second and a half.
  const holeP = (i: number) => (holesAt === undefined ? 1 : spring({ frame: frame - holesAt - i * 0.9, fps, config: { damping: 9, stiffness: 260 } }));
  const ring = emptyAt === undefined ? 0 : spring({ frame: frame - emptyAt, fps, config: { damping: 10, stiffness: 150 } });
  const pulse = 1 + Math.sin(frame * 0.3) * 0.05;
  // The lost planes: in, hit, then they fall.
  const lost = lostAt === undefined ? 0 : spring({ frame: frame - lostAt, fps, config: { damping: 14, stiffness: 120 } });
  const fall = lostAt === undefined ? 0 : interpolate(frame - lostAt, [22, 60], [0, 1], clamp);
  // The plane that came home makes room for them, then takes the stage back.
  const back = lostAt === undefined ? 0 : spring({ frame: frame - lostAt - 62, fps, config: { damping: 14, stiffness: 110 } });
  const aside = lost * (1 - back);
  const scale = 0.95 - 0.33 * aside;
  const lift = -150 * aside;

  const ticks = holesAt === undefined ? [] : [0, 9, 18, 27, 36].map((d) => holesAt + d);

  return (
    <svg viewBox="0 0 1000 880" preserveAspectRatio="xMidYMid meet" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
      <g transform={`translate(500 ${450 + lift + (1 - enter) * 300}) scale(${scale * (0.6 + 0.4 * enter)})`} opacity={Math.min(1, enter * 2)}>
        <Airframe />
        {HOLES.map(([x, y], i) => (
          <Hole key={i} x={x} y={y} p={holeP(i)} />
        ))}
        {ring > 0 &&
          [...engines, cockpit].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y - (i < 2 ? 15 : 0)}) scale(${ring * pulse})`}>
              <circle r={i < 2 ? 100 : 75} fill="none" stroke={colors.orange} strokeWidth="12" strokeDasharray="26 18" />
            </g>
          ))}
        {ring > 0 &&
          [
            { x: -230, y: 115, text: "Động cơ" },
            { x: 230, y: 115, text: "Động cơ" },
            { x: 190, y: -310, text: "Buồng lái" },
          ].map((l, i) => (
            <g key={i} transform={`translate(${l.x} ${l.y}) scale(${ring})`}>
              <rect x={-110} y={-34} width="220" height="64" rx="16" fill={colors.white} stroke={ink} strokeWidth="6" />
              <text y="13" textAnchor="middle" fontSize="38" fontWeight="900" fill={ink}>
                {l.text}
              </text>
            </g>
          ))}
      </g>

      {aside > 0.01 &&
        [
          { x: 250, hit: engines[0], tilt: -1 },
          { x: 750, hit: cockpit, tilt: 1 },
        ].map((g, i) => (
          <g
            key={i}
            opacity={(1 - fall) * Math.min(1, lost * 2)}
            transform={`translate(${g.x} ${660 + fall * 260}) rotate(${g.tilt * fall * 35}) scale(${0.46 * lost})`}
          >
            <g opacity="0.75">
              <Airframe fill="#E2E8F0" />
            </g>
            <Hole x={g.hit[0]} y={g.hit[1]} p={1} big />
            <Hole x={g.hit[0] + 30} y={g.hit[1] + 40} p={1} big />
            {/* smoke trailing from the hit */}
            {[0, 1, 2].map((k) => (
              <circle key={k} cx={g.hit[0] + g.tilt * k * 22} cy={g.hit[1] - 60 - k * 55} r={28 + k * 10} fill="#475569" opacity={0.5 * fall + 0.25} />
            ))}
          </g>
        ))}
      {aside > 0.01 && (
        <g transform={`translate(500 ${600}) scale(${lost}) rotate(-3)`} opacity={1 - fall}>
          <rect x={-150} y={-44} width="300" height="80" rx="18" fill={red} stroke={ink} strokeWidth="7" />
          <text y="16" textAnchor="middle" fontSize="48" fontWeight="900" fill={colors.white}>
            Không về
          </text>
        </g>
      )}

      {ticks.map((t) => (
        <Sfx key={t} name="tick" delay={t} volume={0.6} />
      ))}
      {emptyAt !== undefined && <Sfx name="pop" delay={emptyAt} volume={0.5} />}
      {lostAt !== undefined && <Sfx name="whoosh" delay={lostAt + 22} volume={0.5} />}
    </svg>
  );
};
