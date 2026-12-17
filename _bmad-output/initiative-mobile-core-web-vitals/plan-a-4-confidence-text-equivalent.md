---
title: 'Recognition chips: spoken confidence (audit A-4)'
type: feature
ticket: ''
created: '2026-12-17'
status: built
baseline_revision: 'client 4bb293e'
route: oneshot
route_source: auto
risk: low
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
approval: 'user instruction "all three in sequence" (U-2, A-4, catch-all fix), 2026-12-17 — plans approved up front, no per-slice checkpoint'
context:
  - _bmad-output/initiative-mobile-core-web-vitals/ux-audit-photo-detail/ux-audit-photo-detail.md
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Audit A-4 (Medium): recognition chips encode confidence only visually — recognised-text and moderation labels scale their size and weight by `Confidence`, with no text or ARIA equivalent, so a screen-reader user cannot tell a high-confidence label from a low-confidence one.

**Approach:** Add a visually-hidden " (N% confidence)" span inside each chip (Bootstrap's `.visually-hidden`, already loaded with the app sheet), so the accessible content carries the same fact the size/weight carry visually. The visual encoding stays exactly as-is.

Success signal: every recognised-text and moderation chip announces its rounded confidence to a screen reader; the visible chips are pixel-identical; contrast/chip contracts stay green.

</frozen-after-approval>

## Implementation Notes

Oneshot, client-only, two JSX edits + one test. Design decisions at planning: (1) **Bootstrap's `.visually-hidden`** rather than hand-rolled clip styles — the class ships with the already-imported bootstrap sheet, no new CSS; (2) **`Math.round`** — one spoken whole number ("42% confidence"), not a decimal reading; the visual encoding keeps the raw value, as before; (3) the hidden span sits inside each chip's own div, so the accessible content of a chip is label text + confidence together; (4) the contrast contract's `chipStyle` extraction reads only the style block between the map anchor and its `}}` — children edits cannot affect it, so both chip pairs stay measured unmodified. No guard on `Confidence`: the existing visual encoding already assumes it is present (fontSize computes from it directly).

## Plan Change Log

## Review Triage Log

Quick review (inline, single lens, pinned baseline client `4bb293e…`): **0 findings**. The visible chips are byte-identical (the spans are visually-hidden children); the contrast contract's `chipStyle` extraction reads only the style block, so both chip pairs stay measured unmodified (suite green confirms); `Math.round` keeps one spoken number per chip; the existing code already assumes `Confidence` is present (fontSize computes from it directly), so no new guard is introduced. One test-side correction during verification: the assertion initially dropped the span's intentional leading space — the rendered output was right, the expectation was wrong.

## Verification

**Commands:**
- `npx vitest run src/a11yLandmarks.test.js` -- expected: new A-4 test green — hidden "(92% confidence)" and "(42% confidence)" (41.6 rounded) present when both chip kinds render.
- `npx vitest run` -- expected: full client suite green, including the contrast contract's chip pairs.
- `npx eslint <changed files>` + `npx vite build` -- expected: clean / success.

**Manual checks (if no CLI):**
- Screen reader over a labelled photo: each chip reads "… (N% confidence)"; chips look unchanged visually.