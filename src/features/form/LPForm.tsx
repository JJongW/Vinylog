// LP 등록 / 편집 modal

import React from "react";
import type { CoverKind, LP, Track } from "../../types";
import { Cover } from "../cover/Cover";
import { DiscogsImportField } from "./DiscogsImportField";
import { getEntry } from "../../lib/journal";

// During editing, `year` is held as a string (raw input) and parsed to a number
// on submit, so the draft is a relaxed version of LP.
type LPDraft = Omit<LP, "year"> & { year: string | number };

export function LPForm({
  lp,
  onSave,
  onCancel,
}: {
  lp: LP | null;
  onSave: (lp: LP, extras?: { reason?: string }) => void;
  onCancel: () => void;
}) {
  const [reason, setReason] = React.useState(() =>
    lp ? getEntry(lp.id).reason || "" : "",
  );
  const [form, setForm] = React.useState<LPDraft>(() =>
    lp
      ? { ...lp }
      : {
          id: "lp-" + Date.now(),
          title: "",
          artist: "",
          year: "",
          reissue: "—",
          label: "",
          genre: ["Jazz"],
          spineColor: "#3b2418",
          spineInk: "#e8d9b8",
          cover: {
            kind: "type",
            a: "#e4d8b8",
            b: "#2a2018",
            accent: "#a8794a",
          },
          tracks: [{ n: "A1", title: "", len: "" }],
          note: "",
        },
  );

  const [errors, setErrors] = React.useState<Record<string, string>>({});
  // Discogs 검색이 첫 단계. 수동 입력은 편집 중이거나(기존 LP) 검색으로 가져온
  // 뒤, 또는 사용자가 직접 펼칠 때만 보인다.
  const [showManual, setShowManual] = React.useState(!!lp);

  const update = <K extends keyof LPDraft>(k: K, v: LPDraft[K]) =>
    setForm((f) => ({ ...f, [k]: v }));
  const updateCover = (k: keyof LPDraft["cover"], v: string) =>
    setForm((f) => ({ ...f, cover: { ...f.cover, [k]: v } }));
  const updateTrack = (i: number, k: keyof Track, v: string) => {
    setForm((f) => ({
      ...f,
      tracks: f.tracks.map((t, idx) => (idx === i ? { ...t, [k]: v } : t)),
    }));
  };
  const nextTrackNum = (tracks: Track[]) => {
    if (!tracks.length) return "A1";
    const last = tracks[tracks.length - 1].n;
    const m = last.match(/^([A-Z])(\d+)$/);
    if (!m) return "A1";
    return `${m[1]}${parseInt(m[2]) + 1}`;
  };
  const addTrack = () => {
    setForm((f) => ({
      ...f,
      tracks: [...f.tracks, { n: nextTrackNum(f.tracks), title: "", len: "" }],
    }));
  };
  const removeTrack = (i: number) => {
    setForm((f) => ({ ...f, tracks: f.tracks.filter((_, idx) => idx !== i) }));
  };

  // The error message for a single required field (empty = valid).
  const fieldError = (k: "title" | "artist" | "year"): string => {
    if (k === "title") return form.title.trim() ? "" : "제목을 입력하세요";
    if (k === "artist")
      return form.artist.trim() ? "" : "아티스트를 입력하세요";
    return String(form.year).match(/^\d{4}$/) ? "" : "4자리 연도";
  };
  // Validate one field on blur (show error once the user leaves it).
  const validateField = (k: "title" | "artist" | "year") =>
    setErrors((prev) => {
      const next = { ...prev };
      const msg = fieldError(k);
      if (msg) next[k] = msg;
      else delete next[k];
      return next;
    });
  // Hide a field's error while the user is editing it; blur re-validates.
  const clearError = (k: "title" | "artist" | "year") =>
    setErrors((prev) => {
      if (!prev[k]) return prev;
      const next = { ...prev };
      delete next[k];
      return next;
    });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!form.title.trim()) errs.title = "제목을 입력하세요";
    if (!form.artist.trim()) errs.artist = "아티스트를 입력하세요";
    if (!String(form.year).match(/^\d{4}$/)) errs.year = "4자리 연도";
    if (Object.keys(errs).length) {
      setErrors(errs);
      setShowManual(true); // reveal the fields the errors point at
      return;
    }
    onSave(
      {
        ...form,
        year: parseInt(String(form.year)),
        tracks: form.tracks.filter((t) => t.title.trim()),
      },
      { reason: reason.trim() },
    );
  };

  const COVER_KINDS: { id: CoverKind; label: string }[] = [
    { id: "type", label: "타이포" },
    { id: "split", label: "스플릿" },
    { id: "stripe", label: "스트라이프" },
    { id: "minimal", label: "미니멀" },
    { id: "minimal-dark", label: "미니멀 다크" },
    { id: "wave", label: "웨이브" },
    { id: "block", label: "블록" },
    { id: "geo", label: "지오메트릭" },
    { id: "circle-text", label: "원형 라벨" },
    { id: "grid", label: "그리드" },
    { id: "photo-frame", label: "사진 프레임" },
  ];

  const GENRES = [
    "Jazz",
    "Classical",
    "Cool Jazz",
    "Hard Bop",
    "Bossa Nova",
    "Modal",
    "Vocal",
    "Piano",
    "Solo Cello",
    "Violin",
    "Baroque",
    "Korean",
    "Modern",
  ];
  const toggleGenre = (g: string) => {
    setForm((f) => ({
      ...f,
      genre: f.genre.includes(g)
        ? f.genre.filter((x) => x !== g)
        : [...f.genre, g],
    }));
  };

  return (
    <div className="form-modal" onClick={onCancel}>
      <form
        className="form-inner"
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
      >
        <header className="form-head">
          <h2>{lp ? "LP 편집" : "새 LP 등록"}</h2>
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

        <div className="form-body">
          <div className="form-preview">
            <Cover lp={form as LP} size={220} />
            <div
              className="form-preview-spine"
              style={{
                background: `linear-gradient(90deg, rgba(0,0,0,.25) 0%, ${form.spineColor} 30%, ${form.spineColor} 70%, rgba(0,0,0,.25) 100%)`,
                color: form.spineInk,
              }}
            >
              <span>
                {form.artist || "아티스트"} · {form.title || "제목"}
              </span>
            </div>
            <p className="form-preview-hint">미리보기</p>
          </div>

          <div className="form-fields">
            <DiscogsImportField
              variant="primary"
              onImport={(imported) => {
                setForm(imported);
                setShowManual(true);
              }}
            />

            <div className="form-manual">
              <button
                type="button"
                className="form-manual-toggle"
                onClick={() => setShowManual((v) => !v)}
                aria-expanded={showManual}
              >
                직접 입력하기
                <span className="form-manual-chevron" aria-hidden>
                  {showManual ? "−" : "＋"}
                </span>
              </button>
              {showManual && (
                <>
                  <div className="field-section">
                    <h3>기본 정보</h3>
                    <label className={`field ${errors.title ? "has-err" : ""}`}>
                      <span>제목 *</span>
                      <input
                        value={form.title}
                        onChange={(e) => {
                          update("title", e.target.value);
                          clearError("title");
                        }}
                        onBlur={() => validateField("title")}
                        placeholder="앨범 제목"
                      />
                      {errors.title && <em>{errors.title}</em>}
                    </label>
                    <label
                      className={`field ${errors.artist ? "has-err" : ""}`}
                    >
                      <span>아티스트 *</span>
                      <input
                        value={form.artist}
                        onChange={(e) => {
                          update("artist", e.target.value);
                          clearError("artist");
                        }}
                        onBlur={() => validateField("artist")}
                        placeholder="아티스트"
                      />
                      {errors.artist && <em>{errors.artist}</em>}
                    </label>
                    <div className="field-row">
                      <label
                        className={`field ${errors.year ? "has-err" : ""}`}
                      >
                        <span>발매년도 *</span>
                        <input
                          value={form.year}
                          onChange={(e) => {
                            update("year", e.target.value);
                            clearError("year");
                          }}
                          onBlur={() => validateField("year")}
                          inputMode="numeric"
                          placeholder="1965"
                          maxLength={4}
                        />
                        {errors.year && <em>{errors.year}</em>}
                      </label>
                      <label className="field">
                        <span>재발매</span>
                        <input
                          value={form.reissue}
                          onChange={(e) => update("reissue", e.target.value)}
                          placeholder="—"
                        />
                      </label>
                    </div>
                    <label className="field">
                      <span>레이블</span>
                      <input
                        value={form.label}
                        onChange={(e) => update("label", e.target.value)}
                        placeholder="Blue Note, ECM..."
                      />
                    </label>
                  </div>

                  <div className="field-section">
                    <h3>장르</h3>
                    <div className="genre-chips">
                      {GENRES.map((g) => (
                        <button
                          type="button"
                          key={g}
                          className={`genre-chip ${form.genre.includes(g) ? "is-on" : ""}`}
                          onClick={() => toggleGenre(g)}
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="field-section">
                    <h3>표지 디자인</h3>
                    <div className="cover-kinds">
                      {COVER_KINDS.map((ck) => (
                        <button
                          type="button"
                          key={ck.id}
                          className={`cover-kind ${form.cover.kind === ck.id ? "is-on" : ""}`}
                          onClick={() => updateCover("kind", ck.id)}
                        >
                          {ck.label}
                        </button>
                      ))}
                    </div>
                    <div className="field-row">
                      <label className="field">
                        <span>배경색</span>
                        <ColorInput
                          value={form.cover.a}
                          onChange={(v) => updateCover("a", v)}
                        />
                      </label>
                      <label className="field">
                        <span>대비색</span>
                        <ColorInput
                          value={form.cover.b}
                          onChange={(v) => updateCover("b", v)}
                        />
                      </label>
                      <label className="field">
                        <span>강조색</span>
                        <ColorInput
                          value={form.cover.accent}
                          onChange={(v) => updateCover("accent", v)}
                        />
                      </label>
                    </div>
                    <div className="field-row">
                      <label className="field">
                        <span>책등 색</span>
                        <ColorInput
                          value={form.spineColor}
                          onChange={(v) => update("spineColor", v)}
                        />
                      </label>
                      <label className="field">
                        <span>책등 글자색</span>
                        <ColorInput
                          value={form.spineInk}
                          onChange={(v) => update("spineInk", v)}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="field-section">
                    <h3>셋리스트</h3>
                    <div className="tracks-edit">
                      {form.tracks.map((t, i) => (
                        <div key={i} className="track-row">
                          <input
                            className="t-n-i"
                            value={t.n}
                            onChange={(e) =>
                              updateTrack(i, "n", e.target.value)
                            }
                            placeholder="A1"
                          />
                          <input
                            className="t-t-i"
                            value={t.title}
                            onChange={(e) =>
                              updateTrack(i, "title", e.target.value)
                            }
                            placeholder="곡명"
                          />
                          <input
                            className="t-l-i"
                            value={t.len}
                            onChange={(e) =>
                              updateTrack(i, "len", e.target.value)
                            }
                            placeholder="0:00"
                          />
                          <button
                            type="button"
                            className="t-x"
                            onClick={() => removeTrack(i)}
                            aria-label="삭제"
                          >
                            −
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        className="t-add"
                        onClick={addTrack}
                      >
                        ＋ 트랙 추가
                      </button>
                    </div>
                  </div>

                  <div className="field-section">
                    <h3>메모</h3>
                    <label className="field">
                      <textarea
                        value={form.note}
                        onChange={(e) => update("note", e.target.value)}
                        placeholder="이 LP에 대한 개인적인 메모..."
                        rows={3}
                      />
                    </label>
                  </div>

                  <div className="field-section">
                    <h3>왜 골랐어요? (선택)</h3>
                    <label className="field">
                      <input
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder="고른 이유 한 줄 — 나중에 다시 마주칠 거예요"
                        maxLength={80}
                      />
                    </label>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <footer className="form-foot">
          <button type="button" className="btn-ghost" onClick={onCancel}>
            취소
          </button>
          <button type="submit" className="btn-primary">
            {lp ? "저장" : "책장에 담기"}
          </button>
        </footer>
      </form>
    </div>
  );
}

function ColorInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="color-input">
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
