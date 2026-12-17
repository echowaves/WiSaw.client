---
title: 'Detail frame: pin title/description typography to the app scale; de-emoji panel headings (audit C-1)'
type: feature
ticket: ''
created: '2026-12-17'
status: built
baseline_revision: 'client 34cee0e / backend 969e344'
route: oneshot
route_source: auto
risk: medium
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - _bmad-output/initiative-mobile-core-web-vitals/ux-audit-photo-detail/ux-audit-photo-detail.md
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Audit C-1 (Low): the detail frame's `<h1>` and description paragraph carry no typography of their own, so the edge's first paint uses UA defaults (bold 2em, UA margins, black text — unreadable on a dark page) until the async app sheet lands and snaps them to Bootstrap's reboot scale; and the client's two recognition panel headings lead with decorative emoji (📝 / ⚠️) that screen readers announce.

**Approach:** Pin the frame's title/description typography in `SKELETON_STYLE` with values that mirror Bootstrap 5.3.8's reboot scale exactly, using the existing `var()`-with-light-fallback token contract, so both paints show the app's type scale from the first byte. Wrap the two emoji in `aria-hidden` spans so the headings' accessible names are plain text while the visuals stay.

Success signal: the frame's h1/description paint at the app scale in both paints (no snap when the async sheet lands, readable text in dark mode); the panel headings' accessible names carry no emoji; SERP copy bytes untouched; backend parity + client suites green.

</frozen-after-approval>

## Implementation Notes

Oneshot, cross-repo frame change on the established path: edit `WiSaw.cdk` `skeleton.js` → backend contract tests → `node scripts/publish-detail-template.js` → re-cut `tests/fixtures/edge-detail-bodies.json` → client suite. Never hand-edit the client's generated module.

Design decisions made at planning: (1) **values mirror Bootstrap 5.3.8 exactly** — `h1 { margin:0 0 .5rem; font-weight:500; line-height:1.2; font-size:calc(1.375rem + 1.5vw) }` plus `@media (min-width:1200px) { font-size:2.5rem }`, and `.wsk-desc { margin:0 0 1rem; line-height:1.5 }`, both colored `var(--text-primary,#111827)` — so the post-sheet look does not change at all; the frame simply arrives with it instead of waiting, and the latent CLS where the async sheet re-scaled the heading disappears. `.wsk-main h1` (0,1,1) outranks Bootstrap's `h1` (0,0,1) in both hosts, so the pinned scale wins before and after the sheet — no snap, ever. (2) **The description paragraph gets a frame-owned class** (`wsk-desc`): the tag row is also a `<p>` inside `.wsk-main`, and the style block is descendant-selectors-only, so nothing else can target the description alone. Markup bytes gain one attribute; text bytes are untouched (the SERP-copy parity test is the guard). (3) **Emoji stay, aria-hidden** — the audit's "keep any icon aria-hidden" path: `<span aria-hidden="true">📝 </span>` before the heading text keeps each panel's visual identity while the accessible name becomes "Recognized Text" / "Content Moderation". The contrast contract's `inlineColor` helper anchors on the heading text with the color declaration within 900 chars before it — that window survives the restructure, so the contract stays green unmodified. (4) The tagline nav is untouched (human decision: leave it).

Risk `medium`: this changes first-paint bytes (the style block plus one class attribute) on every detail page and needs an edge redeploy to take effect; the text/SERP bytes do not change, fixture re-cut + backend parity tests + client suite guard the change.

## Plan Change Log

## Review Triage Log

Quick review (inline, single lens, pinned baselines client `34cee0e…` / backend `969e344…`): **0 findings**. Checked both diffs against the Intent: the served bytes change only in the intended ways — the three new style rules and the `wsk-desc` class attribute — while every SERP-visible byte (h1 text, description text, tag links, tagline nav, both JSON-LD graphs) is identical to the prior fixtures; the re-cut golden bodies match the new authored bytes (parity test green); the Bootstrap values were verified against `node_modules/bootstrap/dist/css/bootstrap.css` before pinning (heading reboot `margin:0/.5rem/500/1.2`, `calc(1.375rem + 1.5vw)` + `2.5rem` at 1200px, `p` margins, body line-height 1.5); the style block stays under the 2048-char cap and free of angle brackets; the emoji spans keep the contrast contract's `inlineColor` anchor window intact (green unmodified). No `false`/`maybe-false`/`low` entries.

**As built:** backend 60 passing (incl. the new C-1 type-scale pin; the SERP-copy pin updated to carry the presentational class with the rationale in-comment); client module republished via `scripts/publish-detail-template.js`; client suite 269/269, eslint clean, `vite build` OK. The edge needs a redeploy for the new frame to reach browsers; until then the client paints the new frame on prev/next and local renders, and an older edge's frame stays adoptable (the class and style rules are additive).

## Verification

**Commands:**
- `npx mocha --exit --require @babel/register tests/edge-detail-skeleton.js tests/detail-template-copy-once.js` (in WiSaw.cdk) -- expected: frame contracts + byte parity green after the re-cut (full `npm test` carries 5 known pre-existing `getSeasonBoundaries` timezone failures; run the two frame-relevant files).
- `node scripts/publish-detail-template.js` (in WiSaw.cdk) -- expected: client `src/utils/detailTemplate.generated.js` refreshed from the edited skeleton.
- `npx vitest run` (in WiSaw.client) -- expected: full client suite green, including the contrast contract with the restructured headings.
- `npx eslint <changed files>` + `npx vite build` -- expected: clean / success.

**Manual checks (if no CLI):**
- Direct-load a detail page with JS disabled: title/description at the app scale, readable on a dark-mode page; screen reader on a labeled photo announces "Recognized Text" without the emoji.