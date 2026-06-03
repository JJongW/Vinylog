// Listening journal + moods + daily picks helpers.
// Adds an emotional + relational layer to the LP collection. State is persisted
// in localStorage under JOURNAL_KEY.

import type { JournalEntry, LP } from "../types";
import { emitStoreChange } from "./snapshot";

const JOURNAL_KEY = "lp-journal-v1";

type JournalStore = Record<string, JournalEntry>;

function readJournal(): JournalStore {
  try {
    return JSON.parse(localStorage.getItem(JOURNAL_KEY) || "{}");
  } catch {
    return {};
  }
}

function writeJournal(j: JournalStore): void {
  try {
    localStorage.setItem(JOURNAL_KEY, JSON.stringify(j));
    emitStoreChange();
  } catch {
    /* ignore quota / privacy-mode errors */
  }
}

export function getEntry(lpId: string): JournalEntry {
  const j = readJournal();
  return (
    j[lpId] || {
      plays: 0,
      lastPlayed: null,
      memory: "",
      acquiredAt: "",
      acquiredWhere: "",
    }
  );
}

export function updateEntry(
  lpId: string,
  patch: Partial<JournalEntry>,
): JournalEntry {
  const j = readJournal();
  j[lpId] = { ...getEntry(lpId), ...patch };
  writeJournal(j);
  return j[lpId];
}

export function recordPlay(lpId: string): JournalEntry {
  const e = getEntry(lpId);
  return updateEntry(lpId, {
    plays: (e.plays || 0) + 1,
    lastPlayed: new Date().toISOString(),
  });
}

// Mood derivation from genre + title heuristics
const GENRE_MOODS: Record<string, string[]> = {
  "Cool Jazz": ["새벽", "차분"],
  Modal: ["몰입", "깊은 밤"],
  "Bossa Nova": ["여름", "햇살"],
  "Hard Bop": ["격정"],
  Vocal: ["혼자", "위로"],
  "Solo Piano": ["새벽"],
  Korean: ["향수"],
  "Avant-Garde": ["몰입"],
  "Post-Bop": ["깊은 밤", "몰입"],
  Classical: ["고요"],
  Piano: ["혼자"],
  "Solo Cello": ["새벽", "고요"],
  Baroque: ["햇살"],
  Violin: ["고요"],
  Modern: ["몰입"],
  "West Coast": ["햇살"],
  Bop: ["격정"],
  Jazz: [],
};

export function deriveMoods(lp: LP): string[] {
  if (lp.moods && lp.moods.length) return lp.moods;
  const out = new Set<string>();
  (lp.genre || []).forEach((g) => {
    (GENRE_MOODS[g] || []).forEach((m) => out.add(m));
  });
  const title = `${lp.title} ${(lp.tracks || []).map((t) => t.title).join(" ")}`;
  if (/비|rain|mist/i.test(title)) out.add("비 오는 날");
  if (/새벽|dawn|아침|morning/i.test(title)) out.add("새벽");
  if (/밤|night|nocturne|köln|koln/i.test(title)) out.add("깊은 밤");
  if (/봄|spring|sun|light|햇살/i.test(title)) out.add("햇살");
  if (/그리움|letter|memoir/i.test(title)) out.add("그리움");
  if (/quiet|chet|sings|vocal/i.test(title)) out.add("혼자");
  if (out.size === 0) out.add("차분");
  return Array.from(out).slice(0, 3);
}

// Daily LP pick — deterministic per day, mood-biased by current hour
export function todaysPick(lps: LP[]): LP | null {
  if (!lps || lps.length === 0) return null;
  const hour = new Date().getHours();
  let preferred: string[];
  if (hour < 6) preferred = ["새벽", "고요", "깊은 밤"];
  else if (hour < 11) preferred = ["햇살", "차분", "여름"];
  else if (hour < 17) preferred = ["차분", "햇살", "혼자"];
  else if (hour < 21) preferred = ["혼자", "위로", "그리움"];
  else preferred = ["깊은 밤", "몰입", "고요"];

  const matches = lps.filter((lp) =>
    deriveMoods(lp).some((m) => preferred.includes(m)),
  );
  const candidates = matches.length ? matches : lps;

  const today = new Date();
  const dayKey = `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;
  let seed = 0;
  for (const ch of dayKey) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  return candidates[seed % candidates.length];
}

export interface Greeting {
  day: string;
  period: string;
  hour: number;
  min: number;
  message: string;
  timeStr: string;
}

export function greeting(): Greeting {
  const d = new Date();
  const hour = d.getHours();
  const min = d.getMinutes();
  const dayKr = ["일", "월", "화", "수", "목", "금", "토"][d.getDay()];
  let period: string, message: string;
  if (hour < 6) {
    period = "새벽";
    message = "잠 못 드는 새벽, 한 장 꺼내볼까요?";
  } else if (hour < 11) {
    period = "아침";
    message = "맑은 아침을 시작할 한 장.";
  } else if (hour < 14) {
    period = "한낮";
    message = "느슨한 한낮, 가볍게 들어볼 한 장.";
  } else if (hour < 17) {
    period = "오후";
    message = "잔잔히 깔리는 오후의 한 장.";
  } else if (hour < 21) {
    period = "저녁";
    message = "퇴근길 저녁, 위로가 되는 한 장.";
  } else {
    period = "밤";
    message = "고요한 밤, 깊이 빠져드는 한 장.";
  }
  return {
    day: dayKr,
    period,
    hour,
    min,
    message,
    timeStr: `${dayKr}요일 ${period} ${hour}시 ${String(min).padStart(2, "0")}분`,
  };
}

export function relativeTime(iso: string | null): string {
  if (!iso) return "한 번도 꺼내지 않음";
  const d = new Date(iso);
  const diff = (Date.now() - d.getTime()) / 1000;
  if (diff < 60) return "방금 전";
  if (diff < 3600) return `${Math.floor(diff / 60)}분 전`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}시간 전`;
  if (diff < 86400 * 7) return `${Math.floor(diff / 86400)}일 전`;
  if (diff < 86400 * 30) return `${Math.floor(diff / (86400 * 7))}주 전`;
  return `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}.`;
}

// Standard moods list for the filter dropdown
export const ALL_MOODS = [
  "새벽",
  "아침",
  "햇살",
  "한낮",
  "오후",
  "저녁",
  "깊은 밤",
  "비 오는 날",
  "혼자",
  "위로",
  "그리움",
  "차분",
  "고요",
  "몰입",
  "격정",
  "향수",
  "여름",
];
