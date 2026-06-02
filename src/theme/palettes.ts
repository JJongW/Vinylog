// Wood/paper/ink palettes and type sets. The palette is applied as CSS custom
// properties on the app root (see App.tsx); never hand-pick hex codes elsewhere.

import type { Palette, PaletteId, TypeSet } from "../types";

export const PALETTES: Record<PaletteId, Palette> = {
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
  teak: {
    name: "Golden Teak",
    bg: "#ece0c8",
    paper: "#f6edd8",
    ink: "#322415",
    inkSoft: "#6e5b3f",
    wood1: "#9c6a30",
    wood2: "#6a451f",
    woodHigh: "#c89a52",
    woodLow: "#3c2912",
    accent: "#9c6a30",
    rule: "rgba(50,36,21,.14)",
  },
  rosewood: {
    name: "Deep Rosewood",
    bg: "#241413",
    paper: "#2f1b18",
    ink: "#ecdacb",
    inkSoft: "#b49a8b",
    wood1: "#8a3f2c",
    wood2: "#4e2118",
    woodHigh: "#b3624a",
    woodLow: "#1a0e0a",
    accent: "#c87a5a",
    rule: "rgba(236,218,203,.12)",
  },
  ebony: {
    name: "Dark Ebony",
    bg: "#181210",
    paper: "#211a16",
    ink: "#ddd0c0",
    inkSoft: "#a2937f",
    wood1: "#4a3526",
    wood2: "#281a12",
    woodHigh: "#6a4a32",
    woodLow: "#0a0705",
    accent: "#b89366",
    rule: "rgba(221,208,192,.11)",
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

/** Ordered light → dark, for the profile theme picker. */
export const PALETTE_ORDER: PaletteId[] = [
  "oak",
  "walnut",
  "teak",
  "rosewood",
  "ebony",
  "midnight",
];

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
