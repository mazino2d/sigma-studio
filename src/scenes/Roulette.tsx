// A casino in 1913 (schema.ts "roulette"), the gambler's fallacy acted out: a
// wheel whose ball keeps landing on black, a chalkboard filling with the
// results, players in top hats round the table. On cues they throw chips onto
// red, the croupier's rake drags every chip away, and a card compares red's
// chance on the first spin and on the next one: the same.
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { colors } from "../theme";
import { type Props, Sfx, usePop } from "./Shot";

const ink = colors.ink;
const red = "#EF4444";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - (1 - t) ** 3;
const SKIN = ["#FCD9B8", "#F5C9A0", "#E8B48A", "#FFE0C2"];
const COAT = [colors.sky, "#C4B5FD", colors.orange, "#A7F3D0", "#FBCFE8", "#94A3B8", colors.white, colors.sky];
const CHIP = [colors.main, colors.sky, colors.white, colors.orange];

// The scene's own coordinates (viewBox), drawn at 680 * unit wide.
const W = 400;
const H = 352;
const TABLE = { y: 126, bottom: 300 };
const WHEEL = { x: 92, y: 212, r: 72 };
const RED = { x: 180, y: 148, w: 104, h: 116 };
const BLACK = { x: 292, y: 148, w: 92, h: 116 };
const CROUPIER = { x: 232, y: 97 };
const POCKETS = 37; // one zero, 18 red, 18 black
const CHIPS = 60;
const PLAYERS = 8;
const YOU = 5;

const polar = (r: number, a: number) => [WHEEL.x + r * Math.cos(a), WHEEL.y + r * Math.sin(a)] as const;

// The chips on red: 15 stacks of four, dropped in a scattered order.
const chips = Array.from({ length: CHIPS }, (_, i) => {
  const stack = (i * 7) % 15;
  const level = Math.floor(i / 15);
  return {
    x: RED.x + 16 + (stack % 5) * 18,
    y: RED.y + 50 + Math.floor(stack / 5) * 26 - level * 4.5,
    from: 30 + ((i * 53) % 340),
    fill: CHIP[(stack + level) % CHIP.length]!,
    row: Math.floor(stack / 5),
    level,
  };
}).sort((a, b) => a.row - b.row || a.level - b.level);

