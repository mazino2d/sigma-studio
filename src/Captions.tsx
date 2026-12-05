import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { captionChunks } from "./lib/captions";
import type { Word } from "./schema";
import { box, colors } from "./theme";

// Burned-in captions: the whole sentence being spoken, on a card that pops
// in when the caption changes. Words the script emphasises get a yellow marker.
export const Captions = ({ words, unit }: { words: Word[]; unit: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (frame / fps) * 1000;

  const chunks = captionChunks(words);
  const current = chunks.find((c, i) => ms >= c[0]!.startMs && ms < (chunks[i + 1]?.[0]!.startMs ?? c[c.length - 1]!.endMs + 300));
  if (!current) return null;

  const startFrame = Math.round((current[0]!.startMs / 1000) * fps);
  const pop = spring({ frame: frame - startFrame, fps, config: { damping: 14, stiffness: 220, mass: 0.6 } });

  return (
    <div style={{ display: "flex", justifyContent: "center" }}>
      <div
        style={{
          ...box(unit, 10),
          background: colors.white,
          padding: `${18 * unit}px ${30 * unit}px`,
          fontSize: 54 * unit,
          fontWeight: 900,
          lineHeight: 1.25,
          textAlign: "center",
          opacity: Math.min(1, pop * 2),
          transform: `translateY(${(1 - pop) * 24 * unit}px) scale(${0.94 + 0.06 * pop})`,
        }}
      >
        {current.map((word, i) => (
          <span key={i}>
            <span
              style={
                word.emphasis
                  ? { background: colors.main, boxShadow: `0 0 0 ${4 * unit}px ${colors.main}`, borderRadius: 6 * unit }
                  : undefined
              }
            >
              {word.text}
              {word.emphasis && current[i + 1]?.emphasis ? " " : ""}
            </span>
            {i < current.length - 1 && !(word.emphasis && current[i + 1]?.emphasis) ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};
