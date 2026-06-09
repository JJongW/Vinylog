// 큐레이션 — user-made playlists of LPs. Full CRUD: list, create, edit
// (title/description + membership), reorder (up/down), remove, delete.

import React from "react";
import type { Curation, LP } from "../../types";
import {
  addLpToCuration,
  createCuration,
  deleteCuration,
  listCurations,
  moveLpInCuration,
  removeLpFromCuration,
  updateCuration,
} from "../../lib/curations";
import { Cover } from "../cover/Cover";
import type { CoverKind } from "../../types";

// Default sleeve for a freshly designed curation cover.
const DEFAULT_CURATION_COVER = {
  kind: "type" as CoverKind,
  a: "#2a1f14",
  b: "#ece3d4",
  accent: "#a8794a",
};

const CURATION_COVER_KINDS: { id: CoverKind; label: string }[] = [
  { id: "type", label: "타이포" },
  { id: "split", label: "스플릿" },
  { id: "stripe", label: "스트라이프" },
  { id: "minimal", label: "미니멀" },
  { id: "wave", label: "웨이브" },
  { id: "block", label: "블록" },
  { id: "geo", label: "지오메트릭" },
  { id: "circle-text", label: "원형" },
  { id: "grid", label: "그리드" },
  { id: "minimal-dark", label: "미니멀 다크" },
];

// Adapt a curation's designed cover into the LP shape the Cover engine expects.
function coverLP(cur: Curation): LP {
  return {
    id: cur.id,
    title: cur.title,
    artist: "",
    year: 0,
    reissue: "—",
    label: "",
    genre: [],
    spineColor: "#3b2418",
    spineInk: "#e8d9b8",
    cover: cur.cover ?? DEFAULT_CURATION_COVER,
    tracks: [],
  };
}

