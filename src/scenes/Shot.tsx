import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { Shot } from "../schema";
import { Avatar, type Character } from "../Characters";
import { IconTile, type Icon } from "../Icons";
import { box, colors } from "../theme";
import { Fork, Lines, Scatter } from "./Causal";
import { Countdown, Follow, Shout } from "./Moments";
import { Doors, Prizes } from "./Doors";
import { Games } from "./Games";
import { Birthdays, Classes } from "./Birthdays";
import { Photos } from "./Photos";
import { Plane } from "./Plane";
import { Days, Dots, Meter, Versus } from "./Charts";
import { Deliveries } from "./Deliveries";
import { Suspects } from "./Suspects";
import { Gate } from "./Gate";
import { Billboard } from "./Billboard";
import { Roulette } from "./Roulette";
import { Memory, Past, Streaks } from "./Coins";
import { Debate, Flights, Form, Retest, Tosses } from "./Cadets";
import { AwardStage, CoinFork, FairScales, FlowerDay, FlowerHill, FlowerShop, TwoLawns } from "./FlowerShop";
import { GoldHook, GoldTeach, GoldTest, GoldQuiz, GoldHeist, GoldFiles, GoldHead, GoldProof, GoldTerm, GoldCatch, GoldReal } from "./GoldShop";
import { CartHook, CartCoupon, CartTest, CartLineup, CartCrowd, CartPattern, CartTerm, CartPayback, CartCaught, CartReal, CartTip } from "./Basket";
import { GoodCrowd, NightCam, NightMarket, OneLine, ScamDeal, ShopDoor, Siren, ThiefParade } from "./Scam";
import { CandyBag, CandyBelief, CandyBuyers, CandyFactory, CandyGerm, CandyPay, CandyRelief, CandyRing, CandyTest } from "./Candy";
import { ParrotBet, ParrotBrain, ParrotExam, ParrotLesson, ParrotRide, ParrotRobot, ParrotStar, ParrotVault, ParrotWalk } from "./Parrot";
import { PhoBeard, PhoBook, PhoEye, PhoFix, PhoFuture, PhoHook, PhoLeak, PhoPeek, PhoQueue, PhoShop } from "./Pho";
import { ProphetFunnel, ProphetGrab, ProphetKnock, ProphetOffer, ProphetPile, ProphetSieve, ProphetSplit, ProphetTexts } from "./Prophet";
import { Bumpy, Fleet, Flood, Fund, Pullback, Stall } from "./Insurance";
import { WatchHook, WatchRule, WatchMarket, WatchSteal, WatchGate, WatchDial, WatchDog, WatchTerm, WatchCatch, WatchAsk } from "./Watchdog";

export type Cue = (phrase?: string) => number | undefined;
export type Props<T extends Shot["type"]> = {
  shot: Extract<Shot, { type: T }>;
  durationInFrames: number;
  unit: number;
  cue: Cue;
};

// Bouncy pop-in (scale with overshoot, fade, lift), starting at `delay` frames.
export const usePop = (delay = 0, from: "below" | "right" = "below") => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 11, stiffness: 160, mass: 0.7 } });
  const offset = (1 - p) * 60;
  return {
    opacity: Math.min(1, p * 1.5),
    transform: `${from === "right" ? `translateX(${offset * 3}px)` : `translateY(${offset}px)`} scale(${0.7 + 0.3 * p})`,
  } satisfies CSSProperties;
};

// A sound effect at `delay` frames into the shot.
export const Sfx = ({ name, delay, volume = 0.3 }: { name: string; delay: number; volume?: number }) =>
  delay >= 0 ? (
    <Sequence from={delay} layout="none">
      <Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} />
    </Sequence>
  ) : null;

// Item i of n: at its cue if it has one, otherwise spread over the first 70 % of the shot.
export const when = (cue: Cue, at: string | undefined, index: number, count: number, durationInFrames: number) =>
  Math.max(0, cue(at) ?? Math.round((durationInFrames * 0.7 * index) / Math.max(count, 1)));

