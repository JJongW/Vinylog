// Vinyl record component — a physical-feeling CSS LP: directional lighting,
// fine grooves with a rotating glint, a thin edge for thickness, micro-grain,
// and the printed label.

import type { LP } from "../../types";

// Vinyl "finish" — the disc's material look. Today it is derived from the
// pressing color (lp.vinylColor) or defaults to classic black. Kept as an
// explicit, extensible seam so future presets (translucent, splatter, marbled,
// picture disc…) can slot in here without touching the render or CSS.
export type VinylFinish = "black" | "color";

function finishBackground(vinylColor?: string): string | undefined {
  if (!vinylColor) return undefined; // classic black handled in CSS (.vinyl-base)
  // Colored pressing: light catches the top-left, body in the true hue, the
  // far edge deepening — reads as a translucent/solid colored disc.
  return `radial-gradient(circle at 38% 32%,
    color-mix(in oklab, ${vinylColor} 80%, white) 0%,
    ${vinylColor} 50%,
    color-mix(in oklab, ${vinylColor} 58%, black) 100%)`;
}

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
  const bg = finishBackground(vc);
  const baseStyle = bg ? { background: bg } : undefined;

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
        {/* light catching the grooves — two arcs that rotate with the disc */}
        <div className="vinyl-glint" />
        {/* micro-grain so the surface isn't a perfectly clean gradient */}
        <div className="vinyl-grain" />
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
