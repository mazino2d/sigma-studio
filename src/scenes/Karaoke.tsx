// The karaoke star (schema.ts "karaoke-stadium", "karaoke-wedding",
// "karaoke-fame", "karaoke-camera", "karaoke-lamp", "karaoke-headphones",
// "karaoke-app", "karaoke-door", "karaoke-mum"): selection bias as one story.
// An sings at a wedding until eighty of a hundred guests have fled, asks the
// twenty who are left, hears that 95 % loved it, and rents a stadium.
import type { ReactNode } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { colors } from "../theme";
import { Label, Panel, Speech, Stage, Tag } from "./Cadets";
import { Head, type Mood, noise, Person, usePopAt } from "./Insurance";
import { type Props, Sfx } from "./Shot";

const ink = colors.ink;
const red = "#EF4444";
const green = "#4ADE80";
const gold = "#FACC15";
const pink = "#FCA5A5";
const wood = "#D6A06A";
const skin = "#FCD9B8";
const night = "#1E1B4B";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const smooth = (t: number) => t * t * (3 - 2 * t);
const NEVER = 1e9;
const PW = 394;
const PH = 346;
const GUESTS = 100;
const STAYED = 20;
// The one guest of the twenty who does not raise a hand, and Dũng's place.
const SULK = 13;
const DUNG = 14;

const useAt = (cue: Props<"karaoke-stadium">["cue"]) => (phrase?: string) => cue(phrase) ?? NEVER;
const Boom = ({ name, at, volume = 0.45 }: { name: string; at: number; volume?: number }) => (at < NEVER ? <Sfx name={name} delay={at} volume={volume} /> : null);
// 0 to 1 over `length` frames from `at`.
const over = (frame: number, at: number, length: number) => smooth(interpolate(frame, [at, at + length], [0, 1], clamp));

// --- the cast and props --------------------------------------------------------

// An with a microphone, feet on (x, y), about 62 tall at scale 1. `back`
// shows him from behind, `glam` puts on the gold jacket and star glasses.
const Singer = ({ x, y, s = 1, frame, singing = true, back = false, glam = false, droop = 0 }: {
  x: number; y: number; s?: number; frame: number; singing?: boolean; back?: boolean; glam?: boolean; droop?: number;
}) => {
  const body = glam ? gold : "#60A5FA";
  const open = singing ? 0.45 + 0.55 * Math.abs(Math.sin(frame * 0.28)) : 0;
  const sway = Math.sin(frame * 0.14);
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${singing ? sway * 3 : 0})`} stroke={ink} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round">
      <path d="M-5 -14 L-7 -1 M5 -14 L7 -1" fill="none" strokeWidth={5} />
      {/* the free arm, thrown out */}
      <g transform={`translate(-9 -31) rotate(${20 + (singing ? 78 + sway * 26 : 0)})`}>
        <rect x={-3} width={6} height={15} rx={3} fill={body} />
        <circle cy={16} r={3} fill={skin} strokeWidth={1.4} />
      </g>
      <path d="M-11 -12 L-9.5 -33 Q0 -38 9.5 -33 L11 -12 Z" fill={body} />
      {glam && !back && <path d="M-5 -35 L0 -22 L5 -35 M0 -22 V-12" fill="none" strokeWidth={1.6} />}
      {glam && [[-6, -20], [6, -24], [5, -16], [-5, -28]].map(([sx, sy], i) => <circle key={i} cx={sx} cy={sy} r={0.8 + Math.abs(Math.sin(frame * 0.2 + i))} fill={colors.white} stroke="none" />)}
      <g transform={`translate(0 ${-44 + droop * 3}) rotate(${singing ? -8 + sway * 6 : droop * 12})`}>
        {back ? (
          <>
            <circle cx={-11.5} cy={2} r={2.6} fill={skin} strokeWidth={1.4} />
            <circle cx={11.5} cy={2} r={2.6} fill={skin} strokeWidth={1.4} />
            <path d="M-11 4 Q-14 -10 -8 -12 L-6 -17 L-2 -12.5 L2 -17.5 L4.5 -12.5 Q14 -11 11 4 Q0 14 -11 4 Z" fill={ink} />
          </>
        ) : (
          <>
            <Head look="an" mood={droop > 0 ? "sad" : "glad"} />
            {singing && (
              <>
                <path d="M-8 -3 Q0 -6 8 -3 L8 5 Q4 9 0 9 Q-4 9 -8 5 Z" fill={skin} stroke="none" />
                <path d="M-6.5 0.5 Q-4 -2.5 -1.5 0.5 M1.5 0.5 Q4 -2.5 6.5 0.5" fill="none" strokeWidth={1.7} />
                <ellipse cy={5.6} rx={3 + open * 0.8} ry={0.8 + open * 3} fill="#7F1D1D" strokeWidth={1.4} />
              </>
            )}
            {glam && <path d="M-9.5 -2.5 H-1 L-2 3 H-8 Z M9.5 -2.5 H1 L2 3 H8 Z M-1 -1 H1" fill={ink} strokeWidth={1.2} />}
          </>
        )}
      </g>
      {/* the arm that holds the microphone */}
      {back ? (
        <path d="M9 -31 L17 -25 L13 -35" fill="none" stroke={body} strokeWidth={5} />
      ) : (
        <>
          <path d="M9 -31 L16 -23 L8 -31" fill="none" strokeWidth={8} />
          <path d="M9 -31 L16 -23 L8 -31" fill="none" stroke={body} strokeWidth={4.4} />
          <path d="M10 -27 L5 -34" strokeWidth={3.4} />
          <circle cx={4.4} cy={-35.4} r={3.1} fill="#CBD5E1" strokeWidth={1.4} />
          <circle cx={9} cy={-29} r={3} fill={skin} strokeWidth={1.4} />
        </>
      )}
    </g>
  );
};

// Notes thrown out from (x, y), rising and wobbling.
const Notes = ({ x, y, frame, count = 6, spread = 150, rise = 110, s = 1, fill = ink }: { x: number; y: number; frame: number; count?: number; spread?: number; rise?: number; s?: number; fill?: string }) => (
  <>
    {Array.from({ length: count }, (_, i) => {
      const t = ((frame + i * (54 / count)) % 54) / 54;
      const side = i % 2 ? 1 : -1;
      return (
        <g key={i} transform={`translate(${x + side * (18 + t * spread * (0.6 + 0.4 * noise(i, 1)))} ${y - t * rise * (0.5 + 0.5 * noise(i, 2)) + Math.sin(frame * 0.3 + i) * 5}) rotate(${Math.sin(frame * 0.2 + i) * 18}) scale(${s * Math.sin(Math.min(1, t * 1.3) * Math.PI) ** 0.5 || 0})`} stroke={fill} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx={-4} cy={8} rx={5} ry={3.8} fill={fill} />
          {i % 3 ? <path d="M1 8 V-12 Q9 -9 9 -2" fill="none" /> : <><path d="M1 8 V-12 L15 -15 V5" fill="none" /><ellipse cx={10} cy={5} rx={5} ry={3.8} fill={fill} /></>}
        </g>
      );
    })}
  </>
);

const Rays = ({ x, y, frame, fill, opacity = 0.7 }: { x: number; y: number; frame: number; fill: string; opacity?: number }) => (
  <g transform={`translate(${x} ${y})`} opacity={opacity}>
    {Array.from({ length: 14 }, (_, i) => <path key={i} d="M0 0 L-26 -460 L26 -460 Z" transform={`rotate(${i * 25.7 + frame * 0.4})`} fill={fill} />)}
  </g>
);

const Sign = ({ x, y, w, h = 56, text, size, fill = colors.main, scale, tilt = -2, color = ink }: { x: number; y: number; w: number; h?: number; text: string; size: number; fill?: string; scale: number; tilt?: number; color?: string }) =>
  scale > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${scale}) rotate(${tilt})`}>
      <rect x={-w / 2 + 6} y={-h / 2 + 6} width={w} height={h} rx={11} fill={ink} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={11} fill={fill} stroke={ink} strokeWidth={3} />
      <Label x={0} y={size * 0.36} text={text} size={size} fill={color} />
    </g>
  ) : null;

