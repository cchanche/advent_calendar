# Production phone-test mode

## Owner decision — 2026-11-30

The owner approved a production test query using the real loaded edition, with all
dates eligible and progress reset on each document load. This explicitly approves
exposing supplied future content to anyone using the public test query. It is not
an access-controlled preview. The owner authorized a second commit after `5eb0f79`
and pushing both commits through the existing CD workflow.

## Open and use

- At the deployed app root, open `/?mode=test` on the same origin as the calendar.
- For a subdirectory deployment, keep the app's base path:
  `/subdirectory/?mode=test` (replace `subdirectory` with that path).
- Put the query before any fragment: `/?mode=test#calendar`. A valid date fragment
  can still select its date, but cannot restore progress from a previous load.
- Activation is exactly `URLSearchParams.get('mode') === 'test'`: the name and
  value are case-sensitive, and the first `mode` value controls activation.
- Pick up, unwrap and open records with the normal separate gestures. Unlocking
  the date does not skip those stages or pre-mark a record as opened.
- Return to the collection and revisit records during the same document visit to
  retain that visit's unwrapped/opened progress. Reload for a fresh run, including
  when a date fragment is selected. Background/resume alone is not a reset unless
  the browser reloads the document.
- Remove `mode=test` and load the normal app to resume normal date rules and saved
  progress. Test mode neither reads nor writes normal persistent progress.

## Runtime contract

`src/app/phone-test-mode.ts`, selected by `src/App.tsx`, wraps the production edition
loader. After loading, it fixes the test clock at local noon on the latest date in
that loaded edition before returning it. All edition dates are therefore eligible
throughout that document visit, regardless of the phone's current date.

Each fresh app instance starts with empty, stable in-memory progress and no
persistent storage adapter. The shared handling and readiness rules still apply.
The edition's actual records, text, artwork and listening actions are used; missing
content remains unavailable and no replacement discoveries are fabricated. There
are no additional test controls. This is a query on the existing static entry,
with no infrastructure change, backend, service worker or offline caching.

## Verification and acceptance

**Final closure — 2026-11-30:** all remaining phone evidence is permanently waived
under constitution 4.0.0. Do not request further phone checks. [Final disposition](../specs/acceptance-closure.md)
supersedes earlier blockers below; mode behavior and historical results remain unchanged.

### Current T054–T055 reconciliation — 2026-11-30

