---
title: 'Inline-style debt in the detail view (audit R-2 / V-7)'
type: chore
ticket: ''
created: '2026-12-17'
status: built
baseline_revision: 'client ddeafc8'
route: oneshot
route_source: auto
risk: medium
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
approval: 'user instruction "Move onto the debt", 2026-12-17 — plan approved up front, no checkpoint'
context:
  - _bmad-output/initiative-mobile-core-web-vitals/ux-audit-photo-detail/ux-audit-photo-detail.md
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Audit R-2 / V-7 (Medium debt): `PhotosComponent.js` paints large stretches of its wording layer with inline `style={{…}}` objects while the rest of the view is class-styled — comment sizes, the recognised-text / moderation panels, their headings and chips, the video overlays, the fetch-error state. The inline values drift from the stylesheet (some even duplicate a class rule), which makes the detail view hard to theme and lets the edge/client and the app sheet disagree.

**Approach:** Move every *static* inline style in `PhotosComponent.js` into `PhotosComponent.css` as a class, copying the computed values byte-for-byte so nothing renders differently. Keep inline only what must be: JS-driven geometry (the cold-reserve spacer height, the placeholder crop's width/height), the per-chip confidence `fontSize`/`fontWeight`, and the skeleton wrapper margin that mirrors the edge frame's own inline geometry. The contrast contract reads the chip and heading colours out of the inline JS, so it is refactored in the same slice to read them from the stylesheet; the dormant `.text-detection` / `.moderation-labels` rules are revived as the live chip classes.

Success signal: no static inline `style={{…}}` remains in the detail render (only the documented JS-driven exceptions); every moved value is byte-identical to what it replaced; the full suite, lint and build stay green with no change to any rendered pixel or the edge frame.

</frozen-after-approval>

## Implementation Notes

Oneshot, client-only, risk `medium` — it touches the detail render and the contrast contract, but every move is value-preserving and the suite is the guard. Design decisions at planning: (1) **value-preserving relocation only** — each class copies the inline declarations exactly (numbers become px where React would have added px); no value is "improved", because R-2 is debt, not redesign; (2) **the dormant chip rules are revived, not duplicated** — `.text-detection` / `.moderation-labels` already exist in the sheet and the contract references them as dormant guards; reviving them as the live chip classes removes dead CSS and turns those guards into live measurements, which is exactly what the dormant comment anticipated ("renaming or reviving one then cannot reintroduce the failure"); their colour is set to what the inline chip already painted (`--text-secondary` / `--danger-text`) so the rendered chip is unchanged; (3) **the contract refactor is mechanical** — `chipStyle` keeps reading the inline block for the `opacity` / `fontSize` / `fontWeight` confidence pins (those stay inline, being per-record dynamic) but reads `color` / `background` from the revived classes via `declaration()`; the heading pairs switch from `inlineColor(photosJs, …)` to `declaration(photosCss, …)`; the three dormant pairs are replaced by the two now-live chip pairs; (4) **compound comment modifiers** (`.comment-text.comment-text--lead` / `--rest`) follow the file's existing cascade-safe convention (`.recognition-tags.recognition-tags--slot`); (5) **the placeholder crop's `maxWidth: '100%'` is dropped**, not moved — it duplicates `.crop`'s `max-width: 100%`, the exact "inline value duplicates a class rule" drift V-7 names; (6) **the spacer's `align: 'center'` is dropped** — `align` is not a CSS property and is ignored on a `<div>`, so removing it is a no-op; (7) **CLS-critical and JS-driven geometry stays inline on purpose** — the cold-reserve spacer's `style` attribute is pinned by the CLS test to carry `COLD_BELOW_MEDIA_RESERVE`px, the placeholder crop's width/height are dynamic and pinned, and the skeleton wrapper margin mirrors the edge frame's own inline tag-row geometry (which cannot share this sheet); each is left inline with a comment so the exception is intentional, not drift.

## Plan Change Log

## Review Triage Log

Quick review (inline, single lens, pinned baseline client `ddeafc8…`): **0 findings**. Every moved declaration was checked byte-for-byte against the inline style it replaced — React numeric font sizes become the identical px value, `color: 'white'`/`'#ffffff'` become `#fff`, and the two removals are no-ops (the placeholder's inline `maxWidth: '100%'` duplicated `.crop`'s `max-width`, and the spacer's `align: 'center'` is not a CSS property). The five inline styles that remain are exactly the documented exceptions, each commented or visibly dynamic: the skeleton wrapper margin (mirrors the edge frame's own inline tag-row geometry), the two chips' per-record confidence `fontSize`/`fontWeight`, the placeholder crop's width/height (CLS-pinned, dynamic), and the cold-reserve spacer height (the JS constant `COLD_BELOW_MEDIA_RESERVE`, pinned by the CLS test). The contrast contract refactor is value-preserving: the chip and heading pairs now read the same colours from the stylesheet (`declaration()`) that `chipStyle`/`inlineColor` used to scrape from the inline JS, the confidence pins still assert `fontSize`/`fontWeight` on the inline block, and the dormant `.text-detection`/`.moderation-labels` guards became the live chip measurements. No edge-frame change (the Lambda@Edge `skeleton.js` is untouched — R-2 is the client detail render only), so served edge text and the frame mirror are unaffected. No new branches, so the complexity budget holds. Suite 282/282 (no rendered-output test shifted), lint and build clean.

## Verification

**Commands:**
- `npx vitest run src/a11yContrast.contract.test.js` -- expected: chip + heading pairs still measured (now from CSS), confidence pins still hold, both theme suites green.
- `npx vitest run` -- expected: full client suite green; no rendered-output test changes because every moved value is byte-identical.
- `npx eslint <changed files>` + `npx vite build` -- expected: clean / success.

**Manual checks (if no CLI):**
- A photo with recognised text + moderation labels: panels, headings and chips look identical to before; tabbing to a chip and the Try-again button still shows focus; light and dark themes unchanged.