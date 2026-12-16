---
title: 'Apply the new WiSaw logo across web brand surfaces'
type: 'feature'
ticket: ''
created: '2026-12-15'
status: 'built'
baseline_revision: '4e20ed4cfe960c7dec4b34d29dc814124d23cbc2'
route: 'oneshot'
route_source: 'auto'
risk: 'low'
review: 'quick'
review_source: 'pinned'
lenses_ran: ['quick']
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Every brand surface on wisaw.com still ships the old 2021 artwork (header/first-frame icon, favicon set, apple-touch, PWA manifest icons, mstile, Safari pinned-tab, og/share image), while the expo app in `../WiSaw` already adopted the new logo and its derivation pipeline.

**Approach:** Copy the new master (`wisaw-logo.png`, full-bleed navy tile) and the flat mark SVG from `../WiSaw/assets/brand/` into a new `brand/` folder in this repo with a checked-in `build-web-brand-assets.sh` that regenerates every `public/` image from the master (feathered emblem for small sizes, full-bleed tile for app-icon/share sizes, same file names so no reference churn). Point the header and first-frame icons at the feathered mark; ship the mark SVG as the previously-dead `/safari-pinned-tab.svg`.

**Decisions settled with the human:** the 48px header / first-frame icon uses the transparent flat mark (raster of `wisaw-mark.svg`), renegotiated mid-build from the feathered navy emblem, so the icon box's theme-aware background shows through and the coral reads in light and dark mode alike; the Safari pinned-tab link — which has pointed at a file that never existed — is fixed by shipping the new mark SVG tinted brand coral `#EA5E3D`.

</frozen-after-approval>

## Implementation Notes

Oneshot route: the work is binary asset regeneration driven by one checked-in script plus three attribute swaps (`Header.js` img src, `index.html` first-frame img src, `index.html` mask-icon color). No logic, schema, or cross-layer change; risk is limited to how the art looks, and every derived file keeps its existing name so all references (manifests, browserconfig, 404.html, og:image, JSON-LD, `staticSeo.generated.js`) pick the new art up without edits.

### What shipped

- `brand/` -- new folder holding the copied master `wisaw-logo.png` (1254x1254) and `wisaw-mark.svg`, plus `build-web-brand-assets.sh`, the web counterpart of the expo repo's `assets/brand/build-brand-assets.sh` (same feather-mask derivation). Needs ImageMagick 7 and cwebp; run from repo root.
- `public/` -- all derived brand images regenerated in place under their existing names: favicon 16/32 png+webp and multi-size `favicon.ico` (feathered emblem), `apple-touch-icon` 180, `mstile-150x150`, `android-chrome-192/256/512`, `logo192`/`logo512` copies (full-bleed tile, opaque). New files: `wisaw-mark-192.webp` (header/first-frame icon) and `safari-pinned-tab.svg` (fixes a link that 404s since the file never existed).
- Header icon renegotiated mid-build: first generated from the feathered navy emblem, then switched to a transparent raster of `wisaw-mark.svg` per the human's instruction, so the icon box's theme-aware background shows through in light and dark mode.
- `src/containers/Header.js` and the `index.html` first-frame `<img>` now point at `/wisaw-mark-192.webp`; `index.html` mask-icon tint changed `#5bbad5` -> `#EA5E3D`.
- Verification: `bash brand/build-web-brand-assets.sh` exits 0 with expected sizes; `npm test` 259/259 pass; `npm run lint` reports the same 17 pre-existing problems as the clean baseline (none in touched files).

## Plan Change Log

## Review Triage Log

- Stale script header comment calling `wisaw-mark-192.webp` the "feathered emblem" — low, patched: comment now says transparent flat mark; shipped artifact and inline comment already matched the renegotiated derivation.
- `npm run lint` fails, so the "expected: clean" Verification gate is unmet — false as a code defect: baseline `4e20ed4` carries the identical 17 problems in untouched files (`src/setupTests.js` etc.) and the only `src/` change is one `src=` line; the gate wording was wrong — patched: Verification now expects no new problems.
- `brand/wisaw-mark.svg` comment cites `CONST.MAIN_COLOR`, a constant that exists only in the expo repo — low, patched: comment reworded to repo-neutral "coral #EA5E3D on navy #0B1E33" and `public/safari-pinned-tab.svg` regenerated; values match the settled decision.
- `public/favicon copy.ico` still shipped the old 2021 artwork with zero references — low, patched: deleted via `git rm` after confirming no reference in `index.html`, `public/*.html`, or `src/`; the browser default fallback still finds the regenerated `/favicon.ico`.

## Verification

**Commands:**
- `bash brand/build-web-brand-assets.sh` -- expected: exits 0, rewrites all derived files in `public/`
- `magick identify public/favicon-16x16.png public/favicon-32x32.png public/apple-touch-icon.png public/android-chrome-192x192.png public/android-chrome-512x512.png public/wisaw-mark-192.webp` -- expected: 16, 32, 180, 192, 512, 192 respectively
- `npm test` -- expected: all vitest suites pass (first-frame template and a11y tests read `index.html`)
- `npm run lint` -- expected: no new problems; the 17 pre-existing indent/unused-var problems in untouched files (e.g. `src/setupTests.js`) remain and are debt, not this change