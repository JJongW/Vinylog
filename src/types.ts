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

  // ── Discogs-sourced fields (optional; seed LPs use the generated cover) ──
  /** Discogs release id, if imported from Discogs */
  discogsId?: number;
  /** real cover-art URL (rendered as an <img> when present, else generated art) */
  coverImage?: string;
  /** small cover thumbnail URL */
  thumb?: string;
  /** raw Discogs format descriptions, e.g. ["Vinyl","LP","Album","Limited Edition"] */
  formats?: string[];
  /** derived pressing classification */
  edition?: Edition;
  /** release country */
  country?: string;
  /** colored-vinyl hue (hex) parsed from Discogs format text; absent = black vinyl */
  vinylColor?: string;
}

/** Pressing classification derived from Discogs format descriptions. */
export type Edition = "standard" | "limited" | "reissue" | "repress" | "promo";

/** Per-LP listening journal entry, persisted in localStorage. */
export interface JournalEntry {
  plays: number;
  lastPlayed: string | null;
  memory: string;
  acquiredAt: string;
  acquiredWhere: string;
  rating?: number;
  /** "왜 골랐는지" — a one-line reason captured (optionally) at add time */
  reason?: string;
  /** when this LP was added to the collection (ISO); enables "1년 전 오늘" */
  addedAt?: string;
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

export type PaletteId =
  | "oak"
  | "walnut"
  | "teak"
  | "rosewood"
  | "ebony"
  | "midnight";

export interface TypeSet {
  name: string;
  serif: string;
  sans: string;
  mono: string;
}

/** A user-made collection / playlist of LPs, persisted in localStorage. */
export interface Curation {
  id: string;
  title: string;
  description: string;
  /** ordered list of LP ids */
  lpIds: string[];
  createdAt: string;
  /** optional designed sleeve (cover engine); absent = stacked member covers */
  cover?: Cover;
}

/** 청음장 슬롯(구역). 사용자가 각 구역의 요소를 골라 바꾼다. */
export type SlotId =
  | "floor"
  | "wall"
  | "console"
  | "seat"
  | "lighting"
  | "props"
  | "turntable"
  | "plant"
  | "album"
  | "top-left"
  | "top-right"
  | "floor-left"
  | "floor-right";

/** 슬롯에 배치할 수 있는 인테리어 오브젝트. */
export interface RoomObject {
  id: string;
  slot: SlotId;
  label: string;
  /** 투명 PNG의 public 경로(자산은 나중에 주입) */
  src: string;
  /** 슬롯 기본 배치를 덮어쓴다(예: 탁상 램프는 콘솔 위에 선다) */
  layout?: { left?: string; top?: string; width?: string };
  /** 벽 슬롯 전용: 렌더링되는 포스터 갤러리(있으면 <img> 대신 포스터 밴드로 그림) */
  posters?: { title: string; bg: string; ink: string; sub?: string }[];
  /** 턴테이블 전용: 회전 레코드 오버레이 위치(슬롯 박스 대비 %) */
  platter?: { left: string; top: string; size: string };
  /** 이 오브젝트가 앱 전체 분위기에 주는 기여값 */
  atmosphere: {
    /** 포인트 색(hex) */
    accent?: string;
    /** 어둠→밝음 편향, -1..1 */
    value?: number;
    /** 차가움→따뜻함 편향, -1..1 (데이터로 보존, v1 파생에선 예약) */
    warmth?: number;
  };
}

/** 사용자의 방 구성: 각 슬롯을 어떤 오브젝트가 채우는지. */
export interface RoomState {
  slots: Partial<Record<SlotId, string>>;
}
