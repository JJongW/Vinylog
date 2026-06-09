# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Brand (read before any UI/UX/copy/product decision)

**Always read these two files before making UI, UX, copywriting, branding, or product decisions:**

- `docs/brand/17-ai-context.md` — positioning, audience, voice & tone, feature-evaluation framework
- `docs/brand/14-product-principles.md` — the 7 principles that override feature decisions

The one-line test for every change: *"Does this help people spend more time with the music they love?"* If not, reconsider it. Vinylog records **affection**, not ownership (Discogs) or listening (Spotify). It is a personal LP shelf, not a collection manager, marketplace, or database. The rest of `docs/brand/` (enemy, core values, copywriting guidelines, roadmap) is supporting detail.

## What this is

Vinylog is a quiet, editorial web app for LP collectors: a wooden bookshelf of record spines where clicking a spine slides the cover and vinyl out of the sleeve. React SPA whose state lives in `localStorage`, plus a thin serverless proxy for the Discogs API. Records are pulled from Discogs (탐색) with real cover art + pressing/edition info; the collection starts empty.

## Commands

```bash
npm install        # install deps
npm run build      # tsc (typecheck, noEmit) + vite build → dist/
npm run typecheck  # tsc --noEmit only
npm run preview    # serve the production build
```

**Dev server:** a repo hook blocks `npm run dev` / `yarn dev` / `pnpm dev` outside tmux (it matches that substring anywhere in a command, so even wrapping it in a tmux string is rejected). Run Vite directly inside tmux instead:

```bash
tmux new-session -d -s vlog "npx vite --port 5180"
tmux capture-pane -t vlog -p | tail   # read logs
tmux kill-session -t vlog             # stop
```

There is no test runner or linter configured. A formatter (Prettier-style) runs automatically on file save via a hook.

**Discogs credentials:** 탐색 (Explore) and the form's Discogs import need a Discogs credential, read **server-side only** (never bundled). Copy `.env.example` → `.env.local` and set either `DISCOGS_TOKEN` (personal token) or `DISCOGS_CONSUMER_KEY` + `DISCOGS_CONSUMER_SECRET` (app). `.env*` is git-ignored. The plain `vite` dev server proxies `/api/discogs/*` via `vite.config.ts`; in production the Vercel function `api/discogs/[...path].ts` does the same. Without a credential, search returns 401 (the client surfaces a friendly message). **Never read, print, or commit `.env.local`.**

## Architecture

Vite + React 18 + TypeScript, **feature-based** layout. Entry: `index.html` → `src/main.tsx` (mounts `<App>` in StrictMode, imports `styles/global.css`) → `src/App.tsx`.

- `src/types.ts` — the domain model. `LP` is central (`cover.kind` ∈ 11 generated layouts, `tracks`, `spineColor/Ink`, plus optional Discogs fields: `discogsId`, `coverImage`, `thumb`, `formats`, `edition`, `country`, `vinylColor`); also `JournalEntry`, `Curation`, `Palette`, `Edition`.
- `src/data/lps.ts` — `SAMPLE_LPS: LP[]`, **now empty**; the collection is built from Discogs / manual add.
- `src/theme/palettes.ts` — `PALETTES` (6 wood tones, oak→midnight, via `PALETTE_ORDER`) and `TYPE_SETS`. The active theme is a profile setting (`localStorage["lp-theme"]`), chosen in `ProfileModal`, applied as CSS vars on `.app`.
- `src/lib/journal.ts` — listening journal (plays, ratings, memories), mood derivation, deterministic `todaysPick`, `greeting`. Persists under `lp-journal-v1`.
- `src/lib/discogs.ts` — Discogs client (calls the `/api/discogs` proxy): `searchReleases`, `getRelease`, and the `release → LP` mapping incl. `deriveEdition`, `detectVinylColor` (word-boundary match on format text → colored-vinyl hue), and a deterministic generated-cover fallback.
- `src/lib/coverart.ts` — Cover Art Archive fallback: maps a Discogs release → MusicBrainz MBID (via `/api/musicbrainz`) → CAA `front-500` URL. Used only when a release has no Discogs cover.
- `src/lib/curations.ts` — curation CRUD over `localStorage["lp-curations-v1"]` (create/update/delete, add/remove/reorder members).
- `src/hooks/useTweaks.ts` — live settings store; `setTweak` also posts to the prototyping host via `postMessage` (a harmless no-op standalone).
- `src/components/` — shared UI: `Select`, `EditionBadge`, and the dev-only `tweaks/TweaksPanel` control kit.
- `src/features/{cover,vinyl,shelf,detail,form,hero,explore,curation}/` — one folder per surface. `explore` = Discogs search; `curation` = playlist CRUD + the "add to curation" modal.
- `src/styles/global.css` — the entire stylesheet (one file). Class-based; not CSS modules.

**State & data flow:** `App.tsx` owns the `lps` array (mirrored to `localStorage["lp-collection"]`), filters/sort, the selected/edited LP, the current `view` (책장/큐레이션/탐색 — switched in the header nav, no router), and modals. Children are presentational. The journal and curations are *separate* `localStorage` stores accessed directly through their libs; after a write, a component bumps a tick (e.g. `journalTick`) to force a re-render. 탐색 adds via `addToCollection(lp)`; the detail view shows "내 컬렉션에 추가" for releases not yet in the collection (dedup by `lp.id`, e.g. `dg-<discogsId>`).

