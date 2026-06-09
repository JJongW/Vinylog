// Editorial header — quiet "오늘의 한 장" section, no decorative chrome.

import React from "react";
import type { LP } from "../../types";
import { getEntry, greeting, todaysPick } from "../../lib/journal";
import { observe, recall } from "../../lib/companion";
import { Cover } from "../cover/Cover";

export function HeroCard({
  lps,
  userName = "익명",
  onPick,
}: {
  lps: LP[];
  userName?: string;
  onPick: (lp: LP) => void;
}) {
  const [tick, setTick] = React.useState(0);
  React.useEffect(() => {
    const i = setInterval(() => setTick((t) => t + 1), 60000);
    return () => clearInterval(i);
  }, []);

  const g = greeting();
  const pick = React.useMemo(
    () => todaysPick(lps),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lps, tick > 0 ? new Date().toDateString() : 0],
  );

  if (!pick) return null;

  const entry = getEntry(pick.id);
  const trace = observe(pick, entry, lps) || recall(pick, entry);

  return (
    <section className="hero">
      <div className="hero-head">
        <div className="hero-meta">
          <span>오늘의 한 장</span>
          <span className="hero-meta-dot">·</span>
          <span>
            {g.day}요일 {g.period}
          </span>
        </div>
        <p className="hero-greeting">{g.message}</p>
      </div>

      <div className="hero-body">
        <div className="hero-text">
          <h2 className="hero-pick-title">{pick.title}</h2>
          <div className="hero-pick-meta">
            <span>{pick.artist}</span>
            <span className="hero-dot">·</span>
            <span>{pick.label}</span>
            <span className="hero-dot">·</span>
            <span className="tabular">{pick.year}</span>
          </div>
          {trace && <div className="hero-trace">{trace}</div>}
          <button className="hero-cta" onClick={() => onPick(pick)}>
            꺼내보기 →
          </button>
        </div>
        <button
          className="hero-cover-btn"
          onClick={() => onPick(pick)}
          aria-label={`${pick.title} 꺼내보기`}
        >
          <Cover lp={pick} size={140} />
        </button>
      </div>
    </section>
  );
}

// Quiet collection header — no brass plaque.
export function CollectionHead({
  name = "익명의 책장",
  count = 0,
  shown = 0,
  filterLabel,
}: {
  name?: string;
  count?: number;
  shown?: number;
  filterLabel?: string | null;
}) {
  return (
    <div className="coll-head">
      <div className="coll-head-name">{name}</div>
      <div className="coll-head-right">
        {filterLabel ? <span>{filterLabel} · </span> : null}
        <span className="tabular">{shown}</span>장
        {shown !== count && (
          <span className="coll-head-muted"> / {count}장</span>
        )}
      </div>
    </div>
  );
}