export function CurationView({
  lps,
  onOpenDetail,
}: {
  lps: LP[];
  onOpenDetail: (lp: LP) => void;
}) {
  const [tick, setTick] = React.useState(0);
  const refresh = () => setTick((t) => t + 1);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const curations = React.useMemo(() => listCurations(), [tick]);
  const lpById = React.useMemo(() => new Map(lps.map((l) => [l.id, l])), [lps]);

  const [openId, setOpenId] = React.useState<string | null>(null);
  const [editing, setEditing] = React.useState<Curation | "new" | null>(null);
  const [picking, setPicking] = React.useState(false);

  const open = openId ? curations.find((c) => c.id === openId) : null;

  // ── Curation detail ────────────────────────────────────────────────────────
  if (open) {
    // Keep every member: a curation references LPs by id (ERD §9.3 #3), so an LP
    // soft-deleted from the library stays in the curation as an "미보유" member
    // rather than silently vanishing. `lp` is null when it's no longer owned.
    const members = open.lpIds.map((id) => ({
      id,
      lp: lpById.get(id) ?? null,
    }));
    return (
      <div className="cur-detail">
        <button className="cur-back" onClick={() => setOpenId(null)}>
          ← 큐레이션
        </button>
        <div className="cur-detail-head">
          {open.cover && (
            <div className="cur-detail-cover">
              <Cover lp={coverLP(open)} size={120} />
            </div>
          )}
          <div>
            <h2 className="cur-detail-title">{open.title}</h2>
            {open.description && (
              <p className="cur-detail-desc">{open.description}</p>
            )}
            <div className="cur-detail-count tabular">{members.length}장</div>
          </div>
          <div className="cur-detail-actions">
            <button className="btn-ghost" onClick={() => setPicking(true)}>
              ＋ LP 추가
            </button>
            <button className="btn-ghost" onClick={() => setEditing(open)}>
              편집
            </button>
            <button
              className="btn-ghost"
              onClick={() => {
                if (confirm(`"${open.title}" 큐레이션을 삭제하시겠습니까?`)) {
                  deleteCuration(open.id);
                  setOpenId(null);
                  refresh();
                }
              }}
            >
              삭제
            </button>
          </div>
        </div>

        {members.length === 0 ? (
          <div className="empty">
            <p>아직 담긴 LP가 없어요. 여기에 어울리는 한 장을 더해보세요.</p>
            <button className="btn-ghost" onClick={() => setPicking(true)}>
              LP 추가
            </button>
          </div>
        ) : (
          <ol className="cur-tracklist">
            {members.map(({ id, lp }, i) => (
              <li key={id} className={lp ? "cur-row" : "cur-row is-missing"}>
                <span className="cur-row-n tabular">{i + 1}</span>
                {lp ? (
                  <>
                    <button
                      className="cur-row-cover"
                      onClick={() => onOpenDetail(lp)}
                      aria-label={lp.title}
                    >
                      <Cover lp={lp} size={48} />
                    </button>
                    <button
                      className="cur-row-text"
                      onClick={() => onOpenDetail(lp)}
                    >
                      <span className="cur-row-title">{lp.title}</span>
                      <span className="cur-row-artist">{lp.artist}</span>
                    </button>
                  </>
                ) : (
                  <>
                    <span className="cur-row-cover cur-row-missing-cover" />
                    <span className="cur-row-text">
                      <span className="cur-row-title">미보유 음반</span>
                      <span className="cur-row-artist">책장에서 빠진 항목</span>
                    </span>
                  </>
                )}
                <div className="cur-row-ctl">
                  <button
                    aria-label="위로"
                    disabled={i === 0}
                    onClick={() => {
                      moveLpInCuration(open.id, id, -1);
                      refresh();
                    }}
                  >
                    ↑
                  </button>
                  <button
                    aria-label="아래로"
                    disabled={i === members.length - 1}
                    onClick={() => {
                      moveLpInCuration(open.id, id, 1);
                      refresh();
                    }}
                  >
                    ↓
                  </button>
                  <button
                    aria-label="제외"
                    onClick={() => {
                      removeLpFromCuration(open.id, id);
                      refresh();
                    }}
                  >
                    −
                  </button>
                </div>
              </li>
            ))}
          </ol>
        )}

        {picking && (
          <LpPicker
            lps={lps}
            excludeIds={new Set(open.lpIds)}
            onPick={(lp) => {
              addLpToCuration(open.id, lp.id);
              refresh();
            }}
            onClose={() => setPicking(false)}
          />
        )}
        {editing && editing !== "new" && (
          <CurationEditor
            lps={lps}
            curation={editing}
            onSave={(patch) => {
              updateCuration(editing.id, patch);
              setEditing(null);
              refresh();
            }}
            onCancel={() => setEditing(null)}
          />
        )}
      </div>
    );
  }

  // ── Curation list ────────────────────────────────────────────────────────
  return (
    <div className="cur-list-view">
      <div className="coll-head">
        <div className="coll-head-name">큐레이션</div>
        <button className="btn-ghost" onClick={() => setEditing("new")}>
          ＋ 새 큐레이션
        </button>
      </div>

      {curations.length === 0 ? (
        <div className="empty">
          <p>
            아직 묶어둔 큐레이션이 없어요. 비슷한 마음의 음반을 한데 모아볼까요.
          </p>
          <button className="btn-primary" onClick={() => setEditing("new")}>
            첫 큐레이션 만들기
          </button>
        </div>
      ) : (
        <div className="cur-grid">
          {curations.map((c) => {
            const covers = c.lpIds
              .map((id) => lpById.get(id))
              .filter((x): x is LP => !!x)
              .slice(0, 3);
            return (
              <button
                key={c.id}
                className="cur-card"
                onClick={() => setOpenId(c.id)}
              >
                {c.cover ? (
                  <div className="cur-card-designed">
                    <Cover lp={coverLP(c)} size={120} />
                  </div>
                ) : (
                  <div className="cur-card-covers" data-n={covers.length}>
                    {covers.length === 0 ? (
                      <div className="cur-card-empty" />
                    ) : (
                      covers.map((lp, i) => (
                        <div
                          key={lp.id}
                          className="cur-card-cover"
                          style={{ zIndex: 3 - i }}
                        >
                          <Cover lp={lp} size={96} />
                        </div>
                      ))
                    )}
                  </div>
                )}
                <div className="cur-card-title">{c.title}</div>
                <div className="cur-card-meta">
                  <span className="tabular">{c.lpIds.length}</span>장
                  {c.description && (
                    <span className="cur-card-desc"> · {c.description}</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {editing === "new" && (
        <CurationEditor
          lps={lps}
          onSave={(patch) => {
            const created = createCuration(patch);
            setEditing(null);
            refresh();
            setOpenId(created.id);
          }}
          onCancel={() => setEditing(null)}
        />
      )}
    </div>
  );
}

// ── Create / edit modal ───────────────────────────────────────────────────────

function CurationEditor({
  lps,
  curation,
  onSave,
  onCancel,
}: {
  lps: LP[];
  curation?: Curation;
  onSave: (patch: {
    title: string;
    description: string;
    lpIds: string[];
    cover?: Curation["cover"];
  }) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = React.useState(curation?.title ?? "");
  const [description, setDescription] = React.useState(
    curation?.description ?? "",
  );
  const [selected, setSelected] = React.useState<string[]>(
    curation?.lpIds ?? [],
  );
  const [useCover, setUseCover] = React.useState(!!curation?.cover);
  const [cover, setCover] = React.useState(
    curation?.cover ?? DEFAULT_CURATION_COVER,
  );

  const toggle = (id: string) =>
    setSelected((s) =>
      s.includes(id) ? s.filter((x) => x !== id) : [...s, id],
    );
  const setCoverField = (k: "kind" | "a" | "b" | "accent", v: string) =>
    setCover((c) => ({ ...c, [k]: v }));

  const previewLP: LP = {
    id: "cur-preview",
    title: title.trim() || "큐레이션",
    artist: "",
    year: 0,
    reissue: "—",
    label: "",
    genre: [],
    spineColor: "#3b2418",
    spineInk: "#e8d9b8",
    cover,
    tracks: [],
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      title: title.trim() || "제목 없는 큐레이션",
      description: description.trim(),
      lpIds: selected,
      cover: useCover ? cover : undefined,
    });
  };

  return (
    <div className="form-modal" onClick={onCancel}>
      <form
        className="form-inner cur-editor"
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
      >
        <header className="form-head">
          <h2>{curation ? "큐레이션 편집" : "새 큐레이션"}</h2>
          <button
            type="button"
            className="form-x"
            onClick={onCancel}
            aria-label="닫기"
          >
            <svg width="20" height="20" viewBox="0 0 20 20">
              <path
                d="M5 5l10 10M15 5L5 15"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </header>
        <div className="form-body cur-editor-body">
          <label className="field">
            <span>제목</span>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="비 오는 날 듣는"
              autoFocus
            />
          </label>
          <label className="field">
            <span>설명</span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="이 묶음에 대한 한 줄"
              rows={2}
            />
          </label>
          <div className="field-section">
            <div className="cur-cover-head">
              <h3>표지 디자인</h3>
              <label className="cur-cover-toggle">
                <input
                  type="checkbox"
                  checked={useCover}
                  onChange={(e) => setUseCover(e.target.checked)}
                />
                직접 디자인
              </label>
            </div>
            {useCover && (
              <div className="cur-cover-editor">
                <div className="cur-cover-preview">
                  <Cover lp={previewLP} size={150} />
                </div>
                <div className="cur-cover-controls">
                  <div className="cover-kinds">
                    {CURATION_COVER_KINDS.map((k) => (
                      <button
                        type="button"
                        key={k.id}
                        className={`cover-kind ${cover.kind === k.id ? "is-on" : ""}`}
                        onClick={() => setCoverField("kind", k.id)}
                      >
                        {k.label}
                      </button>
                    ))}
                  </div>
                  <div className="field-row">
                    <label className="field">
                      <span>배경</span>
                      <input
                        type="color"
                        value={cover.a}
                        onChange={(e) => setCoverField("a", e.target.value)}
                      />
                    </label>
                    <label className="field">
                      <span>대비</span>
                      <input
                        type="color"
                        value={cover.b}
                        onChange={(e) => setCoverField("b", e.target.value)}
                      />
                    </label>
                    <label className="field">
                      <span>강조</span>
                      <input
                        type="color"
                        value={cover.accent}
                        onChange={(e) =>
                          setCoverField("accent", e.target.value)
                        }
                      />
                    </label>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="field-section">
            <h3>
              LP 선택 <span className="tabular">{selected.length}</span>장
            </h3>
            <div className="cur-pick-grid">
              {lps.map((lp) => (
                <button
                  type="button"
                  key={lp.id}
                  className={`cur-pick ${selected.includes(lp.id) ? "is-on" : ""}`}
                  onClick={() => toggle(lp.id)}
                  title={`${lp.title} — ${lp.artist}`}
                >
                  <Cover lp={lp} size={72} />
                </button>
              ))}
            </div>
          </div>
        </div>
        <footer className="form-foot">
          <button type="button" className="btn-ghost" onClick={onCancel}>
            취소
          </button>
          <button type="submit" className="btn-primary">
            {curation ? "저장" : "만들기"}
          </button>
        </footer>
      </form>
    </div>
  );
}

// ── Add-LP picker (from curation detail) ──────────────────────────────────────

function LpPicker({
  lps,
  excludeIds,
  onPick,
  onClose,
}: {
  lps: LP[];
  excludeIds: Set<string>;
  onPick: (lp: LP) => void;
  onClose: () => void;
}) {
  const pool = lps.filter((lp) => !excludeIds.has(lp.id));
  return (
    <div className="form-modal" onClick={onClose}>
      <div
        className="form-inner cur-editor"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="form-head">
          <h2>LP 추가</h2>
          <button
            type="button"
            className="form-x"
            onClick={onClose}
            aria-label="닫기"
          >
            <svg width="20" height="20" viewBox="0 0 20 20">
              <path
                d="M5 5l10 10M15 5L5 15"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </header>
        <div className="form-body">
          {pool.length === 0 ? (
            <div className="empty">
              <p>더할 수 있는 LP가 없어요. 먼저 책장을 채워볼까요.</p>
            </div>
          ) : (
            <div className="cur-pick-grid">
              {pool.map((lp) => (
                <button
                  type="button"
                  key={lp.id}
                  className="cur-pick"
                  onClick={() => onPick(lp)}
                  title={`${lp.title} — ${lp.artist}`}
                >
                  <Cover lp={lp} size={72} />
                </button>
              ))}
            </div>
          )}
        </div>
        <footer className="form-foot">
          <button type="button" className="btn-primary" onClick={onClose}>
            완료
          </button>
        </footer>
      </div>
    </div>
  );
}
