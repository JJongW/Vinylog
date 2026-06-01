// Vinyl record component — realistic CSS LP with grooves, sheen, label.

import type { LP } from "../../types";

export function Vinyl({
  lp,
  size = 360,
  spinning = true,
  speedSec = 6,
}: {
  lp: LP;
  size?: number;
  spinning?: boolean;
  speedSec?: number;
}) {
  const labelColor = lp?.cover?.accent || "#c8a060";
  const labelLight = (() => {
    // Decide if label should have light/dark text
    const c = labelColor.replace("#", "");
    const r = parseInt(c.substr(0, 2), 16);
    const g = parseInt(c.substr(2, 2), 16);
    const b = parseInt(c.substr(4, 2), 16);
    return r * 0.299 + g * 0.587 + b * 0.114 > 140;
  })();
  const labelTextColor = labelLight ? "#1a100a" : "#f3e6c8";

  // Colored vinyl: tint the disc to the real pressing color (else default black).
  const vc = lp?.vinylColor;
  const baseStyle = vc
    ? {
        background: `radial-gradient(circle at 50% 50%, color-mix(in oklab, ${vc} 82%, white) 0%, ${vc} 52%, color-mix(in oklab, ${vc} 55%, black) 100%)`,
      }
    : undefined;

  return (
    <div className="vinyl" style={{ width: size, height: size }}>
      <div
        className={`vinyl-disc ${spinning ? "is-spinning" : ""}`}
        style={{
          animationDuration: spinning ? `${speedSec}s` : undefined,
        }}
      >
        {/* base disc — tinted for colored vinyl, otherwise black via CSS */}
        <div className="vinyl-base" style={baseStyle} />
        {/* grooves */}
        <div className="vinyl-grooves" />
        {/* groove highlight bands (3 reflective rings) */}
        <div className="vinyl-rings" />
        {/* label */}
        <div
          className="vinyl-label"
          style={{
            background: labelColor,
            color: labelTextColor,
          }}
        >
          <div className="vinyl-label-ring" />
          <div className="vinyl-label-content">
            <div className="vinyl-label-side">SIDE A</div>
            <div
              className="vinyl-label-title"
              style={{ color: labelTextColor }}
            >
              {lp?.title || "—"}
            </div>
            <div className="vinyl-label-artist">{lp?.artist || "—"}</div>
            <div className="vinyl-label-meta">
              <span>33⅓ RPM</span>
              <span>·</span>
              <span>{lp?.label || ""}</span>
            </div>
            <div className="vinyl-label-year">{lp?.year || ""}</div>
          </div>
          {/* spindle hole */}
          <div className="vinyl-hole" />
        </div>
      </div>
      {/* sheen overlay — does NOT rotate, sits on top */}
      <div className="vinyl-sheen" />
    </div>
  );
}