const Thumb = ({ x, y, s = 1, tilt = 0, down = false }: { x: number; y: number; s?: number; tilt?: number; down?: boolean }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s} ${down ? -s : s})`} stroke={ink} strokeWidth={2.4} strokeLinejoin="round">
    <path d="M-6 -2 L0 -18 Q7 -19 6 -10 L5 -4 H14 Q18 -1 15 4 Q17 9 13 12 Q12 16 7 16 H-6 Z" fill={down ? pink : gold} />
    <rect x={-15} y={-4} width={9} height={22} rx={2} fill={down ? red : colors.sky} />
  </g>
);

// A red plastic stool.
const Stool = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={ink} strokeWidth={2} strokeLinejoin="round">
    <path d="M-8 0 L-6 -15 H6 L8 0 H4 L2 -8 H-2 L-4 0 Z" fill={red} />
    <rect x={-9} y={-19} width={18} height={5} rx={2} fill={red} />
  </g>
);

const Speaker = ({ x, y, s = 1, frame }: { x: number; y: number; s?: number; frame: number }) => {
  const thump = 1 + 0.13 * Math.max(0, Math.sin(frame * 0.6));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={ink} strokeWidth={2.8}>
      <rect x={-24} y={-92} width={48} height={92} rx={6} fill="#374151" />
      <circle cy={-68} r={11 * thump} fill="#94A3B8" /><circle cy={-68} r={4} fill={ink} />
      <circle cy={-30} r={18 * thump} fill="#94A3B8" /><circle cy={-30} r={7 * thump} fill={ink} />
    </g>
  );
};

const Lights = ({ frame, y = 14 }: { frame: number; y?: number }) => (
  <>
    <path d={`M-5 ${y} Q65 ${y + 34} 131 ${y} Q197 ${y + 34} 263 ${y} Q329 ${y + 34} 400 ${y}`} fill="none" stroke={ink} strokeWidth={2.4} />
    {Array.from({ length: 13 }, (_, i) => {
      const x = 14 + i * 30.5;
      const u = ((x + 5) % 132) / 132;
      const on = (Math.floor(frame / 9) + i) % 3 === 0;
      return <circle key={i} cx={x} cy={y + 68 * u * (1 - u) + 6} r={5.4} fill={on ? colors.white : [gold, red, green, colors.sky][i % 4]} stroke={ink} strokeWidth={1.8} />;
    })}
  </>
);

// --- the stadium ---------------------------------------------------------------

const SEAT = { cols: 23, rows: 8 };
const seat = (c: number, r: number) => {
  const x = 10 + c * 17;
  return { x, y: 104 + r * 19 + ((x - 197) / 197) ** 2 * -16 };
};
// The one taken seat.
const LONE = seat(17, 3);

// Empty stands at night, seen from the stage; the floodlights sweep until the
// house goes `dark` (0 to 1). `children` sit in the stands.
const Stadium = ({ frame, dark, children }: { frame: number; dark: number; children?: ReactNode }) => (
  <>
    <rect width={PW} height={PH} fill={night} />
    {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={noise(i, 1) * PW} cy={6 + noise(i, 2) * 66} r={1 + Math.abs(Math.sin(frame * 0.08 + i))} fill={colors.white} />)}
    <path d="M-5 74 Q197 106 400 74 V270 H-5 Z" fill="#4338CA" stroke={ink} strokeWidth={3} />
    {Array.from({ length: SEAT.cols * SEAT.rows }, (_, i) => {
      const { x, y } = seat(i % SEAT.cols, Math.floor(i / SEAT.cols));
      return <path key={i} d={`M${x - 5.5} ${y - 6} H${x + 5.5} V${y + 6} H${x - 5.5} Z`} fill={(i % SEAT.cols) % 6 < 3 ? colors.sky : "#A5B4FC"} stroke={ink} strokeWidth={1.4} />;
    })}
    {[122, 272].map((x) => <path key={x} d={`M${x - 7} 86 L${x - 9} 262 H${x + 9} L${x + 7} 86 Z`} fill="#C7D2FE" stroke={ink} strokeWidth={2} />)}
    <rect width={PW} height={PH} fill="#0B1026" opacity={0.62 * dark} />
    {children}
    {/* the pitch and the stage */}
    <rect x={-5} y={258} width={410} height={95} fill={dark > 0.5 ? "#166534" : "#22C55E"} stroke={ink} strokeWidth={3} />
    <ellipse cx={197} cy={346} rx={132} ry={34} fill={gold} stroke={ink} strokeWidth={3} />
    {[[26, 1], [368, -1]].map(([x, d], i) => (
      <g key={i}>
        <path d="M0 0 L-30 330 L62 330 Z" transform={`translate(${x} 34) rotate(${d! * (-26 + Math.sin(frame * 0.07 + i) * 20)})`} fill="#FEF9C3" opacity={0.3 * (1 - dark)} />
        <path d={`M${x} 30 V262`} stroke={ink} strokeWidth={7} /><path d={`M${x} 30 V262`} stroke="#94A3B8" strokeWidth={3} />
        <rect x={x! - 20} y={14} width={40} height={24} rx={4} fill="#94A3B8" stroke={ink} strokeWidth={2.4} />
        {[-11, 0, 11].map((o) => <circle key={o} cx={x! + o} cy={26} r={4.6} fill={dark > 0.5 ? "#64748B" : "#FEF9C3"} stroke={ink} strokeWidth={1.4} />)}
      </g>
    ))}
  </>
);

// An's mother: a conical hat, a lilac blouse, a rice ladle. `shade` (0 to 1)
// turns her into a silhouette.
const Mum = ({ x, y, s, frame, shade = 0, call = 0, step = 0 }: { x: number; y: number; s: number; frame: number; shade?: number; call?: number; step?: number }) => (
  <g>
    {[0, 1].map((layer) => {
      if (layer === 1 && shade <= 0.01) return null;
      return (
        <g key={layer} opacity={layer ? shade : 1} style={layer ? { filter: "brightness(0)" } : undefined}>
          <Person x={x} y={y} s={s} look={3} color="#C4B5FD" mood={call > 0 ? "shock" : "calm"} raise={call > 0 ? 0.72 + 0.12 * Math.sin(frame * 0.6) : 0.18} step={step} />
          <g transform={`translate(${x} ${y - Math.abs(Math.sin(step)) * 2}) scale(${s})`} stroke={ink} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round">
            <g transform={`translate(9 -31) rotate(${-20 - 130 * (call > 0 ? 0.72 + 0.12 * Math.sin(frame * 0.6) : 0.18)})`}>
              <path d="M0 14 V30" strokeWidth={3.4} stroke={ink} />
              <ellipse cy={33} rx={5} ry={6} fill={wood} />
            </g>
            <path d="M-21 -50 L0 -69 L21 -50 Q0 -45 -21 -50 Z" fill="#FDE68A" />
            <path d="M-13 -53 Q0 -49 13 -53 M-7 -59 Q0 -56 7 -59" fill="none" strokeWidth={1.2} />
          </g>
        </g>
      );
    })}
  </g>
);

export const KaraokeStadium = ({ shot, unit, cue }: Props<"karaoke-stadium">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const pollAt = at(shot.poll_at);
  const stadiumAt = at(shot.stadium_at);
  const oneAt = at(shot.one_at);
  const wide = over(frame, stadiumAt - 6, 12);
  const dark = over(frame, oneAt - 8, 10);
  const rate = Math.round(95 * interpolate(frame, [pollAt, pollAt + 24], [0, 1], clamp));
  return (
    <>
      <Stage unit={unit}>
        <Panel id="karaoke-stadium" x={0} y={0} w={PW} h={PH} fill="#FEF9C3">
          <Rays x={197} y={210} frame={frame} fill={colors.main} />
          <Notes x={197} y={190} frame={frame} count={8} spread={170} />
          <Singer x={197} y={340} s={3.5} frame={frame} />
          {frame >= pollAt && Array.from({ length: 9 }, (_, i) => {
            const t = ((frame - pollAt + i * 5) % 45) / 45;
            const side = i % 2 ? 1 : -1;
            return <Thumb key={i} x={197 + side * (98 + noise(i, 5) * 74)} y={350 - t * 250} s={1.25 * Math.sin(t * Math.PI)} tilt={side * 14 + Math.sin(frame * 0.2 + i) * 10} />;
          })}
          <Sign x={197} y={46} w={336} h={64} text={`${rate}% KHEN HAY!`} size={39} fill={green} scale={pop(pollAt - 3) * (rate === 95 ? 1 + 0.03 * Math.sin(frame * 0.4) : 1)} />
          {wide > 0 && (
            <g transform={`translate(0 ${(1 - wide) * PH})`}>
              <Stadium frame={frame} dark={dark}>
                {dark > 0 && (
                  <g>
                    <path d={`M${LONE.x + 20} -10 L${LONE.x - 34} ${LONE.y + 14} H${LONE.x + 34} Z`} fill="#FEF9C3" opacity={0.42 * dark} />
                    <ellipse cx={LONE.x} cy={LONE.y + 14} rx={34} ry={11} fill="#FEF9C3" opacity={0.85 * dark} />
                    <Mum x={LONE.x} y={LONE.y + 18} s={1.02} frame={frame} shade={1} />
                  </g>
                )}
              </Stadium>
              <rect x={82} y={12} width={230} height={48} rx={7} fill={ink} stroke="#94A3B8" strokeWidth={3} />
              <Label x={197} y={46} text="ĐÊM NHẠC AN" size={28} fill={Math.floor(frame / 6) % 2 && !dark ? colors.white : gold} />
              <Notes x={197} y={222} frame={frame} count={6} spread={110} rise={70} fill={colors.white} s={0.9} />
              <Singer x={197} y={348} s={2.15} frame={frame} back glam singing={dark < 0.5} droop={dark} />
              <Sign x={112} y={128} w={196} h={48} text="1 KHÁN GIẢ?!" size={25} fill={pink} scale={pop(oneAt + 4)} />
            </g>
          )}
        </Panel>
      </Stage>
      {pollAt < NEVER && [0, 8, 16].map((d) => <Boom key={d} name="tick" at={pollAt + d} />)}
      <Boom name="ding" at={pollAt < NEVER ? pollAt + 24 : NEVER} />
      <Boom name="whoosh" at={stadiumAt < NEVER ? stadiumAt - 6 : NEVER} volume={0.35} />
      <Boom name="thud" at={oneAt < NEVER ? oneAt - 6 : NEVER} volume={0.7} />
    </>
  );
};

// --- karaoke-wedding -----------------------------------------------------------

export const KaraokeWedding = ({ shot, unit, cue }: Props<"karaoke-wedding">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const clockAt = at(shot.clock_at);
  const askAt = at(shot.ask_at);
  const handsAt = at(shot.hands_at);
  const dungAt = at(shot.dung_at);
  const turn = over(frame, askAt - 6, 14);
  const spin = over(frame, clockAt - 4, 44);
  const hands = (i: number) => frame >= handsAt + (i % 10) * 2 && i !== SULK;
  const up = Array.from({ length: STAYED }, (_, i) => i).filter(hands).length;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="karaoke-wedding" x={0} y={0} w={PW} h={PH} fill="#FBCFE8">
          <g transform={`translate(${-turn * (PW + 10)} 0)`}>
            <path d={Array.from({ length: 7 }, (_, i) => `M${i * 62 - 10} 0 V262`).join(" ")} stroke="#F9A8D4" strokeWidth={26} />
            <rect x={-5} y={262} width={410} height={95} fill={red} stroke={ink} strokeWidth={3} />
            <path d="M-5 284 H400" stroke="#B91C1C" strokeWidth={4} />
            <Lights frame={frame} />
            <Speaker x={42} y={300} s={1.35} frame={frame} />
            <Speaker x={352} y={300} s={1.35} frame={frame} />
            <Sign x={128} y={82} w={190} h={52} text="LỄ CƯỚI" size={34} fill={colors.white} scale={1} />
            <Notes x={197} y={196} frame={frame} count={9} spread={165} s={1.15} />
            <Singer x={197} y={326} s={3.1} frame={frame} />
            {/* two hours go by */}
            <g transform={`translate(314 88) scale(${pop(8)})`} stroke={ink} strokeWidth={3.4} strokeLinecap="round">
              <circle cx={4} cy={4} r={42} fill={ink} />
              <circle r={42} fill={colors.white} />
              {Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 -35 V-31" transform={`rotate(${i * 30})`} strokeWidth={2.4} />)}
              <path d="M0 0 V-19" transform={`rotate(${180 + spin * 60})`} strokeWidth={5.5} />
              <path d="M0 0 V-28" transform={`rotate(${spin * 720})`} stroke={red} />
              <circle r={3.4} fill={ink} />
            </g>
            <Tag x={318} y={148} w={98} h={30} text="2 TIẾNG" size={19} fill={gold} scale={pop(clockAt + 12)} />
          </g>
          {turn > 0 && (
            <g transform={`translate(${(1 - turn) * (PW + 10)} 0)`}>
              <rect width={PW} height={PH} fill="#FED7AA" />
              <rect x={-5} y={150} width={410} height={205} fill="#FDBA74" stroke={ink} strokeWidth={2.6} />
              <Lights frame={frame} y={-8} />
              {/* the stools nobody sits on any more */}
              {Array.from({ length: 26 }, (_, i) => <Stool key={i} x={18 + (i % 13) * 30 + (i > 12 ? 8 : 0)} y={i > 12 ? 192 : 168} s={i > 12 ? 1 : 0.86} />)}
              {Array.from({ length: STAYED }, (_, i) => {
                const row = Math.floor(i / 10);
                const x = 26 + (i % 10) * 38;
                const y = 262 + row * 74;
                const raised = hands(i);
                const star = i === DUNG;
                const jump = raised ? Math.abs(Math.sin((frame + i * 3) * (star && frame >= dungAt ? 0.34 : 0.2))) * (star && frame >= dungAt ? 26 : 4) : 0;
                return <Person key={i} x={x} y={y - jump + 4} s={star ? 1.62 : 1.36} look={star ? "dung" : i + 1} mood={raised ? "glad" : i === SULK && frame > handsAt ? "sad" : "calm"} raise={raised ? 0.9 + 0.1 * Math.sin(frame * 0.4 + i) : 0.05} />;
              })}
              <Speech x={197} y={60} w={262} lines={["HAY KHÔNG BÀ CON?"]} fill={colors.white} scale={frame < handsAt - 6 ? pop(askAt + 8) : 0} tail={0} size={21} />
              <Sign x={197} y={58} w={330} h={62} text={`${up}/20 KHEN HAY`} size={35} fill={up === 19 ? green : colors.white} scale={pop(handsAt - 3)} />
              <Tag x={26 + (DUNG % 10) * 38} y={176} w={86} h={30} text="DŨNG" size={21} fill={colors.sky} scale={pop(dungAt)} tilt={-4} />
            </g>
          )}
        </Panel>
      </Stage>
      {clockAt < NEVER && [0, 7, 14, 21, 28, 35].map((d) => <Boom key={d} name="tick" at={clockAt + d} />)}
      <Boom name="whoosh" at={askAt < NEVER ? askAt - 6 : NEVER} volume={0.3} />
      {handsAt < NEVER && [0, 6, 12, 18].map((d) => <Boom key={d} name="pop" at={handsAt + d} />)}
      <Boom name="boing" at={dungAt} volume={0.35} />
    </>
  );
};

// --- karaoke-fame --------------------------------------------------------------

export const KaraokeFame = ({ shot, unit, cue }: Props<"karaoke-fame">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const sumAt = at(shot.sum_at);
  const rateAt = at(shot.rate_at);
  const quitAt = at(shot.quit_at);
  const star = over(frame, quitAt - 4, 10);
  const since = frame - quitAt;
  const leap = since > 0 ? Math.abs(Math.sin(since * 0.16)) * 16 : 0;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="karaoke-fame" x={0} y={0} w={PW} h={PH} fill={star > 0.5 ? "#F5D0FE" : "#E0F2FE"}>
          {star > 0.5 ? <Rays x={140} y={210} frame={frame} fill="#E879F9" opacity={0.45} /> : (
            <g stroke={ink} strokeWidth={2.6}>
              <rect x={20} y={24} width={92} height={74} fill="#BAE6FD" />
              <path d="M66 24 V98 M20 61 H112" />
              <circle cx={91} cy={43} r={8 + Math.sin(frame * 0.1)} fill={gold} />
            </g>
          )}
          <rect x={-5} y={280} width={410} height={75} fill="#CBD5E1" stroke={ink} strokeWidth={2.6} />
          {/* the sum */}
          <g transform={`translate(${star * 8} ${-star * 210}) rotate(${star * 8} 260 70)`} stroke={ink} strokeWidth={3}>
            <rect x={134} y={20} width={246} height={118} rx={6} fill={wood} />
            <rect x={143} y={29} width={228} height={100} fill="#166534" />
            <g stroke="none" opacity={frame >= sumAt ? 1 : 0}>
              <Label x={190} y={70} text="19" size={38} fill={colors.white} />
              <Label x={190} y={118} text="20" size={38} fill={colors.white} />
              <path d="M162 79 H218" stroke={colors.white} strokeWidth={5} strokeLinecap="round" />
            </g>
            <g stroke="none" transform={`translate(294 95) scale(${pop(rateAt)})`}><Label x={0} y={0} text="= 95%" size={42} fill={gold} /></g>
          </g>
          {/* the boss, and An at his desk, then on top of it */}
          <Person x={324} y={330} s={2.55} look="sep" mood={star > 0.5 ? "shock" : "calm"} raise={star > 0.5 ? 0.85 + 0.1 * Math.sin(frame * 0.5) : 0.1} />
          {star > 0.5 ? (
            <Singer x={140} y={262 - leap} s={2.75} frame={frame} glam />
          ) : (
            <Person x={128} y={318} s={2.7} look="an" mood={frame >= rateAt ? "glad" : "calm"} raise={frame >= rateAt ? 0.6 : 0.35 + 0.2 * Math.sin(frame * 0.35)} />
          )}
          <g stroke={ink} strokeWidth={2.8} strokeLinejoin="round">
            <rect x={36} y={262} width={208} height={15} rx={4} fill={wood} />
            <path d="M50 277 V340 M230 277 V340" strokeWidth={9} />
            {star < 0.5 && <><rect x={48} y={216} width={56} height={40} rx={4} fill="#334155" /><path d="M76 256 V262" strokeWidth={7} /></>}
          </g>
          {/* the paperwork goes up in the air */}
          {since > 0 && Array.from({ length: 16 }, (_, i) => {
            const out = 1 - (1 - Math.min(1, since / 18)) ** 3;
            return <rect key={i} x={-10} y={-13} width={20} height={26} fill={colors.white} stroke={ink} strokeWidth={2} transform={`translate(${140 + (noise(i, 1) - 0.5) * 400 * out + Math.sin(since * 0.1 + i) * 8} ${240 - (60 + noise(i, 2) * 170) * out + Math.max(0, since - 10) * (0.8 + noise(i, 3))}) rotate(${noise(i, 4) * 360 + since * 4})`} />;
          })}
          {star > 0.5 && <Notes x={140} y={150} frame={frame} count={6} spread={110} rise={80} />}
          <Sign x={150} y={48} w={252} h={64} text="CA SĨ AN" size={44} fill={gold} scale={pop(quitAt + 2) * (1 + 0.03 * Math.sin(frame * 0.4))} />
          <Speech x={318} y={150} w={116} lines={["GÌ VẬY?!"]} fill={colors.white} scale={pop(quitAt + 14)} tail={4} size={21} />
        </Panel>
      </Stage>
      <Boom name="tick" at={sumAt} />
      <Boom name="ding" at={rateAt} />
      <Boom name="whoosh" at={quitAt} volume={0.35} />
      <Boom name="pop" at={quitAt < NEVER ? quitAt + 14 : NEVER} />
    </>
  );
};

// --- karaoke-camera ------------------------------------------------------------

// Twenty of the hundred, scattered over the yard, stay to the end.
const staysOn = (i: number) => (i * 37) % GUESTS < STAYED;

export const KaraokeCamera = ({ shot, unit, cue }: Props<"karaoke-camera">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const rewindAt = at(shot.rewind_at);
  const fullAt = at(shot.full_at);
  const leaveAt = at(shot.leave_at);
  const leftAt = at(shot.left_at);
  const run = 34;
  const backBy = Math.max(rewindAt + run + 10, fullAt);
  const goneBy = Math.max(leaveAt + run + 20, leftAt);
  const rewinding = frame >= rewindAt && frame < backBy;
  // 1 in the yard, 0 out of the gate. Leavers stream in backwards, then flee.
  const inside = (k: number) => {
    const order = noise(k, 9);
    if (frame < leaveAt - 6) return interpolate(frame, [rewindAt + order * (backBy - rewindAt - run), rewindAt + order * (backBy - rewindAt - run) + run], [0, 1], clamp);
    const from = leaveAt - 6 + order * (goneBy - leaveAt + 6 - run);
    return 1 - interpolate(frame, [from, from + run], [0, 1], clamp);
  };
  const here = STAYED + Array.from({ length: GUESTS }, (_, i) => i).filter((i) => !staysOn(i) && inside(i) > 0.45).length;
  // Minutes past 18:00.
  const minutes = Math.round(frame < leaveAt - 6 ? 120 * (1 - over(frame, rewindAt, backBy - rewindAt)) : 8 + 112 * over(frame, leaveAt - 6, goneBy - leaveAt + 6));
  const clock = `${18 + Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
  const gate = { x: 340, y: 246 };
  return (
    <>
      <Stage unit={unit}>
        <Panel id="karaoke-camera" x={0} y={0} w={PW} h={PH} fill="#D1FAE5">
          <rect x={-5} y={96} width={410} height={260} fill="#A7F3D0" stroke={ink} strokeWidth={2.6} />
          {/* the wedding stage at the back */}
          <rect x={20} y={48} width={150} height={52} fill="#FBCFE8" stroke={ink} strokeWidth={2.6} />
          <Speaker x={40} y={106} s={0.56} frame={frame} />
          <Speaker x={150} y={106} s={0.56} frame={frame} />
          <Singer x={95} y={108} s={1.05} frame={frame} singing={!rewinding} />
          {!rewinding && <Notes x={95} y={60} frame={frame} count={6} spread={90} rise={36} s={0.72} />}
          {/* the road outside, the wall and its gate */}
          <path d="M306 96 H400 V356 H306 Z" fill="#94A3B8" stroke={ink} strokeWidth={2.6} />
          <path d="M300 96 V196 M300 296 V356" stroke={ink} strokeWidth={13} />
          <path d="M300 98 V194 M300 298 V356" stroke="#FEF3C7" strokeWidth={8} />
          {Array.from({ length: GUESTS }, (_, i) => i)
            .map((i) => ({ i, x: 20 + (i % 10) * 27 + (Math.floor(i / 10) % 2) * 9, y: 140 + Math.floor(i / 10) * 21.5 }))
            .map(({ i, x, y }) => {
              const stays = staysOn(i);
              const t = stays ? 1 : inside(i);
              if (t <= 0) return null;
              const out = 1 - t;
              // to the gate, then up or down the road
              const gx = out < 0.6 ? x + (gate.x - 32 - x) * (out / 0.6) : gate.x - 32 + (out - 0.6) * 90;
              const gy = out < 0.6 ? y + (gate.y - y) * smooth(out / 0.6) : gate.y + (out - 0.6) * (i % 2 ? 330 : -400);
              const moving = out > 0 && out < 1;
              const fleeing = frame >= leaveAt - 6 && !stays;
              return <Person key={i} x={gx} y={gy} s={0.56} look={i === 73 ? "dung" : i + 1} mood={fleeing ? "shock" : "calm"} raise={fleeing ? 1.12 : 0.05} step={moving ? frame * 0.8 + i : 0} />;
            })}
          {/* the gate's arch of flowers */}
          <g stroke={ink} strokeWidth={2}>
            <path d="M300 194 V150 M300 298 V190" stroke="none" />
            {[190, 302].map((y) => Array.from({ length: 4 }, (_, k) => <circle key={`${y}${k}`} cx={294 + (k % 2) * 12} cy={y - 6 + Math.floor(k / 2) * 12} r={7} fill={k % 2 ? "#F472B6" : colors.white} />))}
          </g>
          {/* the recorder's overlay */}
          {Array.from({ length: 20 }, (_, i) => <rect key={i} y={i * 18 + ((frame * 0.7) % 18)} width={PW} height={2} fill={ink} opacity={0.07} />)}
          {rewinding && [0, 1, 2].map((i) => <rect key={i} y={((frame * 23 + i * 130) % 380) - 20} width={PW} height={9 + i * 5} fill={colors.white} opacity={0.6} />)}
          <rect width={PW} height={40} fill={ink} />
          <circle cx={22} cy={20} r={7} fill={red} opacity={Math.floor(frame / 12) % 2 || rewinding ? 1 : 0.2} />
          <Label x={38} y={27} text={rewinding ? "◀◀ TUA LẠI" : "CAMERA CỔNG"} size={19} fill={colors.white} anchor="start" />
          <Label x={346} y={29} text={clock} size={26} fill={gold} />
          <Sign x={280} y={78} w={204} h={56} text={`${here} KHÁCH`} size={31} fill={here > 90 ? green : here <= 24 && frame > leaveAt ? pink : colors.white} scale={pop(4) * (1 + 0.08 * Math.max(0, 1 - Math.abs(frame - (frame < leaveAt ? backBy : goneBy)) / 8))} tilt={-1} />
          <Speech x={112} y={176} w={174} lines={["Á, LỖ TAI TÔI!"]} fill={colors.white} scale={pop(leaveAt + 4) * (1 - over(frame, goneBy - 6, 6))} tail={36} size={21} />
        </Panel>
      </Stage>
      <Boom name="whoosh" at={rewindAt < NEVER ? rewindAt + 8 : NEVER} volume={0.35} />
      <Boom name="ding" at={fullAt} />
      {leaveAt < NEVER && [4, 12, 20, 28, 36].map((d) => <Boom key={d} name="pop" at={leaveAt + d} volume={0.35} />)}
      <Boom name="thud" at={leftAt} volume={0.7} />
    </>
  );
};