export const Roulette = ({ shot, durationInFrames, unit, cue }: Props<"roulette">) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const style = usePop(0);
  const betsAt = cue(shot.bets_at);
  const sweepAt = cue(shot.sweep_at);
  const oddsAt = cue(shot.odds_at);
  const youAt = cue(shot.you_at);

  // When the ball lands: evenly from run_at, the last one exactly at run_end_at.
  const spins = Math.max(0, shot.to - shot.from);
  const runAt = cue(shot.run_at) ?? 0;
  const runEnd = Math.max(runAt + 1, cue(shot.run_end_at) ?? Math.round(durationInFrames * 0.7));
  const period = (runEnd - runAt) / Math.max(1, spins);
  const landings = Array.from({ length: spins }, (_, i) => Math.round(runAt + (i + 1) * period));
  const landed = landings.filter((f) => f <= frame).length;
  const count = shot.from + landed;
  const last = landed ? landings[landed - 1]! : -1000;
  const next = landings[landed];
  const done = landed === spins;

  const turn = frame * 0.02;
  // The black pocket of landing i, as an angle on the turning wheel.
  const pocket = (i: number) => ((2 * ((i * 7 + 3) % 18) + 2) / POCKETS) * Math.PI * 2 + turn;
  // The ball rests in its pocket for a moment, then runs round the rim towards
  // the next one, against the wheel, and drops in at the landing.
  const rests = next === undefined || (landed > 0 && frame - last < Math.min(10, period * 0.35));
  const ballAngle = rests ? pocket(landed) : pocket(landed + 1) + (next - frame) * 0.23;
  const ballR = rests ? 47 : interpolate(next - frame, [0, Math.min(10, period * 0.45)], [47, 65], clamp);
  const [ballX, ballY] = polar(ballR, ballAngle);
  const glow = Math.max(0, 1 - (frame - last) / 14);

  // The rake pulls everything on red up to the croupier.
  const pull = sweepAt === undefined ? 0 : interpolate(frame, [sweepAt, sweepAt + 30], [0, 1], { ...clamp, easing: (t) => t * t * (3 - 2 * t) });
  const rakeIn = sweepAt === undefined ? 0 : interpolate(frame, [sweepAt - 12, sweepAt], [0, 1], clamp);
  const rakeOut = sweepAt === undefined ? 1 : interpolate(frame, [sweepAt + 32, sweepAt + 40], [1, 0], clamp);
  const rakeY = RED.y + RED.h + 2 - pull * (RED.h + 14);
  const slump = sweepAt === undefined ? 0 : spring({ frame: frame - sweepAt - 14, fps, config: { damping: 12, stiffness: 90 } });

  const card = oddsAt === undefined ? 0 : spring({ frame: frame - oddsAt + 8, fps, config: { damping: 13, stiffness: 130 } });
  const grow = oddsAt === undefined ? 0 : interpolate(frame, [oddsAt + 6, oddsAt + 34], [0, 1], { ...clamp, easing: ease });
  const same = oddsAt === undefined ? 0 : spring({ frame: frame - oddsAt - 38, fps, config: { damping: 8, stiffness: 180 } });
  const sway = Math.sin(frame * 0.05) * 3;

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg viewBox={`0 0 ${W} ${H}`} width={680 * unit} height={(680 * unit * H) / W} style={{ ...style, overflow: "visible" }}>
        <defs>
          <clipPath id="roulette-room">
            <rect x={2} y={2} width={W - 4} height={H - 4} rx={12} />
          </clipPath>
        </defs>
        <rect x={8} y={8} width={W - 4} height={H - 4} rx={12} fill={ink} />
        <g clipPath="url(#roulette-room)">
          {/* the wall: striped paper, and a carpet under the table */}
          <rect width={W} height={H} fill="#FDE2D2" />
          {Array.from({ length: 13 }, (_, i) => (
            <rect key={i} x={i * 32} y={0} width={16} height={TABLE.y} fill="#FBCDB5" />
          ))}
          <rect y={TABLE.bottom - 6} width={W} height={H - TABLE.bottom + 6} fill="#7F1D1D" />
          <Chandelier sway={sway} frame={frame} />
          <Croupier lean={rakeIn * rakeOut} frame={frame} />
          {/* the table: a wooden rim round green felt */}
          <rect x={6} y={TABLE.y} width={W - 12} height={TABLE.bottom - TABLE.y} rx={20} fill="#B45309" stroke={ink} strokeWidth={3.5} />
          <rect x={16} y={TABLE.y + 9} width={W - 32} height={TABLE.bottom - TABLE.y - 18} rx={13} fill="#4ADE80" stroke={ink} strokeWidth={2.4} />
          <Board count={count} since={frame - last} landed={landed} />
          {/* the two fields */}
          <Field area={RED} fill={red} label="ĐỎ" />
          <Field area={BLACK} fill="#1F2937" label="ĐEN" />
          {[0, 1, 2].map((i) => (
            <Chip key={i} x={BLACK.x + 34 + (i % 2) * 22} y={BLACK.y + 78 - i * 5} fill={CHIP[i]!} />
          ))}
          <Wheel turn={turn} />
          {glow > 0 && <circle cx={ballX} cy={ballY} r={7 + (1 - glow) * 12} fill="none" stroke={colors.main} strokeWidth={3.5} opacity={glow} />}
          <circle cx={ballX} cy={ballY} r={5} fill={colors.white} stroke={ink} strokeWidth={1.8} />
          {done && spins > 0 && frame - last < 40 && (
            <g transform={`translate(${WHEEL.x} ${WHEEL.y}) scale(${spring({ frame: frame - last, fps, config: { damping: 9, stiffness: 200 } })})`}>
              <rect x={-31} y={-14} width={62} height={28} rx={7} fill={ink} stroke={colors.white} strokeWidth={2} />
              <text y={7} textAnchor="middle" fontSize={19} fontWeight={900} fill={colors.white}>ĐEN!</text>
            </g>
          )}
          {/* the chips on red: flying in from the players, or dragged away */}
          {chips.map((chip, i) => {
            const at = shot.piled ? -100 : betsAt === undefined ? undefined : betsAt + ((i * 23) % CHIPS) * 1.1;
            if (at === undefined || frame < at) return null;
            const fly = interpolate(frame, [at, at + 15], [0, 1], { ...clamp, easing: ease });
            const x = chip.from + (chip.x - chip.from) * fly;
            const y = 326 + (chip.y - 326) * fly - Math.sin(fly * Math.PI) * 40;
            const dragged = pull > 0 ? Math.min(y, rakeY - 5) : y;
            const gone = pull > 0 ? interpolate(dragged, [RED.y - 4, RED.y + 10], [0, 1], clamp) : 1;
            return gone > 0 ? <Chip key={i} x={x} y={dragged} fill={chip.fill} opacity={gone} /> : null;
          })}
          {rakeIn > 0 && rakeOut > 0 && (
            <g opacity={Math.min(rakeIn * 2, rakeOut)} stroke={ink} strokeLinejoin="round">
              <line x1={CROUPIER.x + 12} y1={CROUPIER.y + 26} x2={RED.x + RED.w / 2} y2={rakeY} stroke={ink} strokeWidth={6} strokeLinecap="round" />
              <line x1={CROUPIER.x + 12} y1={CROUPIER.y + 26} x2={RED.x + RED.w / 2} y2={rakeY} stroke="#D6A15C" strokeWidth={2.6} strokeLinecap="round" />
              <rect x={RED.x + 2} y={rakeY - 4} width={RED.w - 4} height={9} rx={3} fill="#D6A15C" strokeWidth={2.2} />
            </g>
          )}
          {/* red's chance, the first spin against the next */}
          {card > 0 && (
            <g transform={`translate(${(1 - card) * 240} 0)`}>
              <rect x={176} y={138} width={212} height={150} rx={10} fill={ink} />
              <rect x={171} y={133} width={212} height={150} rx={10} fill={colors.white} stroke={ink} strokeWidth={3.5} />
              <text x={277} y={157} textAnchor="middle" fontSize={17} fontWeight={900} fill={red}>CƠ HỘI RA ĐỎ</text>
              {[1, shot.to + 1].map((spin, i) => {
                const y = 168 + i * 46;
                const share = 18 / POCKETS;
                return (
                  <g key={i}>
                    <text x={181} y={y + 13} fontSize={13.5} fontWeight={900} fill={ink}>{`Lượt ${spin}`}</text>
                    <rect x={181} y={y + 18} width={126} height={16} rx={4} fill="#E5E7EB" stroke={ink} strokeWidth={2} />
                    <rect x={181} y={y + 18} width={126 * share * grow} height={16} rx={4} fill={red} stroke={ink} strokeWidth={2} />
                    <text x={314} y={y + 32} fontSize={18} fontWeight={900} fill={ink}>{`${(share * 100 * grow).toFixed(1).replace(".", ",")}%`}</text>
                  </g>
                );
              })}
              {same > 0 && (
                <g transform={`translate(277 270) scale(${same}) rotate(-2)`}>
                  <rect x={-62} y={-12} width={124} height={23} rx={5} fill={colors.main} stroke={ink} strokeWidth={2.4} />
                  <text y={5.5} textAnchor="middle" fontSize={14.5} fontWeight={900} fill={ink}>Y HỆT NHAU</text>
                </g>
              )}
            </g>
          )}
          {Array.from({ length: PLAYERS }, (_, i) => (
            <Player key={i} index={i} frame={frame} fps={fps} betsAt={betsAt} slump={slump} sweepAt={sweepAt} youAt={i === YOU ? youAt : undefined} />
          ))}
        </g>
        <rect x={2} y={2} width={W - 4} height={H - 4} rx={12} fill="none" stroke={ink} strokeWidth={3} />
      </svg>
      {landings.map((f, i) => (
        <Sfx key={i} name="tick" delay={f} volume={i === landings.length - 1 ? 0.6 : 0.35} />
      ))}
      {betsAt !== undefined && <Sfx name="pop" delay={betsAt + 6} volume={0.3} />}
      {sweepAt !== undefined && <Sfx name="whoosh" delay={sweepAt} volume={0.4} />}
      {oddsAt !== undefined && <Sfx name="chime" delay={oddsAt + 38} volume={0.3} />}
      {youAt !== undefined && <Sfx name="pop" delay={youAt} volume={0.45} />}
    </div>
  );
};

