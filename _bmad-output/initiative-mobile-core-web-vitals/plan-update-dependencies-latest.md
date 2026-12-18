---
title: 'Update dependencies to latest compatible versions'
type: chore
ticket: ''
created: '2026-12-17'
status: built
baseline_revision: '1543c9e15e1b7ba48495cc419bbbbeb2c8f10f13'
route: oneshot
route_source: auto
risk: medium
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - package.json
  - vite.config.js
  - src/reportWebVitals.js
  - src/setupTests.js
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

Update every direct dependency in `package.json` to the latest version that is compatible with this project, pinned as exact full version numbers (project rule: no `^`/`~` ranges — CLAUDE.md and `_bmad/custom/rules.toml`). Compatible = peer/engine ranges resolve AND the repo's own gates pass after migration (`npm test`, `npm run build`, `npm run lint` at baseline).

**Problem:** 24 of 31 direct dependencies are behind their latest release; several majors have shipped (Vite 8/Rolldown, Vitest 5, graphql 17, react-ga4 3, web-vitals 6, jsdom 29), and the project convention requires exact pins.

**Approach:** Bump same-major minor/patch releases as-is. For majors whose compatibility is verified by peer/engine ranges, API surface, and the repo gates, migrate alongside: Vite 8 + @vitejs/plugin-react 6 (esbuild→oxc config rename), Vitest 5 + @testing-library/jest-dom 8 + jsdom 29 (one cluster — jest-dom 8 requires vitest ≥5), graphql 17 (Apollo 4.3.11 peer allows ^17), react-ga4 3 (ESM rebuild; initialize/send API unchanged), web-vitals 6 (breaking changes are attribution-only; app uses plain callbacks), react-infinite-scroll-component 7 (no API changes), stringify-object 7 (only a commented-out import references it), vite-plugin-svgr 5. eslint/@eslint/js stay at 9.39.3: eslint-plugin-react 7.37.5 (latest) peers only eslint ^9.7 — a hard incompatibility, reported not worked around.

**Success signal:** `npm test` and `npm run build` pass, `npm run lint` shows no new problems beyond the pre-change baseline, `npm ls` reports no invalid/missing peers, and `npm outdated` shows nothing left except eslint/@eslint/js (blocked by eslint-plugin-react).

</frozen-after-approval>

## Implementation Notes

Oneshot route: the change is version bumps plus a small config rename, under 100 lines, gated by the repo's own test/build/lint suite.