const Centre = ({ children, unit, gap = 28 }: { children: ReactNode; unit: number; gap?: number }) => (
  <AbsoluteFill
    style={{ alignItems: "center", justifyContent: "center", padding: `0 ${40 * unit}px`, gap: gap * unit, flexDirection: "column" }}
  >
    {children}
  </AbsoluteFill>
);

// Words pop in one after another.
const Headline = ({ shot, unit }: Props<"headline">) => {
  const words = shot.text.split(" ");
  const sub = usePop(words.length * 3 + 6);
  const picture = usePop(0);
  return (
    <Centre unit={unit}>
      {shot.icon && (
        <div style={{ ...picture, ...box(unit), borderRadius: 30 * unit, display: "flex", overflow: "hidden", transform: `${picture.transform} rotate(-2deg)` }}>
          <IconTile icon={shot.icon} size={300 * unit} unit={0} delay={0} />
          {shot.icon === "target" && <Sfx name="tick" delay={18} volume={0.6} />}
        </div>
      )}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: `0 ${22 * unit}px`,
          fontSize: 86 * unit,
          fontWeight: 900,
          lineHeight: 1.15,
        }}
      >
        {words.map((word, i) => (
          <Word key={i} text={word} delay={i * 3} />
        ))}
      </div>
      {shot.sub && (
        <div
          style={{
            ...sub,
            ...box(unit, 10),
            background: colors.main,
            padding: `${10 * unit}px ${30 * unit}px`,
            fontSize: 52 * unit,
            fontWeight: 900,
            textAlign: "center",
            transform: `${sub.transform} rotate(-2deg)`,
          }}
        >
          {shot.sub}
        </div>
      )}
      <Sfx name="pop" delay={0} />
    </Centre>
  );
};

const Word = ({ text, delay }: { text: string; delay: number }) => {
  const style = usePop(delay);
  return <span style={{ ...style, display: "inline-block" }}>{text}</span>;
};

// A card per character: their portrait (or initial), name and situation.
const Card = ({ label, text, character, index, delay, unit }: {
  label: string; text: string; character?: Character; index: number; delay: number; unit: number;
}) => {
  const style = usePop(delay, "right");
  const tilt = [-1.2, 1, -0.6][index % 3]!;
  return (
    <div
      style={{
        ...style,
        ...box(unit),
        transform: `${style.transform} rotate(${tilt}deg)`,
        width: "100%",
        display: "flex",
        alignItems: "center",
        gap: 28 * unit,
        background: colors.white,
        padding: `${24 * unit}px ${30 * unit}px`,
      }}
    >
      {character ? (
        <Avatar character={character} size={120 * unit} unit={unit} />
      ) : (
        <div
          style={{
            flex: "none",
            width: 120 * unit,
            height: 120 * unit,
            border: `${6 * unit}px solid ${colors.ink}`,
            borderRadius: 24 * unit,
            background: colors.main,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 56 * unit,
            fontWeight: 900,
          }}
        >
          {label.split(" ").pop()!.charAt(0)}
        </div>
      )}
      <div>
        <div style={{ fontSize: 34 * unit, fontWeight: 800 }}>{label}</div>
        <div style={{ fontSize: 44 * unit, fontWeight: 900, lineHeight: 1.2, marginTop: 4 * unit }}>{text}</div>
      </div>
      <Sfx name="pop" delay={delay} />
    </div>
  );
};

const Cards = ({ shot, durationInFrames, unit, cue }: Props<"cards">) => (
  <Centre unit={unit}>
    {shot.items.map((item, i) => (
      <Card key={i} label={item.label} text={item.text} character={item.character} index={i} delay={when(cue, item.at, i, shot.items.length, durationInFrames)} unit={unit} />
    ))}
  </Centre>
);

