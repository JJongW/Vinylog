// 홈(Home) — 책장의 입구. Comfort 감정. 오늘의 한 장 + 최근 담은 + 책장 미리보기.
// 책장(Shelf)이 "내 공간(Pride)"이라면, 홈은 매번 돌아오고 싶은 "입구"다.

import React from "react";
import type { LP, RoomState, SlotId } from "../../types";
import { getEntry, greeting, monthlyReflection } from "../../lib/journal";
import { Cover } from "../cover/Cover";
import { Shelf } from "../shelf/Shelf";
import { DiscoveryRow, useCardActions } from "../explore/cards";
import { DISCOVERY_BUNDLES } from "../explore/discovery";
import { PhotoStage } from "../room/PhotoStage";

export function Home({
  lps,
  userName = "익명",
  collectionIds,
  wantIds,
  onPick,
  onAddToCollection,
  onAddToWantlist,
  onGoToShelf,
  onGoToExplore,
  onManualAdd,
  room,
  onSetSlot,
  onClearSlot,
  onPlayTurntable,
}: {
  lps: LP[];
  userName?: string;
  collectionIds: Set<string>;
  wantIds: Set<string>;
  onPick: (lp: LP) => void;
  onAddToCollection: (lp: LP) => void;
  onAddToWantlist: (lp: LP) => void;
  onGoToShelf: () => void;
  onGoToExplore: () => void;
  onManualAdd: () => void;
  room: RoomState;
  onSetSlot: (slot: SlotId, objectId: string) => void;
  onClearSlot: (slot: SlotId) => void;
  onPlayTurntable: () => void;
}) {
  // Shared save/open plumbing for the empty-state discovery strip.
  const cardActions = useCardActions({
    collectionIds,
    wantIds,
    onOpenDetail: onPick,
    onAddToCollection,
    onAddToWantlist,
  });
  // 최근 담은 — 저널의 addedAt 기준 내림차순. addedAt이 없는 옛 항목은 뒤로.
  const recent = React.useMemo(
    () =>
      [...lps]
        .map((lp) => ({ lp, at: getEntry(lp.id).addedAt || "" }))
        .sort((a, b) => b.at.localeCompare(a.at))
        .slice(0, 6)
        .map((x) => x.lp),
    [lps],
  );

  const reflection = React.useMemo(() => monthlyReflection(lps), [lps]);

  // 빈 책장 — 입구에서 바로 첫 한 장을 만나러 가도록.
  if (lps.length === 0) {
    const g = greeting();
    return (
      <div className="home">
        <section className="home-room">
          <PhotoStage
            lps={lps}
            room={room}
            onPick={onPick}
            onSetSlot={onSetSlot}
            onClearSlot={onClearSlot}
            onPlayTurntable={onPlayTurntable}
          />
        </section>

        <section className="hero">
          <div className="hero-head">
            <div className="hero-meta">
              <span>{userName}님의 책장</span>
              <span className="hero-meta-dot">·</span>
              <span>
                {g.day}요일 {g.period}
              </span>
            </div>
            <p className="hero-greeting">{g.message}</p>
          </div>
          <div className="home-empty">
            <p className="home-empty-title">아직 꽂힌 LP가 없어요.</p>
            <p className="home-empty-copy">
              비어 있는 책장도 좋은 시작이에요. 마음이 가는 한 장을 만나러
              가볼까요.
            </p>
            <div className="home-empty-cta">
              <button className="btn-primary" onClick={onGoToExplore}>
                첫 LP 만나러 가기
              </button>
              <button className="btn-ghost" onClick={onManualAdd}>
                직접 등록
              </button>
            </div>
          </div>
        </section>

        {/* 빈 책장이라도 표지부터 만나도록 — record-shop 디깅처럼 추천 한 줄. */}
        <section className="home-section home-empty-discover">
          <DiscoveryRow bundle={DISCOVERY_BUNDLES[0]} actions={cardActions} />
          <button className="home-section-link" onClick={onGoToExplore}>
            탐색에서 더 둘러보기 →
          </button>
        </section>
      </div>
    );
  }

  return (
    <div className="home">
      <section className="home-room">
        <PhotoStage
          lps={lps}
          room={room}
          onPick={onPick}
          onSetSlot={onSetSlot}
          onClearSlot={onClearSlot}
          onPlayTurntable={onPlayTurntable}
        />
      </section>

      {recent.length > 0 && (
        <section className="home-section">
          <div className="home-section-head">
            <h3 className="home-section-title">최근 담은</h3>
            <button className="home-section-link" onClick={onGoToShelf}>
              책장 전체 보기 →
            </button>
          </div>
          <div className="home-recent-strip">
            {recent.map((lp) => (
              <button
                key={lp.id}
                className="home-recent-card"
                onClick={() => onPick(lp)}
                aria-label={`${lp.title} 꺼내보기`}
              >
                <Cover lp={lp} size={150} />
                <div className="home-recent-title" title={lp.title}>
                  {lp.title}
                </div>
                <div className="home-recent-artist">{lp.artist}</div>
              </button>
            ))}
          </div>
        </section>
      )}

      {reflection && (
        <section className="home-reflection">
          <button
            className="home-reflection-card"
            onClick={() => onPick(reflection.lp)}
            aria-label={`${reflection.lp.title} 꺼내보기`}
          >
            <Cover lp={reflection.lp} size={72} />
            <div className="home-reflection-text">
              <span className="home-reflection-label">{reflection.label}</span>
              <span className="home-reflection-title">
                {reflection.lp.title}
              </span>
              <span className="home-reflection-meta">
                {reflection.lp.artist}
                {reflection.detail ? ` · ${reflection.detail}` : ""}
              </span>
            </div>
          </button>
        </section>
      )}

      <section className="home-section">
        <div className="home-section-head">
          <h3 className="home-section-title">{userName}의 책장</h3>
          <button className="home-section-link" onClick={onGoToShelf}>
            전체 보기 →
          </button>
        </div>
        <Shelf lps={lps.slice(0, 18)} columns={18} onPick={onPick} />
      </section>
    </div>
  );
}