// --- karaoke-lamp --------------------------------------------------------------

export const KaraokeLamp = ({ shot, unit, cue }: Props<"karaoke-lamp">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const shakeAt = at(shot.shake_at);
  const goneAt = at(shot.gone_at);
  const allAt = at(shot.all_at);
  const rateAt = at(shot.rate_at);
  const off = over(frame, goneAt - 4, 10) * (1 - over(frame, allAt - 2, 12));
  const all = over(frame, allAt - 2, 12);
  const shaking = frame >= shakeAt && frame < goneAt;
  const rate = Math.round(interpolate(frame, [rateAt - 4, rateAt + 18], [95, 19], clamp));
  const walk = over(frame, 4, 40);
  return (
    <>
      <Stage unit={unit}>
        <Panel id="karaoke-lamp" x={0} y={0} w={PW} h={PH} fill="#E0E7FF">
          <rect x={-5} y={116} width={410} height={240} fill={all > 0.5 ? "#FEF08A" : "#C7D2FE"} stroke={ink} strokeWidth={2.6} />
          <path d="M330 20 L262 356 H398 Z" fill="#FEF08A" opacity={0.9 * off} />
          {/* outside: the eighty who left */}
          {Array.from({ length: GUESTS - STAYED }, (_, i) => {
            const c = i % 10;
            const r = Math.floor(i / 10);
            const enter = pop(c * 1.2 + r);
            return (
              <g key={i} transform={`translate(${20 + c * 25 + (shaking ? Math.sin(frame * 0.7 + i) * 3 : 0)} ${148 + r * 25.5}) scale(${0.98 * enter}) rotate(${shaking ? Math.sin(frame * 0.7 + i) * 14 : Math.sin(frame * 0.1 + i) * 3})`}>
                <circle r={13} fill={frame >= shakeAt + c * 1.5 ? red : "#A5B4FC"} stroke={ink} strokeWidth={1.4} />
                <Head look={i + 1} mood={frame >= shakeAt + c * 1.5 ? "sad" : "calm"} />
              </g>
            );
          })}
          {/* inside: the twenty who stayed */}
          {Array.from({ length: STAYED }, (_, i) => {
            const c = i % 4;
            const r = Math.floor(i / 4);
            const happy = i !== SULK;
            const bob = Math.abs(Math.sin(frame * 0.18 + i)) * 3;
            return (
              <g key={i} transform={`translate(${290 + c * 28} ${156 + r * 41 - bob}) scale(${1.05 * pop(6 + r * 2)})`}>
                <circle r={14} fill={happy ? green : red} stroke={ink} strokeWidth={1.4} />
                <Head look={i === DUNG ? "dung" : i + 1} mood={happy ? "glad" : "sad"} />
              </g>
            );
          })}
          {/* the wall between them */}
          <path d="M267 116 V350" stroke={ink} strokeWidth={9} /><path d="M267 118 V350" stroke="#FEF3C7" strokeWidth={4} />
          {/* Bình goes round asking */}
          {frame < goneAt && <Person x={-20 + walk * 160} y={344} s={1.8} look="binh" mood={frame >= shakeAt + 6 ? "shock" : "calm"} raise={0.4} step={walk < 1 ? frame * 0.5 : 0} />}
          {frame < goneAt && <Speech x={150} y={214} w={130} lines={["HAY KHÔNG?"]} fill={colors.white} scale={pop(20) * (frame < shakeAt ? 1 : 0)} tail={0} size={18} />}
          <Sign x={134} y={192} w={182} h={56} text="KHÔNG!" size={38} fill={red} color={colors.white} scale={frame < goneAt ? pop(shakeAt + 6) : 0} />
          <Tag x={132} y={62} w={226} h={50} text="80 NGƯỜI BỎ VỀ" size={24} fill={colors.white} scale={frame < goneAt ? pop(10) : 0} tilt={-2} />
          <Tag x={328} y={62} w={106} h={50} text="20 Ở LẠI" size={21} fill={green} scale={frame < goneAt ? pop(18) : 0} tilt={3} />
          {/* the dark, and An's lamp */}
          <rect width={262} height={PH} fill="#0F172A" opacity={0.86 * off} />
          {off > 0.3 && <g opacity={off}><Label x={131} y={232} text="VỀ HẾT RỒI" size={34} fill={colors.white} /></g>}
          {Math.max(off, all) > 0 && <path d="M306 -4 H354 L364 26 H296 Z" fill={gold} stroke={ink} strokeWidth={2.8} opacity={Math.max(off, all)} />}
          <Sign x={140} y={60} w={252} h={78} text={all > 0.3 ? `${rate}%` : "95%"} size={62} fill={all > 0.3 && rate < 60 ? pink : green} scale={pop(goneAt + 8) * (1 + (rate === 19 ? 0.04 * Math.sin(frame * 0.4) : 0))} />
          <Tag x={140} y={114} w={196} h={30} text={all > 0.3 ? "HỎI ĐỦ 100 NGƯỜI" : "CHỈ HỎI 20 NGƯỜI"} size={18} fill={colors.white} scale={pop(goneAt + 14)} />
        </Panel>
      </Stage>
      {shakeAt < NEVER && <Boom name="stamp" at={shakeAt + 6} />}
      <Boom name="thud" at={goneAt} volume={0.6} />
      <Boom name="whoosh" at={allAt} volume={0.35} />
      {rateAt < NEVER && [0, 5, 10, 15].map((d) => <Boom key={d} name="tick" at={rateAt + d} />)}
      <Boom name="stamp" at={rateAt < NEVER ? rateAt + 20 : NEVER} />
    </>
  );
};

