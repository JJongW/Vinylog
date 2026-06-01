// Main app — state, search/filter, header, integrates Shelf/Detail/Form/Tweaks.

import React from "react";
import type { LP, PaletteId } from "./types";
import { PALETTES } from "./theme/palettes";
import { SAMPLE_LPS } from "./data/lps";
import { ALL_MOODS, deriveMoods, getEntry, updateEntry } from "./lib/journal";
import { useTweaks } from "./hooks/useTweaks";
import { Select } from "./components/Select";
import {
  TweaksPanel,
  TweakSection,
  TweakRadio,
  TweakSlider,
  TweakButton,
} from "./components/tweaks/TweaksPanel";
import { Shelf } from "./features/shelf/Shelf";
import { Detail } from "./features/detail/Detail";
import { LPForm } from "./features/form/LPForm";
import { HeroCard, CollectionHead } from "./features/hero/Hero";
import { ExploreView } from "./features/explore/ExploreView";
import { CurationView } from "./features/curation/CurationView";
import { AddToCurationModal } from "./features/curation/AddToCurationModal";
import { ProfileModal } from "./features/profile/ProfileModal";

type View = "shelf" | "curation" | "explore";

const NAV: { id: View; label: string }[] = [
  { id: "shelf", label: "책장" },
  { id: "curation", label: "큐레이션" },
  { id: "explore", label: "탐색" },
];

type Tweaks = {
  palette: string;
  vinylSpeed: number;
  columns: number;
  shelfHeight: number;
  showSpineText: boolean;
};

const TWEAK_DEFAULTS: Tweaks = {
  palette: "walnut",
  vinylSpeed: 6,
  columns: 18,
  shelfHeight: 220,
  showSpineText: true,
};

type FormMode = { mode: "new" } | { mode: "edit"; lp: LP } | null;

