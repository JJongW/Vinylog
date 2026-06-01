// Shared domain types for the Vinylog LP collection.

export type CoverKind =
  | "split"
  | "stripe"
  | "type"
  | "minimal"
  | "photo-frame"
  | "wave"
  | "block"
  | "geo"
  | "circle-text"
  | "grid"
  | "minimal-dark";

export interface Cover {
  kind: CoverKind;
  /** background color */
  a: string;
  /** contrast / ink color */
  b: string;
  /** accent color */
  accent: string;
}

export interface Track {
  /** side + position, e.g. "A1" */
  n: string;
  title: string;
  /** "m:ss" */
  len: string;
}

export interface LP {
  id: string;
  title: string;
  artist: string;
  year: number;
  reissue: string;
  label: string;
  genre: string[];
  spineColor: string;
  spineInk: string;
  cover: Cover;
  tracks: Track[];
  note?: string;
  /** optional explicit moods; otherwise derived from genre + title */
  moods?: string[];
}

/** Per-LP listening journal entry, persisted in localStorage. */
export interface JournalEntry {
  plays: number;
  lastPlayed: string | null;
  memory: string;
  acquiredAt: string;
  acquiredWhere: string;
  rating?: number;
}

export interface Palette {
  name: string;
  bg: string;
  paper: string;
  ink: string;
  inkSoft: string;
  wood1: string;
  wood2: string;
  woodHigh: string;
  woodLow: string;
  accent: string;
  rule: string;
}

export type PaletteId = "walnut" | "oak" | "midnight";

export interface TypeSet {
  name: string;
  serif: string;
  sans: string;
  mono: string;
}
