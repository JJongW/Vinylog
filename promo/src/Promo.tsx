// Vinylog promo film. One component, orientation-aware (16:9 / 9:16), driven by
// the compositions in Root.tsx. Quiet and warm — no flashy motion, in keeping
// with the brand (LP is the hero; emotion before function).

import React from "react";
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Cover, Spine, Vinyl, Wordmark } from "./components";
import { useBrandFonts, SANS } from "./fonts";
import { FILM_BG, SPINE_COLORS, WALNUT } from "./theme";

export const PROMO_FPS = 30;
export const PROMO_DURATION = 450; // ~15s

type Orientation = "landscape" | "portrait";

// Fade a scene in/out at its edges using the Sequence-local frame.
const Scene: React.FC<{
  durationInFrames: number;
  children: React.ReactNode;
}> = ({ durationInFrames, children }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(
    frame,
    [0, 14, durationInFrames - 14, durationInFrames],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

const centered: React.CSSProperties = {
  justifyContent: "center",
  alignItems: "center",
  textAlign: "center",
};

// ── Scene 1: positioning ─────────────────────────────────────────────────────
const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, height } = useVideoConfig();
  const rise = (delay: number) =>
    interpolate(
      spring({ frame: frame - delay, fps, config: { damping: 200 } }),
      [0, 1],
      [24, 0],
    );
  const fade = (delay: number) =>
    interpolate(frame - delay, [0, 16], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  const big = height * 0.058;
  const small = height * 0.03;
  return (
    <AbsoluteFill style={{ ...centered, flexDirection: "column", gap: height * 0.02 }}>
      <div
        style={{
          fontFamily: SANS,
          color: WALNUT.inkSoft,
          fontWeight: 500,
          fontSize: small,
          letterSpacing: "-0.01em",
          opacity: fade(0),
          transform: `translateY(${rise(0)}px)`,
        }}
      >
        소유가 아니라
      </div>
      <div
        style={{
          fontFamily: SANS,
          color: WALNUT.paper,
          fontWeight: 600,
          fontSize: big,
          letterSpacing: "-0.025em",
          lineHeight: 1.15,
          opacity: fade(10),
          transform: `translateY(${rise(10)}px)`,
        }}
      >
        애정을 기록하는 책장
      </div>
    </AbsoluteFill>
  );
};

// ── Scene 2: the shelf ───────────────────────────────────────────────────────
const ShelfScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const S = Math.min(width, height);
  const spineH = S * 0.34;
  const gap = S * 0.012;
  const spineW = S * 0.026;
  const count = Math.min(
    14,
    Math.max(7, Math.floor((width * 0.82) / (spineW + gap))),
  );
  const push = interpolate(frame, [0, 120], [1.06, 1.0], {
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ ...centered }}>
      <div
        style={{
          transform: `scale(${push})`,
          background: `linear-gradient(180deg, ${WALNUT.woodHigh} 0%, ${WALNUT.wood1} 32%, ${WALNUT.wood1} 68%, ${WALNUT.wood2} 100%)`,
          padding: `${S * 0.05}px ${S * 0.045}px`,
          borderRadius: 6,
          boxShadow: "0 40px 80px -28px rgba(0,0,0,.6)",
          display: "flex",
          alignItems: "flex-end",
          gap,
          borderBottom: `${Math.max(6, S * 0.02)}px solid ${WALNUT.woodLow}`,
        }}
      >
        {Array.from({ length: count }).map((_, i) => {
          const enter = spring({
            frame: frame - 10 - i * 3,
            fps,
            config: { damping: 200 },
          });
          const c = SPINE_COLORS[i % SPINE_COLORS.length];
          // The middle-ish spine lifts at the end to hand off to the next scene.
          const isHero = i === Math.floor(count / 2);
          const lift = isHero
            ? interpolate(frame, [95, 120], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })
            : 0;
          return (
            <div key={i} style={{ transformOrigin: "bottom", transform: `scaleY(${enter})` }}>
              <Spine
                width={spineW}
                height={spineH}
                color={c.spine}
                cap={c.cap}
                highlight={lift}
              />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ── Scene 3: the signature slide-out ─────────────────────────────────────────
const PullScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const S = Math.min(width, height);
  const coverSize = S * 0.46;

  const coverOut = spring({ frame: frame - 8, fps, config: { damping: 200 } });
  const vinylOut = spring({ frame: frame - 26, fps, config: { damping: 200 } });
  const spinning = Math.max(0, frame - 40);
  const rotate = spinning * 4 * vinylOut;

  const coverDX = coverOut * coverSize * 0.72;
  const vinylDX = -vinylOut * coverSize * 0.62;

  return (
    <AbsoluteFill style={{ ...centered }}>
      <div style={{ position: "relative", width: coverSize, height: coverSize }}>
        {/* sleeve */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: WALNUT.wood2,
            borderRadius: 3,
            boxShadow: "inset 0 2px 0 rgba(255,255,255,.06), 0 30px 60px -24px rgba(0,0,0,.6)",
          }}
        />
        {/* vinyl slides out left, then spins */}
        <div
          style={{
            position: "absolute",
            top: coverSize * 0.04,
            left: 0,
            transform: `translateX(${vinylDX}px)`,
          }}
        >
          <Vinyl size={coverSize * 0.92} rotate={rotate} label={WALNUT.accent} />
        </div>
        {/* cover slides out right */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translateX(${coverDX}px)`,
          }}
        >
          <Cover
            size={coverSize}
            title="어떤 날의 한 장"
            artist="당신의 책장에서"
            bg="#23303a"
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ── Scene 4: tagline + wordmark ──────────────────────────────────────────────
const Closing: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, height } = useVideoConfig();
  const line = interpolate(frame, [6, 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const markIn = spring({ frame: frame - 28, fps, config: { damping: 200 } });
  return (
    <AbsoluteFill style={{ ...centered, flexDirection: "column", gap: height * 0.05 }}>
      <div
        style={{
          fontFamily: SANS,
          color: WALNUT.paper,
          fontWeight: 600,
          fontSize: height * 0.05,
          letterSpacing: "-0.025em",
          lineHeight: 1.3,
          opacity: line,
          transform: `translateY(${(1 - line) * 16}px)`,
        }}
      >
        사랑하는 음악과
        <br />더 오래 머물게.
      </div>
      <div style={{ opacity: markIn, transform: `translateY(${(1 - markIn) * 12}px)` }}>
        <Wordmark size={height * 0.06} />
      </div>
    </AbsoluteFill>
  );
};

export const Promo: React.FC<{ orientation: Orientation }> = () => {
  useBrandFonts();
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(130% 100% at 50% 0%, ${WALNUT.woodLow} 0%, ${FILM_BG} 70%)`,
      }}
    >
      <Sequence durationInFrames={96}>
        <Scene durationInFrames={96}>
          <Intro />
        </Scene>
      </Sequence>
      <Sequence from={84} durationInFrames={150}>
        <Scene durationInFrames={150}>
          <ShelfScene />
        </Scene>
      </Sequence>
      <Sequence from={222} durationInFrames={150}>
        <Scene durationInFrames={150}>
          <PullScene />
        </Scene>
      </Sequence>
      <Sequence from={360} durationInFrames={90}>
        <Scene durationInFrames={90}>
          <Closing />
        </Scene>
      </Sequence>
    </AbsoluteFill>
  );
};