export default function App() {
  const [t, setTweak] = useTweaks<Tweaks>(TWEAK_DEFAULTS);
  const palette = PALETTES[t.palette as PaletteId] || PALETTES.walnut;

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
    } catch {
      /* ignore */
    }
  }, [lps]);

  const [query, setQuery] = React.useState("");
  const [genreFilter, setGenreFilter] = React.useState("all");
  const [labelFilter, setLabelFilter] = React.useState("all");
  const [moodFilter, setMoodFilter] = React.useState("all");
  const [sort, setSort] = React.useState("added");
  const [selectedLp, setSelectedLp] = React.useState<LP | null>(null);
  const [formMode, setFormMode] = React.useState<FormMode>(null);
  const [view, setView] = React.useState<View>("shelf");
  const [addToCurationLp, setAddToCurationLp] = React.useState<LP | null>(null);
  const [journalTick, setJournalTick] = React.useState(0); // bump to re-render when journal changes
  const [profileOpen, setProfileOpen] = React.useState(false);
  const [userName, setUserName] = React.useState(() => {
    try {
      return localStorage.getItem("lp-username") || "정민";
    } catch {
      return "정민";
    }
  });

  const saveProfile = (name: string) => {
    const n = name.trim() || "나";
    setUserName(n);
    try {
      localStorage.setItem("lp-username", n);
    } catch {
      /* ignore */
    }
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

  const filteredLps = React.useMemo(() => {
    const out = lps.filter((lp) => {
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
  }, [lps, query, genreFilter, labelFilter, moodFilter, sort]);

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
  const inCollection = !!selectedLp && collectionIds.has(selectedLp.id);

  const addToCollection = (lp: LP) => {
    setLps((prev) => (prev.some((p) => p.id === lp.id) ? prev : [lp, ...prev]));
    if (!getEntry(lp.id).addedAt)
      updateEntry(lp.id, { addedAt: new Date().toISOString() });
  };

  // Apply CSS vars to the root from palette only — typography is unified Pretendard.
  const themeVars = {
    "--bg": palette.bg,
    "--paper": palette.paper,
    "--ink": palette.ink,
    "--ink-soft": palette.inkSoft,
    "--wood-1": palette.wood1,
    "--wood-2": palette.wood2,
    "--wood-high": palette.woodHigh,
    "--wood-low": palette.woodLow,
    "--accent": palette.accent,
    "--rule": palette.rule,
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
            <a
              key={n.id}
              className={view === n.id ? "is-active" : ""}
              onClick={() => {
                setView(n.id);
                setSelectedLp(null);
              }}
            >
              {n.label}
            </a>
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

      {view === "shelf" && (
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
            <span>장 · 총 {lps.length}장 보관 중</span>
          </div>
        </div>
      )}

      <main className="main">
        {view === "explore" && (
          <ExploreView
            collectionIds={collectionIds}
            onOpenDetail={(lp) => setSelectedLp(lp)}
            onAddToCollection={(lp) => addToCollection(lp)}
          />
        )}
        {view === "curation" && (
          <CurationView lps={lps} onOpenDetail={(lp) => setSelectedLp(lp)} />
        )}
        {view === "shelf" && (
          <>
            <HeroCard
              key={journalTick}
              lps={lps}
              userName={userName}
              onPick={(lp) => setSelectedLp(lp)}
            />

            <div className="shelf-section">
              <CollectionHead
                name={`${userName}의 책장`}
                count={lps.length}
                shown={filteredLps.length}
                filterLabel={moodFilter !== "all" ? moodFilter : null}
              />

              {lps.length === 0 ? (
                <div className="empty">
                  <p>아직 책장이 비어 있어요.</p>
                  <button
                    className="btn-primary"
                    onClick={() => setView("explore")}
                  >
                    탐색에서 LP 찾기
                  </button>
                </div>
              ) : filteredLps.length === 0 ? (
                <div className="empty">
                  <p>검색 결과가 없습니다.</p>
                  <button
                    className="btn-ghost"
                    onClick={() => {
                      setQuery("");
                      setGenreFilter("all");
                      setLabelFilter("all");
                      setMoodFilter("all");
                    }}
                  >
                    필터 초기화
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
          onEdit={
            inCollection
              ? () => {
                  setFormMode({ mode: "edit", lp: selectedLp });
                  setSelectedLp(null);
                }
              : undefined
          }
          onJournalUpdate={() => setJournalTick((n) => n + 1)}
          onAddToCuration={
            inCollection ? () => setAddToCurationLp(selectedLp) : undefined
          }
          onAddToCollection={
            inCollection
              ? undefined
              : () => {
                  addToCollection(selectedLp);
                }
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
          onSave={saveProfile}
          onClose={() => setProfileOpen(false)}
        />
      )}

      {formMode && (
        <LPForm
          lp={formMode.mode === "edit" ? formMode.lp : null}
          onSave={handleSave}
          onCancel={() => setFormMode(null)}
        />
      )}

      <TweaksPanel>
        <TweakSection label="테마" />
        <TweakRadio
          label="팔레트"
          value={t.palette}
          options={[
            { value: "walnut", label: "월넛" },
            { value: "oak", label: "오크" },
            { value: "midnight", label: "다크" },
          ]}
          onChange={(v) => setTweak("palette", v)}
        />
        <TweakSection label="책장" />
        <TweakSlider
          label="LP 한 줄에"
          value={t.columns}
          min={18}
          max={60}
          step={1}
          unit="장"
          onChange={(v) => setTweak("columns", v)}
        />
        <TweakSlider
          label="책장 높이"
          value={t.shelfHeight}
          min={160}
          max={300}
          step={10}
          unit="px"
          onChange={(v) => setTweak("shelfHeight", v)}
        />

        <TweakSection label="LP 애니메이션" />
        <TweakSlider
          label="회전 1바퀴 시간"
          value={t.vinylSpeed}
          min={2}
          max={12}
          step={0.5}
          unit="초"
          onChange={(v) => setTweak("vinylSpeed", v)}
        />

        <TweakSection label="기타" />
        <TweakButton
          label="컬렉션 비우기"
          onClick={() => {
            if (
              confirm(
                "컬렉션을 비우시겠습니까? 추가/편집한 내용이 모두 사라집니다.",
              )
            ) {
              try {
                localStorage.removeItem("lp-collection");
              } catch {
                /* ignore */
              }
              setLps([]);
            }
          }}
        />
      </TweaksPanel>
    </div>
  );
}
