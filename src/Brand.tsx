import { AbsoluteFill } from "remotion";
import { IconTile, type Icon } from "./Icons";
import { Mascot } from "./Mascot";
import { box, colors, fontFamily } from "./theme";

// Channel artwork, rendered from the same components as the videos so the
// brand never drifts from them. `npm run brand` writes brand/*.png.

const paper = (dot: number, gap: number) => ({
  background: colors.paper,
  backgroundImage: `radial-gradient(${colors.ink}22 ${dot}px, transparent ${dot}px)`,
  backgroundSize: `${gap}px ${gap}px`,
});

// Profile picture, 800×800. Platforms crop it to a circle, so Sigma stays
// inside the middle ~70 %.
export const BrandAvatar = () => (
  <AbsoluteFill style={{ ...paper(5, 64), background: colors.sky, alignItems: "center", justifyContent: "center" }}>
    <div style={{ transform: "translate(-10px, 34px)" }}>
      <Mascot limbs={false} size={460} mood="happy" />
    </div>
  </AbsoluteFill>
);

// YouTube channel cover (the banner), 2560×1440. Everything that must be read sits in the
// 1546×423 safe area in the middle (all devices); the icons around it only
// show on wide screens.
export const BrandYoutubeCover = ({ handle }: { handle: string }) => {
  const decorations: { icon: Icon; x: number; y: number; r: number }[] = [
    { icon: "credit-score", x: 290, y: 400, r: -8 },
    { icon: "ab-test", x: 250, y: 1030, r: 6 },
    { icon: "fraud", x: 2290, y: 400, r: 7 },
    { icon: "target", x: 2300, y: 1030, r: -6 },
  ];
  return (
    <AbsoluteFill style={{ ...paper(6, 72), fontFamily, color: colors.ink }}>
      {decorations.map(({ icon, x, y, r }) => (
        <div key={icon} style={{ position: "absolute", left: x - 110, top: y - 110, transform: `rotate(${r}deg)`, ...box(1, 14), borderRadius: 30, overflow: "hidden", display: "flex" }}>
          <IconTile icon={icon} size={220} unit={0} delay={-90} />
        </div>
      ))}

      {/* safe area: 1546×423 centred */}
      <div
        style={{
          position: "absolute",
          left: (2560 - 1546) / 2,
          top: (1440 - 423) / 2,
          width: 1546,
          height: 423,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 60,
        }}
      >
        <div style={{ transform: "translateY(30px)" }}>
          <Mascot limbs={false} size={250} mood="happy" />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 44 }}>
          <div style={{ fontSize: 132, fontWeight: 900, letterSpacing: 4, lineHeight: 1 }}>
            SIGMA{" "}
            <span style={{ ...box(1, 0), border: `10px solid ${colors.ink}`, background: colors.main, borderRadius: 22, padding: "0 24px" }}>STUDIO</span>
          </div>
          <div style={{ fontSize: 46, fontWeight: 800, whiteSpace: "nowrap" }}>Data science thú vị, kể bằng chuyện ngắn</div>
          <div style={{ display: "flex", gap: 20 }}>
            <span style={{ ...box(1, 8), background: colors.orange, fontSize: 36, fontWeight: 900, padding: "6px 22px", transform: "rotate(-2deg)" }}>
              Hiểu trong 1 phút
            </span>
            <span style={{ ...box(1, 8), background: colors.white, fontSize: 36, fontWeight: 900, padding: "6px 22px" }}>{handle}</span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Facebook Page cover, 1640×624. Phones show only the middle ~1110 px, so the
// text stays there; the icons only show on desktop.
export const BrandFacebookCover = ({ handle }: { handle: string }) => {
  const decorations: { icon: Icon; x: number; y: number; r: number }[] = [
    { icon: "credit-score", x: 150, y: 190, r: -8 },
    { icon: "ab-test", x: 140, y: 450, r: 6 },
    { icon: "fraud", x: 1490, y: 190, r: 7 },
    { icon: "target", x: 1500, y: 450, r: -6 },
  ];
  const s = 0.7;
  return (
    <AbsoluteFill style={{ ...paper(5, 56), fontFamily, color: colors.ink, alignItems: "center", justifyContent: "center" }}>
      {decorations.map(({ icon, x, y, r }) => (
        <div key={icon} style={{ position: "absolute", left: x - 85, top: y - 85, transform: `rotate(${r}deg)`, ...box(0.8, 11), borderRadius: 24, overflow: "hidden", display: "flex" }}>
          <IconTile icon={icon} size={170} unit={0} delay={-90} />
        </div>
      ))}
      <div style={{ display: "flex", alignItems: "center", gap: 60 * s }}>
        <div style={{ transform: `translateY(${30 * s}px)` }}>
          <Mascot limbs={false} size={250 * s} mood="happy" />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 44 * s }}>
          <div style={{ fontSize: 132 * s, fontWeight: 900, letterSpacing: 4 * s, lineHeight: 1 }}>
            SIGMA{" "}
            <span style={{ ...box(s, 0), border: `${10 * s}px solid ${colors.ink}`, background: colors.main, borderRadius: 22 * s, padding: `0 ${24 * s}px` }}>STUDIO</span>
          </div>
          <div style={{ fontSize: 46 * s, fontWeight: 800, whiteSpace: "nowrap" }}>Data science thú vị, kể bằng chuyện ngắn</div>
          <div style={{ display: "flex", gap: 20 * s }}>
            <span style={{ ...box(s, 8 * s), background: colors.orange, fontSize: 36 * s, fontWeight: 900, padding: `${6 * s}px ${22 * s}px`, transform: "rotate(-2deg)" }}>
              Hiểu trong 1 phút
            </span>
            <span style={{ ...box(s, 8 * s), background: colors.white, fontSize: 36 * s, fontWeight: 900, padding: `${6 * s}px ${22 * s}px` }}>{handle}</span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