// --- karaoke-headphones --------------------------------------------------------

export const KaraokeHeadphones = ({ shot, unit, cue }: Props<"karaoke-headphones">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const phonesAt = at(shot.phones_at);
  const on = frame >= phonesAt;
  const beat = Math.sin(frame * 0.42);
  // The camera pushes in on his ears.
  const zoom = 1 + 0.34 * over(frame, phonesAt - 4, 12);
  return (
    <>
      <Stage unit={unit}>
        <Panel id="karaoke-headphones" x={0} y={0} w={PW} h={PH} fill={on ? "#FDE68A" : "#BAE6FD"}>
          <Rays x={197} y={180} frame={frame} fill={on ? colors.orange : "#7DD3FC"} opacity={0.5} />
          <g transform={`translate(197 200) scale(${zoom}) translate(-197 -200)`}>
            <Singer x={54} y={150} s={1.4} frame={frame} />
            <Notes x={54} y={86} frame={frame} count={4} spread={56} rise={40} s={0.8} />
            <g transform={`rotate(${beat * 5} 197 360)`}>
              <Person x={197} y={420} s={5} look="dung" mood="glad" raise={0.12} />
              {/* eyes shut, lost in his own music */}
              <g transform="translate(197 200) scale(5)" stroke={ink} strokeWidth={1.5} strokeLinecap="round" fill="none">
                <path d="M-7 -2 H7 V3.5 H-7 Z" fill={skin} stroke="none" />
                <path d="M-6 1.5 Q-4 -1.5 -2 1.5 M2 1.5 Q4 -1.5 6 1.5" />
              </g>
            </g>
          </g>
          {on && [-1, 1].map((d) => [0, 1, 2].map((k) => {
            const t = ((frame - phonesAt + k * 8) % 24) / 24;
            return <path key={`${d}${k}`} d={`M${197 + d * (106 + t * 60)} ${190 - 26 - t * 24} Q${197 + d * (124 + t * 78)} 200 ${197 + d * (106 + t * 60)} ${210 + 26 + t * 24}`} fill="none" stroke={ink} strokeWidth={6 * (1 - t) + 1} strokeLinecap="round" opacity={1 - t} />;
          }))}
          <Thumb x={330} y={270} s={2.5 * pop(6)} tilt={10 + beat * 6} />
          <Speech x={306} y={92} w={150} lines={["HAY QUÁ!"]} fill={colors.white} scale={on ? 0 : pop(6)} tail={-34} size={27} />
          <Sign x={197} y={46} w={338} h={60} text="NGHE NHẠC KHÁC!" size={32} fill={colors.white} scale={pop(phonesAt + 5)} />
        </Panel>
      </Stage>
      <Boom name="pop" at={6} />
      <Boom name="boing" at={phonesAt} volume={0.4} />
    </>
  );
};

