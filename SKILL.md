---
name: vinylog-design
description: Use this skill to generate well-branded interfaces and assets for Vinylog, the LP collection web service. Vinylog is a quiet, editorial product about wooden bookshelves and slow listening; this skill encodes its three palettes (Walnut / Oak / Midnight), Pretendard + Instrument Serif type pairing, and the restrained component vocabulary (thin spines, vinyl slide-out, hairline dividers, text-link CTAs, no pills, no gradients, no emoji).
user-invocable: true
---

Read `README.md` first for full content tone + visual foundations. Then:

1. **Use the tokens, don't invent**. `colors_and_type.css` is the source of truth. Switch palettes by setting `data-palette="walnut|oak|midnight"` on `<body>` (or any container). Never hand-pick hex codes for a "warm" color — use `--wood-1`, `--ink-soft`, etc.
2. **Type is one font + one display**. Pretendard Variable for everything Korean / sans. Instrument Serif **only** for the Vinylog wordmark and album cover specimens. No Noto, no Inter, no Roboto, no Garamond elsewhere. Use the `.t-*` role classes (`.t-display`, `.t-title`, `.t-body`, `.t-label`, `.t-caption`).
3. **No AI tells**. Avoid every item in README → "What we don't do": no gradient hero cards, pulsing dots, brass plaques, color-fill mood pills, alarm-rounded pill CTAs, "정민님 …" greetings, data-slop footer stats, ALL CAPS Korean with wide letter-spacing.
4. **Borders, not boxes**. Hairlines (`.5px solid var(--rule)`) separate sections. Reach for cards (`background: var(--paper)` + border) only inside modals.
5. **Wood is sacred**. The wood gradient only appears inside the shelf frame component. Don't bring it into chrome.
6. **Animation budget**. The cover/vinyl slide-out is the only "wow". Hover lifts 10px max, no parallax, no scroll-triggered anything.
7. **Component reference**: see the cards in `preview/` — `spine.html`, `cover.html`, `vinyl.html`, `hero.html`, `journal-strip.html`, `button.html`, `select.html`, `tabs-chips.html`, `collection-head.html`. Lift markup directly, don't paraphrase from memory.
8. **Korean copy guidance**: plainspoken, no emoji, no "님" greeting, no marketing exclamation marks. Numbers tabular. Use mid-dot `·` for inline separators, `→` for forward actions.

If invoked without a brief: ask the user what surface they want (settings screen / shared collection page / email / curation flow / etc), then build it as a single HTML file in the project root using the tokens.
