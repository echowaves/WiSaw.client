---
title: 'Photo Detail: keep prev/next controls off the photo on narrow screens'
type: bugfix
ticket: ''
created: '2026-12-16'
status: built
baseline_revision: 'cbbda694f7df19a781a00ff7cf8be685bb82f225'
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

**Problem:** On the photo/video detail page the prev/next controls are absolutely positioned in the top corners of the content column. Because the media box is nearly full-width at phone (and mid-size) widths, the buttons land on top of the photo — the primary browse affordance sits over the hero image.

**Approach:** Tuck a compact prev/next control into the band above the media (the gap between the top of the content column and the media box) so the controls never touch the image at any viewport. Client-only, no layout shift (the nav anchor stays out of flow), no change to the shared edge/client frame template. Direction confirmed by the user ("tuck above the photo").

</frozen-after-approval>

## Implementation Notes

Oneshot: a small, bounded reposition (2 files, well under 100 LOC). The design choice was confirmed with the user.

Constraints that must hold (each is pinned by an existing test):
- Do not touch the nav anchor. `src/utils/detailSkeleton.js` keeps creating the out-of-flow `[data-wisaw-nav]` container in the column; pinned by `detailSkeleton.seam.test.js` ("anchors navigation to the page column") and `detailSkeleton.paint.test.js`.
- Do not change `.button` `color`/`background` — `a11yContrast.contract.test.js` reads those for the prev/next label contrast. Only size/padding change.
- Keep the visible text "prev"/"next" and the `<Link>` (clickable, keyboard-reachable) — tests find the buttons by `/prev/`, `/next/` (`PhotosComponent.fullMedia.test.js`).
- Scope the compact override so it does not leak to the shared `.button` also used by `AppErrorBoundary.js`.

Change:
- `src/containers/PhotosComponent.js` — in `renderNavigationButtons`, replace the two nav `<Link>` inline positioning (`position/left/right/top/zIndex`) with classes `detail-nav detail-nav--prev` / `detail-nav detail-nav--next`, and drop the inline `margin:4px` wrapper.
- `src/containers/PhotosComponent.css` — add `.detail-nav` (absolute, top ~4px, z-index 10, left/right 10px) plus a detail-scoped compact sizing for its `.button` (smaller padding/font/line-height).

Geometry: the media box top sits 36px below the column padding-box top (20px `.wsk-main` padding-top + 16px `.wsk-box` margin-top). A compact button (~26–30px tall) at top ~4px ends entirely above it, so there is no overlap at any viewport or photo aspect ratio.

### Implementation log

- `src/containers/PhotosComponent.js` — `renderNavigationButtons`: both nav `<Link>`s now carry `className='detail-nav detail-nav--prev|--next'` instead of inline `position/left|right/top/zIndex`; the inner `.button` div dropped its inline `margin:4px`. The `onMouseEnter`/`onFocus` preloads and the "prev"/"next" text are untouched, so the tests that find buttons by `/prev/`, `/next/` still resolve.
- `src/containers/PhotosComponent.css` — added `.detail-nav` (absolute, `top:4px`, `z-index:10`), `--prev/--next` left/right offsets, and a detail-scoped `.detail-nav .button` compact sizing (`padding:6px 16px; font-size:13px; line-height:1.2`). Colour/background deliberately untouched so the contrast contract still reads the same `.button` values; the scoped selector keeps the override from leaking to `AppErrorBoundary`'s shared `.button`.
- No change to `detailSkeleton.js` (the out-of-flow nav anchor) or the shared frame template, so the anchor/parity contracts and edge/client parity are untouched.

## Plan Change Log

## Review Triage Log

- **Quick review (inline, single lens — handled on-thread per the concurrency standard for <3 independent items):** no high- or medium-severity findings. The diff is minimal and matches the frozen Intent (controls tucked above the media, client-only, no layout shift, no shared-template change). Nav anchor, `.button` colour/background, and the `/prev/` `/next/` text the tests rely on are all untouched.
- **low — accepted trade-off, not patched:** the nav tap-target height drops from ~42px to ~28px because the control must end above the media box (the 36px band). It still clears the WCAG 2.2 AA 24px minimum, and the chosen "tuck above the photo" option explicitly accepted smaller targets. Enlarging it would require a shared-template change, so it is deliberately not corrected here.
- **out-of-scope note:** `.button` has no `:focus-visible` style. Pre-existing, not introduced by this diff; already tracked as A-7 in the UX-audit remediation backlog.

## Verification

**Commands:**
- `npx vitest run src/containers/PhotosComponent.fullMedia.test.js src/containers/detailSkeleton.seam.test.js src/utils/detailSkeleton.paint.test.js src/containers/PhotosComponent.cls.test.js src/a11yContrast.contract.test.js src/detailGeometry.contract.test.js` -- expected: all pass (nav anchor, contrast, CLS, and full-media nav tests stay green)
- `npm run lint` -- expected: no new errors
- `npx vite build` -- expected: build succeeds (avoids `npm run build`'s sitemap curl when offline)

**Manual checks (if no CLI):**
- Open `/photos/<id>` at 375px and 412px: prev/next sit in the band above the photo and never overlap the image; tap targets stay comfortable. Re-check ~800px (mid-size landscape) and >=1100px (desktop).