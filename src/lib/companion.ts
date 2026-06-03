// The companion ("곁") — a warm, deterministic voice that resurfaces the
// user's own traces. No LLM, no recommendations: it only mirrors what you left
// behind, with the occasional non-judgmental observation. Stays silent when
// there is nothing worth saying.

import type { JournalEntry, LP } from "../types";

const MAX = 60;
const clip = (s: string) => {
  const t = s.trim().replace(/\s+/g, " ");
  return t.length > MAX ? t.slice(0, MAX - 1) + "…" : t;
};

/**
 * The single most resonant trace for an LP, framed warmly.
 * Priority: reason → memory → when/where acquired. Undefined if none.
 *
 * Deliberately no mood fallback: moods are derived from genre, not something
 * the user left behind, so surfacing them would betray the companion's purpose
 * (mirror *your* traces). With no real trace, silence is the honest answer.
 */
export function recall(
  _lp: LP,
  entry: JournalEntry | null | undefined,
): string | undefined {
  if (!entry) entry = undefined;
  const reason = entry?.reason?.trim();
  if (reason) return `고른 이유 · ${clip(reason)}`;

  const memory = entry?.memory?.trim();
  if (memory) return clip(memory);

  const at = entry?.acquiredAt?.trim();
  const where = entry?.acquiredWhere?.trim();
  if (at || where)
    return ["그때", [at, where].filter(Boolean).join(", ")].join(" · ");

  return undefined;
}

/**
 * A gentle, non-judgmental observation — only when confident, else undefined.
 * Never recommends or evaluates; it just notices.
 */
export function observe(
  lp: LP,
  entry: JournalEntry | null | undefined,
  collection: LP[],
): string | undefined {
  // "1년 전 오늘 들인 음반"
  const added = entry?.addedAt;
  if (added) {
    const d = new Date(added);
    if (!Number.isNaN(d.getTime())) {
      const now = new Date();
      const years = now.getFullYear() - d.getFullYear();
      if (
        years >= 1 &&
        d.getMonth() === now.getMonth() &&
        d.getDate() === now.getDate()
      ) {
        return `${years}년 전 오늘 들인 음반`;
      }
    }
  }

  // "이 레이블만 N장째"
  if (lp.label) {
    const count = collection.filter((x) => x.label === lp.label).length;
    if (count >= 3) return `이 레이블만 ${count}장째`;
  }

  return undefined;
}
