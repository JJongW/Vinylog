// LP detail modal — cover slides out from sleeve, vinyl slides out from cover.
// Includes mood pills, listening journal, and editable memory.

import React from "react";
import type { JournalEntry, LP } from "../../types";
import { IconHeart, IconStar } from "../../components/icons";
import {
  deriveMoods,
  getEntry,
  recordPlay,
  relativeTime,
  updateEntry,
} from "../../lib/journal";
import { Cover } from "../cover/Cover";
import { Vinyl } from "../vinyl/Vinyl";
import { EditionBadge } from "../../components/EditionBadge";
import { recall } from "../../lib/companion";

type Tab = "info" | "tracks" | "memory";

export function Detail({
  lp,
  onClose,
  vinylSpeed = 6,
  onEdit,
  onJournalUpdate,
  onAddToCollection,
  onAddToCuration,
  onAddToWantlist,
  onRemove,
  onMarkOwned,
  related = [],
  onOpenRelated,
}: {
  lp: LP | null;
  onClose: () => void;
  vinylSpeed?: number;
  onEdit?: () => void;
  onJournalUpdate?: () => void;
  /** records from the user's own shelf that share an artist/label */
  related?: LP[];
  onOpenRelated?: (lp: LP) => void;
  /** present only for releases not yet in the library (e.g. from 탐색) */
  onAddToCollection?: () => void;
  onAddToWantlist?: () => void;
  onAddToCuration?: () => void;
  /** present for owned/wanted items — remove from the library (keeps traces) */
  onRemove?: () => void;
  /** present for wanted items — move to the shelf ("샀어요") */
  onMarkOwned?: () => void;
}) {
  const [open, setOpen] = React.useState(false);
  const [phase, setPhase] = React.useState(0);
  const [tab, setTab] = React.useState<Tab>("info");
  const [entry, setEntry] = React.useState<JournalEntry | null>(() =>
    lp ? getEntry(lp.id) : null,
  );
  const [memoryDraft, setMemoryDraft] = React.useState("");
  const [reasonDraft, setReasonDraft] = React.useState("");
  const [acquiredDraft, setAcquiredDraft] = React.useState({
    at: "",
    where: "",
  });
  const [editingMemory, setEditingMemory] = React.useState(false);
  // Only persist the journal when the user actually edits a field — opening and
  // closing the detail must not create or overwrite entries, and the memory
  // field must not be seeded with Discogs release notes (that's not "my memory").
  const dirtyRef = React.useRef(false);

  React.useEffect(() => {
    if (lp) {
      setOpen(true);
      setPhase(0);
      setTab("info");
      const e = getEntry(lp.id);
      setEntry(e);
      setMemoryDraft(e.memory || "");
      setReasonDraft(e.reason || "");
      setAcquiredDraft({
        at: e.acquiredAt || "",
        where: e.acquiredWhere || "",
      });
      setEditingMemory(false);
      dirtyRef.current = false;
      // phase 1: sleeve + cover settle. phase 2: after a brief "stick", the
      // record releases and slides out (the slot's easing carries it for ~820ms,
      // keeping the pull itself inside the 500–900ms feel).
      const t1 = setTimeout(() => setPhase(1), 30);
      const t2 = setTimeout(() => setPhase(2), 430);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lp?.id]);

  const markDirty = () => {
    dirtyRef.current = true;
  };

  const saveJournal = () => {
    if (!lp || !dirtyRef.current) return;
    const next = updateEntry(lp.id, {
      memory: memoryDraft,
      reason: reasonDraft,
      acquiredAt: acquiredDraft.at,
      acquiredWhere: acquiredDraft.where,
    });
    setEntry(next);
    dirtyRef.current = false;
    onJournalUpdate && onJournalUpdate();
  };

  const handleClose = () => {
    saveJournal();
    setPhase(1);
    setTimeout(() => {
      setOpen(false);
      setTimeout(onClose, 280);
    }, 250);
  };

  // Debounce so a double-tap on "지금 꺼내기" doesn't inflate the play count.
  const lastPlayRef = React.useRef(0);
  const handlePlay = () => {
    if (!lp) return;
    const now = Date.now();
    if (now - lastPlayRef.current < 2000) return;
    lastPlayRef.current = now;
    const e = recordPlay(lp.id);
    setEntry(e);
    onJournalUpdate && onJournalUpdate();
  };

  if (!lp) return null;

  const moods = deriveMoods(lp);
  const totalSec = lp.tracks.reduce((a, t) => {
    const [m, s] = (t.len || "0:0").split(":").map(Number);
    return a + (m * 60 + (s || 0));
  }, 0);

  return (
    <div className={`detail ${open ? "is-open" : ""}`} onClick={handleClose}>
      <div className="detail-inner" onClick={(e) => e.stopPropagation()}>
        <button
          className="detail-close"
          onClick={handleClose}
          aria-label="닫기"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path
              d="M5 5l10 10M15 5L5 15"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </button>

        <div className={`detail-stage ${phase >= 2 ? "is-playing" : ""}`}>
          <div className={`sleeve-back ${phase >= 1 ? "is-out" : ""}`}>
            <div className="sleeve-back-label">
              <span>LONG PLAY · 33⅓</span>
              <span>{lp.label}</span>
            </div>
          </div>
          <div className={`vinyl-slot ${phase >= 2 ? "is-out" : ""}`}>
            <Vinyl
              lp={lp}
              size={360}
              spinning={phase >= 2}
              speedSec={vinylSpeed}
            />
          </div>
          <div className={`cover-slot ${phase >= 1 ? "is-out" : ""}`}>
            <Cover lp={lp} size={360} />
          </div>
        </div>

        <div className="detail-info">
          <div className="detail-meta">
            <div className="detail-genre">
              {lp.genre.map((g) => (
                <span key={g} className="chip">
                  {g}
                </span>
              ))}
              <EditionBadge edition={lp.edition} />
            </div>
            <h1 className="detail-title">{lp.title}</h1>
            <div className="detail-artist">{lp.artist}</div>
            {(() => {
              const line = recall(lp, entry);
              return line ? <div className="detail-recall">{line}</div> : null;
            })()}
            <div className="detail-moods">
              {moods.map((m) => (
                <span key={m} className="mood-pill">
                  {m}
                </span>
              ))}
            </div>
          </div>

          <div className="journal-strip">
            <div className="journal-stat">
              <span className="journal-stat-label">마지막으로</span>
              <span className="journal-stat-value">
                {entry?.lastPlayed
                  ? relativeTime(entry.lastPlayed)
                  : "처음이에요"}
              </span>
            </div>
            <div className="journal-stat">
              <span className="journal-stat-label">꺼낸 횟수</span>
              <span className="journal-stat-value tabular">
                {entry?.plays || 0}번
              </span>
            </div>
            <button
              className="journal-play"
              onClick={handlePlay}
              title="이번 청취 기록하기"
            >
              지금 꺼내기
            </button>
          </div>

          <div className="detail-tabs">
            <button
              className={tab === "info" ? "is-active" : ""}
              onClick={() => setTab("info")}
            >
              정보
            </button>
            <button
              className={tab === "tracks" ? "is-active" : ""}
              onClick={() => setTab("tracks")}
            >
              수록곡
            </button>
            <button
              className={tab === "memory" ? "is-active" : ""}
              onClick={() => setTab("memory")}
            >
              기억
            </button>
          </div>

          <div className="detail-content">
            {tab === "info" && (
              <dl className="info-grid">
                <div>
                  <dt>발매년도</dt>
                  <dd>{lp.year}</dd>
                </div>
                <div>
                  <dt>재발매</dt>
                  <dd>{lp.reissue}</dd>
                </div>
                <div>
                  <dt>레이블</dt>
                  <dd>{lp.label}</dd>
                </div>
                <div>
                  <dt>장르</dt>
                  <dd>{lp.genre.join(", ")}</dd>
                </div>
                <div>
                  <dt>수록곡</dt>
                  <dd>{lp.tracks.length}곡</dd>
                </div>
                <div>
                  <dt>재생 시간</dt>
                  <dd>약 {Math.floor(totalSec / 60)}분</dd>
                </div>
                {lp.formats && lp.formats.length > 0 && (
                  <div>
                    <dt>프레싱</dt>
                    <dd>{lp.formats.join(" · ")}</dd>
                  </div>
                )}
                {lp.country && (
                  <div>
                    <dt>발매국</dt>
                    <dd>{lp.country}</dd>
                  </div>
                )}
              </dl>
            )}
            {tab === "tracks" && (
              <ol className="tracks">
                {lp.tracks.map((t, i) => (
                  <li key={i}>
                    <span className="t-n">{t.n}</span>
                    <span className="t-title">{t.title}</span>
                    <span className="t-len">{t.len}</span>
                  </li>
                ))}
              </ol>
            )}
            {tab === "memory" && (
              <div className="memory-pane">
                <div className="memory-field">
                  <label className="memory-label">고른 이유</label>
                  <input
                    className="memory-input"
                    value={reasonDraft}
                    onChange={(e) => {
                      setReasonDraft(e.target.value);
                      markDirty();
                    }}
                    onBlur={saveJournal}
                    placeholder="이 한 장을 책장에 들인 이유"
                  />
                </div>

                <div className="memory-field">
                  <label className="memory-label">이 LP에 대한 기억</label>
                  {editingMemory ? (
                    <textarea
                      className="memory-textarea"
                      value={memoryDraft}
                      onChange={(e) => {
                        setMemoryDraft(e.target.value);
                        markDirty();
                      }}
                      onBlur={() => {
                        saveJournal();
                        setEditingMemory(false);
                      }}
                      placeholder="이 음반과 함께한 순간, 기억나는 장면, 좋아하는 트랙…"
                      autoFocus
                      rows={4}
                    />
                  ) : (
                    <p
                      className="memory-display"
                      onClick={() => setEditingMemory(true)}
                      tabIndex={0}
                    >
                      {memoryDraft || (
                        <span className="memory-empty">
                          기억을 더하려면 클릭하세요
                        </span>
                      )}
                    </p>
                  )}
                </div>

                <div className="memory-field-row">
                  <div className="memory-field">
                    <label className="memory-label">언제</label>
                    <input
                      className="memory-input"
                      value={acquiredDraft.at}
                      onChange={(e) => {
                        setAcquiredDraft((p) => ({ ...p, at: e.target.value }));
                        markDirty();
                      }}
                      onBlur={saveJournal}
                      placeholder="2024년 봄"
                    />
                  </div>
                  <div className="memory-field">
                    <label className="memory-label">어디서</label>
                    <input
                      className="memory-input"
                      value={acquiredDraft.where}
                      onChange={(e) => {
                        setAcquiredDraft((p) => ({
                          ...p,
                          where: e.target.value,
                        }));
                        markDirty();
                      }}
                      onBlur={saveJournal}
                      placeholder="동교동 김밥레코드"
                    />
                  </div>
                </div>

                <div className="memory-rating">
                  <span className="memory-label">나의 별점</span>
                  <div className="stars">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <span
                        key={s}
                        className={`star ${s <= (entry?.rating || 0) ? "is-filled" : ""}`}
                        onClick={() => {
                          const e = updateEntry(lp.id, { rating: s });
                          setEntry(e);
                          onJournalUpdate && onJournalUpdate();
                        }}
                      >
                        <IconStar size={20} />
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {related.length > 0 && (
            <div className="detail-related">
              <div className="detail-related-head">함께 꺼내기 좋은</div>
              <div className="detail-related-strip">
                {related.map((r) => (
                  <button
                    key={r.id}
                    className="detail-related-card"
                    onClick={() => onOpenRelated?.(r)}
                    aria-label={`${r.title} 꺼내보기`}
                    title={`${r.title} — ${r.artist}`}
                  >
                    <Cover lp={r} size={60} />
                    <span className="detail-related-title">{r.title}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="detail-actions">
            {onEdit && (
              <button className="btn-ghost" onClick={onEdit}>
                편집
              </button>
            )}
            {onAddToCuration && (
              <button className="btn-ghost" onClick={onAddToCuration}>
                큐레이션 추가
              </button>
            )}
            {onRemove && (
              <button className="btn-ghost detail-remove" onClick={onRemove}>
                책장에서 빼기
              </button>
            )}
            {onAddToWantlist && (
              <button className="btn-ghost" onClick={onAddToWantlist}>
                <IconHeart /> 갖고 싶어요
              </button>
            )}
            {onMarkOwned && (
              <button className="btn-primary" onClick={onMarkOwned}>
                샀어요 · 책장으로
              </button>
            )}
            {onAddToCollection && (
              <button className="btn-primary" onClick={onAddToCollection}>
                ＋ 책장
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
