---
title: 'Search: distinct failure state, h1 for the term-less page, shared search row (audit S-1/S-2/H-8 + craft)'
type: feature
ticket: ''
created: '2026-12-17'
status: built
baseline_revision: 'client ce1a669'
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

**Problem:** Audit S-1 (Medium): `/search` with no term had no `h1` — its outline started at `h2` ("Search WiSaw"), the only route on the site without a page title. Audit S-2 (Medium, †pinned): a failed search query rendered "Nothing found" — the success-shaped empty state — so visitors were told their search found nothing when it never ran. Craft items in the same surface: the raw search term left the browser in the GA pageview; the search input carried the invalid `type='input'`; and Home and SearchComponent shipped byte-identical copies of the search row (H-8).

**Approach:** Give the term-less prompt its `h1` (same title style as the results page, via one shared constant so the two cannot drift). Track a failed query with a `searchFailed` flag and render a distinct error state — "Search didn't load. Check your connection and try again." + **Try again** (the same recovery shape as Home's H-1, same `.feed-feedback`/`.button` classes); "Nothing found" now only means the search ran and found nothing. The raw term stops riding the GA pageview (static `/search`). The duplicated row becomes one shared `SearchForm` component with a `seedText` prop reproducing Search's URL pre-fill. A site-wide heading-outline test (X-5) pins every route: starts at `h1`, never skips a level.

Success signal: term-less `/search` owns an `h1`; a failed query shows the retryable error and never "Nothing found"; the retry recovers the feed; GA sees `/search` without the term; both routes render one shared form; the X-5 sweep passes on all seven routes.

</frozen-after-approval>

## Implementation Notes

Oneshot, client-only, risk `low`. Design decisions at planning: (1) **`searchFailed` is a flag, not a status machine** — Search already owns `requestComplete` for the loading frame, so one boolean distinguishes the two settled empty truths; `applySearchResults` clears it, `handleSearchFailure` sets it, and the term-change effect clears it so a stale failure can never shadow a new search; (2) **the retry mirrors Home's H-1** — `setRequestComplete(false)` back through the loading frame, then `retrievePhotos()`; `pageNumber` is still 0 after a failed first page, so no cache surgery; (3) **the error state reuses Home's classes** (`.feed-feedback`, `.feed-feedback-copy`, `.button`) — one visual language for feed failures, and Search already imports the stylesheet; (4) **`PAGE_TITLE_STYLE` is a module constant** — both settled `h1` states (results, prompt) draw from it, so S-1's new title cannot drift from the existing one; (5) **`SearchForm` owns its state + navigation** — the copies were identical including the handlers, and `seedText` reproduces the old effect-1 pre-fill bug-for-bug (including the same-term resubmit clearing the field); (6) **the GA pageview goes static** — the term already rides the URL and the heading; analytics only needs that a search happened; (7) **the S-2 pin is updated deliberately** — `feedLayoutParity`'s "settles … when the query fails" now expects "Search didn't load" for `/search/lake`, plus a new test pins the retry recovery; (8) **X-5 is a sweep, not a per-route test** — one `it.each` over all seven routes asserting `levels[0] === 1` (which pins S-1 site-wide) and no skipped levels, with the outline logic extracted into a shared `headingLevels` helper the Contact C-1 test now uses.

## Plan Change Log

## Review Triage Log

Quick review (inline, single lens, pinned baseline client `ce1a669…`): **0 findings**. The form extraction is behaviour-preserving (identical submit path, identical seeding effect, `type='input'`→`'text'` is a correctness fix — browsers coerced the invalid type to text anyway). The error state adds no heading (the page already owns its h1), the retry is a real `.button` control with the pinned `:focus-visible` outline, and the happy path is untouched (feedback gated on `photos.length === 0` + `searchFailed`). The X-5 sweep passes on all seven routes including the detail-free statics; the Contact C-1 record test keeps its own outline assertion via the shared helper. Suite 293/293 (285 + Search retry + 7 X-5 cases), lint clean (both `exhaustive-deps` warnings pre-existing on baseline), build clean.

## Verification

**Commands:**
- `npx vitest run src/feedLayoutParity.contract.test.js src/a11yLandmarks.test.js src/staticRouteCopy.contract.test.js` -- expected: the updated S-2 pin, the Search retry-recovery test and the 7 X-5 cases green; everything else unchanged.
- `npx vitest run` + `npx eslint <changed files>` + `npx vite build` -- expected: 293/293 / clean (pre-existing warnings only) / success.

**Manual checks (if no CLI):**
- `/search` with no term: an h1 "Search WiSaw" tops the page. Kill the connection, search: "Search didn't load…" + Try again; restore, press it: the feed paints. GA shows `/search` pageviews with no term.