// Each box pops in when its cue is spoken, with its drawn icon if it has one.
const Box = ({ text, icon, delay, unit }: { text: string; icon?: Icon; delay: number; unit: number }) => {
  const style = usePop(delay);
  return (
    <div
      style={{
        ...style,
        ...box(unit),
        transform: `${style.transform} rotate(${icon === "fraud" ? 1 : -1}deg)`,
        width: "100%",
        display: "flex",
        alignItems: "center",
        gap: 30 * unit,
        background: colors.white,
        padding: `${18 * unit}px ${26 * unit}px`,
        fontSize: 50 * unit,
        fontWeight: 900,
      }}
    >
      {icon && <IconTile icon={icon} size={130 * unit} unit={unit} delay={delay} />}
      <div style={{ flex: 1, textAlign: icon ? "left" : "center" }}>{text}</div>
      <Sfx name="pop" delay={delay} volume={0.35} />
    </div>
  );
};

const Boxes = ({ shot, durationInFrames, unit, cue }: Props<"boxes">) => (
  <Centre unit={unit}>
    {shot.items.map((item, i) => (
      <Box key={i} text={item.text} icon={item.icon} delay={when(cue, item.at, i, shot.items.length, durationInFrames)} unit={unit} />
    ))}
  </Centre>
);

// Steps pop in; the arrow between them grows downwards first.
const Step = ({ text, icon, arrow, delay, unit }: { text: string; icon?: Icon; arrow: boolean; delay: number; unit: number }) => {
  const frame = useCurrentFrame();
  const style = usePop(delay + (arrow ? 6 : 0));
  const grow = interpolate(frame, [delay, delay + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: (icon ? 6 : 10) * unit, width: "100%" }}>
      {arrow && (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", opacity: grow > 0 ? 1 : 0 }}>
          <div style={{ width: 10 * unit, height: (icon ? 22 : 44) * unit * grow, background: colors.ink }} />
          <div style={{ width: 0, height: 0, borderLeft: `${18 * unit}px solid transparent`, borderRight: `${18 * unit}px solid transparent`, borderTop: `${22 * unit}px solid ${colors.ink}` }} />
        </div>
      )}
      <div
        style={{
          ...style,
          width: "100%",
          textAlign: icon ? "left" : "center",
          ...box(unit, 10),
          fontSize: (icon ? 46 : 52) * unit,
          fontWeight: 900,
          padding: icon ? `${12 * unit}px ${22 * unit}px` : `${26 * unit}px`,
          background: colors.white,
          display: "flex",
          alignItems: "center",
          justifyContent: icon ? "flex-start" : "center",
          gap: 26 * unit,
        }}
      >
        {icon && <IconTile icon={icon} size={104 * unit} unit={unit} delay={delay + (arrow ? 6 : 0)} />}
        <div style={{ flex: icon ? 1 : undefined }}>{text}</div>
      </div>
      <Sfx name="pop" delay={delay + (arrow ? 6 : 0)} volume={0.25} />
    </div>
  );
};

// Steps with icons are taller, so they sit closer together to stay inside the
// stage (below the header and mascot, above the captions).
const Flow = ({ shot, durationInFrames, unit, cue }: Props<"flow">) => (
  <Centre unit={unit} gap={shot.steps.some((step) => typeof step !== "string" && step.icon) ? 8 : 28}>
    {shot.steps.map((step, i) => {
      const { text, icon, at } = typeof step === "string" ? { text: step, icon: undefined, at: undefined } : step;
      // Cued steps start their arrow just before the phrase, so the box lands on it.
      const cued = cue(at);
      const delay = cued === undefined ? when(cue, undefined, i, shot.steps.length, durationInFrames * 0.6) : Math.max(0, cued - (i > 0 ? 6 : 0));
      return <Step key={i} text={text} icon={icon} arrow={i > 0} delay={delay} unit={unit} />;
    })}
  </Centre>
);

