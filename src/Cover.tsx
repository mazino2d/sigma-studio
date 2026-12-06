import { AbsoluteFill } from "remotion";
import { Avatar } from "./Characters";
import { IconTile } from "./Icons";
import { Mascot } from "./Mascot";
import { CATEGORIES, type Timeline } from "./schema";
import { box, colors, fontFamily } from "./theme";

// An episode's thumbnail, 1080×1920: the episode's question, big, with its
// picture and characters. `npm run render` writes out/<id>/<id>-cover.jpg;
// the release sets it on YouTube and Facebook. Feeds may crop a thumbnail to
// a square or 4:5, so the question and picture sit in the middle.
export const Cover = ({ timeline }: { id: string; timeline: Timeline | null }) => {
  if (!timeline) return null;
  const { cover, category } = timeline;
  const lines = cover.text.split(" | ");

  return (
    <AbsoluteFill
      style={{
        fontFamily,
        color: colors.ink,
        background: colors.paper,
        backgroundImage: `radial-gradient(${colors.ink}22 3px, transparent 3px)`,
        backgroundSize: "45px 45px",
        alignItems: "center",
      }}
    >
      {/* header */}
      <div style={{ position: "absolute", top: 170, left: 80, right: 80, display: "flex", alignItems: "center", gap: 26 }}>
        <Mascot size={150} mood="happy" />
        <span style={{ fontSize: 50, fontWeight: 900, letterSpacing: 2, whiteSpace: "nowrap" }}>
          SIGMA <span style={{ ...box(1, 0), background: colors.main, borderRadius: 12, padding: "0 14px" }}>STUDIO</span>
        </span>
        <span style={{ ...box(1, 8), marginLeft: "auto", background: colors.orange, padding: "10px 26px", fontSize: 42, fontWeight: 900, whiteSpace: "nowrap", transform: "rotate(3deg)" }}>
          {CATEGORIES[category].name}
        </span>
      </div>

      {/* question and picture, in the middle */}
      <div style={{ position: "absolute", top: 440, bottom: 440, left: 70, right: 70, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 56 }}>
        {cover.icon && (
          <div style={{ ...box(1, 16), borderRadius: 40, overflow: "hidden", display: "flex", transform: "rotate(-3deg)" }}>
            <IconTile icon={cover.icon} size={330} unit={0} delay={-90} />
          </div>
        )}
        <div style={{ fontSize: 112, fontWeight: 900, lineHeight: 1.25, textAlign: "center", letterSpacing: -1 }}>
          {lines.map((line, i) => (
            <div key={i}>
              {line.split(/(\*[^*]+\*)/).map((part, j) =>
                part.startsWith("*") ? (
                  <span key={j} style={{ background: colors.main, boxShadow: `0 0 0 10px ${colors.main}`, borderRadius: 12 }}>
                    {part.slice(1, -1)}
                  </span>
                ) : (
                  <span key={j}>{part}</span>
                ),
              )}
            </div>
          ))}
        </div>
        {cover.sub && (
          <div style={{ ...box(1, 10), background: colors.sky, padding: "14px 36px", fontSize: 58, fontWeight: 900, transform: "rotate(-2deg)" }}>{cover.sub}</div>
        )}
      </div>

      {/* characters */}
      {cover.characters.length > 0 && (
        <div style={{ position: "absolute", bottom: 230, display: "flex", gap: 26 }}>
          {cover.characters.map((character) => (
            <Avatar key={character} character={character} size={150} unit={1} />
          ))}
        </div>
      )}
    </AbsoluteFill>
  );
};
