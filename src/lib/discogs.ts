// Discogs API client (browser side).
//
// All calls go through our own proxy at /api/discogs/* — the proxy injects the
// token + User-Agent and works around Discogs' missing CORS headers. See
// vite.config.ts (dev) and api/discogs/[...path].ts (prod).

import type { CoverKind, Edition, LP, Track } from "../types";

const BASE = "/api/discogs";

// ── Raw Discogs response shapes (subset we use) ─────────────────────────────

export interface DiscogsSearchResult {
  id: number;
  type: string; // "release" | "master" | "artist" | "label"
  title: string; // usually "Artist - Title"
  year?: string;
  country?: string;
  label?: string[];
  genre?: string[];
  style?: string[];
  format?: string[]; // ["Vinyl", "LP", "Album", "Limited Edition", ...]
  thumb?: string;
  cover_image?: string;
  master_id?: number;
}

export interface DiscogsSearchResponse {
  pagination: { page: number; pages: number; items: number; per_page: number };
  results: DiscogsSearchResult[];
}

export interface DiscogsTrack {
  position: string;
  title: string;
  duration: string;
}

export interface DiscogsFormat {
  name: string; // "Vinyl"
  qty: string;
  descriptions?: string[]; // ["LP", "Album", "Limited Edition", "Reissue"]
  text?: string;
}

export interface DiscogsImage {
  type: string; // "primary" | "secondary"
  uri: string;
  uri150: string;
  width: number;
  height: number;
}

export interface DiscogsArtist {
  name: string;
}

export interface DiscogsRelease {
  id: number;
  title: string;
  year?: number;
  country?: string;
  genres?: string[];
  styles?: string[];
  artists?: DiscogsArtist[];
  labels?: { name: string }[];
  formats?: DiscogsFormat[];
  tracklist?: DiscogsTrack[];
  images?: DiscogsImage[];
  notes?: string;
}

// ── Errors ──────────────────────────────────────────────────────────────────

export class DiscogsError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "DiscogsError";
  }
}

async function get<T>(
  path: string,
  params?: Record<string, string | number | undefined>,
): Promise<T> {
  const usp = new URLSearchParams();
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== "") usp.set(k, String(v));
    }
  }
  const qs = usp.toString();
  const res = await fetch(`${BASE}${path}${qs ? `?${qs}` : ""}`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const j = await res.json();
      detail = j?.message || j?.error || detail;
    } catch {
      /* ignore */
    }
    if (res.status === 401)
      throw new DiscogsError(
        "Discogs 토큰이 없거나 잘못되었습니다. .env.local의 DISCOGS_TOKEN을 확인하세요.",
        401,
      );
    if (res.status === 429)
      throw new DiscogsError(
        "Discogs 요청이 너무 많습니다 (분당 한도 초과). 잠시 후 다시 시도하세요.",
        429,
      );
    throw new DiscogsError(detail, res.status);
  }
  return res.json() as Promise<T>;
}

// ── Public API ───────────────────────────────────────────────────────────────

export interface SearchOptions {
  page?: number;
  perPage?: number;
}

/** Search vinyl releases by free-text query. */
export function searchReleases(
  query: string,
  opts: SearchOptions = {},
): Promise<DiscogsSearchResponse> {
  return get<DiscogsSearchResponse>("/database/search", {
    q: query,
    type: "release",
    format: "Vinyl",
    page: opts.page ?? 1,
    per_page: opts.perPage ?? 24,
  });
}

export interface DiscoverParams {
  q?: string;
  genre?: string;
  style?: string;
  year?: string | number;
  country?: string;
  page?: number;
  perPage?: number;
}

/**
 * Structured search for the 발견(Discovery) bundles — by genre/style/decade/
 * country. Discogs has no real popularity ranking, so an editorial "bundle" is
 * just a fixed facet query (see features/explore/discovery.ts).
 */
export function discoverReleases(
  params: DiscoverParams,
): Promise<DiscogsSearchResponse> {
  return get<DiscogsSearchResponse>("/database/search", {
    type: "release",
    format: "Vinyl",
    q: params.q,
    genre: params.genre,
    style: params.style,
    year: params.year,
    country: params.country,
    page: params.page ?? 1,
    per_page: params.perPage ?? 20,
  });
}

export function getRelease(id: number): Promise<DiscogsRelease> {
  return get<DiscogsRelease>(`/releases/${id}`);
}

// ── Mapping Discogs → our domain model ───────────────────────────────────────

/** Split a Discogs "Artist - Title" string. */
function splitTitle(combined: string): { artist: string; title: string } {
  const idx = combined.indexOf(" - ");
  if (idx === -1) return { artist: "", title: combined.trim() };
  return {
    artist: combined.slice(0, idx).trim(),
    title: combined.slice(idx + 3).trim(),
  };
}

/** Derive a pressing classification from format descriptions. */
export function deriveEdition(descriptions: string[]): Edition {
  const d = descriptions.map((x) => x.toLowerCase());
  if (d.some((x) => x.includes("limited"))) return "limited";
  if (d.some((x) => x.includes("promo"))) return "promo";
  if (d.some((x) => x.includes("repress"))) return "repress";
  if (d.some((x) => x.includes("reissue") || x.includes("re-issue")))
    return "reissue";
  return "standard";
}

