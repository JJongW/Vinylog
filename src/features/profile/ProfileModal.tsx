// Profile editor — edit the display name and the wood theme. The display name
// drives the shelf title, greeting, and avatar letter; the theme repaints the
// whole app (persisted to localStorage by App).

import React from "react";
import type { PaletteId } from "../../types";
import { PALETTES, PALETTE_ORDER } from "../../theme/palettes";

export function ProfileModal({
  name,
  theme,
  onSave,
  onClearCollection,
  onClose,
}: {
  name: string;
  theme: PaletteId;
  onSave: (name: string, theme: PaletteId) => void;
  onClearCollection?: () => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = React.useState(name);
  const [pick, setPick] = React.useState<PaletteId>(theme);
  const initial = (draft.trim()[0] || "나").toUpperCase();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draft.trim() || "나", pick);
  };

  return (
    <div className="form-modal" onClick={onClose}>
      <form
        className="form-inner profile-modal"
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
      >
        <header className="form-head">
          <h2>프로필</h2>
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
        <div className="form-body profile-body">
          <div
            className="profile-avatar"
            aria-hidden
            style={{
              background: PALETTES[pick].wood1,
              color: PALETTES[pick].paper,
            }}
          >
            {initial}
          </div>
          <label className="field">
            <span>이름</span>
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="이름"
              maxLength={20}
              autoFocus
            />
          </label>

          <div className="field-section">
            <h3>나무 테마</h3>
            <div className="theme-grid">
              {PALETTE_ORDER.map((id) => {
                const p = PALETTES[id];
                return (
                  <button
                    type="button"
                    key={id}
                    className={`theme-swatch ${pick === id ? "is-on" : ""}`}
                    onClick={() => setPick(id)}
                    title={p.name}
                    aria-pressed={pick === id}
                    style={{ background: p.bg }}
                  >
                    <span
                      className="theme-swatch-wood"
                      style={{ background: p.wood1 }}
                    />
                    <span
                      className="theme-swatch-ink"
                      style={{ background: p.ink }}
                    />
                    <span
                      className="theme-swatch-name"
                      style={{ color: p.ink }}
                    >
                      {p.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="profile-hint">
            이름은 책장 제목·인사·아바타에, 테마는 앱 전체 색에 적용됩니다.
          </p>

          {onClearCollection && (
            <div className="profile-danger">
              <button
                type="button"
                className="profile-danger-btn"
                onClick={onClearCollection}
              >
                컬렉션 비우기
              </button>
              <span className="profile-danger-hint">
                추가/편집한 모든 LP가 사라집니다.
              </span>
            </div>
          )}
        </div>
        <footer className="form-foot">
          <button type="button" className="btn-ghost" onClick={onClose}>
            취소
          </button>
          <button type="submit" className="btn-primary">
            저장
          </button>
        </footer>
      </form>
    </div>
  );
}
