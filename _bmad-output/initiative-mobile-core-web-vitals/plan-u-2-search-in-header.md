---
title: 'Search in the site header (audit U-2)'
type: feature
ticket: ''
created: '2026-12-17'
status: built
baseline_revision: 'client d632d2b'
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

**Problem:** Audit U-2 (High): no search from the detail chrome — the site nav is only About/Contact/Terms, so a visitor who likes a photo can't pivot to search without first returning home. (U-1 shipped the back-to-gallery control; this is its search half.)

**Approach:** Add a "Search" item to the header nav (first position — discovery before informational pages), linking to `/search`, the existing search page whose form accepts any term. Desktop and mobile menu both get it for free from the existing nav styling.

Success signal: from any page including a photo detail, "Search" is one click away in the header; the link reaches the working search page; no edge/frame bytes change.

</frozen-after-approval>

## Implementation Notes

Oneshot, client-only. Design decision at planning: a nav **link** to `/search` rather than a search **field** in the header — the field would duplicate the search page's form, need new Header.css styling, mobile-menu fit and a11y work, for the same one-click outcome; the link is the bounded slice. The header is React-portaled into the frame's header slot, so it is not part of the edge-served bytes — no skeleton, fixture, or deploy impact. The `/search` route already exists and renders a working form (verified during S-3).

## Plan Change Log

## Review Triage Log

Quick review (inline, single lens, pinned baseline client `d632d2b…`): **0 findings**. The nav item copies the existing items' pattern exactly (isActive class, menu-close onClick), targets the already-working `/search` route, adds no CSS (existing nav rules style it on desktop and in the mobile menu), and touches no edge/frame bytes — the header is React-portaled, not served. The contrast contract is unaffected (no colour declarations added).

## Verification

**Commands:**
- `npx vitest run src/containers/Header.test.js` -- expected: new test green — Search link present on a detail page path, correct href.
- `npx vitest run` -- expected: full client suite green.
- `npx eslint <changed files>` + `npx vite build` -- expected: clean / success.

**Manual checks (if no CLI):**
- On a photo page at desktop and mobile widths: "Search" appears in the header nav / hamburger menu and lands on the search form.