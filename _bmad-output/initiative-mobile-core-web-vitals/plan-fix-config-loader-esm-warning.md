---
title: 'Fix Vite configLoader ESM/CJS warning with type module'
type: chore
ticket: ''
created: '2026-12-17'
status: built
baseline_revision: 'e15c5a99b3fe218cf1cb8d6e508f0f1afc5c9c3c'
route: oneshot
route_source: auto
risk: low
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - package.json
  - vite.config.js
  - src/build/vite-plugin-jsx-in-js.js
  - src/build/vite-plugin-async-css.js
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Every `vite build` prints a forward-compat warning: `configLoader: 'native'` (planned Vite default) does not support ESM syntax in files Node would load as CommonJS — `vite.config.js`, `src/build/vite-plugin-jsx-in-js.js`, `src/build/vite-plugin-async-css.js` all use ESM syntax while `package.json` has no `type` field. Deferred from the dependency update (commit `e15c5a9`) as its own change.

**Approach:** Set `"type": "module"` in `package.json` so every `.js` file in the repo is ESM to Node, which resolves all three files at once. This is the ecosystem-standard option (Vite 8, vitest 5, and React templates all ship `type: module`); the alternative `.mjs` renames would require renaming all three files plus fixing extensionless import specifiers and the `--ext .js` lint glob, with no added safety.

**Success signal:** `npm run build` completes with no `configLoader` warning, and all existing gates stay green (tests 299/299, postbuild SEO tests, lint at the 13-problem baseline, dev server serves JSX-in-.js).

</frozen-after-approval>

## Implementation Notes

Oneshot route: the change is a single line in `package.json`; investigation verified no CJS-loaded code exists (see findings below), so the blast radius is fully gated by the existing test/build/lint suite.

Investigation findings (commit `e15c5a9`):

- Only two root-level JS files: `vite.config.js` (ESM, the flagged config) and `eslint.config.mjs` (already ESM). No other root `.js`.
- Zero `require(` / `module.exports` / `__dirname` outside `node_modules` in any repo-loaded file; the only `require(` under `src/` is inside a comment (`src/consts.js:8`).
- Single `package.json` at repo root; no nested manifests, no `postcss.config.*`, no `scripts/` directory.
- Node loads only `vite.config.js` directly (via Vite's config loader); everything under `src/` (34 JSX-in-.js files, tests, `src/setupTests.js`) goes through the Vite/vitest transform pipeline, which already treats it as ESM.
- `build-test/` and `brand/` contain build output and shell scripts only — no Node-loaded JS source.
- `vite.config.js` test block is minimal (`environment: jsdom`, `setupFiles: ./src/setupTests.js`, `globals: true`) — all vitest-native, unaffected by the module type.
- The JSX-in-.js shim (`src/build/vite-plugin-jsx-in-js.js`) is keyed on file extension and transform, not package module type — unaffected.
- Risk `low`: one-line manifest change; failure mode is immediate and local (build/tests break visibly before any deploy — no CI/CD); gates are comprehensive.

Implementation record:

1. `"type": "module"` added to `package.json` — resolved the three original ESM-syntax-in-CJS warnings. Lockfile unchanged.
2. Surprise: the same native-loader check then flagged a second layer — extensionless relative imports (`vite.config.js:5-6`) are unsupported by Node's native ESM resolution (they only work under the current bundling loader). Fixed by adding explicit `.js` extensions to both plugin import specifiers. This was listed in the plan as a `.mjs`-route cost but turns out to be required even on the `type: module` route; same single goal, no replan.
3. `src/build/vite-plugin-async-css.test.js` registration-guard regex updated to pin the explicit `.js` specifier (it previously matched the extensionless form).
4. All gates re-verified post-fix: tests 299/299, build exit 0 with zero `configLoader` mentions (postbuild SEO 12/12), lint at the exact 13-problem baseline, dev server serves JSX-in-.js with dev attribution and no warning.

## Plan Change Log

## Review Triage Log

Quick lens, 2 findings:

1. **Stale plan snapshot in the review diff** (`lenses_ran: []` in the diff vs `[quick]` on disk) — verdict **false**. The diff file is a throwaway review artifact in the system temp dir, generated before the lens stamp; nothing merges it. The commit takes the working-tree state, which the reviewer confirmed records `lenses_ran: [quick]` — no committed content contradicts the plan. No action.
2. **Deferred-work entry left open** (`deferred-work.md` configLoader entry, resolved by this change but unannotated) — verdict **medium**, routed **patch**. Verified against the file's own convention (append-only entries, closures recorded via `update-YYYY-MM-DD:` lines, e.g. the two 2026-11-15 closures). Fixed in-change: appended an `update-2026-12-17: Closed` line naming the fix, the extension layer, and the gate results.

No deferrals from this review.

## Verification

**Commands:**
- `npm install` — expected: exit 0, lockfile unchanged (no dependency change)
- `npm test` — expected: 299/299 tests pass (26 files)
- `npm run build` — expected: build succeeds, postbuild SEO tests 12/12, and the output contains NO `configLoader` warning (grep the full build log for `configLoader` and `unsupported`)
- `npm run lint` — expected: exactly the 13-problem baseline (11 indent errors in src/setupTests.js + 2 react-hooks warnings)
- Dev server smoke — start `npx vite --port <free>`, fetch a JSX-in-.js module (e.g. `/src/containers/Home.js`), expected: transformed output with `jsx-dev-runtime` attribution, no errors; stop the server