export const EDITION_LABEL: Record<Edition, string> = {
  standard: "일반반",
  limited: "한정반",
  reissue: "재발매",
  repress: "리프레스",
  promo: "프로모",
};

// Colored-vinyl detection. Discogs puts the color in a format's `text`
// (e.g. "Purple", "Clear", "Red Translucent") or sometimes its descriptions.
// Saturated hues take priority over clear/white so "Clear Purple" → purple.
const VINYL_COLORS: [string[], string][] = [
  [["purple", "violet"], "#6a3a8a"],
  [["red", "ruby"], "#b23030"],
  [["blue", "cyan"], "#2f4f9e"],
  [["green", "olive"], "#2e7d52"],
  [["yellow"], "#d9b63b"],
  [["orange"], "#d2742a"],
  [["pink", "magenta"], "#d0689a"],
  [["gold"], "#c8a24a"],
  [["brown", "coke bottle"], "#6a4a30"],
  [["silver", "grey", "gray"], "#b6bbc0"],
  [["cream", "bone", "beige"], "#e3d8c2"],
  [["white"], "#ece7dd"],
  [["clear", "transparent"], "#d6dde0"],
];

/** Find a colored-vinyl hue from format tokens; undefined ⇒ standard black. */
export function detectVinylColor(
  tokens: (string | undefined)[],
): string | undefined {
  const hay = tokens.filter(Boolean).join(" ").toLowerCase();
  if (!hay) return undefined;
  // Word-boundary match so "red" doesn't fire on "remastered"/"numbered", etc.
  for (const [words, hex] of VINYL_COLORS) {
    if (words.some((w) => new RegExp(`\\b${w}\\b`).test(hay))) return hex;
  }
  return undefined;
}

// Deterministic generated-cover colors for releases without usable art, so the
// fallback still matches the shelf aesthetic instead of a blank box.
const COVER_KINDS: CoverKind[] = [
  "split",
  "stripe",
  "type",
  "minimal",
  "wave",
  "block",
  "geo",
  "circle-text",
];
const PALETTE_SEEDS = [
  { a: "#1f3a4a", b: "#0e1a22", accent: "#e8c97b" },
  { a: "#3b2418", b: "#caa46a", accent: "#f3e6c8" },
  { a: "#7a2a2a", b: "#f3e6c8", accent: "#2a2018" },
  { a: "#2a3a2a", b: "#e8d9b8", accent: "#c87a3a" },
  { a: "#e4dccc", b: "#2a2018", accent: "#8c6a3a" },
];
function seedNum(s: string): number {
  let n = 0;
  for (const ch of s) n = (n * 31 + ch.charCodeAt(0)) >>> 0;
  return n;
}

/** Map a full Discogs release into our LP shape. */
export function releaseToLP(r: DiscogsRelease): LP {
  const artist =
    r.artists
      ?.map((a) => a.name)
      .join(", ")
      .replace(/\s*\(\d+\)$/, "") || "Unknown";
  const label = r.labels?.[0]?.name || "";
  const formatDescriptions = (r.formats || []).flatMap((f) => [
    f.name,
    ...(f.descriptions || []),
  ]);
  const edition = deriveEdition(formatDescriptions);
  const vinylColor = detectVinylColor([
    ...formatDescriptions,
    ...(r.formats || []).map((f) => f.text),
  ]);
  const primaryImg =
    r.images?.find((i) => i.type === "primary") || r.images?.[0];

  const tracks: Track[] = (r.tracklist || [])
    .filter((t) => t.title)
    .map((t) => ({
      n: t.position || "",
      title: t.title,
      len: t.duration || "",
    }));

  const seed = seedNum(String(r.id));
  const pal = PALETTE_SEEDS[seed % PALETTE_SEEDS.length];

  return {
    id: `dg-${r.id}`,
    discogsId: r.id,
    title: r.title,
    artist,
    year: r.year || 0,
    reissue: edition === "reissue" || edition === "repress" ? "재발매" : "—",
    label,
    genre: [...(r.genres || []), ...(r.styles || [])].slice(0, 4),
    spineColor: pal.a,
    spineInk: pal.accent,
    cover: { kind: COVER_KINDS[seed % COVER_KINDS.length], ...pal },
    coverImage: primaryImg?.uri,
    thumb: primaryImg?.uri150,
    formats: formatDescriptions,
    edition,
    country: r.country,
    vinylColor,
    tracks,
    note: r.notes,
  };
}

/** Lighter mapping straight from a search result (no extra request). */
export function searchResultToPartialLP(s: DiscogsSearchResult): LP {
  const { artist, title } = splitTitle(s.title);
  const edition = deriveEdition(s.format || []);
  const vinylColor = detectVinylColor(s.format || []);
  const seed = seedNum(String(s.id));
  const pal = PALETTE_SEEDS[seed % PALETTE_SEEDS.length];
  return {
    id: `dg-${s.id}`,
    discogsId: s.id,
    title,
    artist,
    year: s.year ? Number(s.year) : 0,
    reissue: "—",
    label: s.label?.[0] || "",
    genre: [...(s.genre || []), ...(s.style || [])].slice(0, 4),
    spineColor: pal.a,
    spineInk: pal.accent,
    cover: { kind: COVER_KINDS[seed % COVER_KINDS.length], ...pal },
    coverImage: s.cover_image,
    thumb: s.thumb,
    formats: s.format || [],
    edition,
    country: s.country,
    vinylColor,
    tracks: [],
  };
}
