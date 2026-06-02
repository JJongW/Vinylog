# Vinylog Design System

**Vinylog** is a quiet, editorial web service for LP collectors. The product centers on a wooden bookshelf where physical records sit as thin spines, and a single click slides the cover and vinyl out of the sleeve. The aesthetic is restrained and tactile — warm wood, paper, ink — designed to make the artwork the loudest thing on screen.

Records are sourced from **Discogs**: in 탐색 (Explore) you search the Discogs catalog and pull real releases — actual cover art, tracklists, and pressing details (한정반/재발매 …) — into your collection. The collection starts empty and is yours to build.

## What the brand stands for
- **Tactile over decorative** — the shelf and the vinyl carry the warmth; the interface stays out of the way
- **Editorial, not SaaS** — typographic hierarchy and meta separators do the work that gradients and pills would do elsewhere
- **One emotional moment, not many** — the cover-and-vinyl slide-out is the only "wow"; everything else is silent

## Content fundamentals
**Voice:** plainspoken, second-person, never marketing-y. Functional Korean with no exclamation marks. Numbers are tabular and unitalicized.

**Casing:** Title-case English where it appears in product surface (track titles, "JAZZ" chip labels). Korean follows natural sentence case. Avoid ALL CAPS Korean — never run uppercase + wide letter-spacing on Korean labels (it reads as "AI dashboard").

**Tone of copy on screen:**
- ✓ "오늘의 한 장 · 수요일 저녁"
- ✓ "처음이에요" (when never played)
- ✓ "꺼내보기 →"
- ✗ "정민님, 퇴근길 저녁, 위로가 되는 한 장." (over-prescribed)
- ✗ "총 재생 시간 1,234분 · 3개 레이블" (data slop in chrome)

**Don't say:** "MAU", "활성 사용자", "AI 추천" — anything that sounds like a product manager wrote it. Keep copy at the noun-and-verb level. ("큐레이션" is now a first-class surface — see Surfaces — so the word is fine as a nav/feature label, just not as marketing fluff.)

**Emoji:** never. Unicode dots (·) and arrows (→) only.

## Visual foundations

