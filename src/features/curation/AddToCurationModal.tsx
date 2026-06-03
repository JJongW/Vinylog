// "Add this LP to a curation" picker — opened from the LP detail view.
// Toggle the LP in/out of existing curations, or spin up a new one with it.

import React from "react";
import type { LP } from "../../types";
import {
  addLpToCuration,
  createCuration,
  listCurations,
  removeLpFromCuration,
} from "../../lib/curations";
import { IconCheck } from "../../components/icons";

export function AddToCurationModal({ lp, onClose }: { lp: LP; onClose: () => void }) {
  const [tick, setTick] = React.useState(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const curations = React.useMemo(() => listCurations(), [tick]);
  const [newTitle, setNewTitle] = React.useState("");
  const refresh = () => setTick((t) => t + 1);

  const createWithLp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    createCuration({ title: newTitle, lpIds: [lp.id] });
    setNewTitle("");
    refresh();
  };

  return (
    <div className="form-modal" onClick={onClose}>
      <div className="form-inner cur-add-modal" onClick={(e) => e.stopPropagation()}>
        <header className="form-head">
          <h2>큐레이션에 추가</h2>
          <button type="button" className="form-x" onClick={onClose} aria-label="닫기">
            <svg width="20" height="20" viewBox="0 0 20 20">
              <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </header>
        <div className="form-body">
          <p className="cur-add-lp">
            <strong>{lp.title}</strong> · {lp.artist}
          </p>

          {curations.length > 0 && (
            <ul className="cur-add-list">
              {curations.map((c) => {
                const has = c.lpIds.includes(lp.id);
                return (
                  <li key={c.id}>
                    <span className="cur-add-name">
                      {c.title}
                      <span className="cur-add-count tabular"> · {c.lpIds.length}장</span>
                    </span>
                    <button
                      className={`cur-add-toggle ${has ? "is-on" : ""}`}
                      onClick={() => {
                        if (has) removeLpFromCuration(c.id, lp.id);
                        else addLpToCuration(c.id, lp.id);
                        refresh();
                      }}
                    >
                      {has ? (
                        <>
                          담김 <IconCheck size={12} />
                        </>
                      ) : (
                        "＋ 담기"
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          <form className="cur-add-new" onSubmit={createWithLp}>
            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="새 큐레이션 이름"
            />
            <button type="submit" className="btn-ghost" disabled={!newTitle.trim()}>
              만들고 담기
            </button>
          </form>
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
