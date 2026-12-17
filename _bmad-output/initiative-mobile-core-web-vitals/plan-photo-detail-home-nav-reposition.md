---
title: 'Photo Detail: move the home tagline link to the foot of the column'
type: bugfix
ticket: ''
created: '2026-12-17'
status: built
baseline_revision: 'client f9ada2c / backend 50f0ef6'
route: quick
route_source: auto
risk: low
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 1
context:
  - _bmad-output/initiative-mobile-core-web-vitals/ux-audit-photo-detail/ux-audit-photo-detail.md
---

## Intent

**Problem:** The frame's home link — `<nav><a href="/">WiSaw - free authentic stock photos and videos</a></nav>` — renders between the tag row and the below slot on every one of the ~20k detail pages: a site tagline in the middle of the photo's content column, on every page. It is static frame content, so it stays there after hydration (React never re-renders it).

**Approach:** Move it to the foot of the `<main>` column — after the below slot, before `</main>` — so it sits below the comments/recognitions, above the site footer. The element's bytes stay identical (same `<nav>`, same href, same anchor text): the SERP-copy contract (`keeps the SERP-visible copy identical to the pre-skeleton page`) pins its *presence* via `to.include`, never its position. Republish + fixture re-cut keep edge/client byte parity.

## Boundaries & Constraints

- The nav element stays byte-identical; only its position in `renderSkeleton` changes.
- `SKELETON_STYLE` constraints unaffected (no new rules).
- Adoption is slot-driven (`data-wisaw-slot`); nothing walks `.wsk-main` children by position (verified: `detailSkeleton.js`, seam/paint tests, `data-wisaw-nav` is the unrelated prev/next anchor).

## Tasks & Acceptance

**Execution:**
- [x] `WiSaw.cdk/.../skeleton.js` — move `navHtml` after `slot('below')` in `renderSkeleton`, with a comment recording why.
- [x] Republish (`node scripts/publish-detail-template.js`); re-cut `tests/fixtures/edge-detail-bodies.json`.
- [x] Update the client seam fixture (`detailSkeleton.seam.test.js` `buildSkeletonDom`) so it keeps mirroring the served shape.
- [x] Backend contract tests + full client suite + lint + build.

**Acceptance Criteria:**
- NAV-1: WHEN a detail page renders, the tagline link appears below the comments/recognitions and above the site footer — not between the tags and the comments.
- NAV-2: the served HTML continues to contain the byte-identical `<nav><a href="/">…</a></nav>` link (SERP-copy contract green).
- PARITY: edge-served and client-painted frame bytes identical (fixture re-cut; copy-once green).

## Known Trade-off (flagged, accepted)

The nav now sits below the growing below-slot, so on pages with comments the nav is pushed down by the comments' height when they mount at hydration (today nothing ungated sits below the slot). One small text line, one event per below-content page; pages with no below-content shift ~6px (the spacer). Not a new guard break, but worth a CWV measurement pass after deploy.

## Verification

- Backend: `detail-template-copy-once.js` + `edge-detail-skeleton.js` green (presence contract + fixture parity).
- Client: full vitest suite green; eslint clean on changed files; `npx vite build` succeeds.

## Review Triage Log

Quick review (inline, pinned baselines client `f9ada2c` / backend `50f0ef6`): diff judged against NAV-1/NAV-2/PARITY — all PASS. Nav string byte-identical (presence contract); position change confined to `renderSkeleton`; seam fixture updated to mirror; no adoption code keys on child position. CLS trade-off recorded above; no test reworks needed.