// A day as one bar: segments grow in turn, sized by weight; the last one
// (the point of the shot) in orange.
const Bar = ({ shot, durationInFrames, unit, cue }: Props<"bar">) => {
  const frame = useCurrentFrame();
  const total = shot.segments.reduce((sum, s) => sum + s.weight, 0);
  const last = shot.segments.length - 1;
  const delays = shot.segments.map((_, i) => when(cue, undefined, i, shot.segments.length, durationInFrames * 0.8));
  return (
    <Centre unit={unit}>
      <div
        style={{ ...box(unit), display: "flex", width: "100%", height: 130 * unit, overflow: "hidden", background: colors.white }}
      >
        {shot.segments.map((segment, i) => {
          const grow = interpolate(frame, [delays[i]!, delays[i]! + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <div
              key={i}
              style={{
                width: `${(segment.weight / total) * 100 * grow}%`,
                background: i === last ? colors.orange : [colors.sky, colors.main, colors.white][i % 3],
                borderRight: i === last || grow === 0 ? "none" : `${6 * unit}px solid ${colors.ink}`,
              }}
            />
          );
        })}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 * unit, width: "100%" }}>
        {shot.segments.map((segment, i) => (
          <Legend key={i} text={segment.label} highlight={i === last} index={i} delay={delays[i]!} unit={unit} />
        ))}
      </div>
    </Centre>
  );
};

const Legend = ({ text, highlight, index, delay, unit }: { text: string; highlight: boolean; index: number; delay: number; unit: number }) => {
  const style = usePop(delay, "right");
  return (
    <div style={{ ...style, fontSize: 46 * unit, fontWeight: 900, display: "flex", alignItems: "center", gap: 16 * unit }}>
      <span
        style={{
          width: 36 * unit,
          height: 36 * unit,
          border: `${5 * unit}px solid ${colors.ink}`,
          borderRadius: 8 * unit,
          background: highlight ? colors.orange : [colors.sky, colors.main, colors.white][index % 3],
        }}
      />
      <span style={highlight ? { background: colors.orange, padding: `0 ${10 * unit}px`, border: `${5 * unit}px solid ${colors.ink}`, borderRadius: 10 * unit } : {}}>{text}</span>
      <Sfx name="tick" delay={delay} volume={0.5} />
    </div>
  );
};

