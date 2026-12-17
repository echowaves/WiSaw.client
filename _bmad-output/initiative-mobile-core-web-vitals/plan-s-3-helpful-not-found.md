---
title: 'Not-found state: recovery actions instead of a URL dump (audit S-3)'
type: feature
ticket: ''
created: '2026-12-17'
status: built
baseline_revision: 'client cac9966 / backend + edge frame untouched (NoMatch is client-route-only)'
route: oneshot
route_source: auto
risk: low
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - _bmad-output/initiative-mobile-core-web-vitals/ux-audit-photo-detail/ux-audit-photo-detail.md
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Audit S-3 (Medium): the not-found state is a bare URL dump — "No photo found `{pathname}`" with no recovery action. A visitor with a dead or mistyped link hits a wall; the static CloudFront 404 page (`public/404.html`) already offers recovery, so the SPA route lags the shipped baseline.

**Approach:** Replace the raw-path message in `NoMatch.js` with a helpful state — a heading, a one-line explanation, and recovery actions (back to gallery, try a search) — while keeping the 404 semantics (noindex, canonical, `prerender-status-code` meta) byte-identical. Copy mirrors the shipped `public/404.html` so both not-found surfaces say the same thing.

Success signal: a bad `/photos/<id>` link or any unknown path shows "That page isn't here" with working gallery/search recovery actions and no raw path dump; the Helmet 404 block is unchanged; all contracts green.

</frozen-after-approval>

## Implementation Notes

Oneshot: ~80 lines across 2 files, client-only. Wording decision made at planning: the audit's literal suggestion ("We couldn't find that photo") is photo-specific, but `NoMatch` is also the catch-all for any unknown path (`App.js` route), where photo wording would be wrong. The shipped `public/404.html` already solved this generically — "That page isn't here" + "The photo or video may have been removed, or the address has a typo" + "Browse free photos and videos" — so this slice mirrors it exactly: one voice across both not-found surfaces, covering photo-not-found and typo alike. Heading moves h2→h1: on the 404 route no other h1 exists (the header wordmark is a span; the edge frame's h1 is gone when the record is empty), matching `404.html`'s h1. The contrast contract requires `NoMatch.js` to keep `color: 'var(--link)'` and forbids decorative accent text — the primary action anchor carries the `--link` paint, so the contract stays green unmodified. Helmet block untouched → 404/SEO semantics preserved; no backend, frame, or fixture changes.

## Plan Change Log

## Review Triage Log

Quick review (inline, single lens, pinned baseline client `cac9966…`): **0 findings**. The Helmet 404 block is byte-identical (noindex, canonical, `prerender-status-code` all preserved); `NoMatch.js` still contains `color: 'var(--link)'` and no decorative accent text, so the contrast contract passes unmodified; the h1 is the page's only heading on a 404 route; the new tests pin the heading, both recovery hrefs, and the absence of the pathname dump. No backend, frame, or fixture bytes touched.

**Observation (pre-existing, out of scope):** while wiring the test, a pathless `<Route element={<NoMatch />} />` inside `<Routes>` did not match the test location (react-router warned "No routes matched"). `App.js` uses that exact pattern for its catch-all, with a `path='*'` Navigate-to-home after it — so unknown paths may currently redirect home rather than render NoMatch. The photo-not-found path (PhotosComponent renders NoMatch directly) is unaffected and is the audit's context. Left untouched; worth its own slice if the user wants the catch-all to actually catch.

## Verification

**Commands:**
- `npx vitest run src/containers/NoMatch.test.js` -- expected: new tests green — heading, gallery link (`/`), search link (`/search`), and no pathname dump on the page.
- `npx vitest run` -- expected: full client suite green, including the contrast contract reading the rewritten `NoMatch.js`.
- `npx eslint <changed files>` + `npx vite build` -- expected: clean / success.

**Manual checks (if no CLI):**
- Navigate to `/photos/<bad-id>` or any unknown path: recovery actions show, no URL dump; light and dark themes readable.