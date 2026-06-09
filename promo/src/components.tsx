// Self-contained visual pieces that echo the app's look (wordmark, a generated
// cover, the vinyl disc, a shelf spine). Recreated here rather than imported so
// the promo can animate them freely without dragging in the app's CSS.

import React from "react";
import { SANS, SERIF } from "./fonts";
import { WALNUT } from "./theme";

export const Wordmark: React.FC<{ size: number; color?: string }> = ({
  size,
  color = WALNUT.paper,
}) => (
  <div
    style={{
      display: "flex",
      alignItems: "baseline",
      color,
      fontFamily: SANS,
      fontWeight: 600,
      fontSize: size,
      letterSpacing: "-0.02em",
      lineHeight: 1,
    }}
  >
    <span style={{ fontFamily: SERIF, fontWeight: 400, fontStyle: "italic" }}>
      V
    </span>
    <span>inylog</span>
  </div>
);

// A quiet generated cover: paper field, a hairline rule, title + artist.
export const Cover: React.FC<{
  size: number;
  title: string;
  artist: string;
  bg?: string;
  accent?: string;
}> = ({ size, title, artist, bg = "#23303a", accent = WALNUT.accent }) => (
  <div
    style={{
      width: size,
      height: size,
      background: bg,
      borderRadius: 2,
      boxShadow: "0 30px 60px -20px rgba(0,0,0,.6)",
      position: "relative",
      overflow: "hidden",
      display: "flex",
      flexDirection: "column",
      justifyContent: "flex-end",
      padding: size * 0.09,
      boxSizing: "border-box",
    }}
  >
    <div
      style={{
        position: "absolute",
        top: size * 0.16,
        left: size * 0.09,
        width: size * 0.22,
        height: 3,
        background: accent,
      }}
    />
    <div
      style={{
        fontFamily: SANS,
        color: WALNUT.paper,
        fontWeight: 600,
        fontSize: size * 0.092,
        letterSpacing: "-0.02em",
        lineHeight: 1.1,
      }}
    >
      {title}
    </div>
    <div
      style={{
        fontFamily: SANS,
        color: "rgba(248,241,227,.66)",
        fontWeight: 400,
        fontSize: size * 0.058,
        marginTop: size * 0.02,
      }}
    >
      {artist}
    </div>
  </div>
);

export const Vinyl: React.FC<{ size: number; label?: string; rotate: number }> = ({
  size,
  label = WALNUT.accent,
  rotate,
}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: "50%",
      transform: `rotate(${rotate}deg)`,
      background: `radial-gradient(circle at 50% 50%,
        ${label} 0 ${size * 0.13}px,
        #0c0c0d ${size * 0.13}px ${size * 0.145}px,
        #1a1a1c ${size * 0.145}px 100%)`,
      boxShadow: "0 24px 48px -16px rgba(0,0,0,.7)",
      position: "relative",
    }}
  >
    {/* grooves */}
    {[0.28, 0.4, 0.52, 0.64, 0.76, 0.9].map((r) => (
      <div
        key={r}
        style={{
          position: "absolute",
          inset: `${(size * (1 - r)) / 2}px`,
          borderRadius: "50%",
          border: "1px solid rgba(255,255,255,.04)",
        }}
      />
    ))}
    {/* spindle hole */}
    <div
      style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        width: size * 0.012,
        height: size * 0.012,
        background: "#160f0a",
        borderRadius: "50%",
        transform: "translate(-50%,-50%)",
      }}
    />
  </div>
);

export const Spine: React.FC<{
  width: number;
  height: number;
  color: string;
  cap: string;
  highlight?: number; // 0..1 lift
}> = ({ width, height, color, cap, highlight = 0 }) => (
  <div
    style={{
      width,
      height,
      transform: `translateY(${-highlight * 18}px)`,
      background: `linear-gradient(90deg,
        rgba(0,0,0,.42) 0%, rgba(0,0,0,.14) 18%,
        ${color} 34%, ${color} 66%,
        rgba(0,0,0,.14) 82%, rgba(0,0,0,.42) 100%)`,
      borderRadius: 1,
      position: "relative",
      filter: highlight ? `brightness(${1 + highlight * 0.25})` : undefined,
    }}
  >
    <div
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: Math.max(4, height * 0.045),
        background: cap,
      }}
    />
  </div>
);
