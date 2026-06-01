// Album cover artwork — generated, not copyrighted.
// Each LP has a `cover.kind` that picks a layout.

import React from "react";
import type { LP } from "../../types";

export function Cover({ lp, size = 360 }: { lp: LP; size?: number }) {
  const c = lp.cover;
  const fontSize = size / 18;
  const titleSize = size / 11;

  // Real cover image (Discogs or Cover Art Archive). If it fails to load
  // (e.g. CAA 404), fall back to the generated artwork.
  const [imgFailed, setImgFailed] = React.useState(false);
  React.useEffect(() => setImgFailed(false), [lp.coverImage]);
  const showImage = !!lp.coverImage && !imgFailed;

  const wrap: React.CSSProperties = {
    width: size,
    height: size,
    background: c.a,
    color: c.b,
    position: "relative",
    overflow: "hidden",
    fontFamily: "var(--font)",
    boxShadow: "inset 0 0 0 1px rgba(0,0,0,.15), 0 0 0 .5px rgba(0,0,0,.3)",
  };

  const renderInner = () => {
    switch (c.kind) {
      case "split":
        return (
          <>
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: `linear-gradient(135deg, ${c.a} 0%, ${c.a} 55%, ${c.b} 55%, ${c.b} 100%)`,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: size * 0.08,
                top: size * 0.08,
                color: c.accent,
                fontSize: titleSize * 0.85,
                lineHeight: 1.05,
                fontWeight: 700,
                letterSpacing: "-0.02em",
                fontFamily: "var(--font)",
                maxWidth: size * 0.55,
              }}
            >
              {lp.title}
            </div>
            <div
              style={{
                position: "absolute",
                right: size * 0.08,
                bottom: size * 0.1,
                color: c.accent,
                fontSize: fontSize * 0.9,
                textAlign: "right",
                fontFamily: "var(--font)",
                letterSpacing: ".1em",
                textTransform: "uppercase",
              }}
            >
              {lp.artist}
            </div>
          </>
        );
      case "stripe":
        return (
          <>
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: `repeating-linear-gradient(90deg, ${c.a} 0, ${c.a} ${size / 14}px, ${c.b} ${size / 14}px, ${c.b} ${size / 14 + size / 120}px)`,
                opacity: 0.4,
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: `${size * 0.18}px ${size * 0.1}px`,
                background: c.a,
                boxShadow: `0 4px 20px ${c.b}40`,
                padding: size * 0.06,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                border: `1px solid ${c.b}`,
              }}
            >
              <div
                style={{
                  color: c.b,
                  fontSize: fontSize * 0.75,
                  letterSpacing: ".15em",
                  textTransform: "uppercase",
                  fontFamily: "var(--font)",
                }}
              >
                {lp.label}
              </div>
              <div
                style={{
                  color: c.b,
                  fontSize: titleSize,
                  fontWeight: 600,
                  lineHeight: 1.0,
                  letterSpacing: "-0.02em",
                }}
              >
                {lp.title}
              </div>
              <div style={{ color: c.b, fontSize: fontSize, opacity: 0.8 }}>
                {lp.artist}
              </div>
            </div>
          </>
        );
      case "type":
        return (
          <div
            style={{
              position: "absolute",
              inset: 0,
              padding: size * 0.08,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div
              style={{
                color: c.accent,
                fontFamily: "var(--font)",
                fontSize: fontSize * 0.7,
                letterSpacing: ".2em",
                textTransform: "uppercase",
              }}
            >
              {lp.label} · {lp.year}
            </div>
            <div
              style={
                {
                  color: c.b,
                  fontSize: titleSize * 1.4,
                  lineHeight: 0.95,
                  fontWeight: 500,
                  fontFamily: "var(--font)",
                  letterSpacing: "-0.04em",
                  textWrap: "balance",
                } as React.CSSProperties
              }
            >
              {lp.title}
            </div>
            <div
              style={{
                color: c.b,
                fontSize: fontSize,
                opacity: 0.7,
                fontFamily: "var(--font)",
              }}
            >
              {lp.artist}
            </div>
          </div>
        );
      case "minimal":
        return (
          <div
            style={{
              position: "absolute",
              inset: 0,
              padding: size * 0.1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              textAlign: "center",
              gap: size * 0.04,
            }}
          >
            <div
              style={{
                width: size * 0.4,
                height: size * 0.4,
                borderRadius: "50%",
                border: `${size / 120}px solid ${c.b}`,
                position: "relative",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: size * 0.08,
                  borderRadius: "50%",
                  border: `${size / 180}px solid ${c.b}`,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: size * 0.15,
                  borderRadius: "50%",
                  background: c.accent,
                }}
              />
            </div>
            <div
              style={{
                color: c.b,
                fontSize: titleSize * 0.7,
                fontWeight: 500,
                letterSpacing: "-0.02em",
              }}
            >
              {lp.title}
            </div>
            <div
              style={{
                color: c.b,
                fontSize: fontSize * 0.85,
                opacity: 0.65,
                fontFamily: "var(--font)",
                textTransform: "uppercase",
                letterSpacing: ".15em",
              }}
            >
              {lp.artist}
            </div>
          </div>
        );
      case "photo-frame":
        return (
          <>
            <div
              style={{
                position: "absolute",
                inset: size * 0.08,
                background: `repeating-linear-gradient(45deg, ${c.b}22 0 ${size / 40}px, transparent ${size / 40}px ${size / 20}px), ${c.accent}`,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: c.b,
                  fontFamily: "var(--font)",
                  fontSize: fontSize * 0.7,
                  opacity: 0.4,
                  letterSpacing: ".2em",
                }}
              >
                PORTRAIT
              </div>
            </div>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: 0,
                padding: size * 0.06,
                background: `linear-gradient(0deg, ${c.a} 0%, ${c.a}cc 60%, transparent 100%)`,
              }}
            >
              <div
                style={{
                  color: c.b,
                  fontSize: titleSize * 0.85,
                  fontWeight: 500,
                  letterSpacing: "-0.02em",
                }}
              >
                {lp.title}
              </div>
              <div
                style={{ color: c.b, fontSize: fontSize * 0.85, opacity: 0.7 }}
              >
                {lp.artist}
              </div>
            </div>
          </>
        );
      case "wave":
        return (
          <>
            <svg
              width={size}
              height={size}
              style={{ position: "absolute", inset: 0 }}
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id={`wg-${lp.id}`} x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor={c.a} />
                  <stop offset="1" stopColor={c.b} />
                </linearGradient>
              </defs>
              <rect width="100" height="100" fill={`url(#wg-${lp.id})`} />
              {[...Array(8)].map((_, i) => (
                <path
                  key={i}
                  d={`M 0 ${30 + i * 8} Q 25 ${22 + i * 8} 50 ${30 + i * 8} T 100 ${30 + i * 8}`}
                  fill="none"
                  stroke={c.accent}
                  strokeOpacity={0.18 + i * 0.04}
                  strokeWidth="0.4"
                />
              ))}
            </svg>
            <div
              style={{
                position: "absolute",
                left: size * 0.08,
                top: size * 0.08,
                color: c.accent,
                fontSize: titleSize * 0.85,
                fontWeight: 600,
                letterSpacing: "-0.02em",
                fontFamily: "var(--font)",
                maxWidth: size * 0.7,
              }}
            >
              {lp.title}
            </div>
            <div
              style={{
                position: "absolute",
                left: size * 0.08,
                bottom: size * 0.08,
                color: c.accent,
                fontFamily: "var(--font)",
                fontSize: fontSize * 0.8,
                letterSpacing: ".15em",
                textTransform: "uppercase",
              }}
            >
              {lp.artist}
            </div>
          </>
        );
      case "block":
        return (
          <>
            <div
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: "50%",
                height: "100%",
                background: c.a,
              }}
            />
            <div
              style={{
                position: "absolute",
                right: 0,
                top: 0,
                width: "50%",
                height: "60%",
                background: c.b,
              }}
            />
            <div
              style={{
                position: "absolute",
                right: 0,
                bottom: 0,
                width: "50%",
                height: "40%",
                background: c.accent,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: size * 0.06,
                bottom: size * 0.06,
                color: c.b,
                fontSize: titleSize,
                fontWeight: 700,
                lineHeight: 0.95,
                letterSpacing: "-0.03em",
                maxWidth: size * 0.4,
              }}
            >
              {lp.title}
            </div>
            <div
              style={{
                position: "absolute",
                right: size * 0.06,
                top: size * 0.06,
                color: c.a,
                fontSize: fontSize * 0.8,
                fontFamily: "var(--font)",
                textTransform: "uppercase",
                letterSpacing: ".18em",
                textAlign: "right",
                maxWidth: size * 0.4,
              }}
            >
              {lp.artist}
            </div>
          </>
        );
      case "geo":
        return (
          <>
            <svg
              width={size}
              height={size}
              viewBox="0 0 100 100"
              style={{ position: "absolute", inset: 0 }}
            >
              <circle cx="30" cy="30" r="22" fill={c.b} />
              <rect x="50" y="10" width="40" height="40" fill={c.accent} />
              <polygon
                points="20,60 50,95 80,60"
                fill={c.accent}
                opacity="0.7"
              />
              <circle cx="78" cy="78" r="14" fill={c.b} />
            </svg>
            <div
              style={{
                position: "absolute",
                left: size * 0.06,
                bottom: size * 0.06,
                color: c.b,
                fontSize: titleSize * 0.7,
                fontWeight: 600,
                letterSpacing: "-0.02em",
                background: c.a,
                padding: `${size * 0.015}px ${size * 0.025}px`,
              }}
            >
              {lp.title}
            </div>
          </>
        );
      case "circle-text":
        return (
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              transform: "translate(-50%,-50%)",
              width: size * 0.72,
              height: size * 0.72,
              borderRadius: "50%",
              background: c.b,
              color: c.a,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "column",
              gap: size * 0.02,
              fontFamily: "var(--font)",
              boxShadow: `0 0 0 ${size / 60}px ${c.a}, 0 0 0 ${size / 55}px ${c.accent}`,
            }}
          >
            <div
              style={{
                fontSize: fontSize * 0.8,
                fontFamily: "var(--font)",
                letterSpacing: ".2em",
                textTransform: "uppercase",
                opacity: 0.7,
              }}
            >
              side a
            </div>
            <div
              style={{
                fontSize: titleSize * 0.85,
                textAlign: "center",
                padding: `0 ${size * 0.08}px`,
                lineHeight: 1.0,
              }}
            >
              {lp.title}
            </div>
            <div
              style={{
                fontSize: fontSize * 0.75,
                fontFamily: "var(--font)",
                letterSpacing: ".15em",
                textTransform: "uppercase",
              }}
            >
              {lp.artist}
            </div>
          </div>
        );
      case "grid":
        return (
          <>
            <div
              style={{
                position: "absolute",
                inset: size * 0.08,
                display: "grid",
                gridTemplateColumns: "repeat(4, 1fr)",
                gap: size * 0.015,
              }}
            >
              {[...Array(16)].map((_, i) => (
                <div
                  key={i}
                  style={{
                    background:
                      i % 5 === 0 ? c.accent : i % 3 === 0 ? c.b : c.a,
                    opacity: i % 7 === 0 ? 0.4 : 1,
                    border: `1px solid ${c.b}33`,
                  }}
                />
              ))}
            </div>
            <div
              style={{
                position: "absolute",
                left: size * 0.08,
                bottom: size * 0.08,
                right: size * 0.08,
                padding: `${size * 0.02}px ${size * 0.03}px`,
                background: c.a,
                color: c.b,
                fontSize: titleSize * 0.7,
                fontWeight: 600,
                letterSpacing: "-0.02em",
              }}
            >
              {lp.title} ·{" "}
              <span style={{ opacity: 0.6, fontWeight: 400 }}>{lp.artist}</span>
            </div>
          </>
        );
      case "minimal-dark":
        return (
          <>
            <div
              style={{
                position: "absolute",
                inset: size * 0.12,
                border: `${size / 200}px solid ${c.accent}`,
                opacity: 0.5,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: "50%",
                transform: "translateY(-50%)",
                textAlign: "center",
                padding: size * 0.1,
              }}
            >
              <div
                style={{
                  color: c.accent,
                  fontSize: fontSize * 0.65,
                  fontFamily: "var(--font)",
                  letterSpacing: ".25em",
                  textTransform: "uppercase",
                  marginBottom: size * 0.03,
                  opacity: 0.8,
                }}
              >
                {lp.label}
              </div>
              <div
                style={{
                  color: "#f3e6c8",
                  fontSize: titleSize,
                  letterSpacing: "-0.02em",
                  fontFamily: "var(--font)",
                  lineHeight: 1.0,
                }}
              >
                {lp.title}
              </div>
              <div
                style={{
                  color: c.accent,
                  fontSize: fontSize * 0.85,
                  marginTop: size * 0.03,
                  fontFamily: "var(--font)",
                  opacity: 0.7,
                }}
              >
                {lp.artist}
              </div>
            </div>
            <div
              style={{
                position: "absolute",
                left: size * 0.08,
                bottom: size * 0.06,
                fontFamily: "var(--font)",
                color: c.accent,
                fontSize: fontSize * 0.6,
                opacity: 0.5,
                letterSpacing: ".15em",
              }}
            >
              {lp.year}
            </div>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div className="cover" style={wrap}>
      {showImage ? (
        <img
          src={lp.coverImage}
          alt={`${lp.title} 표지`}
          loading="lazy"
          onError={() => setImgFailed(true)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
          }}
        />
      ) : (
        renderInner()
      )}
      {/* Subtle gloss + edge wear */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            "linear-gradient(120deg, rgba(255,255,255,.08) 0%, transparent 30%, transparent 70%, rgba(0,0,0,.12) 100%)",
        }}
      />
    </div>
  );
}
