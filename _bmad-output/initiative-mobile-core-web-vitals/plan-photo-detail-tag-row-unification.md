---
title: 'Photo Detail: one pill-styled tag row (SEO-safe) + apostrophe fix'
type: bugfix
ticket: ''
created: '2026-12-17'
status: built
baseline_revision: 'client 7bf33047f8bf509ec3fa5103a9574b7c3dd5b647 / backend 92f30df70570d9e1436bf2ab276257446813fe5b'
route: full
route_source: auto
risk: medium
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 1
context:
  - _bmad-output/initiative-mobile-core-web-vitals/ux-audit-photo-detail/ux-audit-photo-detail.md
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The detail page renders its recognition tags twice. The Lambda@Edge frame emits a tag-link row (static, SERP-visible, properly escaped) and the React layer emits a pill row starting at label 3 — so labels 3–7 appear twice, in two styles. The React pill row also corrupts apostrophes: `stringifyObject(name).replace(/'/g,'')` leaves the escape backslash, so "don't" renders as "don\t" (labels, recognized text, and moderation).

**Approach:** Keep the frame's tag row as the single, SEO-safe tag display — it is the SERP-visible element and it is present in the edge's first paint. Style it as pills in the shared template's inline `SKELETON_STYLE` so the one tag row is pill-styled on the edge first load and, via republish, byte-identical on the client. Remove the duplicate React pill row. Fix the apostrophe bug in recognized-text + moderation by rendering text directly. The server-side template change is authorized; the served bytes keep their `<a rel="tag">` links, so SEO does not diminish.

</frozen-after-approval>

## Boundaries & Constraints

**Always:**
- The frame's tag-row markup (`<a rel="tag" href="/search/…">`) stays byte-identical — it is the SERP-visible element. Only its styling changes.
- Edge-served bytes and the app-painted frame stay identical: edit `WiSaw.cdk` `skeleton.js`, run `scripts/publish-detail-template.js`, never hand-edit the client's generated module.
- `SKELETON_STYLE` stays free of `<`/`>` characters and host prefixes (`#root`, `#wisaw-app`); descendant selectors only.
- Do not regress LCP/CLS or the out-of-flow nav anchor.

