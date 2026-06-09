// Brand tokens mirrored from the app's "Warm Walnut" palette
// (src/theme/palettes.ts → walnut). Kept in sync by hand; the promo is a
// separate workspace so it can't import the app's TS directly.

export const WALNUT = {
  paper: "#f8f1e3",
  ink: "#2a1f14",
  inkSoft: "#6a5944",
  wood1: "#7a4a2a",
  wood2: "#4a2a1a",
  woodHigh: "#a8794a",
  woodLow: "#2a1810",
  accent: "#7a4a2a",
  rule: "rgba(248,241,227,.16)",
} as const;

// A deep wood backdrop for the film (darker than any single palette stop).
export const FILM_BG = "#160f0a";

// Muted, warm spine colors for the shelf scene.
export const SPINE_COLORS: { spine: string; ink: string; cap: string }[] = [
  { spine: "#6b3f28", ink: "#ecd9b8", cap: "#caa46a" },
  { spine: "#2f3a3a", ink: "#dfe7e2", cap: "#8fae9c" },
  { spine: "#7a2f2a", ink: "#f0d8cc", cap: "#c8795a" },
  { spine: "#3a3550", ink: "#ded9ee", cap: "#8f86b8" },
  { spine: "#4a4226", ink: "#efe7c8", cap: "#bfae6a" },
  { spine: "#234038", ink: "#d8e7df", cap: "#7caa92" },
  { spine: "#5a2f3a", ink: "#f0d8e0", cap: "#b87a92" },
  { spine: "#2a3550", ink: "#d4dcee", cap: "#7f93c8" },
  { spine: "#6b4a1f", ink: "#f0e2c0", cap: "#c89a52" },
];
