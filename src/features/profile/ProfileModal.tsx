// Profile editor — edit the display name shown on the shelf, the greeting, and
// the header avatar (the avatar letter is the name's first character).

import React from "react";

export function ProfileModal({
  name,
  onSave,
  onClose,
}: {
  name: string;
  onSave: (name: string) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = React.useState(name);
  const initial = (draft.trim()[0] || "나").toUpperCase();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draft.trim() || "나");
  };

  return (
    <div className="form-modal" onClick={onClose}>
      <form className="form-inner profile-modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <header className="form-head">
          <h2>프로필</h2>
          <button type="button" className="form-x" onClick={onClose} aria-label="닫기">
            <svg width="20" height="20" viewBox="0 0 20 20">
              <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </header>
        <div className="form-body profile-body">
          <div className="profile-avatar" aria-hidden>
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
          <p className="profile-hint">책장 제목과 인사, 아바타에 사용됩니다.</p>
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
