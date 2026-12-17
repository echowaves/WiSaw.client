---
title: "Photo Detail Page — UX Audit"
template: ux-audit
status: final
created: "2026-12-16"
updated: "2026-12-17"
sources:
  - src/containers/PhotosComponent.js
  - src/containers/PhotosComponent.css
  - src/utils/detailTemplate.generated.js
  - src/utils/detailSkeleton.js
  - src/index.css
  - src/App.js
  - src/App.css
  - src/containers/Header.js
  - src/containers/Footer.js
  - src/containers/NoMatch.js
  - src/a11yContrast.contract.test.js
---

# Photo Detail Page — UX Audit

## Table of Contents

- [Executive scorecard](#executive-scorecard)
- [Audit scope and baseline](#audit-scope-and-baseline)
- [Usability and task clarity](#usability-and-task-clarity)
- [Visual hierarchy and craft](#visual-hierarchy-and-craft)
- [State and edge coverage](#state-and-edge-coverage)
- [Accessibility and keyboard](#accessibility-and-keyboard)
- [Responsive and consistency](#responsive-and-consistency)
- [Remediation backlog](#remediation-backlog)
- [Open questions](#open-questions)

## Executive scorecard

**Verdict.** The photo/video detail page is architecturally strong — exact edge/client render parity, CLS-tuned loading, and real WCAG-AA contrast discipline — but its wording/tag layer and mobile control placement carry concentrated UX and craft friction. It is **improvable, not broken**: every fix below is bounded and none of them threaten the LCP/CLS/perf contract the page was built to protect.

| Dimension | Score | One-line reason |
|---|---|---|
| Usability and task clarity | **Friction** | Weak way back to browsing/search; comments unattributed; tags shown twice |
| Visual hierarchy and craft | **Friction** | Duplicate/inconsistent tag rows, apostrophe-corruption bug, headings misused as a style device |
| State and edge coverage | **Adequate** | Loading/error states are excellent; the not-found state strands the user |
| Accessibility and keyboard | **Adequate** | Contrast + landmarks are strong; heading outline and confidence encoding are not |
| Responsive and consistency | **Friction** | Prev/next controls land on the photo at mobile widths; two tag looks drift |
| **Overall** | **Friction** | Solid foundation, fixable friction concentrated in the detail wording layer |

**Top three high-impact blockers.**
1. **Prev/next controls overlap the photo on mobile** — the core browse affordance sits on top of the image at phone widths.
2. **Tag rows are duplicated and inconsistent, and apostrophes render as a stray backslash** — a visible craft defect that also confuses "what are the tags."
3. **No clear way back to the gallery or to search from a photo** — a visitor who lands on a deep link has no obvious next step.

**First remediation slice to build:** *Fix mobile prev/next overlap* (slice R-1). Highest user impact, directly on the mobile focus, and bounded to the nav render + anchor.

## Audit scope and baseline

**Surfaces inspected (all verified in code, no screenshots taken).**

| Surface | File | Role |
|---|---|---|
| Detail route/component | `src/containers/PhotosComponent.js` | `/photos/:id`, `/videos/:id`; all render states |
| Shared frame template | `src/utils/detailTemplate.generated.js` | markup + geometry painted by Lambda@Edge *and* the client |
| Frame paint/adopt | `src/utils/detailSkeleton.js` | slots, nav anchor, adoption guards |
| Detail styles | `src/containers/PhotosComponent.css` | wrapper, buttons, tags, comments |
| Design tokens | `src/index.css` | light/dark/system themes, text-safe colors |
| App shell/routing/theme | `src/App.js`, `src/App.css` | header portal, theme persistence |
| Chrome | `src/containers/Header.js`, `Footer.js`, `NoMatch.js` | site header, footer, 404 |

**Governing contract baseline: none.** There is no `DESIGN.md`, `EXPERIENCE.md`, or `BRAND.md`; `brand/` holds only logo assets. The de-facto baseline is the token set in `src/index.css` plus the contrast contract `src/a11yContrast.contract.test.js`. This audit therefore scores against the code's own stated intent (muted brand so "photos stay the hero," AA contrast, single main landmark) rather than an external spec.

**Primary user tasks evaluated.**
1. View the photo/video clearly as the hero.
2. Understand what it is (title, description, tags).
3. Discover related content (tag → search; prev/next).
4. Navigate onward (back to gallery, to search, to the next photo).
5. Engage (read/write comments).

**Prior related work (complementary, not duplicated here):** `_bmad-output/initiative-mobile-core-web-vitals/plan-photo-detail-cls.md`, `plan-photos-detail-lcp.md`, `plan-photo-page-load-jump.md` — these own the performance contract this audit must not regress.

## Usability and task clarity

**Score: Friction.** The page does its core job — show the media, label it, let you step prev/next — but the paths around it (back, search, comment context) are thin, and the tag layer is confusing.

| ID | Sev | Finding | Evidence | Why it hurts |
|---|---|---|---|---|
| U-1 | High | The only in-frame "back" is SEO-shaped text: a `<nav>` link reading *"WiSaw - free authentic stock photos and videos"* | `detailTemplate.generated.js:222-225` (`homeNavHtml`) | Reads like anchor text, not a control; users scanning for "back to gallery" miss it |
| U-2 | High | No search from the detail chrome; site nav is only About/Contact/Terms | `Header.js:48-78` | A visitor who likes a photo can't pivot to search without first returning home |
| U-3 | Medium | Comments show text only — no author, no date, no count | `PhotosComponent.js:244-266` | Can't tell who said it or when; trust and context are lost |
| U-4 | Medium | The first comment doubles as the photo's caption/alt text | `PhotosComponent.js:248-255`; `PhotosComponent.js:112` (`detailFrameParts`) | A casual "nice!" becomes the page's public description |
| U-5 | Low | No photo provenance surfaced (capture date, photographer/source, dimensions) | record fields fetched but unused for display (`PhotosComponent.js:671-682`) | For an "authentic photos" site, provenance is part of the value |
| U-6 | Low | Prev/next are unlabeled as to destination ("< prev" / "next >") | `PhotosComponent.js:1216-1242` | No preview of where you'll land |

**What works.** Tag→search links aid discovery; hover/focus preloads the neighbour for instant navigation (`PhotosComponent.js:1207-1208, 1231-1232`); the media is unambiguously the hero.

## Visual hierarchy and craft

**Score: Friction.** The token system and card language are coherent, but the detail wording layer has duplicated, inconsistent, and outright broken pieces.

| ID | Sev | Finding | Evidence | Why it hurts |
|---|---|---|---|---|
| V-1 | High | Headings are used as a confidence/style device: tags render as `<h2>`…`<h6>` | `PhotosComponent.js:1005-1059` | Semantically wrong, breaks the document outline, and the "confidence" it encodes is visual-only |
| V-2 | High | Tag rows are rendered **twice** with different styling and different index ranges | frame row `detailTemplate.generated.js:213-220` (labels 0–8, plain links); pill row `PhotosComponent.js:1006-1058` (`slice(3,6)`, `6,9`, `12,15`, `15+`) | Labels 3–7 appear twice; 0–2 only in the frame; 8+ only as pills — users see duplicate, differently-styled tags |
| V-3 | High | Apostrophe corruption: `stringifyObject(name).replace(/'/g,'')` leaves the escape backslash | `PhotosComponent.js:1012,1023,1034,1045,1056,1113,1170` | Verified: `stringifyObject("it's")` → `'it\'s'` → strip quotes → `it\s`. "don't" renders as "don\t". The frame row escapes correctly, so the two tag renderers disagree |
| V-4 | Medium | Confidence encoded with `transform: scale()` on inline links | `PhotosComponent.js:994-999` (scale at `:997`) | Scales the whole pill (can clip/overlap neighbours, blur text); low-confidence labels shrink below readable size |
| V-5 | Medium | Emoji used as section headings ("📝 Recognized Text", "⚠️ Content Moderation") | `PhotosComponent.js:1086, 1143` | Off-brand for a restrained gallery; announced by screen readers; the moderation panel exposes content-modération labels publicly |
| V-6 | Low | Frame title/description have no scoped styling — they fall back to global/browser defaults | `SKELETON_STYLE` styles layout/media/slots only (`detailTemplate.generated.js:61-77`) | Wording can drift from the app's type scale between edge and client paints |
| V-7 | Low | Inline-style sprawl vs CSS classes (comment sizes, panels, nav) | `PhotosComponent.js:251, 1064-1116`, etc. vs `PhotosComponent.css` | Inconsistent, hard to theme; some inline values duplicate class rules |

**What works.** A coherent radius/shadow/ease token set, a deliberately muted brand so photos stay the hero, real dark+light themes, and a consistent card/panel language on the feed.

## State and edge coverage

**Score: Adequate.** Loading and media-error handling are genuinely strong; the gap is the not-found state and a silent fetch failure.

| ID | Sev | Finding | Evidence |
|---|---|---|---|
| S-1 | Good | Loading reserves exact geometry (skeleton label row + media box) to prevent CLS, with bounded waits so the footer can't strand | `PhotosComponent.js:141-151, 1320-1354`; `BELOW_SLOT_FINAL_WAIT_MS` `:278` |
| S-2 | Good | Video playback-failure + error states; broken-media fallback keeps reserved geometry | `VideoOverlays` `PhotosComponent.js:209-229`; `detailTemplate.generated.js:73,81` |
| S-3 | Medium | The not-found state is a bare URL dump: "No photo found `{pathname}`" with no recovery action | `NoMatch.js:21-26` |
| S-4 | Low | Record fetch failures are swallowed to console; a failed `getPhotoAllCurr` silently keeps stale/blank content | `PhotosComponent.js:705-707` |
| S-5 | Low | Empty comments render nothing (fine), but there is no engage prompt — confirm whether the web detail page is view-only by design | `PhotosComponent.js:244-267` |

## Accessibility and keyboard

**Score: Adequate.** Foundational a11y (contrast, landmarks, alt text) is above baseline; the detail wording layer undermines the heading outline and encodes meaning visually only. *Treated as a pragmatic pass leveraging the existing contrast contract, not a formal WCAG audit — see Open questions.*

| ID | Sev | Finding | Evidence |
|---|---|---|---|
| A-1 | Good | WCAG-AA contrast is measured in both themes by a contract test; text-safe tokens are separated from brand fill tokens | `src/a11yContrast.contract.test.js`; `index.css:13-21` |
| A-2 | Good | Landmark hygiene: one `<main>` per frame; footer kept outside `<main>` to preserve `contentinfo` | `detailTemplate.generated.js:153-184`; `detailSkeleton.js:159-166` |
| A-3 | High | Broken heading outline — tags masquerade as `h2`…`h6` under the `h1` title, with no "Tags" region label | `PhotosComponent.js:1005-1059` (see V-1) |
| A-4 | Medium | Confidence is conveyed only visually (size/weight/scale) with no text/ARIA equivalent | `PhotosComponent.js:994-999` |
| A-5 | Medium | `transform: scale()` on tag links can drop the effective target below the ~24px minimum and blur text | `PhotosComponent.js:997` |
| A-6 | Low | Emoji in headings are announced; the play glyph "▶" should be `aria-hidden` (its button already has an `aria-label`) | `PhotosComponent.js:1086,1143,190` |
| A-7 | Low | Prev/next are real `<Link>`s (keyboard-reachable) and focus triggers preload — good; ensure a visible focus style exists on `.button` | `PhotosComponent.js:1204-1244`; `.button` has no `:focus-visible` rule in `PhotosComponent.css:30-55` |

## Responsive and consistency

**Score: Friction.** Themes and breakpoints exist, but controls were not fully considered against the media at mobile widths, and the two tag renderers drift.

| ID | Sev | Finding | Evidence |
|---|---|---|---|
| R-1 | High | Prev/next controls overlap the photo on small screens. The nav anchor sits at the column's top and the buttons at `top:10px; left/right:10px`; on mobile the media is `calc(100vw - 40px)` wide, so the buttons land on the image's top corners | anchor `detailSkeleton.js:154-157`; buttons `PhotosComponent.js:1209-1214, 1233-1238`; media width `detailTemplate.generated.js:69` |
| R-2 | Medium | Consistency drift: the same "tag" has two looks (frame plain links vs below-media pills) and inline styles diverge from CSS classes | see V-2, V-7 |
| R-3 | Low | Frame wording has no scoped styling, so it can render differently from the app type scale across edge vs client paints | see V-6 |
| R-4 | Low | Mobile padding/breakpoint handling exists, but R-1 shows control-over-media placement wasn't fully worked through | `PhotosComponent.css:189-208`; breakpoints at 700px/768px |

**What works.** Dark/light/system theming with a persisted preference (`App.js:128-162`), a responsive feed grid, and a sensible media cap.

## Remediation backlog

Sequenced by user impact; each slice is bounded and testable, ready for `bmad-build` or Sofia (`bmad-agent-po`). None require touching the LCP/CLS contract.

| # | Sev | Slice | Target surfaces/files | Fix | Verification check |
|---|---|---|---|---|---|
| R-1 | High | **Stop prev/next overlapping the photo on mobile** | `PhotosComponent.js` (`renderNavigationButtons`), `detailSkeleton.js` (nav anchor) | Move the controls off the media at narrow widths — e.g. a control bar above/below the media, or inset into the side margins only when viewport width allows | At 375px and 412px the buttons never sit over the media box; tap targets ≥44px; focus visible |
| T-1 | High | **Unify the tag row and fix the apostrophe bug** | `detailTemplate.generated.js` (`labelLinksMarkup`), `PhotosComponent.js` (`renderRecognitions`) | Choose one tag presentation (recommend the interactive pill row), drop the redundant one — coordinating with the edge byte-parity contract in WiSaw.cdk `skeleton.js` — and render label text directly (no `stringifyObject`) or with proper escaping | Each label appears exactly once; a label with an apostrophe renders correctly; edge and client paints match |
| A-1 | High | **Repair heading semantics; give tags a region** | `PhotosComponent.js` (`renderRecognitions`) | Replace `h2`–`h6` tag headings with a labelled region (e.g. `h2 "Tags"` + a list of links); drop confidence-based heading levels; convey confidence accessibly (text/`aria-label`) or remove it | axe heading-order passes; screen-reader outline is sane; tags announced as a group |
| U-1 | High | **Give a clear way back to the gallery / to search** | frame `homeNavHtml`, `Header.js` | Replace the SEO-shaped text link with a real "← Back to gallery" control and/or surface search in the detail chrome | A first-time visitor returns to browsing and reaches search in ≤1 click from any photo |
| U-3 | Medium | **Add comment context** | `PhotosComponent.js` (`BelowMediaContent`) | Show author + relative date per comment; separate "caption" from "comments" if first-comment-as-caption is intentional | Every comment is attributed and dated; the caption reads as a caption |
| S-3 | Medium | **Make the not-found state helpful** | `NoMatch.js` | Replace the raw-path message with "We couldn't find that photo" + back-to-gallery/search actions; keep 404 semantics | A bad link shows recovery options, not a URL dump |
| C-1 | Low | **Tie frame wording to the type system; de-emoji headings** | `detailTemplate.generated.js` (`SKELETON_STYLE`), `PhotosComponent.js` (panel headings) | Scope title/description to design tokens; replace emoji headings with text (keep any icon `aria-hidden`) | Typography matches the app scale in both paints; headings carry no decorative emoji read by SR |

## Open questions

- **Formal accessibility bar:** is WCAG conformance (e.g. AA certification) a requirement, or is the pragmatic pass (existing contrast contract + the fixes above) the target? [ASSUMPTION: pragmatic pass]
- **User pain points:** no analytics or support feedback was provided; findings are code-grounded. [ASSUMPTION: no known hotspots] Where do users actually struggle today?
- ~~**Product intent:** is the web detail page view-only (no comment authoring), and is surfacing photo provenance (date/photographer) desired?~~ **RESOLVED 2026-12-17** — see [Product decisions](#product-decisions-2026-12-17).
- **Edge parity:** any tag-row change must stay byte-identical between Lambda@Edge and the client (`detail-template-copy-once`); confirm the WiSaw.cdk side can be updated in lockstep.

## Product decisions (2026-12-17)

Owner rulings closing the audit's open questions and the remaining backlog items:

| Item | Ruling | Rationale (owner's words, preserved) |
|---|---|---|
| S-5 — engage prompt | **Rejected — will not build** | "by design view only web" |
| U-3 — comment author/date context | **Rejected — no change** | "do not change this — the last comment is correct approach" |
| U-4 — first comment as caption | **Rejected — no change** | Same ruling: the last-comment approach is the intended design; comment authorship is mobile-app-only by design, never a web feature |
| U-5 — photo provenance (photographer/source/commenter identity) | **Rejected — anonymous by design** | "web is by design anonymous. Even on the mobile the users can only reveal identity p2p, so on the web — no identifying who took the photo or posted the comment" |
| R-2 — inline-style drift (V-7 half) | **Accepted as debt** | Refactor-only cleanup, no user-visible change; sequenced after the audit slices |

With these rulings the photo-detail backlog is fully processed: every slice is either built and committed locally or formally rejected above.