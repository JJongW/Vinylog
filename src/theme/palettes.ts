// Wood/paper/ink palettes and type sets. The palette is applied as CSS custom
// properties on the app root (see App.tsx); never hand-pick hex codes elsewhere.

import type { Palette, PaletteId, TypeSet } from "../types";

export const PALETTES: Record<PaletteId, Palette> = {
  walnut: {
    name: "Warm Walnut",
    bg: "#ece3d4",
    paper: "#f8f1e3",
    ink: "#2a1f14",
    inkSoft: "#6a5944",
    wood1: "#7a4a2a",
    wood2: "#4a2a1a",
    woodHigh: "#a8794a",
    woodLow: "#2a1810",
    accent: "#7a4a2a",
    rule: "rgba(42,31,20,.14)",
  },
  oak: {
    name: "Oak Cream",
    bg: "#f5ecd9",
    paper: "#faf3e3",
    ink: "#3a2818",
    inkSoft: "#7a6a54",
    wood1: "#c89464",
    wood2: "#8a5a3a",
    woodHigh: "#e4b888",
    woodLow: "#5a3a24",
    accent: "#a8794a",
    rule: "rgba(58,40,24,.12)",
  },
  midnight: {
    name: "Midnight Listening",
    bg: "#1a1410",
    paper: "#241c14",
    ink: "#e4d4b8",
    inkSoft: "#a8927a",
    wood1: "#5a3a24",
    wood2: "#2a1810",
    woodHigh: "#7a4a2a",
    woodLow: "#0a0604",
    accent: "#c89464",
    rule: "rgba(228,212,184,.12)",
  },
};

export const TYPE_SETS: Record<string, TypeSet> = {
  modern: {
    name: "Modern",
    serif: '"Pretendard Variable", Pretendard, system-ui, sans-serif',
    sans: '"Pretendard Variable", Pretendard, system-ui, sans-serif',
    mono: '"JetBrains Mono", "IBM Plex Mono", ui-monospace, monospace',
  },
  editorial: {
    name: "Editorial",
    serif: '"EB Garamond", "Pretendard Variable", Pretendard, serif',
    sans: '"Pretendard Variable", Pretendard, system-ui, sans-serif',
    mono: '"JetBrains Mono", "IBM Plex Mono", ui-monospace, monospace',
  },
  display: {
    name: "Display",
    serif: '"Pretendard Variable", Pretendard, system-ui, sans-serif',
    sans: '"Pretendard Variable", Pretendard, system-ui, sans-serif',
    mono: '"JetBrains Mono", "IBM Plex Mono", ui-monospace, monospace',
  },
};
