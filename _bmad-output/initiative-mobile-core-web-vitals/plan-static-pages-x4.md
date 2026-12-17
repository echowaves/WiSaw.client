---
title: 'Static pages: client-side About link, unambiguous Terms date, new-tab cues, wider contrast sweep (audit A-1/C-5/X-3/X-4)'
type: feature
ticket: ''
created: '2026-12-17'
status: built
baseline_revision: 'client 69ef196'
route: oneshot
route_source: auto
risk: low
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
approval: 'owner directive "implement them all", 2026-12-17 — plan approved up front, no checkpoint'
context:
  - _bmad-output/initiative-mobile-core-web-vitals/ux-audit-site-surfaces/ux-audit-site-surfaces.md
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The craft/test-gap sweep's static-page items. Audit A-1 (Low/Med): About's "Reach out to us" was a raw `<a href='/contact'>` — a full page reload instead of client-side navigation. Craft items: About carried an empty `<p />`; About and Terms repeated `textAlign: 'left'` inline on twelve and twenty-one elements respectively (X-3, bounded scope); Terms' "Last Updated: 10-31-2026" was an ambiguous numeric date; Contact's and Terms' external links opened new tabs without telling screen-reader users (C-5); and the decorative-accent contrast scan covered only some surfaces (X-4).

**Approach:** About's link becomes a router `Link` (keeping the inline `color: 'var(--link)'` the contrast contract reads from source); the empty `<p />` goes; alignment moves onto each page's `<main>` once and is inherited. Terms' date becomes `<time dateTime='2026-10-31'>October 31, 2026</time>`. Contact routes every external anchor through a new `ExternalLink` component that appends a visually-hidden "(opens in a new tab)" cue (Bootstrap's `.visually-hidden`, already used by the confidence chips); Terms' single external link carries the same cue. The X-4 sweep gains Home, SearchComponent, SearchForm, FeedGrid, Contact and Terms.

Success signal: no full reloads from About; one alignment source per static page; the Terms date is unambiguous to humans and machines; every new-tab link is announced; the widened accent scan passes.

</frozen-after-approval>

## Implementation Notes

Oneshot, client-only, risk `low`. Design decisions at planning: (1) **the About link keeps its inline colour** — `a11yContrast.contract.test.js` reads `color: 'var(--link)'` out of About.js source and forbids `--accent-light`; the contract is honoured rather than re-cut; (2) **`ExternalLink` over seven inline cues** — the cue is structural (every external anchor on the page gets it by construction, including future ones) and the `target`/`rel` pair lives in one place; (3) **Terms' lone link gets the cue inline** — one anchor does not justify importing the helper across pages; (4) **the date keeps its meaning** — `dateTime='2026-10-31'` is the machine-readable truth, the display text removes the 10-31/31-10 ambiguity; the wording "Last Updated:" is unchanged; (5) **X-3 stays bounded** — alignment is unified on `<main>` for About and Terms only (the scope agreed with the owner); the full type-scale/responsive unification (X-1/X-2) remains flagged, since it re-cuts pinned contracts; (6) **the stale `React` default imports are dropped** — About and Terms align with the Contact/Home convention (automatic JSX runtime), clearing pre-existing lint warnings in files already being rewritten; (7) **Privacy Policy wording untouched** (T-1 won't-fix) and all page copy byte-identical apart from the date.

## Plan Change Log

## Review Triage Log

Quick review (inline, single lens, pinned baseline client `69ef196…`): **0 findings**. The C-1/C-2 Contact pin still passes with the cue inside the anchors' `textContent` (the category assertions use `includes`); the static-route head contract is untouched (head-only); the landmark sweep (one `main.container`, footer outside) passes on all three pages; the widened X-4 sweep finds no offenders — the six new sources paint only semantic tokens (`--text-primary`, `--text-secondary`, `--link`). Suite 294/294, lint clean, build clean.

## Verification

**Commands:**
- `npx vitest run src/a11yLandmarks.test.js src/staticRouteCopy.contract.test.js src/a11yContrast.contract.test.js` -- expected: the C-1/C-2 and static-head pins green; the widened accent scan passes.
- `npx vitest run` + `npx eslint <changed files>` + `npx vite build` -- expected: 294/294 / clean / success.

**Manual checks (if no CLI):**
- `/about` → click "Reach out to us": the URL changes without a white flash reload. `/terms`: "Last Updated: October 31, 2026". Screen reader on `/contact` or `/terms`: each external link ends with "(opens in a new tab)".