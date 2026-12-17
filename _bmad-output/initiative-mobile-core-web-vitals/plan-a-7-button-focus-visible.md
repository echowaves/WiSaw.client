---
title: 'Visible keyboard focus on .button (audit A-7)'
type: feature
ticket: ''
created: '2026-12-17'
status: built
baseline_revision: 'client 10491a6'
route: oneshot
route_source: auto
risk: low
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
approval: 'user instruction "keep going with S-4 + A-7", 2026-12-17 — plans approved up front, no per-slice checkpoint'
context:
  - _bmad-output/initiative-mobile-core-web-vitals/ux-audit-photo-detail/ux-audit-photo-detail.md
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Audit A-7 (Low): prev/next are real keyboard-reachable links and the fetch-error retry will be a real button, but `.button` has `:hover`/`:active` and no `:focus-visible` rule — keyboard users get no visible focus indicator on the shared button.

**Approach:** Add a `.button:focus-visible` outline in the app's link colour (`var(--link)`, on-palette in both themes, measured-adjacent token already used for focusable text) with a small offset, and pin it in the contrast contract so it cannot be dropped quietly.

Success signal: tabbing to a detail button shows a visible outline in both themes; the contract test fails if the rule disappears.

</frozen-after-approval>

## Implementation Notes

Oneshot, client-only, one CSS rule + one contract pin. The existing `outline: none !important` in the sheet is scoped to `.form-control:focus`/`.form-select:focus` only — no clash. `:focus-visible` (not `:focus`) keeps mouse clicks clean. No contrast pair is added (an outline is not text; the contract's colour-pair machinery is untouched) — the pin asserts the rule's presence and its `--link` paint.

## Plan Change Log

## Review Triage Log

Quick review (inline, single lens, pinned baseline client `10491a6…`): **0 findings**. `:focus-visible` (not `:focus`) keeps mouse clicks indicator-free; `--link` is an on-palette token in both themes; the sheet's only `outline: none !important` is scoped to `.form-control`/`.form-select` and cannot reach `.button`; the new contract pin fails if the rule or its paint disappears. Suite 276/276, lint and build clean.

## Verification

**Commands:**
- `npx vitest run src/a11yContrast.contract.test.js` -- expected: new pin green.
- `npx vitest run` + `npx eslint <changed files>` + `npx vite build` -- expected: green / clean / success.

**Manual checks (if no CLI):**
- Tab to a prev/next button on a detail page: visible outline in light and dark themes.