// --- karaoke-app ---------------------------------------------------------------

const Star = ({ x, y, s, on = true }: { x: number; y: number; s: number; on?: boolean }) =>
  s > 0.01 ? (
    <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 -12 L3.6 -4 L12 -3.4 L5.6 2.6 L7.6 11 L0 6.4 L-7.6 11 L-5.6 2.6 L-12 -3.4 L-3.6 -4 Z" fill={on ? gold : colors.white} stroke={ink} strokeWidth={2} strokeLinejoin="round" />
  ) : null;

export const KaraokeApp = ({ shot, unit, cue }: Props<"karaoke-app">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const deleteAt = at(shot.delete_at);
  const starsAt = at(shot.stars_at);
  const nameAt = at(shot.name_at);
  const meanAt = at(shot.mean_at);
  const PEOPLE = 12;
  const fans = [1, 6, 8, 11];
  const score = interpolate(frame, [starsAt, starsAt + 26], [2.1, 4.9], clamp);
  const bin = { x: 52, y: 318 };
  return (
    <>
      <Stage unit={unit}>
        <Panel id="karaoke-app" x={0} y={0} w={PW} h={PH} fill="#DDD6FE">
          {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={10 + (i % 6) * 76} cy={20 + Math.floor(i / 6) * 70 + Math.sin(frame * 0.07 + i) * 4} r={5} fill="#C4B5FD" />)}
          <rect x={-5} y={312} width={410} height={45} fill="#A78BFA" stroke={ink} strokeWidth={2.6} />
          {/* the phone, a house with a survey on its wall */}
          <rect x={117} y={14} width={250} height={322} rx={24} fill={ink} />
          <rect x={111} y={8} width={250} height={322} rx={24} fill="#334155" stroke={ink} strokeWidth={3} />
          <rect x={121} y={22} width={230} height={294} rx={12} fill={colors.white} stroke={ink} strokeWidth={2.4} />
          <rect x={210} y={12} width={52} height={6} rx={3} fill={ink} />
          <Label x={236} y={50} text="BẠN THÍCH APP?" size={21} />
          {[0, 1, 2, 3, 4].map((i) => <Star key={i} x={160 + i * 38} y={77} s={1.35 * (1 + 0.25 * Math.max(0, 1 - Math.abs(frame - starsAt - i * 5) / 6))} on={score >= i + 0.6} />)}
          <Label x={236} y={128} text={`${score.toFixed(1).replace(".", ",")} / 5`} size={32} fill={score > 4 ? "#16A34A" : red} />
          <path d="M121 222 H351 M121 312 H351" stroke={ink} strokeWidth={2.4} />
          <rect x={122} y={223} width={228} height={12} fill="#E9D5FF" /><rect x={122} y={304} width={228} height={11} fill="#E9D5FF" />
          {/* the people in it: the cross ones bin the app and walk out */}
          {Array.from({ length: PEOPLE }, (_, i) => {
            const row = Math.floor(i / 6);
            const x0 = 144 + (i % 6) * 37;
            const y0 = 222 + row * 90;
            const fan = fans.includes(i);
            const go = fan ? 0 : interpolate(frame, [deleteAt - 4 + i * 2.4, deleteAt + 34 + i * 2.4], [0, 1], clamp);
            if (go >= 1) return null;
            const cross = !fan && frame >= deleteAt - 26;
            const x = x0 - go * (x0 + 40);
            const y = y0 + (go > 0 ? smooth(Math.min(1, go * 1.6)) * (326 - y0) : 0);
            const lift = fan && frame >= starsAt ? 0.95 : cross ? 0.35 : 0.08;
            return (
              <g key={i}>
                <Person x={x} y={y - (fan && frame >= starsAt ? Math.abs(Math.sin(frame * 0.25 + i)) * 5 : 0)} s={1.18} look={i + 2} mood={fan ? (frame >= starsAt - 10 ? "glad" : "calm") : cross ? "sad" : "calm"} raise={lift} step={go > 0 ? frame * 0.7 : 0} />
                {fan && <Star x={x} y={y - 84} s={1.05 * pop(starsAt + 4 + i)} />}
              </g>
            );
          })}
          {/* the app icons land in the bin */}
          {frame >= deleteAt && frame < deleteAt + 60 && Array.from({ length: 8 }, (_, i) => {
            const t = interpolate(frame, [deleteAt + i * 4, deleteAt + i * 4 + 20], [0, 1], clamp);
            return t > 0 && t < 1 ? (
              <g key={i} transform={`translate(${200 - t * (200 - bin.x)} ${230 - Math.sin(t * Math.PI) * 120 + t * 50}) rotate(${t * -400})`}>
                <rect x={-13} y={-13} width={26} height={26} rx={7} fill={colors.orange} stroke={ink} strokeWidth={2.4} />
                <path d="M-5 -5 L5 5 M5 -5 L-5 5" stroke={colors.white} strokeWidth={3.4} strokeLinecap="round" />
              </g>
            ) : null;
          })}
          <g transform={`translate(${bin.x} ${bin.y}) rotate(${frame >= deleteAt + 16 && frame < deleteAt + 56 ? Math.sin(frame * 1.3) * 5 : 0})`} stroke={ink} strokeWidth={3} strokeLinejoin="round">
            <path d="M-29 -62 H29 L23 4 H-23 Z" fill="#94A3B8" />
            <path d="M-11 -50 L-9 -8 M0 -50 V-8 M11 -50 L9 -8" strokeWidth={3.4} />
            <rect x={-34} y={-72} width={68} height={12} rx={4} fill="#CBD5E1" />
          </g>
          <Tag x={54} y={222} w={92} h={34} text="ĐÃ XOÁ" size={20} fill={pink} scale={pop(deleteAt + 14)} tilt={-5} />
          <Sign x={197} y={176} w={360} h={74} text="SELECTION BIAS" size={39} fill={gold} scale={pop(nameAt)} />
          <Sign x={214} y={242} w={272} h={52} text="HỎI LỆCH NGƯỜI" size={29} fill={colors.white} scale={pop(meanAt)} tilt={1} />
        </Panel>
      </Stage>
      {deleteAt < NEVER && [18, 26, 34, 42].map((d) => <Boom key={d} name="thud" at={deleteAt + d} volume={0.35} />)}
      {starsAt < NEVER && [0, 5, 10, 15].map((d) => <Boom key={d} name="tick" at={starsAt + d} />)}
      <Boom name="ding" at={starsAt < NEVER ? starsAt + 24 : NEVER} />
      <Boom name="pop" at={meanAt} />
    </>
  );
};

