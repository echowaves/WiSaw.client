---
title: 'Photo detail: accessible tag row + unbroken heading outline (audit A-1)'
type: bugfix
ticket: ''
created: '2026-12-17'
status: built
baseline_revision: 'client 2051a50c22d6fb7a07c81fc849c3844927aff238 / backend c51f91f61440f84721a92669b853343d13a7b481'
route: oneshot
route_source: auto
risk: low
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 1
context:
  - _bmad-output/initiative-mobile-core-web-vitals/ux-audit-photo-detail/ux-audit-photo-detail.md
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Audit slice A-1, re-scoped after T-1 removed the h2–h6 confidence-heading masquerade. Two semantic gaps remain on the detail page: (1) the frame's tag row is an unlabelled `<p>` of search links — a screen reader meets them with no indication they are the photo's tags; (2) the recognised-text and moderation panels render `<h3>` headings directly under the page's `<h1>`, skipping a level and breaking the document outline (axe `heading-order`).

**Approach:** Give the tag row an invisible accessible name — `role="group" aria-label="Tags"` on the existing `<p>` in `labelLinksMarkup` — leaving the link bytes, and therefore the SERP-visible copy, untouched. Level the two panel headings up to `h2`, keeping their inline styles so the visual output is identical. Republish + fixture re-cut keep edge/client byte parity; pin both fixes with regression tests (backend presence assertion + client heading-outline test).

Success signal: the served tag row carries an accessible group name, the detail heading outline has no skipped levels, all contract suites stay green, and nothing on screen changes.

</frozen-after-approval>

## Implementation Notes

Oneshot because the change is a handful of lines riding the already-proven republish/re-cut pipeline (T-1, nav-reposition): risk low. Verified safe before planning: the SERP-copy contract pins only the inner `<a rel="tag">` links (`to.include`), not the `<p>` wrapper; the contrast contract's `inlineColor` anchors on heading *text*, not the tag name, so h3→h2 is invisible to it; no client code parses the tag `<p>` (only the generated template's CSS descendant selector `a[rel="tag"]`, unaffected by wrapper attributes).

Scope kept to A-1 proper: confidence-in-accessible-form (A-4) and the emoji headings (C-1/A-6) stay in the backlog — they are separate findings with their own slices.

**As built:** `labelLinksMarkup` (WiSaw.cdk `skeleton.js`, republished into `detailTemplate.generated.js`) now emits `<p role="group" aria-label="Tags">…</p>`; the two panel headings in `PhotosComponent.js` (`📝 Recognized Text`, `⚠️ Content Moderation`) are `h2` with their inline styles untouched. Added three regression pins: backend `announces the tag row as a named group` (edge-detail-skeleton.js), and client `keeps the detail heading outline unbroken when recognitions render` + `announces the frame tag row as a named group` (a11yLandmarks.test.js). Fixtures re-cut (6 bodies). Backend 58 passing (+1), client 261 passing / 20 files (+2), eslint clean, `vite build` succeeds.

## Plan Change Log

## Review Triage Log

Quick review (inline, single lens, pinned baselines client `2051a50c…` / backend `c51f91f6…`): **0 findings** — nothing to classify, patch, or defer. Checked the diff against the Intent: the `<p>` wrapper gains only `role`/`aria-label` (link bytes and SERP copy untouched); h3→h2 changes no rendered style (inline styles identical) and is invisible to the text-anchored contrast contract; the three new tests fail on the pre-fix shape and pass on the fixed one. No `false`/`maybe-false`/`low` entries to record.

## Verification

**Commands:**
- `cd WiSaw.cdk && node --check lambda-fns/lambdas/injectMetaTagsLambdaFunction/skeleton.js && node scripts/publish-detail-template.js` -- expected: syntax OK, generated module rewritten.
- Re-cut `WiSaw.cdk/tests/fixtures/edge-detail-bodies.json` from `buildSeoBody` (BODY_CASES extracted verbatim from the parity test); expected: 6 bodies, tag `<p>` carries the group name.
- `cd WiSaw.cdk && ./node_modules/mocha/bin/mocha.js --exit --require @babel/register ./tests/detail-template-copy-once.js ./tests/edge-detail-skeleton.js --timeout 30000` -- expected: all green, including the new group-name assertion.
- `npx vitest run` -- expected: full client suite green, including the new heading-outline pin.
- `npx eslint <changed client files>` + `npx vite build` -- expected: clean / success.

**Manual checks (if no CLI):**
- Direct-load `/photos/<id>` with labels: a screen reader announces the tag row as a "Tags" group; the heading list shows h1 then h2 with no skips; the page looks exactly as before.