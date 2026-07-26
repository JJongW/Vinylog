// Wooden bookshelf displaying LP spines.

import React from "react";
import type { LP } from "../../types";
import { getEntry } from "../../lib/journal";
import { recall } from "../../lib/companion";

export function Spine({
  lp,
  onClick,
  isSelected,
  onHover,
}: {
  lp: LP;
  onClick: () => void;
  isSelected: boolean;
  onHover: (lp: LP | null) => void;
}) {
  // Real LPs are ~5-6mm thick. Render as thin spines: 7-12px with subtle variation per LP.
  const seed =
    (lp.id.charCodeAt(lp.id.length - 1) || 0) + (lp.id.charCodeAt(0) || 0);
  const width = 7 + (seed % 6); // 7 – 12px
  return (
    <button
      className={`spine ${isSelected ? "is-selected" : ""}`}
      onClick={onClick}
      onMouseEnter={() => onHover(lp)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(lp)}
      onBlur={() => onHover(null)}
      style={
        {
          width: `${width}px`,
          background: `linear-gradient(90deg,
          rgba(0,0,0,.38) 0%,
          rgba(0,0,0,.14) 18%,
          ${lp.spineColor} 34%,
          ${lp.spineColor} 66%,
          rgba(0,0,0,.14) 82%,
          rgba(0,0,0,.38) 100%)`,
          color: lp.spineInk,
          "--spine-color": lp.spineColor,
          "--spine-ink": lp.spineInk,
        } as React.CSSProperties
      }
      title={`${lp.title} — ${lp.artist}`}
      aria-label={`${lp.title} ${lp.artist}`}
    >
      <span className="spine-text">
        <span className="spine-artist">{lp.artist}</span>
        <span className="spine-dot">·</span>
        <span className="spine-title">{lp.title}</span>
      </span>
      <span className="spine-cap" style={{ background: lp.cover.accent }} />
    </button>
  );
}

function ShelfFiller({ lastLp, firstLp }: { lastLp: LP; firstLp: LP }) {
  return (
    <div className="shelf-filler" aria-hidden>
      <div
        className="shelf-leaner-lp"
        style={{
          background: `linear-gradient(90deg, rgba(0,0,0,.32) 0%, ${lastLp.spineColor} 20%, ${lastLp.spineColor} 80%, rgba(0,0,0,.32) 100%)`,
        }}
      >
        <span
          className="leaner-cap"
          style={{ background: lastLp.cover.accent }}
        />
      </div>
      <div className="shelf-stack">
        <div className="stack-lp" style={{ background: firstLp.spineColor }} />
        <div
          className="stack-lp"
          style={{
            background: `color-mix(in oklab, ${lastLp.spineColor} 80%, black)`,
          }}
        />
        <div className="stack-lp" style={{ background: lastLp.cover.accent }} />
      </div>
    </div>
  );
}

// Touch devices have no hover, so the spine caption (shown on hover/focus on
// desktop) would never appear — tapping a spine opens the detail straight away.
// Detect a coarse pointer so we can require a peek-then-open two-tap there.
function useCoarsePointer() {
  const [coarse, setCoarse] = React.useState(false);
  React.useEffect(() => {
    const mq = window.matchMedia("(hover: none)");
    const update = () => setCoarse(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return coarse;
}

export function Shelf({
  lps,
  onPick,
  columns = 30,
  selectedId,
}: {
  lps: LP[];
  onPick: (lp: LP) => void;
  columns?: number;
  selectedId?: string;
}) {
  const [focused, setFocused] = React.useState<LP | null>(null);
  const coarse = useCoarsePointer();

  // On touch: first tap peeks (reveals the caption), tapping the already-peeked
  // spine again opens it. On desktop (hover): tap opens immediately as before.
  const handlePick = (lp: LP) => {
    if (coarse && focused?.id !== lp.id) {
      setFocused(lp);
      return;
    }
    onPick(lp);
  };

  // Render the shelf as multiple wooden compartments separated by vertical dividers
  // (matching the cabinet aesthetic). LPs fill cells from left; partial cells get a
  // leaner + horizontal stack at the end; empty cells show only wood.
  const LPS_PER_CELL = 6;
  // Full-width shelf has this many compartments; but never render compartments
  // that would sit completely empty — a small collection gets a snug shelf, not
  // a wall of vacant bays. Empty shelf keeps a couple so it still reads as one.
  const baseCells = Math.max(3, Math.round(columns / LPS_PER_CELL));
  const neededCells = Math.max(1, Math.ceil(lps.length / LPS_PER_CELL));
  const cellsPerRow =
    lps.length === 0
      ? Math.min(baseCells, 2)
      : Math.min(baseCells, neededCells);
  const rowCapacity = cellsPerRow * LPS_PER_CELL;

  const rows: LP[][][] = [];
  for (let i = 0; i < lps.length; i += rowCapacity) {
    const rowLps = lps.slice(i, i + rowCapacity);
    const cells: LP[][] = [];
    for (let j = 0; j < cellsPerRow; j++) {
      cells.push(rowLps.slice(j * LPS_PER_CELL, (j + 1) * LPS_PER_CELL));
    }
    rows.push(cells);
  }
  if (rows.length === 0) {
    rows.push(Array.from({ length: cellsPerRow }, () => []));
  }

  // Collection too small to fill the full-width shelf → hug the records.
  const snug = lps.length > 0 && neededCells < baseCells;

  const caption = focused ? recall(focused, getEntry(focused.id)) : undefined;

  return (
    <div className="shelf-wrap">
      <div className={`shelf-frame ${snug ? "is-snug" : ""}`}>
        <div className="shelf-top" />
        <div className="shelf-body">
          {rows.map((cells, ri) => (
            <div key={ri} className="shelf-row">
              <div className="shelf-bg" />
              <div className="shelf-cells">
                {cells.map((cellLps, ci) => (
                  <React.Fragment key={ci}>
                    <div className="shelf-cell">
                      <div className="shelf-cell-bg" />
                      <div className="shelf-cell-lps">
                        {cellLps.map((lp) => (
                          <Spine
                            key={lp.id}
                            lp={lp}
                            onClick={() => handlePick(lp)}
                            isSelected={
                              selectedId === lp.id || focused?.id === lp.id
                            }
                            onHover={setFocused}
                          />
                        ))}
                        {cellLps.length > 0 &&
                          cellLps.length < LPS_PER_CELL && (
                            <ShelfFiller
                              lastLp={cellLps[cellLps.length - 1]}
                              firstLp={cellLps[0]}
                            />
                          )}
                      </div>
                    </div>
                    {ci < cells.length - 1 && (
                      <div className="shelf-divider" aria-hidden />
                    )}
                  </React.Fragment>
                ))}
              </div>
              <div className="shelf-plank" />
            </div>
          ))}
        </div>
        <div className="shelf-base" />
      </div>
      <div className="shelf-caption" aria-live="polite">
        {focused && (
          <>
            <span className="shelf-caption-name">
              {focused.title} · {focused.artist}
            </span>
            {caption && <span className="shelf-caption-trace">{caption}</span>}
            {coarse && (
              <span className="shelf-caption-hint">한 번 더 탭하면 열려요</span>
            )}
          </>
        )}
      </div>
    </div>
  );
}
