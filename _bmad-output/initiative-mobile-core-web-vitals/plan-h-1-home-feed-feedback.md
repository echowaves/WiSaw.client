---
title: 'Home feed feedback states (audit H-1 / H-3)'
type: feature
ticket: ''
created: '2026-12-17'
status: built
baseline_revision: 'client 81c39e9'
route: oneshot
route_source: auto
risk: low
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
approval: 'owner ruling "retry button", 2026-12-17 — plan approved up front, no checkpoint'
context:
  - _bmad-output/initiative-mobile-core-web-vitals/ux-audit-site-surfaces/ux-audit-site-surfaces.md
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Audit H-1 (High) / H-3 (Medium): the homepage — the primary surface — gave no feedback while its feed was loading, and none at all on failure or emptiness. `retrievePhotos` swallowed query failures to the console and left `photos` empty, and `FeedGrid` renders no feed until `photos.length > 0`, so a failed or empty first page left a permanently blank area under the intro with no message and no retry. Two tests pinned the silent blank as intended (`feedLayoutParity` "settles on its own empty state", `a11yLandmarks` "one main on failure").

**Approach:** Owner ruling: a **retry button**. Track the first feed page with a `feedStatus` (`loading` / `ready` / `error`) and render three settled feedback states in the feed area (below the intro, only while `photos` is empty): the shared `FeedLoader` spinner while loading, an error message + **Try again** button on failure (the retry re-issues the query), and a minimal message on a genuinely empty feed. The feed itself takes over as soon as records arrive, so nothing changes on the happy path.

Success signal: a failed first page shows a retryable error instead of a blank; pressing Try again after the connection recovers paints the feed; a loading first page shows the spinner; the happy path is unchanged; the two pins that guarded the silent blank are updated deliberately and pass.

</frozen-after-approval>

## Implementation Notes

Oneshot, client-only, risk `low` — it adds states to `Home.js` without touching `FeedGrid` (shared with Search) or the happy-path render. Design decisions at planning: (1) **state lives in Home, not FeedGrid** — the feedback is Home-specific (Search has its own loading/empty states), and FeedGrid stays the pure shared layout, so the `feedLayoutParity` "no page draws its own feed markup" guard is untouched; (2) **the three states are gated on `photos.length === 0`** — an infinite-scroll failure (which happens with records already on screen) never surfaces a feedback state, so only the first page can show one; (3) **the retry re-issues `retrievePhotos`** — after a failed first page `pageNumber` is still 0 and `photos` empty, so the retry refetches page 0 with no cache surgery; (4) **the retry uses the shared `.button` class** — the same control as the detail page's S-4 "Try again", inheriting its `:focus-visible` (A-7); (5) **the spinner is the exported `FeedLoader`** — Search's first-frame spinner, so Home and Search load identically and no second `Bars` copy grows; (6) **the empty message is minimal** — a genuinely empty home feed is a backend anomaly, not a normal state, so it gets a one-line message rather than a "browse popular" prompt the owner did not ask for; (7) **the pins are updated deliberately** — the new behaviour is pinned by two added tests (retry appears on failure; retry recovers), and the existing "settles / one main" guards still pass because the h1 and single `<main>` are unchanged.

## Plan Change Log

## Review Triage Log

Quick review (inline, single lens, pinned baseline client `81c39e9…`): **0 findings**. `renderFeedFeedback` is extracted with early returns (~4 branches, inside the complexity-8 budget); the happy path is byte-identical (feedback renders only when `photos` is empty, and `FeedGrid` is untouched, so card parity between `/` and `/search` holds). The error state is a `<p>` + a `.button` retry (no new heading — the page already owns its h1/h2 outline); the spinner carries an accessible label. The two new tests pin the retry and the recovery; the pre-existing "settles" and "one main" guards pass unchanged (the h1 and single `<main>` are untouched). The one lint warning (`exhaustive-deps` on the mount-only `useEffect`) is pre-existing — confirmed identical on the `81c39e9` baseline — and the empty-dependency-array pattern is intentional (fetch once on mount). Suite 284/284, build clean.

## Verification

**Commands:**
- `npx vitest run src/feedLayoutParity.contract.test.js src/a11yLandmarks.test.js` -- expected: the two new H-1 tests green; the "settles on its own empty state" and "one main on failure" pins still pass.
- `npx vitest run` + `npx eslint <changed files>` + `npx vite build` -- expected: 284/284 / clean (pre-existing warning only) / success.

**Manual checks (if no CLI):**
- Throttle/offline a cold home load: the spinner shows, then "The feed didn't load…" with Try again; restore the connection, press it: the feed paints. A normal load shows the spinner briefly, then the feed.