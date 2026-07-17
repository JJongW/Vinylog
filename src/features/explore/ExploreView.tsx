// 탐색 — Discovery first: editorial bundles of real Discogs releases you can
// save straight into your shelf or wantlist. A forgiving free-text search sits
// on top for when you know what you're after.

import React from "react";
import type { LP } from "../../types";
import {
  DiscogsError,
  searchReleases,
  searchResultToPartialLP,
} from "../../lib/discogs";
import { DISCOVERY_BUNDLES } from "./discovery";
import { DgCard, DiscoveryRow, useCardActions } from "./cards";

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

  const clearSearch = () => {
    setQuery("");
    setResults([]);
    setStatus("idle");
    setError("");
    lastQuery.current = "";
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

  const actions = useCardActions({
    collectionIds,
    wantIds,
    onOpenDetail,
    onAddToCollection,
    onAddToWantlist,
  });

  const searching = status !== "idle";

  return (
    <div className="explore">
      <div className="explore-head">
        <h2 className="explore-title">탐색</h2>
        <p className="explore-sub">
          마음이 가는 표지를 따라 천천히 둘러보세요.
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
        />
        {searching ? (
          <button type="button" className="btn-ghost" onClick={clearSearch}>
            둘러보기로
          </button>
        ) : (
          <button type="submit" className="btn-primary">
            검색
          </button>
        )}
      </form>

      {/* Discovery: editorial bundles before any search. */}
      {!searching && (
        <div className="discover">
          {DISCOVERY_BUNDLES.map((b) => (
            <DiscoveryRow key={b.id} bundle={b} actions={actions} />
          ))}
        </div>
      )}

      {status === "loading" && <div className="explore-msg">검색 중…</div>}

      {status === "error" && (
        <div className="explore-msg explore-err">{error}</div>
      )}

      {status === "done" && results.length === 0 && (
        <div className="explore-msg">
          찾는 음반이 보이지 않네요. 다른 이름으로 다시 찾아볼까요.
        </div>
      )}

      {searching && results.length > 0 && (
        <>
          <div className="dg-grid">
            {results.map((lp) => (
              <DgCard key={lp.id} lp={lp} actions={actions} />
            ))}
          </div>
          {status === "done" && (
            <div className="dg-more">
              <span className="dg-more-count">
                <span className="tabular">{results.length}</span>
                {total > results.length && (
                  <>
                    {" "}
                    / 총{" "}
                    <span className="tabular">{total.toLocaleString()}</span>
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
        </>
      )}
    </div>
  );
}