// One bar per person, to true scale. Optional steps, each at its cue: bars
// level out to the mean and back, a dashed mean line draws across, the people
// sort from least to most, and the one in the middle lights up.
const Values = ({ shot, durationInFrames, unit, cue }: Props<"values">) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = shot.items.length;
  const max = Math.max(...shot.items.map((item) => item.value));
  const mean = shot.items.reduce((sum, item) => sum + item.value, 0) / n;
  const ranks = shot.items.map((item, i) => shot.items.filter((o, j) => o.value < item.value || (o.value === item.value && j < i)).length);
  const middle = ranks.indexOf(Math.floor(n / 2));
  const springAt = (at: number | undefined, config = { damping: 14, stiffness: 120 }) =>
    at === undefined ? 0 : spring({ frame: frame - at, fps, config });
  // A cue that is set but not found in the narration still runs, at the start.
  const step = (phrase: string | undefined, given: boolean) => (given ? (cue(phrase) ?? 0) : undefined);

  const evenAt = step(shot.even_at, shot.even_at !== undefined);
  const backAt = step(shot.back_at, shot.back_at !== undefined);
  const meanAt = step(shot.mean?.at, shot.mean !== undefined);
  const sortAt = step(shot.sort_at, shot.sort_at !== undefined);
  const medianAt = step(shot.median?.at, shot.median !== undefined);
  const even = springAt(evenAt, { damping: 12, stiffness: 90 }) - springAt(backAt, { damping: 10, stiffness: 90 });
  const sort = shot.sorted ? 1 : springAt(sortAt, { damping: 15, stiffness: 80 });
  const line = meanAt === undefined ? 0 : interpolate(frame, [meanAt, meanAt + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const lit = springAt(medianAt, { damping: 8, stiffness: 160 });

  const chartH = 430 * unit;
  const slot = 100 / n;
  const height = (value: number) => Math.max(8 * unit, (value / max) * chartH);
  const meanH = height(mean);
  // The mean's tag sits on the side away from the tallest bar.
  const maxIndex = shot.items.findIndex((item) => item.value === max);
  const tagLeft = interpolate(sort, [0, 1], [maxIndex, ranks[maxIndex]!]) >= n / 2;

  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: `0 ${70 * unit}px` }}>
      <div style={{ position: "relative", width: "100%", height: chartH + (shot.badges ? 230 : 120) * unit }}>
        {/* baseline */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 60 * unit + chartH, height: 8 * unit, borderRadius: 4 * unit, background: colors.ink }} />
        {shot.items.map((item, i) => {
          const growAt = shot.grow ? when(cue, item.at, i, n, durationInFrames * 0.5) : -1000;
          const g = spring({ frame: frame - growAt, fps, config: { damping: item.value === max ? 9 : 12, stiffness: item.value === max ? 70 : 140 } });
          const h = interpolate(even, [0, 1], [height(item.value), meanH]) * g;
          const x = interpolate(sort, [0, 1], [i, ranks[i]!]) * slot;
          // While sorting, people who move right hop over the others instead of
          // walking through them.
          // The tallest bar only hops a little, so it stays below the header.
          const hop = ranks[i]! > i ? -Math.sin(Math.min(1, Math.max(0, sort)) * Math.PI) * (item.value === max ? 40 : 150) * unit : 0;
          const isMid = i === middle && lit > 0.01;
          const pulse = isMid ? 1 + 0.08 * Math.sin(Math.max(0, frame - medianAt!) / 4) * Math.max(0, 1 - (frame - medianAt!) / 40) : 1;
          const label = even > 0.5 && shot.mean?.each ? shot.mean.each : item.display;
          const appear = Math.min(1, g * 1.5);
          return (
            <div key={i} style={{ position: "absolute", left: `${x}%`, width: `${slot}%`, top: 0, height: "100%", transform: `translateY(${hop}px)`, zIndex: hop < 0 ? 2 : 1 }}>
              {/* value label */}
              <div
                style={{
                  position: "absolute",
                  left: "-20%",
                  right: "-20%",
                  top: 60 * unit + chartH - h - 52 * unit,
                  textAlign: "center",
                  fontSize: 34 * unit,
                  fontWeight: 900,
                  opacity: appear,
                  transform: `scale(${isMid ? 1 + 0.25 * lit : 1})`,
                }}
              >
                {label}
              </div>
              {/* bar */}
              <div
                style={{
                  position: "absolute",
                  left: "16%",
                  right: "16%",
                  top: 60 * unit + chartH - h,
                  height: h,
                  background: isMid ? colors.orange : item.value === max ? colors.main : colors.sky,
                  border: `${6 * unit}px solid ${colors.ink}`,
                  borderBottom: "none",
                  borderRadius: `${14 * unit}px ${14 * unit}px 0 0`,
                  opacity: appear,
                  transform: `scaleX(${pulse})`,
                }}
              />
              {/* person */}
              <div style={{ position: "absolute", left: 0, right: 0, top: 60 * unit + chartH + 22 * unit, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 * unit, opacity: appear, transform: `translateY(${isMid ? -10 * unit * lit : 0}px)` }}>
                {!shot.badges ? null : item.character ? (
                  <Avatar character={item.character} size={92 * unit} unit={unit} />
                ) : (
                  <div style={{ width: 92 * unit, height: 92 * unit, border: `${6 * unit}px solid ${colors.ink}`, borderRadius: 22 * unit, background: isMid ? colors.orange : colors.white, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 44 * unit, fontWeight: 900 }}>
                    {item.label.split(" ").pop()!.charAt(0)}
                  </div>
                )}
                <div style={{ fontSize: (shot.badges ? 28 : 36) * unit, fontWeight: shot.badges ? 800 : 900, lineHeight: 1.05, textAlign: "center" }}>{item.label}</div>
              </div>
              {shot.grow && <Sfx name={item.value === max ? "whoosh" : "pop"} delay={growAt} volume={item.value === max ? 0.5 : 0.25} />}
            </div>
          );
        })}
        {/* mean line */}
        {meanAt !== undefined && (
          <>
            <div
              style={{
                position: "absolute",
                left: 0,
                width: `${100 * line}%`,
                top: 60 * unit + chartH - meanH - 3 * unit,
                borderTop: `${7 * unit}px dashed ${colors.ink}`,
              }}
            />
            <div
              style={{
                ...box(unit, 8),
                position: "absolute",
                ...(tagLeft ? { left: 0 } : { right: 0 }),
                top: 60 * unit + chartH - meanH - 150 * unit,
                background: colors.main,
                padding: `${8 * unit}px ${20 * unit}px`,
                fontSize: 38 * unit,
                fontWeight: 900,
                opacity: line,
                transform: `scale(${0.6 + 0.4 * line}) rotate(-2deg)`,
                transformOrigin: tagLeft ? "left bottom" : "right bottom",
              }}
            >
              {shot.mean!.label}
            </div>
            <Sfx name="tick" delay={meanAt} volume={0.5} />
          </>
        )}
        {/* median badge */}
        {medianAt !== undefined && (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 0,
              display: "flex",
              justifyContent: "center",
              opacity: Math.min(1, lit * 1.5),
              transform: `translateY(${(1 - lit) * 30}px) scale(${0.7 + 0.3 * lit})`,
            }}
          >
            <div style={{ ...box(unit, 8), background: colors.orange, padding: `${8 * unit}px ${24 * unit}px`, fontSize: 42 * unit, fontWeight: 900, transform: "rotate(-2deg)" }}>
              {shot.median!.label}
            </div>
          </div>
        )}
        {medianAt !== undefined && <Sfx name="chime" delay={medianAt} volume={0.35} />}
        {sortAt !== undefined && <Sfx name="whoosh" delay={sortAt} volume={0.3} />}
        {evenAt !== undefined && <Sfx name="whoosh" delay={evenAt} volume={0.3} />}
      </div>
    </AbsoluteFill>
  );
};