**Never:**
- Do not remove the frame's tag row (SEO).
- Do not change the media element, box geometry, title, or description markup.
- Do not remove the recognized-text / moderation panels — only their apostrophe handling changes.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|---------------|----------------------------|----------------|
| TAG-1 | HAPPY_PATH | Record with N labels | Tags render exactly once, as pills (the frame's row); all N present | No error expected |
| TAG-2 | APOSTROPHE | A detected-text / moderation string contains `'` | Renders with the apostrophe intact, no stray backslash | No error expected |
| TAG-3 | EMPTY | Record with no labels and no recognized-text/moderation | No tag row and no empty styled panel below the media | Renders nothing |
| FIRSTPAINT | EDGE_FIRST_LOAD | Direct load of `/photos/<id>` | The tag row is pill-styled in the edge's first paint (inline `SKELETON_STYLE`) | No error expected |
| PARITY | EDGE_VS_CLIENT | Same record served by the edge and painted by the app | The frame bytes are identical | `detail-template-copy-once.js` fails on drift |

## Code Map

- `WiSaw.cdk/lambda-fns/lambdas/injectMetaTagsLambdaFunction/skeleton.js` -- `SKELETON_STYLE` (add the tag-row pill styling). `labelLinksMarkup` / `renderSkeleton` / `detailFrameHtml` stay as-is (the tag row is kept).
- `WiSaw.cdk/scripts/publish-detail-template.js` -- republishes `skeleton.js` into the client's `detailTemplate.generated.js`.
- `WiSaw.cdk/tests/fixtures/edge-detail-bodies.json` -- golden served bodies; re-cut (SKELETON_STYLE changed, and the bodies embed it).
- `WiSaw.cdk/tests/detail-template-copy-once.js` + `tests/edge-detail-skeleton.js` -- verify the tag row is still served and the copy matches after republish.
- `WiSaw.client/src/utils/detailTemplate.generated.js` -- REGENERATED output; never hand-edited.
- `WiSaw.client/src/containers/PhotosComponent.js` -- `renderRecognitions` (~L982-1182): drop the label pill block; render recognized-text + moderation text directly. `BelowMediaContent` (~L242-273): skip the `.recognition-tags` wrapper when there is nothing to show.
- `WiSaw.client/src/containers/PhotosComponent.css` -- `.recognition-tags a` becomes unused in render; reconcile with the a11y contrast contract.

## Tasks & Acceptance

**Execution:**
- [x] `WiSaw.cdk/.../skeleton.js` -- add tag-row pill styling to `SKELETON_STYLE` (var() with light fallbacks, hover state) -- the single tag row is pill-styled on first paint.
- [x] Run `node scripts/publish-detail-template.js` (from `WiSaw.cdk`) -- regenerate the client's `detailTemplate.generated.js`.
- [x] Re-cut `WiSaw.cdk/tests/fixtures/edge-detail-bodies.json` from `buildSeoBody` for each `BODY_CASE`.
- [x] Run the backend test suite; repair anything that pinned the old `SKELETON_STYLE` or body bytes.
- [x] `WiSaw.client/src/containers/PhotosComponent.js` -- remove the React label pills; fix recognized-text + moderation apostrophes; skip the empty `.recognition-tags` panel.
- [x] `WiSaw.client/src/containers/PhotosComponent.css` -- reconcile `.recognition-tags a` with the contrast contract.
- [x] Run client tests, lint, and build.

**Acceptance Criteria:**
- TAG-1: WHEN a record has labels, the detail page shall show each tag exactly once, as a pill.
- TAG-2: WHEN a detected-text or moderation string contains an apostrophe, it shall render without a stray backslash.
- TAG-3: WHEN a record has no labels and no recognized-text/moderation, the page shall render no tag row and no empty panel.
- FIRSTPAINT: WHEN the page is loaded directly, the tag row shall be pill-styled in the edge's first paint.
- SEO: the served HTML shall continue to contain its `<a rel="tag">` search links.
- PARITY: WHEN the same record is served by the edge and painted by the app, the frame bytes shall be identical.

## Design Notes

- The frame's tag row is the single display. `SKELETON_STYLE` gains a rule styling `.wsk-main a[rel="tag"]` as pills, using `var()` with light-theme fallbacks so the async sheet can override them for dark mode — the same pattern the existing `.wsk-box` background already uses.
- Removing the React label pills leaves `.recognition-tags a` unused in render, but the a11y contrast contract reads it and the `SKELETON_STYLE` pills use the same semantic tokens (`--link`, `--bg-card`, `--border`), so contrast stays validated.
- Empty-panel handling: `renderRecognitions` returns nothing when there are no labels/recognized-text/moderation, and `BelowMediaContent` omits the `.recognition-tags` wrapper in that case.

## Verification

**Commands:**
- Backend: run the `WiSaw.cdk` test suite (at least `detail-template-copy-once.js`, `edge-detail-skeleton.js`) -- expected: green after the fixture re-cut.
- `npx vitest run src/utils/detailSkeleton.paint.test.js src/utils/detailSkeleton.seam.test.js src/containers/PhotosComponent.cls.test.js src/containers/PhotosComponent.fullMedia.test.js src/a11yContrast.contract.test.js src/a11yLandmarks.test.js src/detailGeometry.contract.test.js` -- expected: client detail tests green.
- `npm run lint` -- expected: no new errors in the files touched.
- `npx vite build` -- expected: build succeeds.

**Manual checks (if no CLI):**
- Direct-load `/photos/<id>` for a record with several labels (and one with an apostrophe): the tag row is pills in the first paint, appears exactly once, and the apostrophe is intact.

## Implementation Notes

**Backend (WiSaw.cdk, baseline `92f30df7`):**
- `skeleton.js`: added the `.wsk-main a[rel="tag"]` pill rule + `:hover` to `SKELETON_STYLE`, using `var()` with light-theme fallbacks. Constraints hold: no `<`/`>`, descendant selectors only, no host prefixes.
- Republished via `node scripts/publish-detail-template.js` → `WiSaw.client/src/utils/detailTemplate.generated.js` (never hand-edited).
- Re-cut `tests/fixtures/edge-detail-bodies.json` (6 bodies) from `buildSeoBody`, extracting `BODY_CASES` verbatim from the parity test; fixture format preserved (2-space pretty-print + trailing newline).
- Contract tests green: 57 passing (`detail-template-copy-once.js` + `edge-detail-skeleton.js`), including "keeps the SERP-visible copy identical to the pre-skeleton page" — the `<a rel="tag">` row is untouched, so SEO is intact.

**Client (WiSaw.client, baseline `7bf33047`):**
- `PhotosComponent.js`: `BelowMediaContent` now computes `renderRecognitions(currPhoto.recognitions[0])` once and renders the `.recognition-tags` wrapper only when the result is non-null. `renderRecognitions` no longer parses `Labels`, no longer defines `getConfidenceStyle`, and returns `null` when there are no text detections and no moderation labels (the catch path returns `null` too). Detected text (`{text.DetectedText}`) and moderation names (`{label.Name}`) render directly — the `stringifyObject(...).replace(/'/g, '')` corruption is gone (TAG-2). The now-unused `stringifyObject` import was removed.
- `PhotosComponent.css`: intentionally unchanged — the `.recognition-tags a` rule is kept (now dormant in render) because `a11yContrast.contract.test.js` still validates its contrast pairs, and the frame's pills use the same semantic tokens (`--link`, `--bg-card`, `--border`).
- `PhotosComponent.cls.test.js`: both CLS guards reworked for the conditional panel — guard 1 now pins "no comments and no recognised content ⇒ no tags panel, no reserve, footer still mounts at final height"; guard 2 injects a recognised-text payload so the panel is present above the comments (the `nextElementSibling` assertion is preserved).
- `a11yContrast.contract.test.js`: removed the defunct `pillHelper` (the `getConfidenceStyle` block it regex-matched no longer exists); the confidence-scaled test now covers the moderation + recognised-text chips, which still encode confidence in size/weight.

**Verification results:**
- Backend: 57 passing (same count as baseline, all green before and after).
- Client: full suite 259 tests / 20 files passing; eslint clean on the 3 changed client files; `npx vite build` succeeds.

## Review Triage Log

**Quick review (single lens, inline; concurrency cap respected):** working trees diffed against the pinned baselines (client `7bf33047…`, backend `92f30df7…`); reviewed uncommitted, nothing pushed.

| AC | Verdict | Evidence |
|----|---------|----------|
| TAG-1 | PASS | All five label-pill heading blocks removed from `renderRecognitions`; the frame's tag row (every label, `<a rel="tag">`) is the sole display and is pill-styled. |
| TAG-2 | PASS | `DetectedText` / `label.Name` render directly; no `replace(/'/g, '')` remains in the file. |
| TAG-3 | PASS | `renderRecognitions` returns `null` when empty; `BelowMediaContent` omits the wrapper; CLS guard 1 pins the empty case. |
| FIRSTPAINT | PASS | The pill rule lives in `SKELETON_STYLE`, which the edge emits inline; republished into the client's generated module; fixture bodies carry it. |
| SEO | PASS | "keeps the SERP-visible copy identical" contract green — the served `<a rel="tag">` row is byte-identical. |
| PARITY | PASS | Republish + fixture re-cut; byte-parity and fixture tests green (57 passing). |

Findings: none open. Test reworks (CLS guards, a11y `pillHelper` removal) accepted as in-scope consequences of the conditional panel — they re-pin the same layout/contrast guarantees the plan promised rather than weaken them.