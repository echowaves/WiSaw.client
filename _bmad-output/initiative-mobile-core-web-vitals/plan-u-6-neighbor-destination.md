---
title: 'Prev/next buttons preview their destination (audit U-6)'
type: feature
ticket: ''
created: '2026-12-17'
status: built
baseline_revision: 'client 3a9834f'
route: oneshot
route_source: auto
risk: low
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
approval: 'user instruction "U-6", 2026-12-17 — plan approved up front, no checkpoint'
context:
  - _bmad-output/initiative-mobile-core-web-vitals/ux-audit-photo-detail/ux-audit-photo-detail.md
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Audit U-6 (Low): prev/next are unlabeled as to destination — "< prev" / "next >" give no preview of where you'll land, so the only way to find out is to navigate.

**Approach:** The neighbour records already carry their kind (`video`) and capture date (`createdAt`, already selected by the prev/next queries — no backend change). Put the capture month on the pill itself ("‹ prev · Mar 2024" / "next · Mar 2024 ›") and kind + month in the accessible name ("Previous photo from Mar 2024", "Next video from Mar 2024"). A neighbour without a usable date falls back to the bare direction.

Success signal: from any photo, both nav buttons preview their destination to sighted and screen-reader users; the buttons stay single-line and out-of-flow (no CLS); a dateless neighbour renders as today.

</frozen-after-approval>

## Implementation Notes

Oneshot, client-only. Design decisions at planning: (1) **capture month, not title** — the public `Photo` type has no caption/title field (verified in the schema), and the page title comes from the async wording sidecar, which the neighbour queries don't fetch; `createdAt` + `video` are the honest destination data already in hand; (2) **new `monthYear` util, UTC on purpose** — hand-rolled like `relativeTime` (English-only, ICU-stable), and reading the month in the machine's local zone would shift the label with the zone; (3) the date suffix and accessible name come from **pure module-level helpers** so `renderNavigationButtons` stays inside the project's complexity budget; (4) the pills stay single-line — the nav is absolutely positioned and out of flow, so wider pills add no layout shift at any viewport.

## Plan Change Log

## Review Triage Log

Quick review (inline, single lens, pinned baseline client `3a9834f…`): **0 findings**. The diff is four surgical touch-points — one import, two pure module-level helpers, two consts, two aria-labels, two pill suffixes; `renderNavigationButtons` gains no branches, keeping it inside the complexity-8 budget (`navLabel` measures ~3). The nav anchor is out of flow (`[data-wisaw-nav]` CSS pin), so wider pills add no layout shift at any viewport. The edge skeleton paints no nav markup — the buttons exist only in the client render (`data-wisaw-nav` anchor is set by `detailSkeleton.js`) — so the frame mirror rule does not apply and served edge text is untouched (no SEO regression). `monthYear` reads UTC on purpose so the label cannot drift with the machine's zone (pinned by test); a dateless neighbour falls back to the bare direction (pinned by test); the existing `/prev/` and `/next/` text matches still resolve, so the nav-position tests are unaffected. Suite 282/282, lint and build clean.

## Verification

**Commands:**
- `npx vitest run src/utils/monthYear.test.js` -- expected: formatter green (UTC months, Date/epoch inputs, missing/invalid → '').
- `npx vitest run src/containers/PhotosComponent.fullMedia.test.js` -- expected: destination-preview tests green (labelled buttons + month on the pill; dateless fallback); existing nav-position tests unaffected.
- `npx vitest run` + `npx eslint <changed files>` + `npx vite build` -- expected: green / clean / success.

**Manual checks (if no CLI):**
- On a photo page: prev/next pills show the neighbour's capture month; a screen reader announces kind + month; a very old/new neighbour still fits at 375px.