const Field = ({ area, fill, label }: { area: typeof RED; fill: string; label: string }) => (
  <g>
    <rect x={area.x} y={area.y} width={area.w} height={area.h} rx={7} fill={fill} stroke={colors.white} strokeWidth={3} />
    <text x={area.x + area.w / 2} y={area.y + 25} textAnchor="middle" fontSize={21} fontWeight={900} fill={colors.white}>{label}</text>
  </g>
);

const Chip = ({ x, y, fill, opacity = 1 }: { x: number; y: number; fill: string; opacity?: number }) => (
  <g transform={`translate(${x} ${y})`} stroke={ink} strokeWidth={1.5} opacity={opacity}>
    <path d="M-8 0 L-8 3.5 A8 5 0 0 0 8 3.5 L8 0 Z" fill={fill} />
    <ellipse rx={8} ry={5} fill={fill} />
    <ellipse rx={4.2} ry={2.4} fill="none" strokeWidth={1} />
  </g>
);

// The wheel from above: a green zero, then red and black in turn.
const Wheel = ({ turn }: { turn: number }) => {
  const step = (Math.PI * 2) / POCKETS;
  return (
    <g stroke={ink}>
      <circle cx={WHEEL.x + 3} cy={WHEEL.y + 4} r={WHEEL.r} fill={ink} />
      <circle cx={WHEEL.x} cy={WHEEL.y} r={WHEEL.r} fill="#92400E" strokeWidth={3.4} />
      {Array.from({ length: POCKETS }, (_, i) => {
        const [x1, y1] = polar(59, turn + (i - 0.5) * step);
        const [x2, y2] = polar(59, turn + (i + 0.5) * step);
        return <path key={i} d={`M${WHEEL.x} ${WHEEL.y} L${x1} ${y1} A59 59 0 0 1 ${x2} ${y2} Z`} fill={i === 0 ? "#16A34A" : i % 2 ? red : "#1F2937"} stroke={colors.white} strokeWidth={0.8} />;
      })}
      <circle cx={WHEEL.x} cy={WHEEL.y} r={36} fill="#D97706" strokeWidth={2.4} />
      {[0, 1, 2, 3].map((i) => {
        const [x, y] = polar(25, turn + (i * Math.PI) / 2);
        return (
          <g key={i}>
            <line x1={WHEEL.x} y1={WHEEL.y} x2={x} y2={y} strokeWidth={5} strokeLinecap="round" />
            <circle cx={x} cy={y} r={5} fill={colors.main} strokeWidth={2} />
          </g>
        );
      })}
      <circle cx={WHEEL.x} cy={WHEEL.y} r={9} fill={colors.main} strokeWidth={2.4} />
    </g>
  );
};

