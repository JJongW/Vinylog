// Shared discovery cards + save plumbing, used by both 탐색(ExploreView) and the
// empty 홈(Home). A release card whose cover opens detail and whose ＋/♡ save to
// shelf/wantlist; an editorial strip row that lazily fetches one facet bundle.

import React from "react";
import type { LP } from "../../types";
import {
  discoverReleases,
  getRelease,
  releaseToLP,
  searchResultToPartialLP,
} from "../../lib/discogs";
import { fallbackCoverImage } from "../../lib/coverart";
import { Cover } from "../cover/Cover";
import { EditionBadge } from "../../components/EditionBadge";
import { IconHeart } from "../../components/icons";
import type { DiscoveryBundle } from "./discovery";

type Status = "idle" | "loading" | "done" | "error";

// Shared props that let any card open / save an LP.
export interface CardActions {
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

// Encapsulates the busy state + full-release resolution that every card needs,
// so a host (ExploreView / Home) only supplies its open/save handlers.
export function useCardActions({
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
}): CardActions {
  const [busyId, setBusyId] = React.useState<string | null>(null);

  // Fetch the full release (tracklist, primary art) then hand the LP to the
  // host. When Discogs has no cover, try the Cover Art Archive (via MusicBrainz).
  const withFullRelease = React.useCallback(
    async (lp: LP, then: (full: LP) => void) => {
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
    },
    [],
  );

  return React.useMemo(
    () => ({
      collectionIds,
      wantIds,
      busyId,
      onOpen: (lp: LP) => withFullRelease(lp, onOpenDetail),
      onAdd: (lp: LP) => withFullRelease(lp, onAddToCollection),
      onWant: (lp: LP) => withFullRelease(lp, onAddToWantlist),
    }),
    [
      collectionIds,
      wantIds,
      busyId,
      withFullRelease,
      onOpenDetail,
      onAddToCollection,
      onAddToWantlist,
    ],
  );
}

// One editorial row: lazily fetches its facet query, renders a horizontal strip.
export function DiscoveryRow({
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
export function DgCard({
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
            {busy ? "가져오는 중…" : compact ? "＋ 책장" : "내 책장에 추가"}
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
