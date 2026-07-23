// Profile editor — edit the display name. The display name drives the shelf
// title, greeting, and avatar letter. (App color now comes from the room
// composition, not a manual theme pick.)

import React from "react";

interface Account {
  /** signed-in email, or null when logged out */
  email: string | null;
  /** session still resolving */
  pending: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function ProfileModal({
  name,
  onSave,
  onClearCollection,
  onClose,
  account,
}: {
  name: string;
  onSave: (name: string) => void;
  onClearCollection?: () => void;
  onClose: () => void;
  account?: Account;
}) {
  const [draft, setDraft] = React.useState(name);
  const initial = (draft.trim()[0] || "나").toUpperCase();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draft.trim() || "나");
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

          <p className="profile-hint">이름은 책장 제목·인사·아바타에 적용됩니다.</p>

          {account && (
            <div className="field-section profile-account">
              <h3>계정</h3>
              {account.email ? (
                <div className="account-row">
                  <div className="account-state">
                    <span className="account-dot" aria-hidden />
                    <span className="account-email">{account.email}</span>
                  </div>
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={account.onSignOut}
                  >
                    로그아웃
                  </button>
                </div>
              ) : (
                <div className="account-row">
                  <span className="account-hint">
                    로그인하면 책장이 클라우드에 저장돼 다른 기기에서도
                    이어져요.
                  </span>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={account.onSignIn}
                    disabled={account.pending}
                  >
                    구글로 로그인
                  </button>
                </div>
              )}
            </div>
          )}

          {onClearCollection && (
            <div className="profile-danger">
              <button
                type="button"
                className="profile-danger-btn"
                onClick={onClearCollection}
              >
                책장 비우기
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
