---
title: 'Catch-all route renders the not-found page (S-3 follow-up)'
type: bugfix
ticket: ''
created: '2026-12-17'
status: built
baseline_revision: 'client eb1edb8'
route: oneshot
route_source: auto
risk: low
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
approval: 'user instruction "all three in sequence" (U-2, A-4, catch-all fix), 2026-12-17 — plans approved up front, no per-slice checkpoint'
context:
  - _bmad-output/initiative-mobile-core-web-vitals/plan-s-3-helpful-not-found.md
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** S-3's testing surfaced a pre-existing routing bug: `App.js`'s catch-all `<Route element={<NoMatch />} />` is pathless, and react-router 7 gives a pathless route no match of its own — it never renders (react-router even warns "No routes matched"). Every unknown path falls through to the `path='*'` route, which silently redirects home. The helpful not-found page is unreachable for unknown paths, so S-3's recovery actions only ever appear for the photo-not-found path.

**Approach:** Make the splat the catch-all: `<Route path='*' element={<NoMatch />} />`, replacing both the dead pathless route and the home redirect, and drop the now-unused `Navigate` import. Unknown paths meet the visitor with the recovery page and leave the address bar alone.

Success signal: navigating to an unknown path renders the not-found page (heading + recovery links) and the URL stays put; the app's test suite pins it.

</frozen-after-approval>

## Implementation Notes

Oneshot, client-only. Design decision at planning: the silent redirect-to-home behavior is deliberately removed rather than kept as a fallback — a mistyped in-app URL bouncing home without explanation is exactly the dead end S-3 exists to replace, and the recovery page's own actions (gallery, search) are the better "default". Direct loads of unknown URLs never reach the router anyway: CloudFront answers them with `public/404.html` at a real 404, so this fix governs client-side navigation only. NoMatch keeps its 404 head semantics (noindex, canonical) wherever it renders. The test renders the real `<App />` (as the seam test does) at an unknown path and pins both the recovery content and that `window.location.pathname` is unchanged — the redirect regression cannot come back silently.

## Plan Change Log

## Review Triage Log

Quick review (inline, single lens, pinned baseline client `eb1edb8…`): **0 findings**. The splat replaces both dead routes with one line; every named route is untouched and the seam tests — which render the detail routes through the same `<Routes>` — stay green (273/273). The test pins both halves of the fix: the recovery page renders, and `window.location.pathname` is unchanged, so the silent-redirect regression cannot return quietly. One test-harness correction during verification: the initial microtask-only flush could not cover a cold chunk transform; the test now awaits with real-time polling (`findByRole`), the pattern the S-3 test already used.

## Verification

**Commands:**
- `npx vitest run src/App.routing.test.js` -- expected: new test green — not-found page renders at an unknown path, pathname unchanged.
- `npx vitest run` -- expected: full client suite green (seam tests exercise the detail routes through the same `<Routes>`).
- `npx eslint <changed files>` + `npx vite build` -- expected: clean / success.

**Manual checks (if no CLI):**
- In-app navigation to an unknown path shows the not-found page with recovery actions; the address bar keeps the path.