// The results on a chalkboard: 26 places in two rows, and how many in a row.
const Board = ({ count, since, landed }: { count: number; since: number; landed: number }) => {
  const { fps } = useVideoConfig();
  const pop = landed ? spring({ frame: since, fps, config: { damping: 9, stiffness: 240 } }) : 1;
  const full = count >= 26;
  return (
    <g>
      <rect x={148} y={8} width={244} height={62} rx={7} fill={ink} />
      <rect x={144} y={5} width={244} height={62} rx={7} fill="#334155" stroke={ink} strokeWidth={3} />
      <rect x={148} y={9} width={236} height={54} rx={4} fill="none" stroke="#B45309" strokeWidth={3} />
      {Array.from({ length: 26 }, (_, i) => {
        const x = 161 + (i % 13) * 13.2;
        const y = i < 13 ? 25 : 47;
        const on = i < count;
        return (
          <circle key={i} cx={x} cy={y} r={on ? 5.4 * (i === count - 1 ? 0.5 + 0.5 * pop : 1) : 4.4}
            fill={on ? "#000000" : "none"} stroke={on ? colors.white : "#94A3B8"} strokeWidth={on ? 1.8 : 1} strokeDasharray={on ? undefined : "2 2"} />
        );
      })}
      <g transform={`translate(357 36) scale(${1 + 0.18 * (1 - Math.min(1, since / 8)) * (landed ? 1 : 0)})`}>
        <rect x={-23} y={-19} width={46} height={38} rx={6} fill={full ? colors.orange : colors.main} stroke={ink} strokeWidth={2.4} />
        <text y={-5} textAnchor="middle" fontSize={10} fontWeight={900} fill={ink}>ĐEN</text>
        <text y={14} textAnchor="middle" fontSize={19} fontWeight={900} fill={ink}>{`×${count}`}</text>
      </g>
    </g>
  );
};