export const ShotView = ({ shot, durationInFrames, unit, cue }: { shot: Shot; durationInFrames: number; unit: number; cue: Cue }) => {
  switch (shot.type) {
    case "headline":
      return <Headline shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "cards":
      return <Cards shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "boxes":
      return <Boxes shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "flow":
      return <Flow shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "bar":
      return <Bar shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "values":
      return <Values shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "versus":
      return <Versus shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "days":
      return <Days shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "dots":
      return <Dots shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "meter":
      return <Meter shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "lines":
      return <Lines shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "scatter":
      return <Scatter shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "fork":
      return <Fork shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "shout":
      return <Shout shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "countdown":
      return <Countdown shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "plane":
      return <Plane shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "photos":
      return <Photos shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "doors":
      return <Doors shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "prizes":
      return <Prizes shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "games":
      return <Games shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "birthdays":
      return <Birthdays shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "classes":
      return <Classes shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "deliveries":
      return <Deliveries shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "suspects":
      return <Suspects shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "gate":
      return <Gate shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "billboard":
      return <Billboard shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "roulette":
      return <Roulette shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "streaks":
      return <Streaks shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "past":
      return <Past shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "memory":
      return <Memory shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "flights":
      return <Flights shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "debate":
      return <Debate shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "tosses":
      return <Tosses shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "form":
      return <Form shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "retest":
      return <Retest shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "scam-deal":
      return <ScamDeal shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "shop-door":
      return <ShopDoor shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "night-cam":
      return <NightCam shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "one-line":
      return <OneLine shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "good-crowd":
      return <GoodCrowd shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "thief-parade":
      return <ThiefParade shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "siren":
      return <Siren shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "night-market":
      return <NightMarket shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "candy-relief":
      return <CandyRelief shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "candy-bag":
      return <CandyBag shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "candy-factory":
      return <CandyFactory shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "candy-buyers":
      return <CandyBuyers shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "candy-test":
      return <CandyTest shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "candy-belief":
      return <CandyBelief shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "candy-germ":
      return <CandyGerm shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "candy-ring":
      return <CandyRing shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "candy-pay":
      return <CandyPay shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "parrot-star":
      return <ParrotStar shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "parrot-lesson":
      return <ParrotLesson shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "parrot-bet":
      return <ParrotBet shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "parrot-exam":
      return <ParrotExam shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "parrot-ride":
      return <ParrotRide shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "parrot-brain":
      return <ParrotBrain shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "parrot-robot":
      return <ParrotRobot shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "parrot-vault":
      return <ParrotVault shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "parrot-walk":
      return <ParrotWalk shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "stall":
      return <Stall shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "fleet":
      return <Fleet shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "bumpy":
      return <Bumpy shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "fund":
      return <Fund shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "flood":
      return <Flood shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "pullback":
      return <Pullback shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "flower-shop":
      return <FlowerShop shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "flower-day":
      return <FlowerDay shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "coin-fork":
      return <CoinFork shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "two-lawns":
      return <TwoLawns shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "fair-scales":
      return <FairScales shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "flower-hill":
      return <FlowerHill shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "award-stage":
      return <AwardStage shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "prophet-texts":
      return <ProphetTexts shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "prophet-offer":
      return <ProphetOffer shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "prophet-grab":
      return <ProphetGrab shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "prophet-split":
      return <ProphetSplit shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "prophet-funnel":
      return <ProphetFunnel shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "prophet-sieve":
      return <ProphetSieve shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "prophet-pile":
      return <ProphetPile shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "prophet-knock":
      return <ProphetKnock shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "watch-hook":
      return <WatchHook shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "watch-rule":
      return <WatchRule shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "watch-market":
      return <WatchMarket shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "watch-steal":
      return <WatchSteal shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "watch-gate":
      return <WatchGate shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "watch-dial":
      return <WatchDial shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "watch-dog":
      return <WatchDog shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "watch-term":
      return <WatchTerm shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "watch-catch":
      return <WatchCatch shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "watch-ask":
      return <WatchAsk shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "pho-hook":
      return <PhoHook shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "pho-shop":
      return <PhoShop shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "pho-book":
      return <PhoBook shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "pho-queue":
      return <PhoQueue shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "pho-eye":
      return <PhoEye shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "pho-future":
      return <PhoFuture shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "pho-leak":
      return <PhoLeak shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "pho-fix":
      return <PhoFix shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "pho-beard":
      return <PhoBeard shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "pho-peek":
      return <PhoPeek shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "gold-hook":
      return <GoldHook shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "gold-teach":
      return <GoldTeach shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "gold-test":
      return <GoldTest shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "gold-quiz":
      return <GoldQuiz shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "gold-heist":
      return <GoldHeist shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "gold-files":
      return <GoldFiles shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "gold-head":
      return <GoldHead shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "gold-proof":
      return <GoldProof shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "gold-term":
      return <GoldTerm shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "gold-catch":
      return <GoldCatch shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "gold-real":
      return <GoldReal shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "cart-hook":
      return <CartHook shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "cart-coupon":
      return <CartCoupon shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "cart-test":
      return <CartTest shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "cart-lineup":
      return <CartLineup shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "cart-crowd":
      return <CartCrowd shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "cart-pattern":
      return <CartPattern shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "cart-term":
      return <CartTerm shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "cart-payback":
      return <CartPayback shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "cart-caught":
      return <CartCaught shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "cart-real":
      return <CartReal shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "cart-tip":
      return <CartTip shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
    case "follow":
      return <Follow shot={shot} durationInFrames={durationInFrames} unit={unit} cue={cue} />;
  }
};
