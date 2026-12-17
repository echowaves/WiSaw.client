---
title: 'Fetch-failure state: retry instead of a misleading not-found (audit S-4)'
type: feature
ticket: ''
created: '2026-12-17'
status: built
baseline_revision: 'client ed304c8'
route: oneshot
route_source: auto
risk: medium
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
approval: 'user instruction "keep going with S-4 + A-7", 2026-12-17 — plans approved up front, no per-slice checkpoint'
context:
  - _bmad-output/initiative-mobile-core-web-vitals/ux-audit-photo-detail/ux-audit-photo-detail.md
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Audit S-4 (Low, but the failure is misleading): a failed `getPhotoAllCurr` is swallowed to console, and because a failed fetch and a genuinely missing record both resolve to `null`, a network failure with nothing on screen renders the not-found page — "That page isn't here" for a photo that may exist. The visitor has no error explanation and no retry.

**Approach:** Keep the two outcomes distinct: a query that answers "no record" still reaches the not-found page; a query that rejects (network/AppSync) sets a `fetchFailed` state — content already painted stays (it is real), and with nothing on screen the page shows "Couldn't load this page" with a working **Try again** button that re-issues the request.

Success signal: an unreachable AppSync shows the retry state, not the not-found page; retrying after the connection recovers paints the record; a genuinely missing record still shows the not-found page; all contracts green.

</frozen-after-approval>

## Implementation Notes

Oneshot, client-only, risk `medium`: it restructures the detail page's promise handling (the LCP-critical path), so the seam/CLS contracts are the guard. Design decisions at planning: (1) `fetchCurrPhoto` loses its swallowing try/catch — a rejection now travels to `load()`, which owns the failure state; a nullish answer is guarded as "no record", preserving the seam test's `getPhotoAllCurr: null` → not-found behavior; (2) a failed page is **not cached and not left in flight** (`buildPhotoPage`'s catch deletes the inflight entry and rethrows), so "Try again" re-issues every leg with no cache surgery; (3) `paintCurrentPhoto` clears `fetchFailed` in both its branches so a later good answer can never inherit a stale failure; (4) the error branch sits before the not-found branch and requires nothing valid on screen — seeded/bootstrap/cached content still paints its page (the deliberate keep-what-is-real behavior); (5) copy is route-kind-neutral ("photo or video" pages share the component); (6) the neighbours' catches never reject (they return null), so the buildPhotoPage-leg catch is a pure safety net — the curr leg owns the failure signal.

## Plan Change Log

## Review Triage Log

Quick review (inline, single lens, pinned baseline client `ed304c8…`): **0 findings**. Checked against the Intent and the seam contracts: the failure branch requires `currReady && fetchFailed && !currPhoto?.photo` and sits after the record branch, so painted content (seeded/bootstrap/cached) never reaches it; the settle path mirrors the proven no-record one (the `currReady` paint effect hands `#root` back identically — seam tests green, including `getPhotoAllCurr: null` → not-found); `paintCurrentPhoto` clears `fetchFailed` in both branches so a later good answer cannot inherit a stale failure; the activePhotoId guard on the failure catch prevents a stale page's failure overwriting a newer navigation; failed pages are neither cached nor left in flight, so Try again re-issues every leg. The two new tests pin the distinction both ways (reject → retry state, not NoMatch; "no record" → NoMatch, no retry button). Suite 275/275, lint and build clean.

## Verification

**Commands:**
- `npx vitest run src/containers/PhotosComponent.cls.test.js` -- expected: new tests green — rejected query shows the retry state (not the not-found page), retry recovers, a "no record" answer still shows the not-found page.
- `npx vitest run` -- expected: full client suite green, including the seam tests (`getPhotoAllCurr: null` → not-found) and the CLS guards.
- `npx eslint <changed files>` + `npx vite build` -- expected: clean / success.

**Manual checks (if no CLI):**
- Throttle/offline a cold deep link: "Couldn't load this page" with Try again; restore connection, click: the record paints.