// --- karaoke-door --------------------------------------------------------------

export const KaraokeDoor = ({ shot, unit, cue }: Props<"karaoke-door">) => {
  const frame = useCurrentFrame();
  const at = useAt(cue);
  const pop = usePopAt();
  const openAt = at(shot.open_at);
  const open = over(frame, openAt - 8, 22);
  const walk = over(frame, 4, 34);
  const gap = { x: 104, y: 34, w: 250, h: 262 };
  const turn = 1 - 0.84 * open;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="karaoke-door" x={0} y={0} w={PW} h={PH} fill={open > 0.5 ? "#FECACA" : "#CFFAFE"}>
          <Rays x={229} y={160} frame={frame} fill={open > 0.5 ? pink : "#A5F3FC"} />
          <rect x={-5} y={292} width={410} height={65} fill="#E2E8F0" stroke={ink} strokeWidth={2.6} />
          {/* behind the number: everyone who left */}
          <defs><clipPath id="karaoke-door-gap"><rect x={gap.x} y={gap.y} width={gap.w} height={gap.h} /></clipPath></defs>
          <g clipPath="url(#karaoke-door-gap)">
            <rect x={gap.x} y={gap.y} width={gap.w} height={gap.h} fill="#7F1D1D" />
            {Array.from({ length: 40 }, (_, i) => {
              const r = Math.floor(i / 8);
              const c = i % 8;
              return <Person key={i} x={gap.x + 14 + c * 33 + (r % 2) * 10} y={118 + r * 46 - Math.abs(Math.sin(frame * 0.2 + i)) * 4 * open} s={1.15} look={i + 1} mood="shock" raise={1.12} />;
            })}
            <rect x={gap.x} y={gap.y} width={gap.w} height={gap.h} fill="#0F172A" opacity={0.75 * (1 - open)} />
          </g>
          <rect x={gap.x} y={gap.y} width={gap.w} height={gap.h} fill="none" stroke={ink} strokeWidth={6} />
          {/* the pretty number, hinged on the right */}
          <g transform={`translate(${gap.x + gap.w} 0) scale(${turn} 1)`}>
            <path d={`M${-gap.w} ${gap.y - open * 14} L0 ${gap.y} V${gap.y + gap.h} L${-gap.w} ${gap.y + gap.h + open * 14} Z`} fill={gold} stroke={ink} strokeWidth={5} strokeLinejoin="round" />
            <path d={`M${-gap.w + 14} ${gap.y + 14} H-14 V${gap.y + gap.h - 14} H${-gap.w + 14} Z`} fill="none" stroke={colors.white} strokeWidth={4} />
            <Label x={-gap.w / 2} y={gap.y + 164} text="95%" size={104} />
            <circle cx={-gap.w + 28} cy={gap.y + 196} r={9} fill={colors.white} stroke={ink} strokeWidth={3} />
          </g>
          {open < 0.2 && Array.from({ length: 9 }, (_, i) => {
            const t = Math.abs(Math.sin(frame * 0.09 + i * 1.3));
            const x = gap.x + 22 + noise(i, 1) * (gap.w - 44);
            const y = gap.y + 20 + noise(i, 2) * (gap.h - 40);
            return <path key={i} transform={`translate(${x} ${y}) scale(${t * 1.2})`} d="M0 -13 Q2 -2 13 0 Q2 2 0 13 Q-2 2 -13 0 Q-2 -2 0 -13 Z" fill={colors.white} stroke={ink} strokeWidth={1.6} />;
          })}
          <Person x={-24 + walk * 84} y={334} s={2.75} look="binh" mood={open > 0.5 ? "shock" : "calm"} raise={open > 0 ? 0.62 : walk >= 1 ? 0.5 : 0.1} step={walk < 1 ? frame * 0.4 : 0} />
          <Sign x={214} y={312} w={300} h={50} text="80 NGƯỜI ĐÃ BỎ VỀ" size={26} fill={colors.white} scale={pop(openAt + 14)} tilt={-1} />
        </Panel>
      </Stage>
      <Boom name="whoosh" at={openAt < NEVER ? openAt - 8 : NEVER} volume={0.4} />
      <Boom name="stamp" at={openAt < NEVER ? openAt + 14 : NEVER} />
    </>
  );
};

