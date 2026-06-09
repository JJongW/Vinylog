// 탐색 — Discovery first: editorial bundles of real Discogs releases you can
// save straight into your shelf or wantlist. A forgiving free-text search sits
// on top for when you know what you're after.

import React from "react";
import type { LP } from "../../types";
import {
  DiscogsError,
  discoverReleases,
  getRelease,
  releaseToLP,
  searchReleases,
  searchResultToPartialLP,
} from "../../lib/discogs";
import { Cover } from "../cover/Cover";
import { EditionBadge } from "../../components/EditionBadge";
import { IconHeart } from "../../components/icons";
import { fallbackCoverImage } from "../../lib/coverart";
import { DISCOVERY_BUNDLES, type DiscoveryBundle } from "./discovery";

type Status = "idle" | "loading" | "done" | "error";

// Shared props that let any card open / save an LP.
interface CardActions {
  collectionIds: Set<string>;
  wantIds: Set<string>;
  busyId: string | null;
  onOpen: (lp: LP) => void;
  onAdd: (lp: LP) => void;
  onWant: (lp: LP) => void;
}

// Cache discovery rows for the session so leaving and re-entering 탐색 (or
// running a search and clearing it) doesn't refetch the same facet queries.
const bundleCache = new Map<string, LP[]>();

// Full releases (tracklist + resolved cover) keyed by Discogs id. Opening a
// card's detail then saving it — or tapping the same release twice — reuses the
// resolved LP instead of re-hitting Discogs (and the ~1 req/s MusicBrainz step).
const releaseCache = new Map<number, LP>();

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

  // Fetch the full release (tracklist, primary art) then hand the LP to App.
  // When Discogs has no cover, try the Cover Art Archive (via MusicBrainz).
  const withFullRelease = async (lp: LP, then: (full: LP) => void) => {
    if (!lp.discogsId) return then(lp);
    const cached = releaseCache.get(lp.discogsId);
    if (cached) return then(cached);
    setBusyId(lp.id);
    try {
      const release = await getRelease(lp.discogsId);
      let full = releaseToLP(release);
      if (!full.coverImage && full.discogsId) {
        const caa = await fallbackCoverImage(full.discogsId);
        if (caa) full = { ...full, coverImage: caa };
      }
      releaseCache.set(lp.discogsId, full);
      then(full);
    } catch {
      then(lp); // fall back to the partial record
    } finally {
      setBusyId(null);
    }
  };

  const actions: CardActions = {
    collectionIds,
    wantIds,
    busyId,
    onOpen: (lp) => withFullRelease(lp, onOpenDetail),
    onAdd: (lp) => withFullRelease(lp, onAddToCollection),
    onWant: (lp) => withFullRelease(lp, onAddToWantlist),
  };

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

// One editorial row: lazily fetches its facet query, renders a horizontal strip.
function DiscoveryRow({
  bundle,
  actions,
}: {
  bundle: DiscoveryBundle;
  actions: CardActions;
}) {
  const [lps, setLps] = React.useState<LP[]>(
    () => bundleCache.get(bundle.id) ?? [],
  );
  const [state, setState] = React.useState<Status>(
    bundleCache.has(bundle.id) ? "done" : "idle",
  );

  React.useEffect(() => {
    if (bundleCache.has(bundle.id)) return;
    let alive = true;
    setState("loading");
    discoverReleases({ ...bundle.params, perPage: 16 })
      .then((res) => {
        if (!alive) return;
        const seen = new Set<string>();
        const mapped = res.results
          .filter((r) => r.type === "release")
          .map(searchResultToPartialLP)
          // keep only ones with real cover art — a strip of generated
          // placeholders reads as filler in the discovery context.
          .filter((lp) => {
            if (!lp.coverImage || seen.has(lp.id)) return false;
            seen.add(lp.id);
            return true;
          })
          .slice(0, 12);
        bundleCache.set(bundle.id, mapped);
        setLps(mapped);
        setState("done");
      })
      .catch(() => alive && setState("error"));
    return () => {
      alive = false;
    };
  }, [bundle]);

  // Quietly drop a row that errored or came back empty — discovery shouldn't
  // surface API noise.
  if (state === "error" || (state === "done" && lps.length === 0)) return null;

  return (
    <section className="discover-row">
      <div className="discover-row-head">
        <h3 className="discover-row-title">{bundle.title}</h3>
        <p className="discover-row-copy">{bundle.copy}</p>
      </div>
      <div className="discover-strip">
        {state === "loading" && lps.length === 0
          ? Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="discover-skel" aria-hidden />
            ))
          : lps.map((lp) => (
              <DgCard key={lp.id} lp={lp} actions={actions} compact />
            ))}
      </div>
    </section>
  );
}

// A single release card — cover opens detail; ＋/♡ save to shelf/wantlist.
function DgCard({
  lp,
  actions,
  compact,
}: {
  lp: LP;
  actions: CardActions;
  compact?: boolean;
}) {
  const added = actions.collectionIds.has(lp.id);
  const wanted = actions.wantIds.has(lp.id);
  const busy = actions.busyId === lp.id;
  return (
    <div className={compact ? "dg-card dg-card-compact" : "dg-card"}>
      <button
        className="dg-cover"
        onClick={() => actions.onOpen(lp)}
        aria-label={`${lp.title} 자세히 보기`}
      >
        <Cover lp={lp} size={compact ? 150 : 180} />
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
          {added ? (
            "책장에 있음"
          ) : (
            <>
              갖고 싶음 <IconHeart size={13} />
            </>
          )}
        </button>
      ) : (
        <div className="dg-actions">
          <button
            className="dg-add"
            disabled={busy}
            onClick={() => actions.onAdd(lp)}
          >
            {busy ? "가져오는 중…" : "＋ 책장"}
          </button>
          <button
            className="dg-want"
            disabled={busy}
            aria-label="갖고 싶어요"
            title="갖고 싶어요"
            onClick={() => actions.onWant(lp)}
          >
            <IconHeart size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
