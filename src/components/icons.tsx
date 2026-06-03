// Hand-drawn inline icons. The app deliberately avoids an icon library and
// uses typographic glyphs (→ ← ↑ ↓ ＋ ·) as part of its editorial voice. These
// three were the exception: ♡ ★ ✓ render inconsistently across platforms (font
// fallback often promotes them to emoji), so they're drawn here instead.
// Stroke 1.2–1.5 at 12–20px to match the existing inline SVGs.

type IconProps = { size?: number; className?: string };

/** Outline heart — wantlist affordance (♡). */
export function IconHeart({ size = 14, className }: IconProps) {
  return (
    <svg
      className={`ico ${className ?? ""}`}
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M8 13.6S2.4 10 2.4 5.9C2.4 4 3.9 2.6 5.6 2.6c1.1 0 2 .6 2.4 1.5.4-.9 1.3-1.5 2.4-1.5 1.7 0 3.2 1.4 3.2 3.3C13.6 10 8 13.6 8 13.6Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Solid star — rating (★). Color comes from currentColor (faint vs accent). */
export function IconStar({ size = 18, className }: IconProps) {
  return (
    <svg
      className={`ico ${className ?? ""}`}
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M10 1.5l2.12 5.59 5.96.28-4.66 3.74 1.58 5.76L10 13.6l-5 3.06 1.58-5.76L1.92 7.37l5.96-.28L10 1.5Z" />
    </svg>
  );
}

/** Check mark — in-collection / selected confirmation (✓). */
export function IconCheck({ size = 12, className }: IconProps) {
  return (
    <svg
      className={`ico ${className ?? ""}`}
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3.5 8.5l3 3 6-7"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