const Chandelier = ({ sway, frame }: { sway: number; frame: number }) => (
  <g transform={`rotate(${sway} 74 -20)`} stroke={ink} strokeLinejoin="round">
    <line x1={74} y1={-20} x2={74} y2={34} strokeWidth={3} />
    <path d="M30 52 Q32 74 74 74 Q116 74 118 52" fill="none" strokeWidth={7} />
    <path d="M30 52 Q32 74 74 74 Q116 74 118 52" fill="none" stroke={colors.main} strokeWidth={3.4} />
    <path d="M66 34 L82 34 L86 74 L74 84 L62 74 Z" fill={colors.main} strokeWidth={2.4} />
    {[30, 118, 52, 96].map((x, i) => {
      const y = i < 2 ? 50 : 66;
      const flick = 1 + 0.16 * Math.sin(frame * 0.5 + i * 2);
      return (
        <g key={i}>
          <rect x={x - 3.5} y={y - 14} width={7} height={15} fill={colors.white} strokeWidth={1.8} />
          <path d={`M${x} ${y - 15 - 11 * flick} Q${x + 5} ${y - 18} ${x} ${y - 15} Q${x - 5} ${y - 18} ${x} ${y - 15 - 11 * flick} Z`} fill={colors.orange} strokeWidth={1.5} />
        </g>
      );
    })}
  </g>
);

// The man with the rake, behind the table.
const Croupier = ({ lean, frame }: { lean: number; frame: number }) => {
  const { x, y } = CROUPIER;
  return (
    <g transform={`translate(0 ${Math.sin(frame * 0.09) * 1.2 + lean * 3})`} stroke={ink} strokeWidth={2}>
      <path d={`M${x - 20} ${y + 40} L${x - 17} ${y + 17} Q${x} ${y + 9} ${x + 17} ${y + 17} L${x + 20} ${y + 40} Z`} fill="#1F2937" />
      <path d={`M${x - 6} ${y + 12} L${x} ${y + 26} L${x + 6} ${y + 12} Z`} fill={colors.white} />
      <path d={`M${x - 6} ${y + 11} L${x} ${y + 14} L${x + 6} ${y + 11} L${x + 6} ${y + 17} L${x} ${y + 14} L${x - 6} ${y + 17} Z`} fill={red} strokeWidth={1.4} />
      <circle cx={x} cy={y} r={11.5} fill={SKIN[0]} />
      <path d={`M${x - 11.5} ${y - 1} Q${x - 11} ${y - 13} ${x} ${y - 12.5} Q${x + 11} ${y - 13} ${x + 11.5} ${y - 1} Q${x + 5} ${y - 8} ${x} ${y - 7} Q${x - 5} ${y - 8} ${x - 11.5} ${y - 1} Z`} fill={ink} />
      <circle cx={x - 4} cy={y + 0.5} r={1.3} fill={ink} stroke="none" />
      <circle cx={x + 4} cy={y + 0.5} r={1.3} fill={ink} stroke="none" />
      <path d={`M${x - 6} ${y + 6} Q${x - 3} ${y + 3} ${x} ${y + 5} Q${x + 3} ${y + 3} ${x + 6} ${y + 6}`} fill="none" strokeWidth={2.2} strokeLinecap="round" />
    </g>
  );
};

