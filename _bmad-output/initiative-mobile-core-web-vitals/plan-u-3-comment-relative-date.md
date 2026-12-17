---
title: 'Photo detail: relative date under each comment (audit U-3, web scope)'
type: feature
ticket: ''
created: '2026-12-17'
status: built
baseline_revision: 'client 12ccc1f7276e7cd3b766dffdfe54c5c0054901f1 / backend unchanged (createdAt already returned)'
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

**Problem:** Audit U-3 (Medium): comments show text only — a reader can't tell *when* a comment was posted. The audit paired this with "author," but the human has decided **author is mobile-app-only by design, not a web feature** — so there is no author to add, no privacy decision, and nothing to defer. The web slice is the remaining half: a relative date.

**Approach:** Select `createdAt` on comments in the `getPhotoAllCurr` query (the resolver already returns it via `SELECT *`; the schema already exposes `Comment.createdAt`), and render a small muted "time ago" line under each comment via a new deterministic `relativeTime` util. Author stays out of scope by design.

Success signal: every comment with a valid `createdAt` shows a relative date ("2 hours ago"); comments without one render no date line; nothing else on the page changes; all contracts green.

</frozen-after-approval>

## Implementation Notes

Oneshot: ~6 files, bounded, client-only (no backend change — `createdAt` is already returned and exposed). Two design decisions made at planning: (1) **hand-roll the formatter** rather than `Intl.RelativeTimeFormat` — the app is English-only and hand-rolling keeps the output deterministic and trivially unit-testable across ICU versions, avoiding brittle "1 min ago" vs "1 minute ago" assertions; (2) **render nothing for a missing/unparseable `createdAt`** (the util returns `''`), so existing test mocks without `createdAt` degrade gracefully and no "Invalid Date" ever paints. The date color reuses the text-safe `--text-muted` token (AA in both themes on the raised panel) and is added to the contrast contract as a measured pair. No new CLS risk: the date mounts with its comment inside the `belowSlotIsFinal`-gated block.

**As built:** `src/utils/relativeTime.js` (deterministic formatter) + its unit tests; `getPhotoAllCurr` now selects `createdAt` on comments; `BelowMediaContent` computes `relativeTime(comment.createdAt)` once per comment and renders a `.comment-date` line only when non-empty; `.comment-date` is styled with `--text-muted` and added to the contrast contract as a measured pair; one wiring test in the CLS suite proves a dated comment renders a date and an undated one renders none. Client-only — no backend, template, or SEO/parity bytes touched. Verification: full suite **267 passing / 21 files** (+6 tests, +1 file), eslint clean (after an `eol-last` auto-fix on the two new files), `vite build` succeeds.

## Plan Change Log

## Review Triage Log

Quick review (inline, single lens, pinned baseline client `12ccc1f7…`): **0 findings** — nothing to classify, patch, or defer. Checked the diff against the Intent: the formatter is deterministic and handles missing/invalid/future dates (renders nothing or "just now", never "Invalid Date"); `createdAt` is added only to the current-record query (prev/next untouched); the date line is conditional, so undated comments and existing mocks degrade gracefully; `--text-muted` is a text-safe token now measured in the contrast contract (green in both themes); the date mounts inside the `belowSlotIsFinal`-gated block, so no new CLS; no backend, template, or SEO bytes touched. The "12 months ago" band (days 360–364, just under a year) is a harmless cosmetic edge, not a defect — left as-is. No `false`/`maybe-false`/`low` entries.

## Verification

**Commands:**
- `npx vitest run src/utils/relativeTime.test.js` -- expected: formatter unit tests green (just now / minutes / hours / days / weeks / months / years, singular+plural, invalid+future → 'just now' or '').
- `npx vitest run` -- expected: full client suite green, including the comment-date render assertion and the contrast contract with the new `.comment-date` pair.
- `npx eslint <changed files>` + `npx vite build` -- expected: clean / success.

**Manual checks (if no CLI):**
- Direct-load `/photos/<id>` with comments: each comment shows a muted "… ago" line under it; a comment with no date shows none; colors pass in light and dark.