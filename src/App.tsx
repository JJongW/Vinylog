// Main app — state, search/filter, header, integrates Shelf/Detail/Form/Tweaks.

import React from "react";
import type { LP, PaletteId, RoomState, SlotId } from "./types";
import { SAMPLE_LPS } from "./data/lps";
import { Room } from "./features/room/Room";
import { getRoom, setSlot as roomSetSlot, clearSlot as roomClearSlot } from "./lib/room";
import { deriveAtmosphere } from "./lib/atmosphere";
import { ALL_MOODS, deriveMoods, getEntry, updateEntry } from "./lib/journal";
import { Select } from "./components/Select";
import { Shelf } from "./features/shelf/Shelf";
import { Detail } from "./features/detail/Detail";
import { LPForm } from "./features/form/LPForm";
import { CollectionHead } from "./features/hero/Hero";
import { Home } from "./features/home/Home";
import { ExploreView } from "./features/explore/ExploreView";
import { CurationView } from "./features/curation/CurationView";
import { AddToCurationModal } from "./features/curation/AddToCurationModal";
import { ProfileModal } from "./features/profile/ProfileModal";
import { useAuth } from "./lib/auth";
import { SNAPSHOT_APPLIED, emitStoreChange } from "./lib/snapshot";

type View = "home" | "shelf" | "explore";

const NAV: { id: View; label: string }[] = [
  { id: "home", label: "홈" },
  { id: "shelf", label: "책장" },
  { id: "explore", label: "탐색" },
];

type Tweaks = {
  vinylSpeed: number;
  columns: number;
  shelfHeight: number;
  showSpineText: boolean;
};

const TWEAK_DEFAULTS: Tweaks = {
  vinylSpeed: 6,
  columns: 18,
  shelfHeight: 220,
  showSpineText: true,
};

type FormMode = { mode: "new" } | { mode: "edit"; lp: LP } | null;