Implementation log (2026-12-17):
- Baseline captured before changes: 294/294 tests (25 files); lint 13 problems (11 indent errors in src/setupTests.js + 2 react-hooks warnings).
- Version matrix applied by editing package.json directly with exact pins (npm's default save-prefix is `^` and there is no .npmrc; `npm install pkg@latest` would violate the project rule).
- `npm install` clean. Removed the now-dead `esbuild` override — esbuild left the tree entirely (vite 8 makes it optional; plugin-react 6 no longer uses it). All 15 remaining override pins verified still binding via `npm ls`.
- `npm audit`: cross-spawn@7.0.6 (critical advisory) and semver@6.3.1 (moderate) — both dev-only transitives at the SAME versions as the baseline tree (verified against the HEAD lockfile); pre-existing, not introduced by this change. Deferred to deferred-work.md.
- vite.config.js: removed the `esbuild` loader hack and `optimizeDeps.esbuildOptions` (both dead under Vite 8).
- Key discovery: Vite 8's built-in `vite:oxc` transform derives the parser language from the file extension, so it rejects JSX in `.js` files (34 such files; zero `.jsx`). plugin-react 6 has no JSX transform hook of its own — it delegates everything to the built-in oxc. The ecosystem's official fix is renaming files to `.jsx`; instead, following the repo's `src/build/` plugin convention (async-css precedent), added `src/build/vite-plugin-jsx-in-js.js`: an `enforce: 'pre'` plugin using vite's exported `transformWithOxc` with `lang: 'jsx'` + automatic runtime, scoped to `src/**/*.js`, skipped when the code has no `<`.
- Dep-scanner fix: the rolldown dependency scan parses `.js` entries itself (transform plugins don't run there); fixed with `optimizeDeps.rolldownOptions.moduleTypes: { '.js': 'jsx' }` — the documented Vite 8 successor of the old `optimizeDeps.esbuildOptions.loader` hack (loader → moduleTypes mapping).
- Dev-server verification: dependency scan clean; transformed `.js` components carry `$RefreshReg$`/`$RefreshSig$` + `RefreshRuntime.register` — Fast Refresh/HMR fully preserved through the shim; index.html served with the refresh preamble; deps pre-bundled from `/node_modules/.vite/deps/`.
- Added `src/build/vite-plugin-jsx-in-js.test.js` (4 tests: rewrite, non-.js skip, outside-src skip, no-`<` skip). Suite now 298/298 (26 files).
- vitest 5's `clearMocks: true` default broke nothing — the planned `clearMocks: false` contingency was not needed.
- Build emits a forward-compat warning (`configLoader: 'native'`: ESM syntax in CJS-loaded files) — pre-existing pattern (vite.config.js, async-css plugin); the new plugin follows the same convention. Deferred as hygiene.
- Lint: new files auto-fixed with the project's own eslint; back to the exact 13-problem baseline.
- `npm outdated` now shows only eslint + @eslint/js (hard-blocked by eslint-plugin-react peer cap ^9.7), as planned.

**Pin mechanics:** npm's default `save-prefix` is `^` and there is no `.npmrc`, so edit `package.json` directly with exact versions, then `npm install` to regenerate the lockfile. Never use `npm install pkg@latest` (writes `^`).

**Target version matrix** (exact pins, resolved from the npm registry 2026-12-17):

Same-major bumps:
- @apollo/client 4.1.6 → 4.3.11; @dr.pogodin/react-helmet 3.1.0 → 3.3.3; ajv 8.18.0 → 8.20.0; bootstrap 5.3.8 → 5.3.9; react + react-dom 19.2.4 → 19.3.1; react-router-dom 7.18.2 → 7.18.8; @testing-library/dom 10.4.1 → 10.4.2; @testing-library/react 16.3.2 → 16.3.3; eslint-plugin-react-hooks 7.0.1 → 7.1.1; globals 17.4.0 → 17.15.0.
- Already latest, untouched: ajv-keywords 5.1.0, react-animations 1.0.0, react-bootstrap 2.10.10, react-loader-spinner 8.0.2, react-masonry-css 1.0.16, react-player 3.4.0, rxjs 7.8.2, eslint-plugin-react 7.37.5.

Majors with verified compatibility:
- vite 7.3.7 → 8.4.4 + @vitejs/plugin-react 5.1.4 → 6.3.1 (plugin-react 6 requires vite ^8; drops Babel — this repo uses no babel plugins; its oxc peers are optional). Config migration in `vite.config.js`: `esbuild: { loader: 'jsx', include, exclude }` → `oxc` equivalent (jsx/include/exclude map across; plugin-react 6's oxc transform handles JSX in `.js`, so the loader hack is likely removable — verify via build + tests); `optimizeDeps.esbuildOptions.loader['.js']='jsx'` → `optimizeDeps.rolldownOptions` equivalent or removed if plugin-react covers `.js` JSX. Custom plugin `src/build/vite-plugin-async-css.js` uses the standard `transformIndexHtml` hook (Rolldown-compatible; has its own test file). No `rollupOptions`/`manualChunks` in config.
- vitest 4.1.12 → 5.1.2 + @testing-library/jest-dom 6.9.1 → 8.0.0 + jsdom 28.1.0 → 29.1.1 (jest-dom 8 requires vitest ≥5 <6 — cluster moves together). Vitest 5 behavior changes to watch: `clearMocks` defaults to true (watch call-count assertions on the ReactGA `vi.fn()` mocks); unawaited async assertions now fail (add `await`); `vi.mock` inside `describe` throws (must be top level). Config keys `environment`/`setupFiles`/`globals` remain valid; config lives at repo root (v5 dropped parent-dir lookup — fine).
- graphql 16.13.1 → 17.1.0: no direct imports in `src/` (Apollo-only consumer); @apollo/client 4.3.11 peer allows graphql ^16 || ^17; engines node ^22 || ^24 || >=26 (local node 24.14 ✓).
- react-ga4 2.1.0 → 3.0.1: v3 is an ESM/TS rebuild; `initialize([...])`/`send({hitType, page})` API unchanged; app is already ESM; tests mock the default export.
- web-vitals 5.1.0 → 6.2.3: `onCLS`/`onINP`/`onFCP`/`onLCP`/`onTTFB` all still exported; v6 breaking changes are attribution-build and type-only (this repo uses plain callbacks, JS only).
- react-infinite-scroll-component 6.1.1 → 7.2.1: release notes state no API changes; FeedGrid uses standard props (dataLength/next/hasMore/loader/endMessage).
- stringify-object 6.0.0 → 7.0.0: referenced only by a commented-out import in src/containers/SearchComponent.js; engines node ≥22 ✓. (Candidate for removal later — out of scope here.)
- vite-plugin-svgr 4.5.0 → 5.2.0: peer vite >=3 ✓.

Blocked — stays put:
- eslint 9.39.3 and @eslint/js 9.39.3: eslint 10 is blocked because eslint-plugin-react@7.37.5 (latest) peers eslint ^9.7 only. Report to the user; revisit when the plugin ships eslint 10 support.

Overrides block:
- Keep all 16 pins as-is. After install, `npm ls` each pinned package; remove an override entry only if its package left the tree entirely (esbuild likely leaves: vite 8 makes it optional and plugin-react 6 no longer uses it for JSX; @babel/core stays — pulled by @svgr/core via vite-plugin-svgr).

Baseline capture before any change:
- `npm test` → record pass/fail counts (expect green).
- `npm run lint` → record problem count (captured pre-change baseline: 13 problems — 11 indent errors in src/setupTests.js + 2 react-hooks warnings; the "17 problems" figure in older audit notes is stale. eslint stays 9.39.3 so the baseline should be identical).

Decisions made:
- User confirmed scope (2026-12-17): include all migratable majors (vite 8, vitest 5 cluster, graphql 17, react-ga4 3, web-vitals 6, risc 7, stringify-object 7, vite-plugin-svgr 5); eslint 10 excluded as hard-blocked. Matches the Intent above — no frozen-block change needed.
- vitest 5 `clearMocks` default: if existing tests fail solely because call history is cleared between tests, prefer `clearMocks: false` in the test config to preserve current behavior (minimal diff for a dependency bump); add `await` / move `vi.mock` to top level only where the failure is a genuine vitest 5 strictness fix.
- If any major fails verification and cannot be migrated cleanly, revert that single package to its current version and report it as incompatible — do not force it.

## Plan Change Log

## Review Triage Log

## Verification

**Commands:**
- `npm install` — expected: exit 0; no invalid/missing peer errors (warnings about optional peers are OK)
- `npm test` — expected: all tests pass; compare counts against the pre-change baseline
- `npm run build` — expected: build succeeds (fetches the sitemap from wisaw.com — needs network); postbuild template test passes
- `npm run lint` — expected: problem count ≤ baseline (13 pre-existing problems: 11 indent errors in src/setupTests.js + 2 react-hooks warnings, per the captured baseline in Implementation Notes)
- `npm ls --depth=0` — expected: no invalid/missing deps
- `npm outdated` — expected: empty except eslint + @eslint/js (blocked by eslint-plugin-react peer)
## Review Triage Log

Quick lens, 3 findings — all verified against source, all real, all routed **patch** (fixed in this change):

1. **Stale `postcss` override pin** (`package.json` overrides) — medium. Vite 8.4.4 declares `postcss: ^8.5.35`; the tree was forced to 8.5.32 by the old pin. Verified: latest postcss is 8.5.35. Patched the pin to `8.5.35`; `npm ls postcss` now resolves 8.5.35 under vite's range with no invalid markers. (Note: `npm ls` does not flag override-vs-declared-range violations, so the plan's own gate couldn't catch this — the lens did.)
2. **JSX shim dropped dev-mode source attribution** (`src/build/vite-plugin-jsx-in-js.js`) — medium. `transformWithOxc` was called without `development`, so every `.js` component rendered through the production `jsx()` factory in dev; the baseline's babel jsx-self/source attribution was gone from the tree. Patched: shim passes `development: !isProduction` (reads `this?.environment?.config?.isProduction ?? false`; standalone/unit-test calls get dev semantics). Tests pin both paths. Precision note: rolldown's docs phrase dev output as `__source`/`__self`, but oxc's actual dev emission uses the `jsx-dev-runtime`/`jsxDEV` factory with `fileName`/`lineNumber`/`columnNumber` — tests assert the real shape; verified in the served dev output and confirmed absent from the production bundle.
3. **Plan lint-baseline inconsistency** (this file) — low, doc-only. Two stale "17 problems" references contradicted the captured 13-problem baseline. Both corrected to 13 (11 indent errors + 2 react-hooks warnings); the gate itself had been applied against the correct captured number.

Post-patch re-verification: `npm install` clean; tests 299/299 (26 files, +1 production-runtime test vs the logged 298); build succeeds with no dev attribution in the bundle; lint at the exact 13-problem baseline; dev server serves JSX-in-.js with dev attribution and Fast Refresh intact.
