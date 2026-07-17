// Discogs search embedded in the add/edit form — pick a release to auto-fill
// every field (title, artist, year, label, genre, cover art, pressing, tracks).

import React from "react";
import type { LP } from "../../types";
import {
  DiscogsError,
  getRelease,
  releaseToLP,
  searchReleases,
  searchResultToPartialLP,
} from "../../lib/discogs";
import { EditionBadge } from "../../components/EditionBadge";

export function DiscogsImportField({
  onImport,
  variant,
}: {
  onImport: (lp: LP) => void;
  // "primary": the form's first step — open by default, larger heading.
  variant?: "primary";
}) {
  const primary = variant === "primary";
  const [open, setOpen] = React.useState(primary);
  const [query, setQuery] = React.useState("");
  const [results, setResults] = React.useState<LP[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");
  const [busyId, setBusyId] = React.useState<string | null>(null);

  const search = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const q = query.trim();
    if (!q) return;
    setLoading(true);
    setError("");
    try {
      const res = await searchReleases(q, { perPage: 8 });
      setResults(
        res.results
          .filter((r) => r.type === "release")
          .map(searchResultToPartialLP),
      );
    } catch (err) {
      setError(
        err instanceof DiscogsError ? err.message : "검색에 실패했습니다.",
      );
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const pick = async (lp: LP) => {
    if (!lp.discogsId) return onImport(lp);
    setBusyId(lp.id);
    try {
      const release = await getRelease(lp.discogsId);
      onImport(releaseToLP(release));
    } catch {
      onImport(lp);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div
      className={`field-section dg-import${primary ? " dg-import-primary" : ""}`}
    >
      <button
        type="button"
        className="dg-import-toggle"
        onClick={() => setOpen((o) => !o)}
      >
        <h3>{primary ? "Discogs에서 찾아서 담기" : "Discogs에서 가져오기"}</h3>
        <span className="dg-import-chev">{open ? "−" : "＋"}</span>
      </button>
      {primary && (
        <p className="dg-import-lead">
          음반을 검색해 표지·연도·수록곡까지 한 번에 가져오세요.
        </p>
      )}

      {open && (
        <>
          {/* nested form would be invalid inside the outer <form>; use a div + key handler */}
          <div className="dg-import-search">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  search();
                }
              }}
              placeholder="아티스트 · 앨범명으로 검색"
            />
            <button
              type="button"
              className="btn-ghost"
              onClick={() => search()}
              disabled={loading}
            >
              {loading ? "검색 중…" : "검색"}
            </button>
          </div>

          {error && <p className="dg-import-err">{error}</p>}

          {results.length > 0 && (
            <ul className="dg-import-results">
              {results.map((lp) => (
                <li key={lp.id}>
                  <button
                    type="button"
                    className="dg-import-row"
                    onClick={() => pick(lp)}
                    disabled={busyId === lp.id}
                  >
                    {lp.thumb ? (
                      <img
                        className="dg-import-thumb"
                        src={lp.thumb}
                        alt=""
                        loading="lazy"
                      />
                    ) : (
                      <span className="dg-import-thumb dg-import-thumb-empty" />
                    )}
                    <span className="dg-import-text">
                      <span className="dg-import-title">{lp.title}</span>
                      <span className="dg-import-meta">
                        {lp.artist}
                        {lp.year ? ` · ${lp.year}` : ""}
                        {lp.label ? ` · ${lp.label}` : ""}
                      </span>
                    </span>
                    <EditionBadge edition={lp.edition} />
                    <span className="dg-import-pick">
                      {busyId === lp.id ? "…" : "가져오기"}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
