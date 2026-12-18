---
title: 'Close the dead band under the detail-page tag row'
type: bugfix
ticket: ''
created: '2026-12-17'
status: built
baseline_revision: '76672b457a5d8b81b132966457d3e446cfbe97d1'
route: oneshot
route_source: auto
risk: medium
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Every photo/video detail page reserves 220 px under the tag row for the comments and
recognition panels that arrive after hydration (`.wsk-slot-below{min-height:220px}` in the shared
frame template). When a record has no comments and no recognition detail, nothing ever fills that
reservation, so it stays on screen as a ~220 px dead band between the tag row and the home-link
tagline — the gap in the report. Commit `2051a50` moved the tagline below the slot, which is what
made the band sit prominently under the tags.

**Approach:** Hold the tagline the way the footer is already held: hidden while the record is in
flight (`belowSlotIsFinal`), then — in one pre-paint pass — release the slot's min-height and reveal
the tagline, so the band collapses to the slot's real content without moving anything the visitor can
see. The template's 220 px reservation stays as the load-time buffer; no WiSaw.cdk byte changes.

Success signal: on a settled detail page with no comments, the tag row is followed directly by the
tagline (no ~220 px band), and the page shows no layout shift when the record settles.

</frozen-after-approval>

## Implementation Notes

Oneshot: ~26 lines of production code across two files, no cross-repo byte change.

Chosen over three alternatives:
1. Collapse the band *without* gating the tagline — the tagline would jump ~200 px up on every
   comment-less page at settle, a CLS regression on the metric this initiative exists to protect.
2. Remove the 220 px reservation from the template — would also fix no-JS, but edits the edge/client
   shared bytes (WiSaw.cdk `skeleton.js` + republish + byte-pin tests on both repos) for a no-JS-only
   residual gain; out of scope for the reported settled-page gap.
3. Revert `2051a50` (tagline above the slot) — zero CLS but undoes today's deliberate move and
   re-cuts the tagline between tags and comments.

The gate makes the collapse invisible, so the reservation can stay. `BelowMediaContent` is
synchronous (no suspension; only the lazy `Footer` suspends, and it portals outside the column), so a
`useLayoutEffect` keyed on `belowSlotIsFinal` sees the slot's final content in the same commit that
flips the gate — collapse + reveal land in one pre-paint pass.

The tagline node is found structurally (`belowSlot.nextElementSibling` when it is a `<nav>`), matching
how the frame's other enhancement nodes are captured; an older edge build that placed the tagline
above the slot yields `null` and the layer leaves it alone.

Implemented as planned. `detailSkeleton.js` `collectFrameNodes` now returns `tagline`; the gating
`useLayoutEffect` in `PhotosComponent.js` sits right after the `frame`/`edgeFrameLive` declarations
(it must be after `frame` is defined — a dep array at the `belowSlotIsFinal` site would hit the TDZ).
Tests: extended the comment-less CLS test to pin the released reservation + revealed tagline, added an
in-flight test pinning the held tagline, and two seam tests pinning the structural tagline capture
(nav after the slot) and the null case (no nav after the slot). Full suite 301 pass; changed files
lint-clean; `vite build` succeeds.

## Plan Change Log

## Review Triage Log

Quick lens, 5 findings. All real; none high. Patches applied for 1–4, defer for 5.

- **Transient re-hide of the outgoing page's tagline on uncached prev/next** — verdict `low` (real). Verified: the state-reset effect (`PhotosComponent.js` ~988-995) sets `requestComplete: false` on `photoId` change while the previous frame is still in `#root` for a commit, and layout effects run before the passive paint effect that replaces the frame, so the effect would blink the outgoing tagline. Cosmetic (visibility-only, no CLS), but new on every uncached prev/next. **Patched**: the effect now only holds the frame whose `photoId` matches the route (`frame.photoId !== String(photoId).toLowerCase()` → no-op), so a frame for another photo is left to be replaced.
- **Bounded-wait timeout path: "never an empty box that grows later" overclaims** — verdict `low` (real, comment-only). The 4 s timer opens the gate with the record still out, so a comment arriving after the timeout can push the revealed tagline — the same sanctioned trade-off the footer's wait already makes. **Patched**: comment qualified to the answered-record path and the timeout caveat named.
- **Capture comment misstates the DOM contract for older edge builds** — verdict `low` (real, comment-only). The footer slot sits outside the column (after `</main>`), so it is never the below slot's `nextElementSibling`; pre-`2051a50` builds leave it `null`. Code already handles `null`. **Patched**: comment corrected.
- **Settled test's reveal assertion not self-sufficient** — verdict `low` (real but marginal). `not.toBe('hidden')` also passes if the effect never ran; the suite's `minHeight === '0px'` assertion (only the effect produces it) plus the in-flight hide test are what actually catch a total regression. **Patched** to `toBe('')` for explicit intent (clarity, not added discriminating power).
- **Tagline unreachable to keyboard/AT while the record is in flight** — verdict `low` (real, deliberate). `visibility: hidden` drops the node from the a11y tree/tab order for the load window; consistent with the footer's gating and mitigated by the always-visible back-to-gallery control and Header logo. The fix is not simple (no cheap way to keep it reachable while the band is hidden). **Deferred** to `deferred-work.md` for an a11y pass.

## Verification

**Commands:**
- `npx vitest run src/containers/PhotosComponent.cls.test.js src/containers/detailSkeleton.seam.test.js src/utils/detailLayout.test.js` -- expected: all pass (CLS guards, frame capture, reserve constant unchanged)
- `npm run lint` -- expected: no errors in changed files
- `npx vite build` -- expected: build succeeds (vite build directly; `npm run build` also curls the live sitemap)