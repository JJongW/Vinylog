// User-made curations (playlists), persisted in localStorage under CURATIONS_KEY.
// Mirrors the journal lib's pattern: plain functions over a localStorage store.

import type { Cover, Curation } from "../types";
import { emitStoreChange } from "./snapshot";

const CURATIONS_KEY = "lp-curations-v1";

function read(): Curation[] {
  try {
    const raw = JSON.parse(localStorage.getItem(CURATIONS_KEY) || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function write(list: Curation[]): void {
  try {
    localStorage.setItem(CURATIONS_KEY, JSON.stringify(list));
    emitStoreChange();
  } catch {
    /* ignore */
  }
}

export function listCurations(): Curation[] {
  return read().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getCuration(id: string): Curation | undefined {
  return read().find((c) => c.id === id);
}

export function createCuration(input: {
  title: string;
  description?: string;
  lpIds?: string[];
  cover?: Cover;
}): Curation {
  const cur: Curation = {
    id: `cur-${Date.now()}-${Math.floor(seededRandom())}`,
    title: input.title.trim() || "제목 없는 큐레이션",
    description: input.description?.trim() || "",
    lpIds: input.lpIds ? [...new Set(input.lpIds)] : [],
    createdAt: new Date().toISOString(),
    ...(input.cover ? { cover: input.cover } : {}),
  };
  write([cur, ...read()]);
  return cur;
}

export function updateCuration(
  id: string,
  patch: Partial<Pick<Curation, "title" | "description" | "lpIds" | "cover">>,
): void {
  write(read().map((c) => (c.id === id ? { ...c, ...patch } : c)));
}

export function deleteCuration(id: string): void {
  write(read().filter((c) => c.id !== id));
}

export function addLpToCuration(id: string, lpId: string): void {
  write(
    read().map((c) =>
      c.id === id && !c.lpIds.includes(lpId)
        ? { ...c, lpIds: [...c.lpIds, lpId] }
        : c,
    ),
  );
}

export function removeLpFromCuration(id: string, lpId: string): void {
  write(
    read().map((c) =>
      c.id === id ? { ...c, lpIds: c.lpIds.filter((x) => x !== lpId) } : c,
    ),
  );
}

/** Move an LP one slot up (dir=-1) or down (dir=+1) within a curation. */
export function moveLpInCuration(id: string, lpId: string, dir: -1 | 1): void {
  write(
    read().map((c) => {
      if (c.id !== id) return c;
      const i = c.lpIds.indexOf(lpId);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= c.lpIds.length) return c;
      const next = [...c.lpIds];
      [next[i], next[j]] = [next[j], next[i]];
      return { ...c, lpIds: next };
    }),
  );
}

// Date.now() collisions are unlikely but cheap to avoid; this is not crypto.
let _seed = 1;
function seededRandom(): number {
  _seed = (_seed * 9301 + 49297) % 233280;
  return (_seed / 233280) * 1000;
}
