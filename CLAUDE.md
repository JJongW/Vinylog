# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Vinylog is a quiet, editorial web app for LP collectors: a wooden bookshelf of record spines where clicking a spine slides the cover and vinyl out of the sleeve. Single-page React app, client-only (no backend) — all state lives in `localStorage`.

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

## Architecture

Vite + React 18 + TypeScript, **feature-based** layout. Entry: `index.html` → `src/main.tsx` (mounts `<App>` in StrictMode, imports `styles/global.css`) → `src/App.tsx`.

- `src/types.ts` — the domain model. `LP` is central (`cover.kind` ∈ 11 layouts, `tracks`, `spineColor/Ink`); also `JournalEntry`, `Palette`, `PaletteId`.
- `src/data/lps.ts` — `SAMPLE_LPS: LP[]`, the seed collection (typed; converted from the prototype's `window.SAMPLE_LPS`).
- `src/theme/palettes.ts` — `PALETTES` (walnut / oak / midnight) and `TYPE_SETS`. Each palette is a wood/paper/ink token set.
- `src/lib/journal.ts` — pure functions for the listening journal (plays, ratings, memories), mood derivation from genre+title heuristics, deterministic `todaysPick`, time-of-day `greeting`. Persists under `lp-journal-v1`.
- `src/hooks/useTweaks.ts` — live settings store; `setTweak` also posts to the prototyping host via `postMessage` (a harmless no-op standalone).
- `src/components/` — shared UI: `Select`, and the dev-only `tweaks/TweaksPanel` control kit.
- `src/features/{cover,vinyl,shelf,detail,form,hero}/` — one folder per surface.
- `src/styles/global.css` — the entire stylesheet (one file, ~1500 lines, lifted from the prototype). Class-based; not CSS modules.

**State & data flow:** `App.tsx` owns everything — the `lps` array (seeded from `SAMPLE_LPS`, mirrored to `localStorage["lp-collection"]` on every change), search/genre/label/mood filters, sort, and the selected/edited LP. Children are presentational and receive props + callbacks. The journal is a *separate* store read/written directly by `Detail`/`Hero` through `lib/journal`; after a journal write, components call `onJournalUpdate` → `App` bumps `journalTick` to force a re-render (the journal is not React state).

**localStorage keys:** `lp-collection` (the user's LPs), `lp-journal-v1` (per-LP journal), `lp-username`.

**The signature interaction** lives in `features/detail/Detail.tsx`: a 3-step `phase` state machine drives the slide-out — sleeve + cover slide out at phase ≥ 1 (700ms), the vinyl follows and starts spinning at phase ≥ 2 (1.1s). Closing reverses it. Timing is in CSS (`global.css`) plus the `setTimeout`s in the effect; keep them in sync if you touch either.

**Theming:** the active `PALETTES[...]` entry is spread into CSS custom properties (`--bg`, `--wood-1`, `--shelf-h`, …) on the `.app` root in `App.tsx`. Components never hardcode theme colors — they read these vars in `global.css`. Cover artwork (`features/cover`) is the exception: it takes literal colors from each LP's `cover` object.

## Design system (this is the product's spine — read before building UI)

`README.md` and `SKILL.md` are the **source of truth** for visual + content rules. The defining constraints, briefly:

- **One font family, two roles:** Pretendard Variable for everything; Instrument Serif *only* for the Vinylog wordmark. Tabular numerals on years/counts. No italics on Korean.
- **No "AI tells":** no gradient chrome (wood grain excepted), no emoji, no pill/color-fill chips in chrome, no pulsing/glow, no `"정민님 …"` greetings, no data-slop stats. Hairlines (`.5px solid var(--rule)`) instead of cards/boxes; cards only inside modals.
- **Wood is sacred:** the wood gradient appears only inside the shelf frame, never as page chrome.
- **Korean copy:** plainspoken, no emoji, no marketing tone, mid-dot `·` for separators and `→` for forward actions.
- **Icons:** no icon library — the few inline SVGs are hand-drawn at 10–14px, `stroke-width: 1.2–1.5`.

When adding an LP cover layout, extend `CoverKind` in `types.ts`, add a `case` in `Cover.tsx`, and register it in `LPForm`'s `COVER_KINDS`.

## Legacy

`legacy/` holds the original single-file prototype (browser-Babel React with `window.*` globals) that this app was migrated from. It is not part of the build and its script references are stale — keep it only as a visual/behavioral reference.