**localStorage keys:** `lp-collection` (LPs), `lp-journal-v1` (per-LP journal), `lp-curations-v1` (curations; each may carry a designed `cover`), `lp-username`, `lp-theme` (wood palette).

**Cloud sync (optional login):** off by default — without Supabase env vars the app is local-only and login UI is hidden. When `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` are set (Supabase **anon key is public by design** — safe in the bundle, protected by Row Level Security; *not* the Discogs rule), Google sign-in appears. Model: one Postgres row per user (`public.user_data`) mirrors the six localStorage stores as JSONB + `email` (kept for portability — `pg_dump` moves the whole table; a future host re-matches users by Google email). `src/lib/snapshot.ts` gathers/applies all stores as one snapshot and emits `lp-store-changed` after low-level writes (added to `journal.ts`/`curations.ts` writers and App's persist effects); `src/lib/sync.ts` `SyncManager` runs first-login **pull → merge (lose nothing, local wins on id conflict) → apply → push**, then debounce-pushes on every store change; `src/lib/auth.tsx` (`AuthProvider` in `main.tsx`) owns the session. After applying a pulled snapshot it fires `lp-snapshot-applied`; `App.tsx` listens and reloads in-memory state (+ bumps `dataVersion`, used as `CurationView`'s key). Schema in `supabase/schema.sql`; full setup (Supabase project, Google OAuth, env) is in that file's header comments.

**The signature interaction** lives in `features/detail/Detail.tsx`: a 3-step `phase` state machine drives the slide-out — sleeve + cover slide out at phase ≥ 1 (700ms), the vinyl follows and starts spinning at phase ≥ 2 (1.1s). Closing reverses it. Timing is in CSS (`global.css`) plus the `setTimeout`s in the effect; keep them in sync if you touch either.

**Theming:** the active `PALETTES[...]` entry is spread into CSS custom properties (`--bg`, `--wood-1`, `--shelf-h`, …) on the `.app` root in `App.tsx`. Components never hardcode theme colors — they read these vars in `global.css`.

**Cover & vinyl rendering:** `Cover` shows `lp.coverImage` as an `<img>` when present, with an `onError` fallback to the generated layout (kind + literal colors). The cover image itself is resolved as a fallback chain — Discogs art → Cover Art Archive (via `lib/coverart`) → generated — assembled in `ExploreView.withFullRelease` (1 MusicBrainz lookup per open/add, to respect its ~1 req/sec limit). `Vinyl` tints the disc to `lp.vinylColor` (parsed colored-vinyl hue) via `color-mix`, defaulting to black.

**API proxies:** the browser can't call Discogs (no CORS) or MusicBrainz (needs a server-set `User-Agent`, and the Discogs credential must stay server-side), so both go through `/api/discogs/*` and `/api/musicbrainz/*`. `vite.config.ts` proxies them in dev; the `api/{discogs,musicbrainz}/[...path].ts` Vercel functions (outside `tsconfig`'s `include`) do it in prod. **Vercel + Vite does not auto-route catch-all `[...path]` functions to nested paths**, so `vercel.json` has explicit `rewrites` (`/api/{discogs,musicbrainz}/:path*` → `…/[...path]`); without them prod 404s (`x-vercel-error: NOT_FOUND`) while dev still works. The functions reconstruct the upstream URL from `req.query` (path segments in `req.query.path`), not `req.url`, since the rewrite makes `req.url` ambiguous. Note the rewrite's `:path*` does not match a trailing slash — fine because the client never uses one. Cover Art Archive images are loaded directly as `<img>` (no proxy needed). Clients only ever know the relative `/api/...` path.

## Design system (this is the product's spine — read before building UI)

`README.md` and `SKILL.md` are the **source of truth** for visual + content rules. The defining constraints, briefly:

- **One font family, two roles:** Pretendard Variable for everything; Instrument Serif *only* for the Vinylog wordmark. Tabular numerals on years/counts. No italics on Korean.
- **No "AI tells":** no gradient chrome (wood grain excepted), no emoji, no pill/color-fill chips in chrome, no pulsing/glow, no `"정민님 …"` greetings, no data-slop stats. Hairlines (`.5px solid var(--rule)`) instead of cards/boxes; cards only inside modals.
- **Wood is sacred:** the wood gradient appears only inside the shelf frame, never as page chrome.
- **Korean copy:** plainspoken, no emoji, no marketing tone, mid-dot `·` for separators and `→` for forward actions.
- **Icons:** no icon library — the few inline SVGs are hand-drawn at 10–14px, `stroke-width: 1.2–1.5`.
- **Covers:** real Discogs art is now shown when available (this supersedes the prototype's "generated/abstract only" stance); the generated layouts remain the fallback. Edition badges are hairline outlines, never filled (한정반 gets the wood accent).

When adding a *generated* cover layout, extend `CoverKind` in `types.ts`, add a `case` in `Cover.tsx`, and register it in `LPForm`'s `COVER_KINDS`.
