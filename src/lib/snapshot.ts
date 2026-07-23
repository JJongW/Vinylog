// A "snapshot" is the full set of user data the app keeps in localStorage,
// gathered into one object. It mirrors the cloud row 1:1, so syncing is just
// read snapshot ⇄ write snapshot. The app keeps using localStorage as before;
// the cloud is a copy of this snapshot, pushed/pulled when logged in.

import type { Curation, JournalEntry, LP, PaletteId, RoomState } from "../types";
import { ROOM_KEY } from "./room";

export const KEYS = {
  collection: "lp-collection",
  wantlist: "lp-wantlist",
  journal: "lp-journal-v1",
  curations: "lp-curations-v1",
  username: "lp-username",
  theme: "lp-theme",
  room: ROOM_KEY,
} as const;

export interface Snapshot {
  collection: LP[];
  wantlist: LP[];
  journal: Record<string, JournalEntry>;
  curations: Curation[];
  username: string | null;
  theme: PaletteId | null;
  room: RoomState;
}

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

/** Gather every localStorage store into one snapshot. */
export function getLocalSnapshot(): Snapshot {
  let username: string | null = null;
  let theme: PaletteId | null = null;
  try {
    username = localStorage.getItem(KEYS.username);
    theme = localStorage.getItem(KEYS.theme) as PaletteId | null;
  } catch {
    /* ignore */
  }
  return {
    collection: readJSON<LP[]>(KEYS.collection, []),
    wantlist: readJSON<LP[]>(KEYS.wantlist, []),
    journal: readJSON<Record<string, JournalEntry>>(KEYS.journal, {}),
    curations: readJSON<Curation[]>(KEYS.curations, []),
    username,
    theme,
    room: readJSON<RoomState>(KEYS.room, { slots: {} }),
  };
}

/**
 * Write a snapshot back into localStorage. Store-change events are suspended
 * while this runs so applying a pulled snapshot doesn't trigger a push back.
 */
export function applySnapshot(snap: Snapshot): void {
  suspendStoreEvents(() => {
    try {
      localStorage.setItem(KEYS.collection, JSON.stringify(snap.collection));
      localStorage.setItem(KEYS.wantlist, JSON.stringify(snap.wantlist));
      localStorage.setItem(KEYS.journal, JSON.stringify(snap.journal));
      localStorage.setItem(KEYS.curations, JSON.stringify(snap.curations));
      if (snap.username) localStorage.setItem(KEYS.username, snap.username);
      if (snap.theme) localStorage.setItem(KEYS.theme, snap.theme);
      localStorage.setItem(KEYS.room, JSON.stringify(snap.room ?? { slots: {} }));
    } catch {
      /* ignore quota / privacy-mode errors */
    }
  });
}

/**
 * Merge a local and a remote snapshot for the first login. Goal: lose nothing.
 * Arrays are unioned by id; on a conflict the local copy wins (the user is
 * actively on this device). The journal is unioned by LP id, keeping whichever
 * entry has more plays. Username/theme: keep local if set, else remote.
 */
export function mergeSnapshots(local: Snapshot, remote: Snapshot): Snapshot {
  return {
    collection: unionById(local.collection, remote.collection),
    wantlist: unionById(local.wantlist, remote.wantlist),
    curations: unionById(local.curations, remote.curations),
    journal: mergeJournal(local.journal, remote.journal),
    username: local.username || remote.username,
    theme: local.theme || remote.theme,
    room:
      local.room && Object.keys(local.room.slots || {}).length
        ? local.room
        : remote.room ?? { slots: {} },
  };
}

function unionById<T extends { id: string }>(local: T[], remote: T[]): T[] {
  const seen = new Set(local.map((x) => x.id));
  return [...local, ...remote.filter((x) => !seen.has(x.id))];
}

function mergeJournal(
  local: Record<string, JournalEntry>,
  remote: Record<string, JournalEntry>,
): Record<string, JournalEntry> {
  const out: Record<string, JournalEntry> = { ...remote };
  for (const [id, l] of Object.entries(local)) {
    const r = out[id];
    out[id] = !r || (l.plays || 0) >= (r.plays || 0) ? l : r;
  }
  return out;
}

// ── Store-change events ────────────────────────────────────────────────────
// The journal/curations libs and App write localStorage directly. After a
// write they call emitStoreChange() so the sync manager can debounce a push.

const STORE_CHANGED = "lp-store-changed";
let suspended = 0;

export function emitStoreChange(): void {
  if (suspended > 0) return;
  try {
    window.dispatchEvent(new Event(STORE_CHANGED));
  } catch {
    /* SSR / no window */
  }
}

export function onStoreChange(cb: () => void): () => void {
  window.addEventListener(STORE_CHANGED, cb);
  return () => window.removeEventListener(STORE_CHANGED, cb);
}

/** Run fn with store-change events suppressed (used while applying a snapshot). */
export function suspendStoreEvents(fn: () => void): void {
  suspended++;
  try {
    fn();
  } finally {
    suspended--;
  }
}

// Fired after a pulled snapshot has been applied to localStorage, so the React
// app can reload its in-memory state from the freshly-written stores.
export const SNAPSHOT_APPLIED = "lp-snapshot-applied";

export function emitSnapshotApplied(): void {
  try {
    window.dispatchEvent(new Event(SNAPSHOT_APPLIED));
  } catch {
    /* ignore */
  }
}