// --- karaoke-mum ---------------------------------------------------------------

export const KaraokeMum = ({ shot, unit, cue }: Props<"karaoke-mum">) => {
  const frame = useCurrentFrame();
  const pop = usePopAt();
  const at = useAt(cue);
  const mumAt = at(shot.mum_at);
  const callAt = at(shot.call_at);
  const down = over(frame, 6, Math.max(20, mumAt - 8));
  const lit = over(frame, mumAt - 4, 10);
  const call = frame >= callAt ? 1 : 0;
  const since = frame - callAt;
  const shake = call ? Math.sin(since * 2.3) * 6 * Math.max(0, 1 - since / 26) : 0;
  const x = LONE.x - down * 34;
  const y = LONE.y + 18 + down * 156;
  const s = 1.02 + down * 1.75;
  return (
    <>
      <Stage unit={unit}>
        <Panel id="karaoke-mum" x={0} y={0} w={PW} h={PH} fill={night}>
          <g transform={`translate(${shake} ${shake * 0.5})`}>
            <Stadium frame={frame} dark={1 - 0.75 * lit} />
            <path d={`M${x + 24} -10 L${x - 34 * s * 0.8} ${y} H${x + 34 * s * 0.8} Z`} fill="#FEF9C3" opacity={0.4} />
            <ellipse cx={x} cy={y} rx={30 * s * 0.8} ry={9 * s * 0.7} fill="#FEF9C3" opacity={0.85} />
            <Mum x={x} y={y} s={s} frame={frame} shade={1 - lit} call={call} step={down < 1 ? frame * 0.35 : 0} />
            <g transform="translate(-92 0)"><Singer x={197} y={340} s={2.4} frame={frame} glam singing={false} droop={call ? 1 : 0} /></g>
            <Speech x={106} y={150} w={96} lines={["MÁ?!"]} fill={colors.white} scale={call ? 0 : pop(mumAt + 8)} tail={0} size={29} />
            <Tag x={x} y={y - 206} w={126} h={34} text="MÁ CỦA AN" size={19} fill={"#C4B5FD"} scale={call ? 0 : pop(mumAt)} />
            {call > 0 && <Sign x={197} y={74} w={344} h={86} text="VỀ ĂN CƠM!" size={49} fill={red} color={colors.white} scale={pop(callAt) * (1 + 0.04 * Math.sin(frame * 0.7))} tilt={-3} />}
            {call > 0 && [0, 1, 2].map((k) => {
              const t = ((since + k * 9) % 27) / 27;
              return <circle key={k} cx={x} cy={y - 100} r={34 + t * 130} fill="none" stroke={colors.white} strokeWidth={4 * (1 - t)} opacity={1 - t} />;
            })}
          </g>
        </Panel>
      </Stage>
      <Boom name="ding" at={mumAt} />
      <Boom name="impact" at={callAt} volume={0.45} />
    </>
  );
};