**Type — single family, used five ways:**
- `--font: Pretendard Variable` for everything Korean / sans
- `--font-display: Instrument Serif` only for the Vinylog wordmark
- No italics on Korean text (Pretendard's italic is a fake skew). Italic restricted to Latin display and select track titles
- Tabular numerals on years, durations, counts

**Color — six wood palettes (Oak · Walnut · Teak · Rosewood · Ebony · Midnight), one structure each:**
- Chosen in the **profile** (persisted to `localStorage["lp-theme"]`); ranges light → dark
- Each palette is a 10-token wood/paper/ink set + `--rule` (hairline gray)
- Wood lives only inside the shelf frame — never used as a chrome background
- Accent (`--wood-1`) reserved for active link underlines and hover ink, never for fill
- Saturations stay low (oklch chroma ≤ 0.06)

**Cover artwork — a three-step fallback:**
1. The release's **real cover image** from Discogs (`Cover` shows it when an LP has `coverImage`).
2. If Discogs has none, the **Cover Art Archive** front cover, found by mapping the Discogs release → MusicBrainz MBID (looked up on demand when a release is opened or added).
3. If neither exists, the **generated** layout (`cover.kind` + palette colors) — the same engine the seed records used. A failed image (`onError`) also falls through to this.

**Pressing & vinyl:**
- Edition (한정반/재발매/리프레스/프로모) shows as a hairline `EditionBadge`, derived from Discogs format descriptions; standard pressings show no badge.
- **Colored vinyl** is rendered for real: the spinning disc is tinted to the pressing's color (purple, blue, clear …) parsed from the Discogs format text. Plain black is the default.

**Layout:**
- Wide, generous padding — 28–40px horizontal at desktop
- Hairlines (`.5px solid var(--rule)`) instead of cards/boxes wherever possible
- The shelf itself is the only heavy surface in the page

**Borders & radii:**
- `border-radius: 2px` on inputs and buttons (almost-square)
- `border-radius: 3px` on the modal panels (slightly softer)
- `border-radius: 100px` only on the user avatar circle (and the toolbar search icon container). No other pills.

**Shadows:** soft drop shadows on the LP cover and vinyl only. Chrome elements never carry shadow.

**Animation:** cover slides out from the sleeve in 700ms `cubic-bezier(.2,.7,.2,1)`; vinyl follows at 1.1s. Everything else fades or doesn't animate. No bounces, no pulses, no parallax.

**Hover state:** spines lift 10px and brighten 10%. Buttons darken or swap to inverse. Text links re-color the underline to `--wood-1`. That's all.

**What we don't do:**
- gradient backgrounds (except inside the wood grain)
- emoji
- decorative SVG illustrations
- rounded pill buttons in chrome
- color-fill chips
- pulsing dots, glow, or shimmer
- "Today, you might enjoy…" recommendation copy

## Surfaces
Three views, switched in the header nav (no router — a `view` state in `App`):
- **책장 (Shelf)** — the wooden bookshelf of your collection, with search / genre / mood / label filters and "오늘의 한 장".
- **큐레이션 (Curation)** — user-made playlists of LPs: create with a title + description, add/remove members, reorder (↑↓), delete, and optionally **design a sleeve** (cover engine: kind + colors). Persisted in `localStorage`.
- **탐색 (Explore)** — search the Discogs catalog, preview a release, and add it to your collection. The same Discogs search is embedded in the add/edit form ("Discogs에서 가져오기") to auto-fill every field.

## Iconography
We don't use an icon set. The handful of inline SVGs (search glass, close X, dropdown chevron) are drawn inline at 10–14px with `stroke-width: 1.2–1.5`. If you need anything else, draw it inline at the same weight — never reach for Lucide / Heroicons / Material.

The Vinylog wordmark is the only branded mark.

## Source files
The product is a Vite + React + TypeScript app (see `CLAUDE.md` for commands and architecture).
- `src/features/` — one folder per surface: `cover`, `vinyl`, `shelf`, `detail`, `form`, `hero`, `explore` (Discogs), `curation`
- `src/lib/` — `journal` (listening log), `discogs` (API client + LP mapping + edition/color parsing), `coverart` (MusicBrainz → Cover Art Archive fallback), `curations` (CRUD)
- `src/theme/palettes`, `src/data/lps` (empty seed), `src/components/` (`Select`, `EditionBadge`, dev-only `tweaks/`), `App.tsx`, `main.tsx`
- `src/styles/global.css` — the full stylesheet (wood shelf, vinyl, modal, slide-out, explore/curation)
- `api/discogs/[...path].ts`, `api/musicbrainz/[...path].ts` — Vercel serverless proxies (Discogs token/key injected server-side; MusicBrainz adds the required User-Agent); both mirrored by the dev proxy in `vite.config.ts`
- `.env.example` — Discogs credential template (copy to `.env.local`, git-ignored)
- `colors_and_type.css` — tokens reference (CSS vars)
- `preview/` — design-system cards
- `SKILL.md` — agent skill manifest
- `legacy/` — the original single-file prototype (`LP 책장.html`, `Vinylog (standalone-src).html`); kept for reference, not built

## Index
- `README.md` (this file)
- `colors_and_type.css`
- `preview/wordmark.html`
- `preview/type-roles.html`
- `preview/colors-walnut.html`, `colors-oak.html`, `colors-midnight.html`
- `preview/wood-tokens.html`
- `preview/radii.html`
- `preview/button.html`, `link-cta.html`, `select.html`, `search.html`
- `preview/spine.html`, `cover.html`, `vinyl.html`
- `preview/hero.html`, `meta-row.html`, `mood-label.html`, `tabs.html`
