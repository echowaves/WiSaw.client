---
title: 'Fix VideoObject creator missing url (Search Console)'
type: 'bugfix'
ticket: ''
created: '2026-12-16'
status: 'built'
baseline_revision: '1f9956e89216f17371db0809f6cfc5846a1df2a5'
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

**Problem:** Google Search Console reports a Videos structured data error on wisaw.com: `Missing field "url" (in "creator")`. The edge-injected `VideoObject` publishes `creator: { '@type': 'Organization', name: 'WiSaw' }` without `url`, while Google requires `creator.url` (a page uniquely identifying the creator) when a creator is specified — and the sibling `Photograph` branch already includes it.

**Approach:** Add `url: 'https://wisaw.com'` to the `VideoObject` creator in the edge injector (`WiSaw.cdk` repo), mirroring the `Photograph` branch exactly, and re-cut the two golden video fixtures that pin the served body bytes so the byte-equality tests stay green.

</frozen-after-approval>

## Implementation Notes

Oneshot: one production line plus a mechanical fixture update; nothing else in either repo emits a `VideoObject` (the client app stopped publishing structured data on detail routes; `Home.js` JSON-LD is site-level `WebSite`/`Organization`/`CollectionPage` and already carries `url`).

- Change lives in the backend repo: `/Users/dmitry/hacks/wisaw/WiSaw.cdk/lambda-fns/lambdas/injectMetaTagsLambdaFunction/utils.js` line 337, inside `buildSeoBody`'s video branch:
  `creator: { '@type': 'Organization', name: 'WiSaw' }` → add `url: 'https://wisaw.com'` (same shape as the Photograph branch at line 347).
- Golden fixtures: `/Users/dmitry/hacks/wisaw/WiSaw.cdk/tests/fixtures/edge-detail-bodies.json` pins served bytes for `videoFull` and `videoNoDuration`, both containing the escaped substring `\"creator\":{\"@type\":\"Organization\",\"name\":\"WiSaw\"}` (exactly 2 occurrences; photo entries already include `url`). Update those 2 occurrences to include `\"url\":\"https://wisaw.com\"`. Do not hand-edit anything else; the `detail-template-copy-once.js` byte-equality test verifies correctness.
- Do NOT touch `.bmad-edge-scratch/` (scratch copy) or `WiSaw.client` source — no client change is needed.
- Deployment note for the human: the fix reaches live pages only after a CDK deploy of the edge function (`npm run prod:deploy` in WiSaw.cdk) plus edge cache invalidation; that is out of scope for this plan.

## Verification

**Commands:**
- `cd /Users/dmitry/hacks/wisaw/WiSaw.cdk && npm test` -- expected: all suites pass, in particular `the bytes a crawler is served do not move → reproduces the stored body for videoFull / videoNoDuration`
- `node -e "const {buildSeoBody}=require('/Users/dmitry/hacks/wisaw/WiSaw.cdk/lambda-fns/lambdas/injectMetaTagsLambdaFunction/utils'); const b=buildSeoBody({entityLabel:'video',pathSegment:'videos',imageIdText:'x'}); const m=b.match(/<script type=\"application\/ld\+json\">([^<]+)<\/script>/)[1]; const ld=JSON.parse(m); console.log(JSON.stringify(ld.creator))"` -- expected: `{"@type":"Organization","name":"WiSaw","url":"https://wisaw.com"}`

## Plan Change Log

## Review Triage Log