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
    const items = open.lpIds.map((id) => lpById.get(id)).filter((x): x is LP => !!x);
    return (
      <div className="cur-detail">
        <button className="cur-back" onClick={() => setOpenId(null)}>
          ← 큐레이션
        </button>
        <div className="cur-detail-head">
          <div>
            <h2 className="cur-detail-title">{open.title}</h2>
            {open.description && <p className="cur-detail-desc">{open.description}</p>}
            <div className="cur-detail-count tabular">{items.length}장</div>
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

        {items.length === 0 ? (
          <div className="empty">
            <p>아직 담긴 LP가 없습니다.</p>
            <button className="btn-ghost" onClick={() => setPicking(true)}>
              LP 추가
            </button>
          </div>
        ) : (
          <ol className="cur-tracklist">
            {items.map((lp, i) => (
              <li key={lp.id} className="cur-row">
                <span className="cur-row-n tabular">{i + 1}</span>
                <button className="cur-row-cover" onClick={() => onOpenDetail(lp)} aria-label={lp.title}>
                  <Cover lp={lp} size={48} />
                </button>
                <button className="cur-row-text" onClick={() => onOpenDetail(lp)}>
                  <span className="cur-row-title">{lp.title}</span>
                  <span className="cur-row-artist">{lp.artist}</span>
                </button>
                <div className="cur-row-ctl">
                  <button
                    aria-label="위로"
                    disabled={i === 0}
                    onClick={() => {
                      moveLpInCuration(open.id, lp.id, -1);
                      refresh();
                    }}
                  >
                    ↑
                  </button>
                  <button
                    aria-label="아래로"
                    disabled={i === items.length - 1}
                    onClick={() => {
                      moveLpInCuration(open.id, lp.id, 1);
                      refresh();
                    }}
                  >
                    ↓
                  </button>
                  <button
                    aria-label="제외"
                    onClick={() => {
                      removeLpFromCuration(open.id, lp.id);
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
          <p>아직 만든 큐레이션이 없습니다.</p>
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
              <button key={c.id} className="cur-card" onClick={() => setOpenId(c.id)}>
                <div className="cur-card-covers" data-n={covers.length}>
                  {covers.length === 0 ? (
                    <div className="cur-card-empty" />
                  ) : (
                    covers.map((lp, i) => (
                      <div key={lp.id} className="cur-card-cover" style={{ zIndex: 3 - i }}>
                        <Cover lp={lp} size={96} />
                      </div>
                    ))
                  )}
                </div>
                <div className="cur-card-title">{c.title}</div>
                <div className="cur-card-meta">
                  <span className="tabular">{c.lpIds.length}</span>장
                  {c.description && <span className="cur-card-desc"> · {c.description}</span>}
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
  onSave: (patch: { title: string; description: string; lpIds: string[] }) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = React.useState(curation?.title ?? "");
  const [description, setDescription] = React.useState(curation?.description ?? "");
  const [selected, setSelected] = React.useState<string[]>(curation?.lpIds ?? []);

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ title: title.trim() || "제목 없는 큐레이션", description: description.trim(), lpIds: selected });
  };

  return (
    <div className="form-modal" onClick={onCancel}>
      <form className="form-inner cur-editor" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <header className="form-head">
          <h2>{curation ? "큐레이션 편집" : "새 큐레이션"}</h2>
          <button type="button" className="form-x" onClick={onCancel} aria-label="닫기">
            <svg width="20" height="20" viewBox="0 0 20 20">
              <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </header>
        <div className="form-body cur-editor-body">
          <label className="field">
            <span>제목</span>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="비 오는 날 듣는" autoFocus />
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
      <div className="form-inner cur-editor" onClick={(e) => e.stopPropagation()}>
        <header className="form-head">
          <h2>LP 추가</h2>
          <button type="button" className="form-x" onClick={onClose} aria-label="닫기">
            <svg width="20" height="20" viewBox="0 0 20 20">
              <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </header>
        <div className="form-body">
          {pool.length === 0 ? (
            <div className="empty">
              <p>추가할 수 있는 LP가 없습니다.</p>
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
