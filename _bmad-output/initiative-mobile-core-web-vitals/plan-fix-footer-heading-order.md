---
title: 'Footer headings descend from every page outline (Lighthouse heading-order)'
type: bugfix
ticket: ''
created: '2026-12-17'
status: built
baseline_revision: 'client 535fe040b6066c8223b6b119519976c8694df576'
route: oneshot
route_source: auto
risk: low
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Lighthouse/axe `heading-order` fails on detail pages like "Floor, Flooring, Lighting — photo · WiSaw": the shared Footer opens at `<h3>` ("Get the Mobile App") with `<h4>` link groups, and on any page whose content ends at `h1` — the panel-less detail page (the common case: audit A-1's `h2` panels render only when the record carries text detections or moderation labels), NoMatch, and term-less/results search — the document outline reads h1 → h3, skipping h2. The pages that pass today (About/Contact/Terms, zero-result search, detail with panels) pass by coincidence: their last content heading happens to be `h2`.

**Approach:** Re-level the footer chrome one step up — `<h3>` → `<h2>` for the app-promo heading and `<h4>` → `<h3>` for the three link-group headings — so the footer's own sequence (h2, h3, h3, h3) descends correctly after any page outline (h1→h2, h2→h2, or back up). Move the tag-scoped CSS selectors and the two contrast-contract selector anchors with the tags so rendered pixels are identical. Pin the reported regression with a whole-document outline test on a panel-less detail page rendered with the real Footer — the landmarks suite mocks the Footer shapeless today, which is why no guard caught this.

Success signal: on a detail page with no recognition panels the document heading list reads h1 → h2 → h3 → h3 → h3 with no skipped level, the footer looks exactly as before, and the full client suite is green.

</frozen-after-approval>

## Implementation Notes

Oneshot: four files, ~40 lines — heading tags, their CSS selector anchors, the contrast-contract selector strings, and one regression test — riding the repo's established contract pattern (audit A-1 did the same h3→h2 move for the detail panels). No edge/SEO byte-parity involvement: the footer is client-rendered only; Lambda@Edge never serves it.

**As built:** Footer chrome re-leveled in `src/containers/Footer.js` — `Get the Mobile App` h3→h2, the three link-group headings h4→h3 — with comments matching the A-1 panel precedent. The three tag-scoped selectors in `src/containers/Footer.css` retagged with the markup (`.app-promotion h2` desktop + responsive, `.footer-section h3`); declarations byte-identical, so pixels are unchanged. The two contrast-contract selector anchors in `src/a11yContrast.contract.test.js` moved with the CSS as planned. In `src/a11yLandmarks.test.js`: the shapeless Footer mock is removed (the reason no guard ever saw the footer's headings), stand-in comments updated, and `keeps the document outline unbroken on a detail page with no recognition panels` added — a settled panel-less detail page with the real Footer portalled in, `api.neighbours = true` to open the gate inside the harness's real-time budget. The pin was proven discriminating: with `Footer.js` stashed to its pre-fix shape it fails with `h3 follows h1 without skipping a level: expected 3 to be less than or equal to 2`; with the fix it passes. `flush()`'s 4 post-main rounds proved sufficient for the real footer chunk — no bump needed, and the mock removal broke no other assertion (no test pinned the 'site footer' stand-in text). Suite: 302 passing / 26 files, eslint clean on the changed files, `vite build` succeeds. No surprises beyond the plan.

Facts the implementer needs (investigated at baseline `535fe04`):

- `src/containers/Footer.js:18` (`h3`), `:61,76,91` (`h4`) are the only h3/h4 in the app. `Home` has no footer (owner ruling H-2) and `public/404.html` carries only an h1 — neither needs touching.
- `src/containers/Footer.css` selectors `.app-promotion h3` (`:25`, responsive `:167`) and `.footer-section h4` (`:83`) are tag-scoped; retag them with the markup, declarations byte-identical.
- `src/a11yContrast.contract.test.js:275,277` anchor on `.footer-section h4` / `.app-promotion h3`. Its `declaration()` helper matches selectors exactly; stale anchors make the pairs unmeasurable, and unmeasurable pairs fail the contract — so the anchors move with the CSS in the same change. The `min: AA_LARGE` on the promo heading stays (1.5rem/700 unchanged).
- `src/a11yLandmarks.test.js` mocks the Footer shapeless (`:57-59`) — the reason the skip was invisible to every guard (X-5 reads only `<main>`; the detail outline test at `:386` uses a record with recognitions, whose `h2` panels mask the footer h3). Remove the Footer mock so the outline guards see the real chrome; no test in the file asserts the 'site footer' stand-in text, and the landmark assertions only check the footer element's shape/position. Update the stand-in comments (`:101-103`, `:131-133`) accordingly. The real footer's gate needs `api.neighbours = true` to open inside the harness's real-time budget (`BELOW_SLOT_FINAL_WAIT_MS` is 4 s); `flush()`'s 4 post-main extra rounds may need raising for the heavier real chunk — let the suite decide.
- New test beside the existing outline test (`:386-412`): detail route, `recognitions: []`, `comments: []`, `api.neighbours = true`; document-level heading list (aria-hidden filtered, same as the existing test) must start at h1, skip no level, and hold ≥5 headings (h1 + the footer's four — distinguishes "footer rendered with headings" from "footer absent"). It fails on the old footer shape (h1 → h3) and passes on the new one (h1 → h2 → h3 → h3 → h3).
- Do not touch: `detailTemplate.generated.js` / WiSaw.cdk (no footer in served bytes), the detail panel headings (already h2), the Footer's link markup, or the stale comment at `PhotosComponent.js:1032` ("the only other heading on the page" — out of scope).

## Plan Change Log

## Review Triage Log

- Quick lens (1 finding) — **low**, route **patch, applied**: `src/a11yLandmarks.test.js:553-555` block comment above `describe('handing the first frame back to React', …)` still read "Header/Footer are stand-ins here" after this change removed the Footer mock. Verified true by reading the cited lines; documentation-only — the block's assertions count `header`/`main` nodes and never touch the footer, so no test was broken. The smallest fix is a one-word correction ("Header is a stand-in here"), applied; the file's 36 tests pass after it. The As-built claim "stand-in comments updated" is accurate only as of this patch — the lens correctly caught that the first pass updated the `mountRoute` comment but missed this one. Nothing deferred.

## Verification

**Commands:**
- `npx vitest run src/a11yLandmarks.test.js src/a11yContrast.contract.test.js` -- expected: green; the new panel-less-detail outline test distinguishes the two footer shapes (fails h1 → h3, passes h1 → h2 → h3).
- `npx vitest run` -- expected: full suite green.
- `npx eslint src/containers/Footer.js src/a11yLandmarks.test.js src/a11yContrast.contract.test.js` -- expected: clean. (`npm run lint` carries 11 pre-existing indent errors in `src/setupTests.js` — recorded in deferred-work, do not chase.)
- `npx vite build` -- expected: success.

**Manual checks (if no CLI):**
- Load a panel-less `/photos/<id>` deep link: footer visually unchanged; the browser's heading list / axe shows h1 → h2 → h3 with no skips; Lighthouse `heading-order` passes on the deployed page after build + upload.