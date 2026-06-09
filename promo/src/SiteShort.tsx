// "Using vinylog.kr" short — real captured screens shown inside a browser
// window with a moving cursor, slow Ken-Burns pushes, crossfades and quiet
// captions, so it reads like footage of someone actually using the site.

import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Wordmark } from "./components";
import { SANS } from "./fonts";
import { FILM_BG, WALNUT } from "./theme";

export const SHORT_FPS = 30;
export const SHORT_DURATION = 400; // ~13.3s

const VW = 1920;
const VH = 1080;
const FRAME_W = 1680;
const BAR_H = 52;
const IMG_H = Math.round((FRAME_W * 810) / 1440); // 945
const ORIGIN_X = (VW - FRAME_W) / 2; // 120
const ORIGIN_Y = (VH - (IMG_H + BAR_H)) / 2; // ~41
const CONTENT_Y = ORIGIN_Y + BAR_H;

// Map a fraction of the screenshot to absolute video coordinates (for cursor).
const fx = (f: number) => ORIGIN_X + f * FRAME_W;
const fy = (f: number) => CONTENT_Y + f * IMG_H;

// Opacity envelope: ramp in over `rin`, hold, ramp out over `rout`.
const band = (frame: number, a: number, b: number, rin = 12, rout = 12) =>
  interpolate(
    frame,
    [a, a + rin, b - rout, b],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

const BrowserFrame: React.FC<{
  src: string;
  zoom: number;
  panX?: number;
  panY?: number;
  opacity: number;
}> = ({ src, zoom, panX = 0, panY = 0, opacity }) => (
  <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity }}>
    <div
      style={{
        width: FRAME_W,
        borderRadius: 14,
        overflow: "hidden",
        background: "#fff",
        boxShadow:
          "0 50px 120px -30px rgba(0,0,0,.55), 0 12px 30px -12px rgba(0,0,0,.4)",
      }}
    >
      <div
        style={{
          height: BAR_H,
          background: "#ece3d4",
          display: "flex",
          alignItems: "center",
          padding: "0 18px",
          borderBottom: "1px solid rgba(42,31,20,.12)",
        }}
      >
        {["#d8806e", "#d8b46e", "#a8b87e"].map((c) => (
          <span
            key={c}
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              background: c,
              marginRight: 8,
            }}
          />
        ))}
        <div
          style={{
            margin: "0 auto",
            transform: "translateX(-20px)",
            background: "#fff",
            borderRadius: 20,
            padding: "7px 22px",
            minWidth: 360,
            textAlign: "center",
            font: `500 16px ${SANS}`,
            color: WALNUT.inkSoft,
            letterSpacing: "-0.01em",
          }}
        >
          vinylog.kr
        </div>
      </div>
      <div style={{ width: "100%", height: IMG_H, overflow: "hidden" }}>
        <Img
          src={src}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${zoom}) translate(${panX}%, ${panY}%)`,
            transformOrigin: "center",
          }}
        />
      </div>
    </div>
  </AbsoluteFill>
);

const Caption: React.FC<{ text: string; opacity: number }> = ({ text, opacity }) => (
  <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", opacity }}>
    <div
      style={{
        marginBottom: ORIGIN_Y + 40,
        padding: "10px 22px",
        borderRadius: 999,
        background: "rgba(22,15,10,.62)",
        color: "#f3ead9",
        font: `500 26px ${SANS}`,
        letterSpacing: "-0.02em",
        backdropFilter: "blur(4px)",
      }}
    >
      {text}
    </div>
  </AbsoluteFill>
);

const Cursor: React.FC = () => {
  const frame = useCurrentFrame();
  // Path: home → 책장 nav → shelf spine → detail vinyl, settling between moves.
  const x = interpolate(
    frame,
    [0, 70, 130, 170, 235, 300, 400],
    [fx(0.62), fx(0.55), fx(0.5), fx(0.46), fx(0.44), fx(0.3), fx(0.3)],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const y = interpolate(
    frame,
    [0, 70, 130, 170, 235, 300, 400],
    [fy(0.55), fy(0.2), fy(0.05), fy(0.4), fy(0.62), fy(0.5), fy(0.5)],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  // Click pulses near the nav click (~132) and spine click (~236).
  const clickAt = (c: number) =>
    interpolate(frame, [c - 6, c, c + 10], [0, 0.5, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  const pulse = Math.max(clickAt(132), clickAt(236));
  const press = 1 - Math.max(clickAt(132), clickAt(236)) * 0.5;
  const gone = interpolate(frame, [330, 348], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ opacity: gone }}>
      <div style={{ position: "absolute", left: x, top: y }}>
        {pulse > 0 && (
          <div
            style={{
              position: "absolute",
              left: -4,
              top: -4,
              width: 44,
              height: 44,
              marginLeft: -22 + 4,
              marginTop: -22 + 4,
              borderRadius: "50%",
              border: "2px solid rgba(255,255,255,.9)",
              transform: `scale(${0.4 + pulse * 1.4})`,
              opacity: pulse,
            }}
          />
        )}
        <svg
          width="30"
          height="30"
          viewBox="0 0 24 24"
          style={{ transform: `scale(${press})`, filter: "drop-shadow(0 2px 3px rgba(0,0,0,.45))" }}
        >
          <path
            d="M4 2l0 17 4.2-4.2 2.6 5.7 2.7-1.2-2.6-5.6 6 0z"
            fill="#fff"
            stroke="#1a120c"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </AbsoluteFill>
  );
};

const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const f = (d: number) =>
    interpolate(frame, [330 + d, 350 + d], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  return (
    <AbsoluteFill
      style={{
        opacity: band(frame, 330, 400, 18, 8),
        background: `radial-gradient(130% 100% at 50% 0%, ${WALNUT.woodLow} 0%, ${FILM_BG} 70%)`,
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
        gap: 34,
      }}
    >
      <div
        style={{
          font: `600 52px ${SANS}`,
          color: WALNUT.paper,
          letterSpacing: "-0.025em",
          lineHeight: 1.3,
          textAlign: "center",
          opacity: f(0),
          transform: `translateY(${(1 - f(0)) * 14}px)`,
        }}
      >
        사랑하는 음악과
        <br />더 오래 머물게.
      </div>
      <div style={{ opacity: f(14) }}>
        <Wordmark size={62} />
      </div>
      <div
        style={{
          font: `500 22px ${SANS}`,
          color: WALNUT.inkSoft,
          letterSpacing: "0.02em",
          opacity: f(22),
        }}
      >
        vinylog.kr
      </div>
    </AbsoluteFill>
  );
};

export const SiteShort: React.FC = () => {
  const frame = useCurrentFrame();
  const push = (a: number, b: number, from = 1, to = 1.07) =>
    interpolate(frame, [a, b], [from, to], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(120% 120% at 50% 0%, ${WALNUT.wood1} 0%, ${FILM_BG} 75%)`,
      }}
    >
      {/* Home */}
      <BrowserFrame
        src={staticFile("shots/01-home.png")}
        zoom={push(0, 150, 1.02, 1.09)}
        panY={-1}
        opacity={band(frame, 0, 150, 14, 16)}
      />
      {/* Shelf */}
      <BrowserFrame
        src={staticFile("shots/02-shelf.png")}
        zoom={push(135, 250, 1.0, 1.06)}
        opacity={band(frame, 135, 250)}
      />
      {/* Detail — mid slide, then fully out (the signature pull) */}
      <BrowserFrame
        src={staticFile("shots/03-detail-mid.png")}
        zoom={1.02}
        opacity={band(frame, 235, 278, 12, 16)}
      />
      <BrowserFrame
        src={staticFile("shots/04-detail-out.png")}
        zoom={push(265, 340, 1.03, 1.1)}
        panX={-2}
        opacity={band(frame, 262, 340, 16, 10)}
      />

      <Caption text="매일, 오늘의 한 장" opacity={band(frame, 8, 132, 16, 14)} />
      <Caption text="내 책장에 꽂아둔 음반" opacity={band(frame, 150, 232, 14, 14)} />
      <Caption text="꺼내면, 레코드가 빠져나와요" opacity={band(frame, 268, 328, 14, 12)} />

      <Cursor />
      <Outro />
    </AbsoluteFill>
  );
};
