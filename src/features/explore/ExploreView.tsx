// 탐색 — search the Discogs database for vinyl releases and pull real records
// (cover art, pressing/edition info) into your collection.

import React from "react";
import type { LP } from "../../types";
import {
  DiscogsError,
  getRelease,
  releaseToLP,
  searchReleases,
  searchResultToPartialLP,
} from "../../lib/discogs";
import { Cover } from "../cover/Cover";
import { EditionBadge } from "../../components/EditionBadge";
import { fallbackCoverImage } from "../../lib/coverart";

type Status = "idle" | "loading" | "done" | "error";

export function ExploreView({
  collectionIds,
  wantIds,
  onOpenDetail,
  onAddToCollection,
  onAddToWantlist,
}: {
  collectionIds: Set<string>;
  wantIds: Set<string>;
  onOpenDetail: (lp: LP) => void;
  onAddToCollection: (lp: LP) => void;
  onAddToWantlist: (lp: LP) => void;
}) {
  const [query, setQuery] = React.useState("");
  const [status, setStatus] = React.useState<Status>("idle");
  const [error, setError] = React.useState("");
  const [results, setResults] = React.useState<LP[]>([]);
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [page, setPage] = React.useState(1);
  const [pages, setPages] = React.useState(1);
  const [total, setTotal] = React.useState(0);
  const [loadingMore, setLoadingMore] = React.useState(false);
  const lastQuery = React.useRef("");

  const PER_PAGE = 30; // Discogs results per page (20–40 range)

  const toLPs = (res: Awaited<ReturnType<typeof searchReleases>>) =>
    res.results
      .filter((r) => r.type === "release")
      .map(searchResultToPartialLP);

  const runSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const q = query.trim();
    if (!q) return;
    lastQuery.current = q;
    setStatus("loading");
    setError("");
    try {
      const res = await searchReleases(q, { page: 1, perPage: PER_PAGE });
      // de-dupe by release id
      const lps = toLPs(res).filter(
        (lp, i, arr) => arr.findIndex((x) => x.id === lp.id) === i,
      );
      setResults(lps);
      setPage(res.pagination.page);
      setPages(res.pagination.pages);
      setTotal(res.pagination.items);
      setStatus("done");
    } catch (err) {
      setError(
        err instanceof DiscogsError
          ? err.message
          : "검색에 실패했습니다. 잠시 후 다시 시도하세요.",
      );
      setStatus("error");
      setResults([]);
    }
  };

  const loadMore = async () => {
    if (loadingMore || page >= pages) return;
    setLoadingMore(true);
    try {
      const res = await searchReleases(lastQuery.current, {
        page: page + 1,
        perPage: PER_PAGE,
      });
      const more = toLPs(res);
      setResults((prev) => {
        const seen = new Set(prev.map((x) => x.id));
        return [...prev, ...more.filter((lp) => !seen.has(lp.id))];
      });
      setPage(res.pagination.page);
      setPages(res.pagination.pages);
    } catch (err) {
      setError(
        err instanceof DiscogsError ? err.message : "더 불러오지 못했습니다.",
      );
    } finally {
      setLoadingMore(false);
    }
  };

  // Fetch the full release (tracklist, primary art) then hand the LP to App.
  // When Discogs has no cover, try the Cover Art Archive (via MusicBrainz).
  const withFullRelease = async (lp: LP, then: (full: LP) => void) => {
    if (!lp.discogsId) return then(lp);
    setBusyId(lp.id);
    try {
      const release = await getRelease(lp.discogsId);
      let full = releaseToLP(release);
      if (!full.coverImage && full.discogsId) {
        const caa = await fallbackCoverImage(full.discogsId);
        if (caa) full = { ...full, coverImage: caa };
      }
      then(full);
    } catch {
      then(lp); // fall back to the partial record
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="explore">
      <div className="explore-head">
        <h2 className="explore-title">탐색</h2>
        <p className="explore-sub">
          Discogs에서 음반을 찾아 컬렉션에 더하세요.
        </p>
      </div>

      <form className="explore-search" onSubmit={runSearch}>
        <svg width="15" height="15" viewBox="0 0 14 14" fill="none">
          <circle cx="6" cy="6" r="4" stroke="currentColor" strokeWidth="1.2" />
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
          placeholder="아티스트, 앨범, 레이블… (예: Bill Evans Waltz for Debby)"
          autoFocus
        />
        <button
          type="submit"
          className="btn-primary"
          disabled={status === "loading"}
        >
          {status === "loading" ? "검색 중…" : "검색"}
        </button>
      </form>

      {status === "error" && (
        <div className="explore-msg explore-err">{error}</div>
      )}

      {status === "done" && results.length === 0 && (
        <div className="explore-msg">검색 결과가 없습니다.</div>
      )}

      {status === "idle" && (
        <div className="explore-msg explore-hint">
          듣고 싶은 음반을 검색해 보세요. 한정반·재발매 같은 프레싱 정보도 함께
          가져옵니다.
        </div>
      )}

      <div className="dg-grid">
        {results.map((lp) => {
          const added = collectionIds.has(lp.id);
          const wanted = wantIds.has(lp.id);
          const busy = busyId === lp.id;
          return (
            <div key={lp.id} className="dg-card">
              <button
                className="dg-cover"
                onClick={() => withFullRelease(lp, onOpenDetail)}
                aria-label={`${lp.title} 자세히 보기`}
              >
                <Cover lp={lp} size={180} />
                <EditionBadge edition={lp.edition} />
              </button>
              <div className="dg-meta">
                <div className="dg-title" title={lp.title}>
                  {lp.title}
                </div>
                <div className="dg-artist">{lp.artist}</div>
                <div className="dg-sub">
                  {lp.year ? <span className="tabular">{lp.year}</span> : null}
                  {lp.label ? (
                    <>
                      {lp.year ? <span className="dg-dot">·</span> : null}
                      <span className="dg-label">{lp.label}</span>
                    </>
                  ) : null}
                </div>
              </div>
              {added || wanted ? (
                <button className="dg-add" disabled>
                  {added ? "책장에 있음" : "갖고 싶음 ♡"}
                </button>
              ) : (
                <div className="dg-actions">
                  <button
                    className="dg-add"
                    disabled={busy}
                    onClick={() => withFullRelease(lp, onAddToCollection)}
                  >
                    {busy ? "가져오는 중…" : "＋ 책장"}
                  </button>
                  <button
                    className="dg-want"
                    disabled={busy}
                    aria-label="갖고 싶어요"
                    title="갖고 싶어요"
                    onClick={() => withFullRelease(lp, onAddToWantlist)}
                  >
                    ♡
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {status === "done" && results.length > 0 && (
        <div className="dg-more">
          <span className="dg-more-count">
            <span className="tabular">{results.length}</span>
            {total > results.length && (
              <>
                {" "}
                / 총 <span className="tabular">{total.toLocaleString()}</span>
              </>
            )}
            개
          </span>
          {page < pages && (
            <button
              className="btn-ghost"
              onClick={loadMore}
              disabled={loadingMore}
            >
              {loadingMore ? "불러오는 중…" : "더 보기"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
