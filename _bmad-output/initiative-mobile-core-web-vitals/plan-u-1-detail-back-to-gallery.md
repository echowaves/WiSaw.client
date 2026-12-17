---
title: 'Photo detail: a real back-to-gallery control (audit U-1, re-scoped)'
type: feature
ticket: ''
created: '2026-12-17'
status: built
baseline_revision: 'client 0bde522e2710677c5e4458b6e1242ebaedfbac9a / backend 4657d5da4a6ed4fb60068380bf32d6e00e132cbd'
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

**Problem:** Audit U-1 (High): a visitor who lands on a deep-linked photo has no obvious next step — the only in-page way back is the SEO-shaped tagline link at the column foot, which readers scanning for "back to gallery" miss. Re-scoped per the human's decision to keep the tagline as the no-JS/SEO home link: this slice ADDS a real control rather than replacing it.

**Approach:** Add a server-rendered `<a class="wsk-back" href="/" aria-label="Back to gallery">← Back to gallery</a>` to the shared frame, between the media box and the `h1` — in the reading path, present on the edge's first paint (the standing requirement that improvements reflect in the direct-load first paint), identical in both paints via the republish pipeline. Style it compact and muted in `SKELETON_STYLE` (token colors with light fallbacks, underline on hover/focus) so the photo stays the hero. Search-in-chrome stays deferred as U-2.

Success signal: every detail page — photo or video, edge paint or client paint — carries one clear, quiet "← Back to gallery" control under the media; the tagline and the SERP copy are untouched; all contracts green.

</frozen-after-approval>

## Implementation Notes

Oneshot: ~20 lines riding the proven republish/re-cut pipeline; risk low. Design decisions made at planning: (1) server-rendered in the frame, not React chrome — the first-load requirement rules out a client-only control; (2) placement between media box and `h1` rather than the top column band — the band holds the client-rendered, absolutely-positioned prev/next buttons (R-1), and a flow element there risks pixel misalignment that jsdom cannot verify; under the media is collision-free, static in both paints, and still unmissable; (3) `aria-label="Back to gallery"` so screen readers hear the clean name instead of "left arrow …". The link uses the same `var()`-with-fallback token contract as the tag pills (light fallbacks on first paint; the async sheet overrides for dark mode).

**As built:** `BACK_LINK_HTML` const + a `.wsk-main .wsk-back` rule (and `:hover`/`:focus-visible`) added to `WiSaw.cdk` `skeleton.js`; `renderSkeleton` emits it between the media box and `h1`. Republished into `detailTemplate.generated.js`; fixtures re-cut (6 bodies, all carry the control in position). One self-inflicted stumble, caught before any test ran: an incomplete edit briefly left the const undeclared, and the re-cut script's `ReferenceError` surfaced it — the declaration now sits above `renderSkeleton`, its only consumer. Added backend test `carries a real back-to-gallery control between the media and the heading` (Chai `above`/`below`, not Jest matchers) and mirrored the control into the client seam fixture. Backend 59 passing (+1), client 261 passing / 20 files, eslint clean, `vite build` succeeds.

## Plan Change Log

## Review Triage Log

Quick review (inline, single lens, pinned baselines client `0bde522e…` / backend `4657d5da…`): **0 findings** — nothing to classify, patch, or defer. Checked the diff against the Intent and the standing constraints: the control is server-rendered (on the edge first paint) and byte-identical in both paints via the republish; it sits between the media box and `h1`, clear of the R-1 prev/next band; the SERP-visible tagline, tag row, heading, and description bytes are untouched; `SKELETON_STYLE` stays `<`/`>`-free with descendant selectors only; the `aria-label` keeps the arrow out of the accessible name; colors reuse the text-safe `--text-muted`/`--link` tokens. No `false`/`maybe-false`/`low` entries to record.

## Verification

**Commands:**
- `cd WiSaw.cdk && node --check lambda-fns/lambdas/injectMetaTagsLambdaFunction/skeleton.js && node scripts/publish-detail-template.js` -- expected: syntax OK, generated module rewritten.
- Re-cut `WiSaw.cdk/tests/fixtures/edge-detail-bodies.json` (BODY_CASES verbatim from the parity test); expected: 6 bodies carrying the back link.
- `cd WiSaw.cdk && ./node_modules/mocha/bin/mocha.js --exit --require @babel/register ./tests/detail-template-copy-once.js ./tests/edge-detail-skeleton.js --timeout 30000` -- expected: green, including the new back-control test and the SKELETON_STYLE constraint checks.
- `npx vitest run` -- expected: full client suite green (seam fixture mirrors the new frame shape).
- `npx eslint <changed client files>` + `npx vite build` -- expected: clean / success.

**Manual checks (if no CLI):**
- Direct-load `/photos/<id>` and a video: "← Back to gallery" sits under the media, above the title, on first paint; clicking returns to the feed; hover/focus underlines it.