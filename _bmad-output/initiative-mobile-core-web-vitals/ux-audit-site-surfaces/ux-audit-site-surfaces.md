---
title: "Home, Search & Static Pages — UX Audit"
template: ux-audit
status: draft
created: "2026-12-17"
updated: "2026-12-17"
sources:
  - src/containers/Home.js
  - src/containers/FeedGrid.js
  - src/containers/SearchComponent.js
  - src/containers/About.js
  - src/containers/Contact.js
  - src/containers/Terms.js
  - src/containers/RouteSeo.js
  - src/utils/staticSeo.generated.js
  - src/utils/imageUtils.js
  - src/containers/PhotosComponent.css
  - src/App.js
  - src/App.css
  - src/index.css
  - index.html
  - src/a11yContrast.contract.test.js
  - src/a11yLandmarks.test.js
  - src/feedLayoutParity.contract.test.js
---

# Home, Search & Static Pages — UX Audit

## Table of Contents

- [Executive scorecard](#executive-scorecard)
- [Audit scope and baseline](#audit-scope-and-baseline)
- [Home](#home-)
- [Search](#search-)
- [About](#about-)
- [Contact](#contact-)
- [Terms](#terms-)
- [Cross-cutting](#cross-cutting)
- [Remediation backlog](#remediation-backlog)
- [Open questions](#open-questions)

## Executive scorecard

**Verdict.** These five surfaces share the detail page's strong foundations — semantic text tokens, a measured contrast contract, single-`main` landmarks, exact edge/app SEO parity — but they were built as an afterthought to the feed, and it shows: the homepage has no footer and no error/empty feedback, `/search` has no `h1` until you type, the static pages fight the global centering element-by-element, and one Terms sentence points at a Privacy Policy that does not exist. It is **improvable, not broken**: every fix is bounded and none threatens the feed's layout-parity or the detail page's LCP/CLS contracts.

| Surface | Score | One-line reason |
|---|---|---|
| Home | **Friction** | No footer, no loading/error/empty feedback on the primary surface; body copy as `h2` |
| Search | **Adequate** | Good empty/loading states, but no `h1` without a term and errors dressed as "Nothing found" |
| About | **Adequate** | Clean outline, but 12 inline `textAlign` overrides and a full-reload internal link |
| Contact | **Friction** | Heading order skips `h2`; page content doesn't match its own SEO promise |
| Terms | **Adequate** | Clean outline, but a dangling Privacy Policy reference and 21 inline overrides |
| **Overall** | **Friction** | Solid shared foundation, fixable friction concentrated in feedback states and static-page craft |

**Top three high-impact items.**
1. **Home gives no feedback on failure or emptiness** — a query failure or zero results leaves the primary surface permanently blank, with no message and no retry.
2. **The homepage is the only surface with no footer** — missing the `contentinfo` landmark, app-promotion band, and secondary About/Contact/Terms nav that every other page carries.
3. **`/search` has no `h1` until a term is typed, and network errors render as "Nothing found"** — the heading outline starts at `h2`, and a connectivity failure tells the user to "adjust your search terms."

**First remediation slice to build:** *Home feedback states* (loading / error / empty) — highest user impact on the primary surface, bounded to `Home.js` + `FeedGrid.js`, and it must update the two tests that currently pin the silent-blank behavior as intended.

## Audit scope and baseline

**Surfaces inspected (all verified in code, file:line evidence below; no screenshots taken).**

| Surface | Route | File | Role |
|---|---|---|---|
| Home | `/` | `src/containers/Home.js` + `FeedGrid.js` | Gallery feed, search entry, JSON-LD |
| Search | `/search`, `/search/:term` | `src/containers/SearchComponent.js` + `FeedGrid.js` | Term search, paged results |
| About | `/about` | `src/containers/About.js` | Static copy |
| Contact | `/contact` | `src/containers/Contact.js` | Static support links |
| Terms | `/terms` | `src/containers/Terms.js` | Static legal copy |

**Governing contract baseline.** Same as the detail audit: no `DESIGN.md`/`EXPERIENCE.md`/`BRAND.md`; the de-facto baseline is the token set in `src/index.css`, the contrast contract `src/a11yContrast.contract.test.js`, and the layout-parity contract `src/feedLayoutParity.contract.test.js`. Findings are scored against the code's own stated intent (semantic tokens, AA contrast, single `main`, exact edge/app SEO parity) rather than an external spec.

**Product decisions carried over from the detail audit (2026-12-17).** The web is **view-only** (no comment authoring) and **anonymous by design** (no identifying who took a photo or posted a comment; identity is revealed p2p on mobile only). These surfaces already honour both — `lastComment` is surfaced as caption text without author identity, and there is no authoring UI anywhere — so no finding below proposes reversing them.

**Prior related work:** the photo-detail audit (`ux-audit-photo-detail/`) owns the detail surface and the LCP/CLS contracts this audit must not regress.

## Home (`/`)

**Score: Friction.** The feed itself is solid (masonry, alt text, video badges, JSON-LD), but the page around it has no feedback states and no footer.

| ID | Sev | Finding | Evidence | Why it hurts |
|---|---|---|---|---|
| H-1 | High | **No feedback on failure or empty** — a `feedRecent` failure logs to console and never sets state; zero photos renders nothing. The content area is permanently blank with no message, no retry | `Home.js:94-101` (catch), `FeedGrid.js:157` (`photos.length > 0 &&` gate); pinned as intended by `feedLayoutParity.contract.test.js:362-377`, `a11yLandmarks.test.js:315-322` | The primary surface gives zero feedback; a visitor can't tell "loading", "broken", or "empty" |
| H-2 | Medium | **No footer** — Home is the only surface that never imports/renders `Footer` (contrast: Search `:266`, About `:58`, Contact `:43`, Terms `:97`, NoMatch `:48`, detail `PhotosComponent.js:1273`) | `Home.js` imports end at `:28`, no Footer | Missing `contentinfo` landmark, app-promotion band, and secondary nav on the homepage |
| H-3 | Medium | **No initial loading indicator** — Search shows a spinner while loading; Home shows nothing until the first page resolves | `FeedGrid.js:157` gate; contrast `SearchComponent.js:271-275` | Blank area during first paint reads as "broken", not "loading" |
| H-4 | Medium | **Body copy rendered as `h2`** — a four-sentence lede paragraph is an `<h2>` (mirrored by `.ff-lede` h2 in the first frame); announced as a heading by screen readers | `Home.js:218-229`; `index.html:694`; pinned by `lcpBootstrap.template.test.js:366-391` | Heading-semantics misuse; the lede is not a section |
| H-5 | Low/Med | **Hardcoded accent spinner** — `color='#7c8cf8'` is the literal `--accent` value, escaping the contract's `var(--accent…)` scan; ≈2.8:1 on the light `--bg`, below the 3:1 WCAG 1.4.11 non-text minimum | `FeedGrid.js:32`; `index.css:7`; `a11yContrast.contract.test.js:348-357` (scan misses literals) | Non-text contrast fails in light theme; the guard can't see hardcoded hex |
| H-6 | Low | **Card caption duplicates alt text** — `lastComment` is both the img `alt` and visible caption inside the same `<Link>`, so it's announced twice; truncates at 150 chars with no ellipsis | `FeedGrid.js:111,151-152` (alt), `:124-128` (caption) | Screen readers hear the comment twice; truncated caption looks broken |
| H-7 | Low | **Invalid input type** — `type='input'` is not a valid HTML type (browsers coerce to text) | `Home.js:132`; duplicated in `SearchComponent.js:144` | Relies on browser coercion; sloppy markup |
| H-8 | Low | **Search-row duplication** — `Home.js:118-148` and `SearchComponent.js:130-160` are near-identical copies; the parity test pins card markup but not the form | `Home.js:118-148`, `SearchComponent.js:130-160` | The two can drift silently |

**What works.** Single `<main>` (`FeedGrid.js:136`); card images carry alt; video badge is `role='img'` with a label; three JSON-LD blocks; masonry reflows on resize/orientation; exact edge/app SEO parity via `RouteSeo`.

## Search (`/search`, `/search/:term`)

**Score: Adequate.** Explicit loading and two distinct empty states are a real step up from Home, but the heading outline and the error path undercut it.

| ID | Sev | Finding | Evidence | Why it hurts |
|---|---|---|---|---|
| S-1 | Medium | **No `h1` without a term** — the only `h1` is gated on `searchString`; the no-term state opens at `h2`, so `/search` has no level-one heading | `SearchComponent.js:235` (`searchString &&` h1), `:249-251` (no-term h2); untested (`a11yLandmarks` checks heading order only on the detail route, `:324-350`) | axe "page must have a level-one heading"; outline starts at h2 |
| S-2 | Medium | **Network errors shown as "Nothing found"** — `handleSearchFailure` sets `photos=[]`, rendering the zero-results empty state for a connectivity failure | `SearchComponent.js:70-82`, `:215-218`; pinned by `feedLayoutParity.contract.test.js:362-377` | Tells the user to "adjust your search terms" when the real problem is the connection |
| S-3 | Low | **"Nothing found" flash between terms** — navigating `/search/a` → `/search/b` can commit one render with stale `photos=[]`/`requestComplete=true` before the second effect resets it | `SearchComponent.js:162-197` (two effects) | Timing-dependent empty-state flash |
| S-4 | Low | **Loading state has no footer and no heading** — bare spinner `<main>`; Footer appears only after load | `SearchComponent.js:271-275` | Transient, but the chrome pops in late |
| S-5 | Low | **Search term sent to GA** — raw user queries go to analytics | `SearchComponent.js:188-191` | Privacy consideration |
| S-6 | Low | **"Nothing found" offers no recovery** — no link to browse the gallery or popular searches; the search box above is the only affordance | `SearchComponent.js:257-262` | Mild dead end |

**What works.** Distinct empty states (no term vs zero results); explicit loading spinner; per-term `scrollKey` reset; term-aware SEO title/description/canonical; single `<main>` in both branches.

## About (`/about`)

**Score: Adequate.** A clean heading outline and correct SEO, but the page fights the global centering element-by-element and leaks a full-reload link.

| ID | Sev | Finding | Evidence | Why it hurts |
|---|---|---|---|---|
| A-1 | Low/Med | **Internal link causes full reload** — `<a href='/contact'>` instead of react-router `<Link>` | `About.js:55` | Full document reload instead of client-side nav |
| A-2 | Low | **Per-element `textAlign` instead of on `<main>`** — 11 redundant `textAlign:'left'` overrides because `<main>` doesn't set it; Contact does it once on `<main>` | `About.js:14,17,18,25,27,35,36,37,48,49,54,55`; contrast `Contact.js:14` | Fragile: any new element without the inline style renders centered |
| A-3 | Low | **Empty `<p />`** — a blank paragraph (leftover spacer) after the "What Makes Us Different" heading | `About.js:36` | Dead markup |
| A-4 | Low | **Lazy Footer without a local Suspense boundary** — `<Footer/>` suspends to App's single boundary; on a cold `/about` visit the full-page "Loading…" fallback (Header included) persists until the separate Footer chunk resolves | `About.js:5,58`; `App.js:308` | Sequential chunk round-trip before content appears (verify in browser) |

**What works.** Single `<main className='container'>`; clean outline h1 → h2 (×4); GA pageview; exact SEO parity.

## Contact (`/contact`)

**Score: Friction.** Correct landmarks, but a heading-order violation and a content/SEO mismatch.

| ID | Sev | Finding | Evidence | Why it hurts |
|---|---|---|---|---|
| C-1 | Medium | **Heading level skip h1 → h3** — two `<h3>` directly under the `h1`, no intervening `h2` | `Contact.js:17` (h1), `:25` (h3), `:39` (h3); no test covers it | axe `heading-order` / WCAG 1.3.1 |
| C-2 | Medium | **Content doesn't match its meta description** — the SEO description promises photo reporting, removal requests, licensing, and product feedback, but the page offers two generic "submit a question/request" links plus social links; no form, no email, none of the promised specifics | `staticSeo.generated.js:34`; `Contact.js:23,40` (links), `:27-37` (social) | Trust + SEO mismatch: the promise isn't kept on the page |
| C-3 | Low | **Two different link texts to the same URL** — "submit a question" and "submit a request" both point to `echowaves.com/support`; lowercase, non-descriptive, duplicated | `Contact.js:23,40` | Confusing, redundant destination |
| C-4 | Low | **Orphaned link before any heading** — "submit a question" sits in a `<p>` before the first `h3`, with no heading introducing it | `Contact.js:23` | No structural context for the link |
| C-5 | Low | **New-tab links not announced** — `target='_blank'` with no visually-hidden "(opens in a new tab)" cue | `Contact.js:23,29,32,35,40` | Screen-reader users aren't warned |

**What works.** Single `<main className='container'>` with `textAlign:'left'` set once (the clean pattern About/Terms should copy); external links carry `rel='noopener noreferrer'`; GA pageview; exact SEO parity.

## Terms (`/terms`)

**Score: Adequate.** A clean numbered outline, but a dangling legal reference and the most inline-style sprawl of any surface.

| ID | Sev | Finding | Evidence | Why it hurts |
|---|---|---|---|---|
| T-1 | Medium | **Dangling Privacy Policy reference** — users agree to "our Privacy Policy", but there is no `/privacy` route and no privacy page anywhere; the Footer also labels the link "Terms & Privacy" pointing at `/terms`, which contains no privacy content | `Terms.js:26`; no `/privacy` in `App.js:320-352`; `Footer.js:85` | Compliance/trust issue: the agreement references a document that doesn't exist |
| T-2 | Low | **US-only date format** — "Last Updated: 10-31-2026" (MM-DD-YYYY), ambiguous internationally; plain text, not a `<time>` element | `Terms.js:20` | International ambiguity; no machine-readable date |
| T-3 | Low | **21 inline `textAlign` overrides** — same fragile per-element pattern as About; `<main>` doesn't set alignment | `Terms.js:14,17,18,22,24,…,92` | Fragile; most inline sprawl of any surface |
| T-4 | Low | **Lazy Footer without local Suspense** — same cold-load "Loading…" extension as About | `Terms.js:5,97` | Sequential chunk round-trip (verify in browser) |

**What works.** Single `<main className='container'>`; clean outline h1 → numbered h2 (×8); GA pageview; exact SEO parity.

## Cross-cutting

| ID | Sev | Finding | Evidence |
|---|---|---|---|
| X-1 | Low/Med | **Two different responsive systems** — feed pages reflow on JS breakpoints (1100/700/500) with a 1120px/90% container; static pages reflow on Bootstrap `.container` breakpoints (540/720/960/1140). Content width and reflow points differ between `/` + `/search` and `/about` + `/contact` + `/terms` | `imageUtils.js:10`; `FeedGrid.js:146-147`; Bootstrap `.container` |
| X-2 | Low | **Type-scale inconsistency** — Home/Search `h1` use inline `clamp(1.75rem,4vw,2.5rem)`; static-page `h1`/`h2` use Bootstrap reboot defaults; lede/empty-state `h2`s differ again | `Home.js:210`, `SearchComponent.js:237` vs About/Terms defaults |
| X-3 | Low | **Alignment language split** — feed intro copy is centered (inherits `.App{text-align:center}`); static pages are left-aligned via inline overrides; Contact does it cleanly on `<main>`, About/Terms repeat per element | `App.css:6`; `Contact.js:14` vs `About.js`/`Terms.js` |
| X-4 | Low (test gap) | **Contrast-contract blind spot** — the decorative-accent scan reads `index.css, PhotosComponent.css, Header.css, Footer.css, PhotosComponent.js, App.js, About.js, NoMatch.js` but **not** `Home.js, SearchComponent.js, FeedGrid.js, Contact.js, Terms.js`, so a hardcoded accent color in those (like the `#7c8cf8` spinner) slips past the guard | `a11yContrast.contract.test.js:350` |
| X-5 | Low (test gap) | **No heading-order tests for these five surfaces** — `a11yLandmarks` checks heading order only on the detail route, so Contact's h1→h3 skip and Search's missing h1 are untested | `a11yLandmarks.test.js:324-350` |
| X-6 | Low | **Convention compliance (positive)** — all five use semantic text tokens, are view-only and anonymous (honouring the 2026-12-17 product decisions), pin exact dependency versions, and no function approaches complexity 8. Note the complexity cap is a CLAUDE.md convention but is **not** enforced by `eslint.config.mjs` (no `complexity` rule) | `package.json`; the five containers |

## Remediation backlog

Sequenced by user impact; each slice is bounded and testable. None require touching the feed's layout-parity or the detail page's LCP/CLS contracts. Items marked † are currently **pinned as intended by a test** — the slice must update that test deliberately, not regress it.

**Build status (2026-12-17): backlog cleared.** H-1 + H-3 built — see `plan-h-1-home-feed-feedback.md`. C-1 + C-2 built — see `plan-c-1-c-2-contact-restructure.md`. S-1 + S-2 + H-8 + X-5 (+ GA-term and `type='input'` craft fixes) built — see `plan-s-1-s-2-search-surfaces.md`. H-4 built — see `plan-h-4-home-lede.md`. A-1 + C-5 + X-3 (bounded) + craft sweep (About empty `<p>`, new-tab cues, Terms date) + X-4 built — see `plan-static-pages-x4.md`. H-2 (footer-on-Home) and T-1 (Privacy Policy) are **won't-fix** per the product decisions below. **Flagged for an owner call, not built:** X-1 (two responsive systems) and X-2 (type scale) re-cut pinned contracts (feed layout-parity, first-frame geometry) for Low-severity cosmetic gain; H-5 (the spinner colour is a JSX prop, invisible to the `var()` scan — needs a ≥3:1 colour decision); H-6 (caption/alt needs a card-announcement decision in the parity-pinned FeedGrid). Footer's five external links predate this audit's scope and could adopt the same `ExternalLink` cue pattern if the owner wants chrome covered too.

| # | Sev | Slice | Target files | Fix | Verification check |
|---|---|---|---|---|---|
| H-1† | High | **Home feedback states** | `Home.js`, `FeedGrid.js` | Distinguish loading / error / empty; show a message + retry on failure, a prompt on empty | Failure and zero-results show feedback, not blank; update `feedLayoutParity` + `a11yLandmarks` pins |
| H-2 | Medium | **Add the footer to Home** | `Home.js` | Import/render `Footer` as a sibling after `<main>`, matching the other surfaces | Home has a `contentinfo` landmark; layout-parity unaffected |
| H-3 | Medium | **Home loading indicator** | `Home.js`/`FeedGrid.js` | Show the same spinner Search uses while the first page loads | First paint shows "loading", not blank |
| S-1 | Medium | **`h1` on `/search`** | `SearchComponent.js` | Give the no-term state an `h1` (or promote the prompt) so every search render has a level-one heading | axe heading-order passes on `/search` with and without a term |
| S-2† | Medium | **Search error ≠ empty** | `SearchComponent.js` | Route query failure to a distinct error state, not "Nothing found" | A connectivity failure shows an error, not "adjust your terms"; update the parity pin |
| C-1 | Medium | **Contact heading order** | `Contact.js` | Insert `h2`s (or demote the `h3`s) so the outline doesn't skip | axe heading-order passes |
| C-2 | Medium | **Contact content matches its promise** | `Contact.js` (+ `staticSeo.generated.js` via backend) | Either surface the promised specifics (reporting/removal/licensing/feedback) or narrow the meta description | The page delivers what its description promises |
| T-1 | Medium | **Resolve the Privacy Policy reference** | `Terms.js` (+ Footer label) | Add a privacy page/route, or reword the agreement and Footer label to match what exists | No dangling legal reference |
| H-4† | Medium | **Lede as paragraph, not `h2`** | `Home.js` (+ first frame) | Render the lede as a `<p>`; keep the first-frame parity | Lede is not announced as a heading; update `lcpBootstrap` pin |
| H-5 | Low/Med | **Spinner uses a token, not a literal** | `FeedGrid.js` | Paint the spinner with `var(--accent)` (or a measured non-text token); extend the contrast scan to these files | Spinner meets 3:1 in both themes; guard sees it |
| A-1 | Low/Med | **About internal link** | `About.js` | Use react-router `<Link>` instead of a raw `<a>` | Client-side nav, no reload |
| X-1..X-3 | Low | **Static-page alignment + type unification** | `About.js`, `Terms.js`, shared CSS | Set alignment once on `<main>` (Contact's pattern); reconcile the two type scales | Fewer inline overrides; consistent reflow |
| A-3, H-6, H-7, H-8, S-3..S-6, C-3..C-5, T-2..T-4, X-4, X-5 | Low | **Craft + test-gap sweep** | various | Empty `<p>`, duplicated caption/alt, invalid input type, search-row extraction, GA-term privacy, new-tab cues, date format, contract-scan + heading-order test coverage | Bounded cleanups; contracts extended to the five surfaces |

## Product decisions (2026-12-17)

Owner rulings on the open questions:

| # | Question | Ruling | Consequence |
|---|---|---|---|
| 1 | Home feedback (error/empty/loading) | **Retry button** | Build H-1/H-3: error → message + "Try again"; loading → spinner; empty → minimal message |
| 2 | Contact content vs SEO promise | **Grow the page** to deliver the promised specifics | Build C-2: present reporting / removal / licensing / feedback (needs destinations — see open questions) |
| 3 | Privacy Policy reference (T-1) | **Keep it as is** | Won't fix — the Terms wording and Footer label stay unchanged |
| 4 | Footer-on-Home (H-2) | **Deliberate** — Home is an infinite-scroll page and scrolling to the bottom is usually impractical | Won't fix — Home intentionally has no footer |

## Open questions

- **Contact specifics (blocking C-2):** the page must deliver photo/video reporting, removal requests, licensing questions, and product feedback. What should each offer — a link to the support form, an email address, or something else? Today the page routes everything to `echowaves.com/support`.
- **Formal accessibility bar:** same open question as the detail audit — is WCAG AA certification a requirement, or is the pragmatic pass (existing contracts + the fixes above) the target? [ASSUMPTION: pragmatic pass]

*(The other open questions — Home feedback, Contact direction, Privacy Policy, footer-on-Home — are resolved by the rulings above.)*