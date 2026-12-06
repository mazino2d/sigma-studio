import { loadFont } from "@remotion/google-fonts/BeVietnamPro";

// Sigma Studio's look: neo-brutalism on warm paper. Black ink, thick borders,
// hard offset shadows, yellow as the main colour. Deliberately unlike any
// real company's brand (docs/cast.md).
export const { fontFamily } = loadFont("normal", {
  weights: ["600", "800", "900"],
  subsets: ["vietnamese", "latin"],
});

export const colors = {
  paper: "#FFF8E7",
  ink: "#111111",
  white: "#FFFFFF",
  main: "#FDE047",
  orange: "#FB923C",
  sky: "#7DD3FC",
  muted: "#9CA3AF",
};

// A neo-brutalist box: thick ink border, hard shadow down and right.
export const box = (unit: number, shadow = 12) => ({
  border: `${6 * unit}px solid ${colors.ink}`,
  boxShadow: `${shadow * unit}px ${shadow * unit}px 0 ${colors.ink}`,
  borderRadius: 22 * unit,
});

export const fps = 30;

export const sizes = {
  portrait: { width: 1080, height: 1920 },
  landscape: { width: 1920, height: 1080 },
} as const;
