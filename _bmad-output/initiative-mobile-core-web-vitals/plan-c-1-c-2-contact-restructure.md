---
title: 'Contact delivers its promised categories; heading order fixed (audit C-2 + C-1)'
type: feature
ticket: ''
created: '2026-12-17'
status: built
baseline_revision: 'client 7addac5'
route: oneshot
route_source: auto
risk: low
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
approval: 'owner ruling "grow the page to deliver the promised specifics" + option (a), 2026-12-17 — plan approved up front, no checkpoint'
context:
  - _bmad-output/initiative-mobile-core-web-vitals/ux-audit-site-surfaces/ux-audit-site-surfaces.md
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Audit C-2 (Medium): the Contact page's meta description promises *"report a photo or video, request removal, ask about licensing, or send product feedback"*, but the page itself offered only a generic "submit a question" and "submit a request" (both → `echowaves.com/support`) plus social links — none of the promised specifics. Audit C-1 (Medium, same surface): the heading outline jumped `h1 → h3`, skipping `h2` (axe heading-order / WCAG 1.3.1), uncaught by any test.

**Approach:** Owner ruling: **grow the page** — option (a), all four categories route to the one support destination that exists. Restructure `Contact.js` around the four promised categories as explicit, labeled links (`SUPPORT_URL` as the single source), with `h2` section headings under the `h1` (fixing C-1), and keep the social-media section. The vague "submit a question"/"submit a request" links go away.

Success signal: the Contact page names and offers report / removal / licensing / feedback as distinct labeled actions; the heading outline no longer skips a level; existing landmark + SEO-head tests still pass; a new test pins both the outline and the four categories.

</frozen-after-approval>

## Implementation Notes

Oneshot, client-only, risk `low` — a static page's content restructure; no data, no shared layout, no contract coupling (the contrast contract does not read `Contact.js`). Design decisions at planning: (1) **`SUPPORT_URL` constant + a shared `EXTERNAL` link-props object** — the four categories and the three social links all carry `target='_blank' rel='noopener noreferrer'`, so the destination and the security attrs live in one place instead of seven copies; (2) **`h2` sections, `h3` gone** — `h1 → h2 → h2` is the clean outline; (3) **the redundant per-`<p>` `textAlign:'left'` is dropped** — `<main>` already sets it once (the clean pattern the audit credited Contact with), so children inherit; a visual no-op that also pays down a little of the X-3 inline drift; (4) **the stale `React` default import is removed** — the project uses the automatic JSX runtime (Home/FeedGrid drop it and disable `react/react-in-jsx-scope`), and the unused import was a pre-existing lint warning; aligning it leaves the file clean; (5) **technical support is not re-added as a fifth item** — it is not in the SEO promise, and the support form every category routes to handles it; the general intro still invites "questions … or concerns"; (6) **C-3 and C-4 fall out as side effects** — the four labels are descriptive (not vague "question"/"request"), and every link now sits under an `h2` (no orphaned pre-heading link). C-5 (new-tab links not announced to screen readers) is deliberately left for the craft sweep — it is Low and pre-existing.

## Plan Change Log

## Review Triage Log

Quick review (inline, single lens, pinned baseline client `7addac5…`): **0 findings**. The heading outline is `h1 → h2 → h2` (no skip), pinned by the new test; the four promised categories are each an explicit labeled link to `SUPPORT_URL`, pinned by the same test. `<main className='container'>` + `<Footer />` are unchanged, so the landmark test (one main, footer outside) and the SEO-head contract still pass — confirmed by the full suite (285/285). Dropping the per-`<p>` alignment is a visual no-op (inherited from `<main>`); removing the unused `React` import matches the Home/FeedGrid convention and clears a pre-existing warning. The links paint with the global anchor colour (`var(--link)`), already measured AA. Lint and build clean.

## Verification

**Commands:**
- `npx vitest run src/a11yLandmarks.test.js` -- expected: the new C-1/C-2 test green (outline unbroken + four categories offered); the existing Contact landmark test still passes.
- `npx vitest run` + `npx eslint <changed files>` + `npx vite build` -- expected: 285/285 / clean / success.

**Manual checks (if no CLI):**
- `/contact`: four labeled options (report / removal / licensing / feedback) each open the support form; social links below; heading outline reads Contact Us → How can we help? → Social media.