export default function App() {
  // Shelf density / vinyl speed use fixed defaults (the old dev Tweaks panel
  // was unreachable in the real app, so its controls are gone).
  const t = TWEAK_DEFAULTS;
  // Theme is a user-facing profile setting (persisted), no longer a dev tweak.
  const [theme, setTheme] = React.useState<PaletteId>(() => {
    try {
      return (localStorage.getItem("lp-theme") as PaletteId) || "walnut";
    } catch {
      return "walnut";
    }
  });
  const [room, setRoom] = React.useState<RoomState>(() => getRoom());
  const atmosphere = React.useMemo(() => deriveAtmosphere(room), [room]);

  const handleSetSlot = (slot: SlotId, objectId: string) => {
    setRoom(roomSetSlot(slot, objectId));
  };
  const handleClearSlot = (slot: SlotId) => {
    setRoom(roomClearSlot(slot));
  };

  const auth = useAuth();
  // Bumped after a cloud snapshot is applied, to force stores that read
  // localStorage directly on render (e.g. curations) to re-read.
  const [dataVersion, setDataVersion] = React.useState(0);

  const [lps, setLps] = React.useState<LP[]>(() => {
    try {
      const saved = localStorage.getItem("lp-collection");
      if (saved) {
        const parsed = JSON.parse(saved) as LP[];
        // One-time cleanup: older builds seeded 24 mock LPs (ids lp-1 … lp-24).
        // Drop them on load; anything the user actually added (dg-* or
        // lp-<timestamp>) is kept.
        const cleaned = parsed.filter((lp) => !/^lp-\d{1,2}$/.test(lp.id));
        if (cleaned.length !== parsed.length) {
          localStorage.setItem("lp-collection", JSON.stringify(cleaned));
        }
        return cleaned;
      }
    } catch {
      /* ignore */
    }
    return SAMPLE_LPS;
  });

  React.useEffect(() => {
    try {
      localStorage.setItem("lp-collection", JSON.stringify(lps));
      emitStoreChange();
    } catch {
      /* ignore */
    }
  }, [lps]);

  // Wantlist — LPs I want but don't own yet. Mirrors lps (owned) but separate.
  const [wantlist, setWantlist] = React.useState<LP[]>(() => {
    try {
      const s = localStorage.getItem("lp-wantlist");
      if (s) return JSON.parse(s) as LP[];
    } catch {
      /* ignore */
    }
    return [];
  });
  React.useEffect(() => {
    try {
      localStorage.setItem("lp-wantlist", JSON.stringify(wantlist));
      emitStoreChange();
    } catch {
      /* ignore */
    }
  }, [wantlist]);

  // After a cloud snapshot is pulled and written to localStorage, reload the
  // in-memory state so the UI reflects the synced data.
  React.useEffect(() => {
    const reload = () => {
      try {
        const c = localStorage.getItem("lp-collection");
        setLps(c ? (JSON.parse(c) as LP[]) : []);
        const w = localStorage.getItem("lp-wantlist");
        setWantlist(w ? (JSON.parse(w) as LP[]) : []);
        const th = localStorage.getItem("lp-theme") as PaletteId | null;
        if (th) setTheme(th);
        const u = localStorage.getItem("lp-username");
        if (u) setUserName(u);
        setRoom(getRoom());
      } catch {
        /* ignore */
      }
      setJournalTick((n) => n + 1);
      setDataVersion((n) => n + 1);
    };
    window.addEventListener(SNAPSHOT_APPLIED, reload);
    return () => window.removeEventListener(SNAPSHOT_APPLIED, reload);
  }, []);

  const [shelfTab, setShelfTab] = React.useState<
    "owned" | "wanted" | "curation"
  >("owned");

  // The shelf reads as a personal space, not a database — keep search/filters
  // tucked behind a toggle, but force them open whenever a filter is active so
  // results never look mysteriously reduced.
  const [toolbarOpen, setToolbarOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [genreFilter, setGenreFilter] = React.useState("all");
  const [labelFilter, setLabelFilter] = React.useState("all");
  const [moodFilter, setMoodFilter] = React.useState("all");
  const [sort, setSort] = React.useState("added");
  const [selectedLp, setSelectedLp] = React.useState<LP | null>(null);
  const [formMode, setFormMode] = React.useState<FormMode>(null);
  const [view, setView] = React.useState<View>("home");
  const [addToCurationLp, setAddToCurationLp] = React.useState<LP | null>(null);
  const [journalTick, setJournalTick] = React.useState(0); // bump to re-render when journal changes
  const [profileOpen, setProfileOpen] = React.useState(false);
  const [noticeDismissed, setNoticeDismissed] = React.useState(() => {
    try {
      return localStorage.getItem("lp-login-notice-dismissed") === "1";
    } catch {
      return false;
    }
  });
  const dismissNotice = () => {
    setNoticeDismissed(true);
    try {
      localStorage.setItem("lp-login-notice-dismissed", "1");
    } catch {
      /* ignore */
    }
  };
  const [profileHintDismissed, setProfileHintDismissed] = React.useState(() => {
    try {
      return localStorage.getItem("lp-profile-hint-dismissed") === "1";
    } catch {
      return false;
    }
  });
  const dismissProfileHint = () => {
    setProfileHintDismissed(true);
    try {
      localStorage.setItem("lp-profile-hint-dismissed", "1");
    } catch {
      /* ignore */
    }
  };
  // First-visit gate: hold the profile/login banners until the visitor has felt
  // value (saved their first LP). A fresh empty screen shouldn't nag to "set up".
  const [firstSaveDone, setFirstSaveDone] = React.useState(() => {
    try {
      return localStorage.getItem("lp-first-save-done") === "1";
    } catch {
      return false;
    }
  });
  const markFirstSave = () => {
    setFirstSaveDone((done) => {
      if (!done) {
        try {
          localStorage.setItem("lp-first-save-done", "1");
        } catch {
          /* ignore */
        }
      }
      return true;
    });
  };

  // Save/remove feedback toast (auto-dismiss).
  const [toast, setToast] = React.useState<{
    msg: string;
    action?: { label: string; run: () => void };
  } | null>(null);
  const toastTimer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const notify = (msg: string, action?: { label: string; run: () => void }) => {
    setToast({ msg, action });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3400);
  };
  const [userName, setUserName] = React.useState(() => {
    try {
      return localStorage.getItem("lp-username") || "익명";
    } catch {
      return "익명";
    }
  });

  // A new visitor shows as "익명" until they set a name. Nudge them to the
  // profile (where both name and theme live) first; the login notice waits its
  // turn so the two banners never stack.
  const showProfileHint =
    userName === "익명" && !profileHintDismissed && firstSaveDone;
  // Show the "your shelf lives in this browser" notice only when cloud sync is
  // configured and the user is resolved-but-logged-out, hasn't dismissed it,
  // has saved at least once, and the profile hint isn't taking the slot.
  const showLoginNotice =
    auth.enabled &&
    auth.session === null &&
    !noticeDismissed &&
    firstSaveDone &&
    !showProfileHint;

  const saveProfile = (name: string, nextTheme: PaletteId) => {
    const n = name.trim() || "나";
    setUserName(n);
    setTheme(nextTheme);
    try {
      localStorage.setItem("lp-username", n);
      localStorage.setItem("lp-theme", nextTheme);
      emitStoreChange();
    } catch {
      /* ignore */
    }
    setProfileOpen(false);
  };

  const clearCollection = () => {
    if (!confirm("책장을 비울까요? 추가/편집한 내용이 모두 사라져요.")) return;
    try {
      localStorage.removeItem("lp-collection");
    } catch {
      /* ignore */
    }
    setLps([]);
    setProfileOpen(false);
  };

  const allGenres = React.useMemo(() => {
    const set = new Set<string>();
    lps.forEach((lp) => lp.genre.forEach((g) => set.add(g)));
    return ["all", ...Array.from(set)];
  }, [lps]);

  const allLabels = React.useMemo(() => {
    const set = new Set<string>();
    lps.forEach((lp) => set.add(lp.label));
    return ["all", ...Array.from(set)];
  }, [lps]);

  // The shelf shows owned (책장) or wanted (갖고 싶은) depending on the toggle.
  const activeList = shelfTab === "wanted" ? wantlist : lps;

  const filteredLps = React.useMemo(() => {
    const out = activeList.filter((lp) => {
      if (genreFilter !== "all" && !lp.genre.includes(genreFilter))
        return false;
      if (labelFilter !== "all" && lp.label !== labelFilter) return false;
      if (moodFilter !== "all") {
        const moods = deriveMoods(lp);
        if (!moods.includes(moodFilter)) return false;
      }
      if (query) {
        const q = query.toLowerCase();
        const hay =
          `${lp.title} ${lp.artist} ${lp.label} ${lp.genre.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    if (sort === "title") out.sort((a, b) => a.title.localeCompare(b.title));
    else if (sort === "artist")
      out.sort((a, b) => a.artist.localeCompare(b.artist));
    else if (sort === "year") out.sort((a, b) => a.year - b.year);
    else if (sort === "year-desc") out.sort((a, b) => b.year - a.year);
    return out;
  }, [activeList, query, genreFilter, labelFilter, moodFilter, sort]);

  const hasActiveFilter =
    !!query ||
    genreFilter !== "all" ||
    labelFilter !== "all" ||
    moodFilter !== "all" ||
    sort !== "added";
  const showToolbarControls = toolbarOpen || hasActiveFilter;

  const handleSave = (lp: LP, extras?: { reason?: string }) => {
    setLps((prev) => {
      const idx = prev.findIndex((p) => p.id === lp.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = lp;
        return next;
      }
      return [lp, ...prev];
    });
    // Persist the "왜 골랐는지" trace + stamp addedAt on first add.
    const existing = getEntry(lp.id);
    const patch: Parameters<typeof updateEntry>[1] = {};
    if (extras?.reason) patch.reason = extras.reason;
    if (!existing.addedAt) patch.addedAt = new Date().toISOString();
    if (Object.keys(patch).length) {
      updateEntry(lp.id, patch);
      setJournalTick((n) => n + 1);
    }
    setFormMode(null);
    setSelectedLp(lp);
  };

  const collectionIds = React.useMemo(
    () => new Set(lps.map((l) => l.id)),
    [lps],
  );
  const wantIds = React.useMemo(
    () => new Set(wantlist.map((l) => l.id)),
    [wantlist],
  );
  const inCollection = !!selectedLp && collectionIds.has(selectedLp.id);
  const inWantlist = !!selectedLp && wantIds.has(selectedLp.id);

  // "함께 꺼내기 좋은" — related records drawn only from the user's own shelf
  // (same artist first, then same label). No API; just connections within what
  // they already love. Switching to one re-runs the detail slide-out.
  const related = React.useMemo(() => {
    if (!selectedLp) return [];
    const pool = lps.filter((l) => l.id !== selectedLp.id);
    const byArtist = pool.filter(
      (l) => l.artist && l.artist === selectedLp.artist,
    );
    const byLabel = pool.filter(
      (l) =>
        l.label &&
        l.label === selectedLp.label &&
        l.artist !== selectedLp.artist,
    );
    const seen = new Set<string>();
    return [...byArtist, ...byLabel]
      .filter((l) => !seen.has(l.id) && seen.add(l.id))
      .slice(0, 6);
  }, [selectedLp, lps]);

  const stampAddedAt = (lp: LP) => {
    if (!getEntry(lp.id).addedAt)
      updateEntry(lp.id, { addedAt: new Date().toISOString() });
  };

  const addToCollection = (lp: LP) => {
    setLps((prev) => (prev.some((p) => p.id === lp.id) ? prev : [lp, ...prev]));
    setWantlist((prev) => prev.filter((p) => p.id !== lp.id));
    stampAddedAt(lp);
    markFirstSave();
    notify("책장에 담았어요", {
      label: "책장 보기",
      run: () => {
        setView("shelf");
        setShelfTab("owned");
      },
    });
  };

  const addToWantlist = (lp: LP) => {
    setWantlist((prev) =>
      prev.some((p) => p.id === lp.id) ? prev : [lp, ...prev],
    );
    setLps((prev) => prev.filter((p) => p.id !== lp.id));
    stampAddedAt(lp);
    markFirstSave();
    notify("갖고 싶은 목록에 담았어요", {
      label: "목록 보기",
      run: () => {
        setView("shelf");
        setShelfTab("wanted");
      },
    });
  };

  // Soft delete — drop ownership but keep the journal trace (re-adding restores it).
  // Offer an Undo toast: since the trace is kept, undo just puts the LP object
  // back into the list it came from (owned ↔ wanted are mutually exclusive).
  const removeFromLibrary = (lp: LP) => {
    const wasWanted = wantlist.some((p) => p.id === lp.id);
    setLps((prev) => prev.filter((p) => p.id !== lp.id));
    setWantlist((prev) => prev.filter((p) => p.id !== lp.id));
    setSelectedLp(null);
    notify("책장에서 뺐어요", {
      label: "되돌리기",
      run: () => {
        const restore = (prev: LP[]) =>
          prev.some((p) => p.id === lp.id) ? prev : [lp, ...prev];
        if (wasWanted) setWantlist(restore);
        else setLps(restore);
      },
    });
  };

  const markOwned = (lp: LP) => {
    setWantlist((prev) => prev.filter((p) => p.id !== lp.id));
    setLps((prev) => (prev.some((p) => p.id === lp.id) ? prev : [lp, ...prev]));
    stampAddedAt(lp);
    notify("책장으로 옮겼어요", {
      label: "책장 보기",
      run: () => {
        setView("shelf");
        setShelfTab("owned");
      },
    });
  };

  // Apply CSS vars to the root from the room-derived atmosphere — typography is unified Pretendard.
  const themeVars = {
    "--bg": atmosphere.bg,
    "--paper": atmosphere.paper,
    "--ink": atmosphere.ink,
    "--ink-soft": atmosphere.inkSoft,
    "--wood-1": atmosphere.wood1,
    "--wood-2": atmosphere.wood2,
    "--wood-high": atmosphere.woodHigh,
    "--wood-low": atmosphere.woodLow,
    "--accent": atmosphere.accent,
    "--rule": atmosphere.rule,
    "--shelf-h": `${t.shelfHeight}px`,
  } as React.CSSProperties;

  return (
    <div className="app" style={themeVars}>
      <header className="hdr">
        <div className="hdr-brand">
          <div className="hdr-name">
            <em>V</em>inylog
          </div>
        </div>

        <nav className="hdr-nav">
          {NAV.map((n) => (
            <button
              key={n.id}
              type="button"
              aria-current={view === n.id ? "page" : undefined}
              className={view === n.id ? "is-active" : ""}
              onClick={() => {
                setView(n.id);
                setSelectedLp(null);
              }}
            >
              {n.label}
            </button>
          ))}
        </nav>

        <div className="hdr-actions">
          <button
            className="btn-ghost"
            onClick={() => setFormMode({ mode: "new" })}
          >
            ＋ 추가
          </button>
          <button
            className="hdr-avatar"
            title={`${userName} · 프로필 수정`}
            aria-label="프로필 수정"
            onClick={() => setProfileOpen(true)}
          >
            {(userName.trim()[0] || "나").toUpperCase()}
          </button>
        </div>
      </header>

      {showProfileHint && (
        <div className="login-notice" role="status">
          <span className="login-notice-msg">
            지금은 <strong>익명</strong>으로 표시돼요. 이름과 테마 색은 오른쪽
            위 프로필(아바타)에서 바꿀 수 있어요.
          </span>
          <div className="login-notice-actions">
            <button
              type="button"
              className="login-notice-cta"
              onClick={() => setProfileOpen(true)}
            >
              프로필 열기 →
            </button>
            <button
              type="button"
              className="login-notice-x"
              onClick={dismissProfileHint}
              aria-label="안내 닫기"
            >
              <svg width="16" height="16" viewBox="0 0 16 16">
                <path
                  d="M4 4l8 8M12 4l-8 8"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        </div>
      )}

      {showLoginNotice && (
        <div className="login-notice" role="status">
          <span className="login-notice-msg">
            방금 담은 책장은 <strong>이 브라우저에 저장돼요</strong>. 다른
            기기에서도 보고 싶다면 로그인해 두면 안전해요.
          </span>
          <div className="login-notice-actions">
            <button
              type="button"
              className="login-notice-cta"
              onClick={() => auth.signInWithGoogle()}
            >
              구글로 로그인 →
            </button>
            <button
              type="button"
              className="login-notice-x"
              onClick={dismissNotice}
              aria-label="공지 닫기"
            >
              <svg width="16" height="16" viewBox="0 0 16 16">
                <path
                  d="M4 4l8 8M12 4l-8 8"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        </div>
      )}

      {view === "shelf" && shelfTab !== "curation" && !showToolbarControls && (
        <div className="toolbar toolbar-bar">
          <button
            type="button"
            className="toolbar-toggle"
            onClick={() => setToolbarOpen(true)}
          >
            <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
              <circle
                cx="6"
                cy="6"
                r="4"
                stroke="currentColor"
                strokeWidth="1.2"
              />
              <path
                d="M9 9l3.5 3.5"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </svg>
            찾기·정리
          </button>
        </div>
      )}

      {view === "shelf" && shelfTab !== "curation" && showToolbarControls && (
        <div className="toolbar">
          <div className="toolbar-search">
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              style={{ flex: "none" }}
            >
              <circle
                cx="6"
                cy="6"
                r="4"
                stroke="currentColor"
                strokeWidth="1.2"
              />
              <path
                d="M9 9l3.5 3.5"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </svg>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="제목, 아티스트, 레이블 검색…"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="clear-search"
                aria-label="지우기"
              >
                ×
              </button>
            )}
          </div>

          <div className="toolbar-filters">
            <Select
              label="장르"
              value={genreFilter}
              onChange={setGenreFilter}
              options={allGenres.map((g) => ({
                value: g,
                label: g === "all" ? "전체 장르" : g,
              }))}
            />
            <Select
              label="무드"
              value={moodFilter}
              onChange={setMoodFilter}
              options={[
                { value: "all", label: "전체 무드" },
                ...ALL_MOODS.map((m) => ({ value: m, label: m })),
              ]}
            />
            <Select
              label="레이블"
              value={labelFilter}
              onChange={setLabelFilter}
              options={allLabels.map((l) => ({
                value: l,
                label: l === "all" ? "전체 레이블" : l,
              }))}
            />
            <Select
              label="정렬"
              value={sort}
              onChange={setSort}
              options={[
                { value: "added", label: "추가된 순" },
                { value: "title", label: "제목순" },
                { value: "artist", label: "아티스트순" },
                { value: "year", label: "오래된 순" },
                { value: "year-desc", label: "최신순" },
              ]}
            />
          </div>

          <div className="toolbar-count">
            <strong>{filteredLps.length}</strong>
            <span>장 · 총 {activeList.length}장</span>
          </div>

          {!hasActiveFilter && (
            <button
              type="button"
              className="toolbar-toggle toolbar-collapse"
              onClick={() => setToolbarOpen(false)}
            >
              접기
            </button>
          )}
        </div>
      )}

      <main className="main">
        {view === "home" && (
          <Home
            key={journalTick}
            lps={lps}
            userName={userName}
            collectionIds={collectionIds}
            wantIds={wantIds}
            onPick={(lp) => setSelectedLp(lp)}
            onAddToCollection={(lp) => addToCollection(lp)}
            onAddToWantlist={(lp) => addToWantlist(lp)}
            onGoToShelf={() => {
              setView("shelf");
              setShelfTab("owned");
            }}
            onGoToExplore={() => setView("explore")}
            onManualAdd={() => setFormMode({ mode: "new" })}
            room={room}
            onSetSlot={handleSetSlot}
            onClearSlot={handleClearSlot}
            onPlayTurntable={() => {
              // 턴테이블 탭 → '오늘의 한 장'을 꺼낸다(있으면). 없으면 최근 담은 첫 장.
              const pick = lps[0];
              if (pick) setSelectedLp(pick);
            }}
          />
        )}
        {view === "explore" && (
          <ExploreView
            collectionIds={collectionIds}
            wantIds={wantIds}
            onOpenDetail={(lp) => setSelectedLp(lp)}
            onAddToCollection={(lp) => addToCollection(lp)}
            onAddToWantlist={(lp) => addToWantlist(lp)}
          />
        )}
        {view === "shelf" && (
          <>
            <div className="shelf-tabs" role="tablist">
              <button
                role="tab"
                aria-selected={shelfTab === "owned"}
                className={shelfTab === "owned" ? "is-active" : ""}
                onClick={() => setShelfTab("owned")}
              >
                내 책장{" "}
                <span className="shelf-tab-n tabular">{lps.length}</span>
              </button>
              <button
                role="tab"
                aria-selected={shelfTab === "wanted"}
                className={shelfTab === "wanted" ? "is-active" : ""}
                onClick={() => setShelfTab("wanted")}
              >
                갖고 싶은{" "}
                <span className="shelf-tab-n tabular">{wantlist.length}</span>
              </button>
              <button
                role="tab"
                aria-selected={shelfTab === "curation"}
                className={shelfTab === "curation" ? "is-active" : ""}
                onClick={() => setShelfTab("curation")}
              >
                큐레이션
              </button>
            </div>

            {shelfTab === "curation" ? (
              <CurationView
                key={dataVersion}
                lps={lps}
                onOpenDetail={(lp) => setSelectedLp(lp)}
              />
            ) : (
              <div className="shelf-section">
                <CollectionHead
                  name={
                    shelfTab === "wanted"
                      ? "갖고 싶은 목록"
                      : `${userName}의 책장`
                  }
                  count={activeList.length}
                  shown={filteredLps.length}
                  filterLabel={moodFilter !== "all" ? moodFilter : null}
                />

                {activeList.length === 0 ? (
                  <div className="empty">
                    <p>
                      {shelfTab === "wanted"
                        ? "아직 갖고 싶은 LP가 없어요. 마음이 가는 한 장을 만나면 여기에 담아두세요."
                        : "아직 꽂힌 LP가 없어요. 비어 있는 책장도 좋은 시작이에요."}
                    </p>
                    <button
                      className="btn-primary"
                      onClick={() => setView("explore")}
                    >
                      {shelfTab === "wanted"
                        ? "음반 둘러보기"
                        : "첫 LP 만나러 가기"}
                    </button>
                  </div>
                ) : filteredLps.length === 0 ? (
                  <div className="empty">
                    <p>찾는 LP가 책장에 보이지 않네요.</p>
                    <button
                      className="btn-ghost"
                      onClick={() => {
                        setQuery("");
                        setGenreFilter("all");
                        setLabelFilter("all");
                        setMoodFilter("all");
                      }}
                    >
                      전체 보기
                    </button>
                  </div>
                ) : (
                  <Shelf
                    lps={filteredLps}
                    columns={t.columns}
                    onPick={(lp) => setSelectedLp(lp)}
                    selectedId={selectedLp?.id}
                  />
                )}
              </div>
            )}
          </>
        )}
      </main>

      <footer className="ftr">
        <span>Vinylog</span>
      </footer>

      {selectedLp && (
        <Detail
          lp={selectedLp}
          vinylSpeed={t.vinylSpeed}
          onClose={() => setSelectedLp(null)}
          onJournalUpdate={() => setJournalTick((n) => n + 1)}
          related={related}
          onOpenRelated={(lp) => setSelectedLp(lp)}
          onEdit={
            inCollection || inWantlist
              ? () => {
                  setFormMode({ mode: "edit", lp: selectedLp });
                  setSelectedLp(null);
                }
              : undefined
          }
          onAddToCuration={
            inCollection ? () => setAddToCurationLp(selectedLp) : undefined
          }
          onRemove={
            inCollection || inWantlist
              ? () => removeFromLibrary(selectedLp)
              : undefined
          }
          onMarkOwned={inWantlist ? () => markOwned(selectedLp) : undefined}
          onAddToCollection={
            !inCollection && !inWantlist
              ? () => addToCollection(selectedLp)
              : undefined
          }
          onAddToWantlist={
            !inCollection && !inWantlist
              ? () => addToWantlist(selectedLp)
              : undefined
          }
        />
      )}

      {addToCurationLp && (
        <AddToCurationModal
          lp={addToCurationLp}
          onClose={() => setAddToCurationLp(null)}
        />
      )}

      {profileOpen && (
        <ProfileModal
          name={userName}
          theme={theme}
          onSave={saveProfile}
          onClearCollection={clearCollection}
          onClose={() => setProfileOpen(false)}
          account={
            auth.enabled
              ? {
                  email: auth.email,
                  pending: auth.session === undefined,
                  onSignIn: () => auth.signInWithGoogle(),
                  onSignOut: () => auth.signOut(),
                }
              : undefined
          }
        />
      )}

      {formMode && (
        <LPForm
          lp={formMode.mode === "edit" ? formMode.lp : null}
          onSave={handleSave}
          onCancel={() => setFormMode(null)}
        />
      )}

      {toast && (
        <div className="toast" role="status">
          <span className="toast-msg">{toast.msg}</span>
          {toast.action && (
            <button
              className="toast-action"
              onClick={() => {
                toast.action!.run();
                setToast(null);
              }}
            >
              {toast.action.label} →
            </button>
          )}
        </div>
      )}
    </div>
  );
}
