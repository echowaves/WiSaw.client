---
title: 'Home lede demoted from heading to paragraph (audit H-4)'
type: feature
ticket: ''
created: '2026-12-17'
status: built
baseline_revision: 'client 70c639f'
route: oneshot
route_source: auto
risk: low
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
approval: 'owner directive "implement them all", 2026-12-17 — plan approved up front, no checkpoint'
context:
  - _bmad-output/initiative-mobile-core-web-vitals/ux-audit-site-surfaces/ux-audit-site-surfaces.md
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Audit H-4 (Medium, †pinned): Home's four-sentence introduction was an `<h2>` — a section title where the page has a lede. Screen readers announced it as a heading; the outline implied a section that does not exist. The element is mirrored in the static first frame (`index.html`'s `.ff-lede`), and `lcpBootstrap.template.test.js` pins the frame's scale/weight against Home's inline styles, so the fix had to move both copies and keep every pin honest.

**Approach:** Demote the lede to a `<p>` in `Home.js` and in the first frame together, keeping the inline styles byte-identical (the paint does not change — the frame's `.ff-lede` class already owns margin, weight and colour explicitly). Update the two stale comments that describe the frame's tag row, and pin the demotion with a new landmark test: Home owns exactly one `h1`, no other headings, and the lede copy stays on the page as crawlable text.

Success signal: Home's outline is a single `h1`; the lede reads as a paragraph to assistive tech and to crawlers; the first frame and the hydrated page hand off identically; all LCP/first-frame pins pass unchanged.

</frozen-after-approval>

## Implementation Notes

Oneshot, client-only, risk `low`. Design decisions at planning: (1) **the inline styles stay** — `fontWeight: '400'` is redundant on a `<p>` but the LCP pin reads it from Home's source (`lcpBootstrap.template.test.js` requires `fontWeight: '400'` and forbids a weight next to the title clamp); keeping it is self-documenting ("this lede is deliberately 400, not the heading weight") and keeps every existing assertion passing untouched; (2) **the frame tag moves with it** — `.ff-lede` sets `margin: 0 0 2rem`, `font-weight: 400` and both colours explicitly, so `h2`→`p` changes nothing geometrically; the dark-mode block only overrides colour; (3) **the critical block already handles `p`** — its `#root > main > h1, … > p, …` rule list (pinned at `a11yLandmarks.test.js`) needs no change; (4) **comments are part of the fix** — the frame's tag-row inventory and the LCP test's weight rationale both said "h2"; stale comments in a contract file are how the next reader gets misled; (5) **the new pin is behavioural** — `querySelectorAll` counts, not source matching, so it cannot be satisfied by a comment or a renamed variable.

## Plan Change Log

## Review Triage Log

Quick review (inline, single lens, pinned baseline client `70c639f…`): **0 findings**. The demotion is a visual no-op on both the hydrated page (inline styles unchanged; Bootstrap reboot gives `p` no weight of its own, and the inline 400 stands) and the first frame (class-owned geometry). The LCP pins pass unchanged — they read the clamp values and `fontWeight: '400'`, all still present; the frame/heading structure tests are class-based and tag-agnostic. The new H-4 test pins one-h1/no-other-headings plus the surviving lede copy; the X-5 sweep added in the search slice independently confirms Home's outline starts at `h1`. Suite 294/294, lint clean (pre-existing warning only), build clean.

## Verification

**Commands:**
- `npx vitest run src/a11yLandmarks.test.js src/lcpBootstrap.template.test.js src/seo.template.test.js` -- expected: the new H-4 test green; first-frame, injector and LCP pins unchanged.
- `npx vitest run` + `npx eslint <changed files>` + `npx vite build` -- expected: 294/294 / clean / success.

**Manual checks (if no CLI):**
- `/` with a screen reader or the accessibility outline: one heading ("Unaltered Photos and Videos…"), the four-sentence lede announced as body text. View source: the first frame's lede is a `<p class="ff-lede">`.