// A player seen from behind: a top hat, or a bun with a feather. They bob; at
// the bets they bounce and shout, and they sink when the chips go.
const Player = ({ index, frame, fps, betsAt, slump, sweepAt, youAt }: {
  index: number; frame: number; fps: number; betsAt?: number; slump: number; sweepAt?: number; youAt?: number;
}) => {
  const x = 28 + index * 49;
  const excited = betsAt !== undefined && frame >= betsAt ? 1 : 0;
  const bob = Math.sin(frame * (0.09 + (index % 3) * 0.02) + index * 1.7) * 1.8 - excited * Math.abs(Math.sin(frame * 0.24 + index)) * 5;
  const y = 324 + (index % 2) * 4 + bob * (1 - slump * 0.7) + slump * 7;
  const you = youAt === undefined ? 0 : spring({ frame: frame - youAt, fps, config: { damping: 9, stiffness: 180 } });
  const shoutAt = betsAt === undefined ? undefined : betsAt + 4 + index * 4;
  const shout = shoutAt === undefined ? 0 : spring({ frame: frame - shoutAt, fps, config: { damping: 9, stiffness: 220 } });
  const sad = sweepAt !== undefined && index % 2 === 0 ? spring({ frame: frame - sweepAt - 16 - index, fps, config: { damping: 10, stiffness: 200 } }) * interpolate(frame, [sweepAt + 70, sweepAt + 80], [1, 0], clamp) : 0;
  const lady = index % 3 === 1;
  return (
    <g>
      <g transform={`translate(${x} ${y + (you ? -8 * you : 0)}) scale(${1 + 0.15 * you}) rotate(${slump * (index % 2 ? 7 : -7)})`} stroke={ink} strokeWidth={2.2} strokeLinejoin="round">
        <path d="M-22 40 L-19 16 Q0 6 19 16 L22 40 Z" fill={you > 0.1 ? colors.main : COAT[index]} />
        <circle r={12} fill={lady ? "#7C2D12" : SKIN[index % SKIN.length]} />
        {lady ? (
          <>
            <circle cy={-13} r={7} fill="#7C2D12" />
            <path d="M4 -16 Q18 -26 12 -38 Q2 -30 4 -16 Z" fill={index % 2 ? colors.orange : "#FBCFE8"} />
          </>
        ) : (
          <>
            <path d="M-11 -2 Q0 8 11 -2 L11 -8 L-11 -8 Z" fill="#3F2A1D" />
            <rect x={-10} y={-29} width={20} height={21} fill="#1F2937" />
            <rect x={-10} y={-14} width={20} height={5} fill={red} strokeWidth={1.2} />
            <rect x={-17} y={-10} width={34} height={5} rx={2.5} fill="#1F2937" />
          </>
        )}
      </g>
      {(shout > 0 || sad > 0) && (
        <g transform={`translate(${x + 2} ${y - 46}) scale(${Math.max(shout, sad)}) rotate(${index % 2 ? 5 : -5})`}>
          <rect x={-18} y={-11} width={36} height={20} rx={8} fill={colors.white} stroke={ink} strokeWidth={2} />
          <text y={4.5} textAnchor="middle" fontSize={13} fontWeight={900} fill={sad > 0 ? ink : red}>{sad > 0 ? "Ơ…" : "ĐỎ!"}</text>
        </g>
      )}
      {you > 0 && (
        <g transform={`translate(${x} ${y - 62 + Math.sin(frame * 0.25) * 3}) scale(${you})`}>
          <path d="M-7 12 L7 12 L0 22 Z" fill={colors.orange} stroke={ink} strokeWidth={2.2} strokeLinejoin="round" />
          <rect x={-31} y={-13} width={62} height={26} rx={7} fill={colors.orange} stroke={ink} strokeWidth={2.6} />
          <text y={6.5} textAnchor="middle" fontSize={18} fontWeight={900} fill={ink}>BẠN?</text>
        </g>
      )}
    </g>
  );
};