Publication reconciliation and the final evidence matrix are complete; current content,
intentional empty dates and destinations are now separately owner-approved. This does
not turn test mode into normal date/storage verification. T050 stays complete and T051
stays administratively closed, technically incomplete. **Release remains blocked** by
the [matrix's R1–R5 phone evidence gaps](../specs/002-physical-record-opening/implementation-evidence.md#release-blockers-and-constitution-reconciliation).
The inherited first-use observation alone is newly waived, not passed. Same-agent
documentation review only; no commit/push is authorized for this batch.

### T051 administrative closure — 2026-11-30

**T051 is administratively closed by explicit owner direction, not technically
verified.** Missing phone evidence remains release-blocking. At that historical checkpoint
the owner authorized the documentation commit only; that commit is complete and its
authorization does not carry forward. No constitution waiver follows.
[Decision and retained blockers](../specs/002-physical-record-opening/implementation-evidence.md#t051-administrative-closure--owner-direction-2026-11-30).

### Historical T051 bounded continuation — 2026-11-30

**T051 is opened and incomplete.** The owner reports the requested real phone
background/resume, landscape repeat, opening-or-return interruption and separate
deliberate reload-reset steps passing on existing production `?mode=test`. Exact
installed identification, actual viewport/density/zoom and inspected phone-console
facts remain incomplete. Normal production is reported all locked, so eligible
normal-mode persistence/date checks remain unavailable. The owner leaves measurement
collection blocked and skips independent review for now. [Canonical observations,
limits and next bounded checks](../specs/002-physical-record-opening/implementation-evidence.md#t051-bounded-phone-checkpoint--incomplete-2026-11-30).

### T050 owner phone acceptance — 2026-11-30

The owner confirms deployed **`8f01a1c` production `?mode=test`** on the intended
iPhone SE (2nd generation, A2275), iOS 27.2.1 and bundled Safari, both orientations with visible Safari controls,
and all remaining T050 touch/reading/return/motion checks successfully reviewed.
**T050 is complete by this owner-reported pass and scoped recording/measurement
waivers; T051 was then unopened.** Numeric viewport/density/zoom records are explicitly
waived only for T050, not fabricated; T051 retains all its separate requirements.
[Completion evidence](../specs/002-physical-record-opening/implementation-evidence.md#t050-completion--owner-phone-review-and-measurement-waiver-2026-11-30).
The precommit verification and then-pending acceptance statements below are historical.

### Precommit checkpoint — 2026-11-30

The coordinator reports the following results on `5eb0f79` plus the uncommitted
phone-test-mode changes, using Node **24.22.3**. At this verification checkpoint
before committing/pushing, the second commit, push and CD deployment had not run.

- **`vp check` passed:** 394 formatting files, 88 lint files, zero errors and one
  inherited `no-floating-promises` warning at `marker-fonts.js:91`.
- **Targeted tests passed: 16 tests / two files.** Earlier attempts were 11/16 and
  12/16 passing. A missing DOM `scrollIntoView` stub and standalone-only counter
  assumptions were corrected in the tests; exact opened-holder counts and selected
  state replaced those assumptions, retaining unwrapped/opened callback assertions.
  The four affected cases passed before the final targeted run. Runtime was unchanged.
- **Passing repository coverage: 720 tests / 26 files across runs.** The broad run
  had 719 passes and one maintenance-test timeout (25/26 files passed). The unchanged
  maintenance file then passed all 10 tests without increasing its timeout. Coverage
  combines 710 passing tests in the other 25 files with those 10 fresh passes; this
  is not a single clean full-suite run.
- **`vp build` passed: 47 modules.** Independent runtime/test review passed.
- **Production-artifact browser checks: 192 passing checks / two case results
  across two commands**, in Chrome **159.0.8154.6**: root 96 in the initial command,
  subdirectory 96 in the affected rerun. The initial subdirectory case failed
  `query-hash-and-mount-preserved` after 64 checks; its exact cause remains unknown.
  Path/query/hash diagnostics were added and the rerun passed without a runtime
  change. This is not a clean combined run. Independent JSON review passed within
  this scope, preserving the unresolved failure and unknown cause: all seven rerun
  location probes matched exactly, the assertion was unchanged, and the added
  diagnostics were observational only. No runtime blocker was demonstrated.

The browser checks used the real production loader without a date override or app
hooks. They exercised normal and `mode=Test` pre-edition locking; eligibility of
every supplied test date; first/latest pickup, unwrap and open; same-visit memory;
fresh progress after reload, a new document and a new tab; all 24 slots ready; and
unchanged/restorable normal v1/v2 storage canaries. The 40-entry runtime artifact
allowlist was stable across both attempts; the fixture's 43 copied inputs describe
a separate scope. No external or unexpected requests, interception,
console warnings/errors or exceptions were reported. Browser/server/fixture temporary
resources were cleaned up. Before execution, independent harness review replaced
a vacuous empty-DOM reset assertion with 24-slot and artifact-resource assertions.
Independent runner syntax and diff checks also passed under Node 24.22.3.

Reproduction and retained results:
[browser verification script](../tools/record-scene-preview/verify-phone-test-mode.mjs),
[browser evidence](../tools/record-scene-preview/evidence/phone-test-mode-checks.json),
and [integration tests](../tests/integration/phone-test-mode.test.tsx).

Deployment is verified separately from these local results. After the authorized
push, use the existing CD workflow result for the pushed commit as the deployment
status source; local build/browser passes do not establish deployment success.

At the historical precommit checkpoint, the mode made the production journey available
for phone testing after deployment; implementation alone was not a phone acceptance
pass. **T050 was then incomplete**, superseded by the owner review above. Its
recording-only waiver and remaining physical-phone requirements retain their scope:
see [current acceptance scope](../specs/acceptance-scope.md) and
[T050 outcomes and blockers](../specs/002-physical-record-opening/implementation-evidence.md#t050-production-touchreadability--in-progress-2026-11-30).
