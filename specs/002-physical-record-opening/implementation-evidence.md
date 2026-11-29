# Physical Record Opening — Implementation Evidence

## Authorized scope and revision — 2026-11-29

The owner authorizes the explicit transition to feature 002 and the combined
**T001/T003–T011** readiness, fixtures and behavior-foundation batch, kept uncommitted
on `main`. The selector now uses
`feature_directory: specs/002-physical-record-opening` in
[`.specify/feature.json`](../../.specify/feature.json).
The selector is an ignored, untracked local active-state file; tracked `tasks.md`
and `plan.md` record the approved transition. No Git tracking flags were changed.

- Baseline revision observed before this batch's documentation edits:
  `b1434b810d1c8338b3d29ba6eab94db21d1a7793` on `main`.
- **T001/T003–T011 complete.** The coordinator reports a clean baseline before
  implementation writes. Results below belong to the uncommitted foundation/fixture
  changes atop that revision, including progress, storage and inherited persistence/
  maintenance regressions, calendar capabilities and the pure semantic reducer.
- Dependency order: T001 → T003 → T004–T007 tests → T008 → T009 → T010 → T011.
  The source-owned foundations preserve existing app callers and introduce no new UI.
- The foundation authorization ended at T011. The owner subsequently authorizes
  **T012–T020** as recorded below; **T021 actual live owner approval** remains required
  before **T022–T027** broad integration.
- Photo 1 remains the sole live source. Marker-font and photographic-separator
  integration remain withheld. No hosting/product change is introduced by this batch.

## T012–T020 authorization and allocation — 2026-11-29

The coordinator relays the owner's authorization for the limited real-component
demonstration batch, **T012–T020**, following completed T001/T003–T011. Work remains
uncommitted on `main`. **T012–T020 are complete**, confirmed by the coordinator against
reviewed source, behavioral tests and the available real-component demonstration.
Final repository format/check reconciliation passes; results below distinguish
passing targeted browser verification from reused unaffected matrix checks.

Implementation allocation, coordinated by the parent:

- **T012/T013:** establish behavioral tests against the shared controlled scene and
  candidate-bound renderer/readiness seam before their corresponding implementation.
  Cover contact isolation, stable held stages, both milestone boundaries, all required
  content failures, cancellation/stale work and Strict Mode idempotence.
- **T014/T015/T016:** shared jacket, complete inside projection and permission-gated
  cover/fallback may proceed in separate component files after seam agreement.
  **T017** has one shared-style owner for `src/styles/calendar.css` after those contracts.
- **T018:** independently implement the bounded geometry/motion adapter against the
  agreed semantic-destination/ref contract. **T019** then composes the existing reducer,
  components and motion with synthetic acknowledgement callbacks. **T020** adds the
  dev-only fixed-slot real-component preview, fixtures and typecheck inclusion.
- Coordinator reconciles shared interfaces and serializes checks. Actual live **T021**
  owner approval remains the prerequisite for **T022–T027** application integration.

The component seam preserves one connected jacket: deterministic edition/date wrapping,
front outer/inner faces, spine/thickness and right/back inside. The inside projection
uses one current snapshot, complete left identity/type and ordered right trivia/note;
Listen/date context and outside return remain reachable, with unscaled controls.
Only authorized supplied artwork reaches resolution/mounting; fallback retains shape.

The readiness seam is candidate-bound and injectable under a shared render-error
boundary. U requires committed usable closed cover/fallback; O requires complete
readable left plus fully rendered/prepared right reachable through working swipe
without another fallible loading step. Missing, hidden required descendants, pending
or throwing content prevent success. Recheck snapshot, generation, expected stage,
visibility and live capabilities before acknowledgement. Artwork loading, animation
completion and right visitation establish neither milestone. DOM checks cover guards;
painted readability requires subsequent live/browser evidence.

Motion receives semantic destination, source/divider references, current geometry and
an independent revision; its presentation refs/phase and cancellation/settling cannot
grant permission or progress. Capture before scroll lock; position/remeasure, extract
unveiled, then center/veil. Return gathers first, positions/remeasures, approaches with
veil fade, then inserts. Atomic slot/scene ownership, separate travel/tilt/hinge transforms,
fresh-input settling, repeated-return settling and selected-divider fallback preserve
one visible object and current geometry without restoring an obsolete scroll offset.

Authority: [interaction contract](contracts/record-interaction.md) sections 1–8,
[data model](data-model.md) sections 6–7 and [plan](plan.md). Reuse the accepted
[material baseline](../../tools/record-material-study/README.md), including R3.C6
paper exit/opening pacing and C7 travel, and the accepted S03.4 staged/current quiet-swipe
journey referenced in [study follow-ups](design/study-follow-ups.md). Fresh direct
unwrap/open taps, one command per contact including synthesized clicks, held pauses,
left-first opening, native gesture protections, immediate reading and outside return
remain mandatory. Photo 1 is the sole live source; marker-font and photographic-separator
integration remain withheld. Existing full-study acceptance and feature 003's permanent
closure remain effective; separate S02 and feature 002/release gates retain their scope.

### Delivery and verification checkpoints

Coordinator-reported results below belong to the uncommitted limited demonstration.
The [preview](../../tools/record-scene-preview/index.html),
[synthetic host](../../tools/record-scene-preview/main.tsx) and
[browser harness](../../tools/record-scene-preview/verify-scene.mjs) exercise the shared
[scene](../../src/components/RecordScene.tsx). An independent structural walk from
`src/main.tsx` covered 24 modules and found none of the scene/inside/jacket/motion or
preview modules in the production entry graph; this is structural isolation evidence.

| Checkpoint                        | Actual result and correction                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Initial integration               | 54 tests: 18 passed, 36 failed. Missing unwrap acknowledgement cascaded into unavailable opening; pointer-events inheritance and pending-unwrap action usability were corrected. Subsequent runs passed 54, then 58 tests across 2 files.                                                                                                                                                                                                                        |
| Source review                     | Corrected stale insertion geometry, hidden-ancestor readiness, remounted hinge detachment, stale swipe contact rejecting first outside return, and back-facing left falsely earning O. Removed the retrying test helper that masked first-tap failure; regression checks and independent review cleared these findings.                                                                                                                                          |
| Final automated runtime gates     | `vp test run`: PASS, 488 tests / 18 files after final source/CSS. `vp build`: PASS, 43 modules. Earlier 487-test full suite, 67 targeted tests (9 motion, 58 scene) and 25 inherited record-box/reveal tests passed at their checkpoints. Initial test-helper type errors were corrected; `tsc --noEmit` passed. Latest `vp check --no-fmt` passed with only the inherited marker warning after new lint warnings were corrected.                                |
| Final repository format/check     | PASS: `vp fmt --check`, 371 files; full `vp check`, exit 0, with only the existing `tools/record-pickup-study/marker-fonts.js:91` `no-floating-promises` warning.                                                                                                                                                                                                                                                                                                |
| Browser startup and first matrix  | First invocation exited 2 on a harness error before evidence. After launcher repair, the actual matrix exited 1 on action-target occlusion. Focused CDP confirmed front-leaf interception in both sizes/motion modes; CSS pointer ownership was corrected. Separately, harness target checks changed from center-only sampling to nine points in a 44px region for overlapping collection/outside targets.                                                       |
| Geometry failures                 | Post-fix 48 cases / 2,092 checks recorded 32 normal-motion projected-return failures and 14 landscape departure-scroll failures (`3ww17P`). The departure-scroll assertion contradicted current-holder repositioning and was removed. Focused 4 cases / 236 checks still recorded 4 normal projection failures (`zgjX3p`). CDP then confirmed impossible full-size browsing path bounds (`hMgRw2`), producing recovery fades rather than travel.                 |
| Geometry and touch corrections    | Restored accepted compact browsing with full-size held reading; retained strict path validation/current-divider return. Handoff-style preservation separately addresses a potential flash. After rotation, normal return projection passed with approximately 0.000046px center / 0.016px size error. Compact date tabs/label placement were corrected when landscape labels obstructed pickup/re-pick.                                                          |
| Core browser                      | PASS: 6 cases / 284 checks before final gutter correction, both orientations at 2×, normal/reduced motion, explicit staged-motion assertions for one normal pair and trusted-tap interruption (`yeJs8p`).                                                                                                                                                                                                                                                        |
| Final reconciled browser evidence | Targeted rerun PASS: 14 cases / 780 checks after final gutter correction and proper immediate panel-scroll baseline (`f6hzRf`). Reuse unaffected passing checks from the 50-case / 2,168-check matrix (`OMrA4d`); its 16 historical invalid-baseline failures remain recorded. All remaining failures were resolved by actual targeted rerun. This is reconciled coverage, not an all-passing full-matrix run. Independent source review cleared prior findings. |

Failed synthetic browser reports remain local under `/tmp/opencode/record-scene-evidence-*/`;
the first focused CSS report is `srp6PG`. The harness owner supplies the durable
[browser summary](../../tools/record-scene-preview/evidence/browser-checks.json).
Raw screenshots stay in
local evidence. Browser version is not recorded here without a reported value. The
421-test foundation results below retain their earlier attribution.

The durable final report records 16 panel-scroll checks with zero delta, two normal
staged pairs with two completed transform animations each and no recovery fade, maximum
return center error 0.000321px / dimension error 0.1431px, and zero console warnings,
errors, exceptions or network failures. Final source deltas are independently reviewed
with no outstanding findings. Browser version and exact uncommitted tree hash remain
unrecorded; this is supplementary Chromium evidence atop `b1434b8`, not intended-phone
verification or owner approval. Node 24.22.3 is coordinator-confirmed.

**T021 review topic:** immediate usable reading may truncate obstructing hinge decoration;
review the actual delivered material behavior within the existing live owner gate. This
is not an additional design-approval requirement. Actual T021 phone/orientation/viewport
and normal-speed review evidence remains pending; Chromium checks do not replace it.

## T001 readiness and renderer reconciliation

**T001 complete.** Reviewed the current [specification](spec.md),
[plan](plan.md), [validation guide](quickstart.md),
[constitution 3.1.0](../../.specify/memory/constitution.md),
[acceptance scope](../acceptance-scope.md), and live-study handoffs in the
[material study](../../tools/record-material-study/README.md#current-handoff) and
[pickup study](../../tools/record-pickup-study/README.md).

Retain accepted HTML/CSS materials and the CSS/native WAAPI plan with the existing
runtime dependencies. Authority is the
[specification's R3.C6 owner acceptance](spec.md#session-2026-11-27), supported by the
[geometry-first brief](design/3d-study-brief.md): the accepted CSS comparison fits
the baseline, while WebGL2 + HTML is an unselected research candidate. The earlier
[realism investigation](design/realism-research.md) and its comparison recommendation
remain preserved research. They establish no mandatory WebGL comparison; no completed
WebGL experiment is claimed. Accepted construction, paper exit, opening pacing,
staged handling and current quiet/swipe UI provide the design baseline.

The session owns intent, permission, candidates and semantic panel destinations;
the renderer owns geometry and decoration. Successful usable-cover presentation
grants unwrapped; readable left plus complete, ready and reachable right content
grants opened. Opened implies unwrapped. Artwork loading, panel visits and animation
completion establish neither milestone. Domain/storage/reducer boundaries support
deterministic testing independently of layout.

Constitution recheck: the approved batch preserves strict source-owned boundaries,
static frontend delivery and the authored edition contract. Deterministic tests,
format/lint/types and build remain required. Current touch/device and live owner gates
apply to their later delivery stages. No additional dependency, renderer experiment,
or unresolved D1–D3 decision is needed for this foundation batch.

## Toolchain and readiness observations

- In the readiness shell, nvm selected Node **24.22.3**; `node --version` returned
  `v24.22.3`, matching `.nvmrc`.
- The `vp` command and `node_modules` directory are present. These presence checks
  do not verify dependency integrity or passing project gates. No installation ran.
- The coordinator independently reports Node 24.22.3 and Vite+ 1.6.0 available and
  confirms the README commands; serialized runtime outcomes are recorded below.
- Every later project-command shell must select and verify the same Node pin.
  Use `vp pm ci` only if a clean install becomes necessary.
- Existing synthetic helpers are in `tests/fixtures/editions.ts` and
  `tests/fixtures/browser.ts`: all types, long text, empty/maintenance editions,
  artwork options, controlled clocks/promises/fetch, visibility and failing storage.
- At readiness inspection, `tests/fixtures/record-opening.ts` and
  `tests/fixtures/record-opening-browser.ts` were absent. Completed T003 now provides
  milestone, content/failure and panel-readiness/animation fixtures.

## Acceptance mapping for the authorized batch

| Tasks       | Requirements and contract boundary                                                           | Required evidence / current status                                                                                                            |
| ----------- | -------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| T001        | Current specification, constitution, accepted visual baseline and task ordering              | Complete: readiness, selector transition, renderer reconciliation and evidence                                                                |
| T003        | Synthetic inputs for FR-003, FR-008, FR-010–013, FR-016; QR-004                              | Complete: reusable synthetic fixtures/browser doubles, independent review and passing full gates                                              |
| T004 / T008 | FR-011–012; SC-002/005; [progress contract](contracts/record-progress.md)                    | Complete: v1/v2 validation, normalization, union and canonical serialization; targeted/full tests and review pass                             |
| T005 / T009 | FR-011–013; SC-002/005; [progress contract](contracts/record-progress.md)                    | Complete: independent recovery, memory-first commits, merge-before-write, idempotence and failure handling; 66 targeted tests and review pass |
| T006 / T010 | FR-003, FR-010–013; SC-002/005; [data model](data-model.md) section 3                        | Complete: release/content/milestone capability matrix and inherited calendar behavior; targeted/full tests and review pass                    |
| T007 / T011 | FR-005, FR-007, FR-011, FR-014–015; SC-002/004/005; [data model](data-model.md) sections 4–5 | Complete: pure transitions, candidate guards, stale-work rejection and motion-independent acknowledgements; 36 targeted tests and review pass |

## Verification record

The coordinator serialized all application commands under nvm Node **24.22.3** and
reported these final foundation results on 2026-11-29. The earlier readiness checkpoint
had no runtime checks; the results below supersede that pending status. Historical
**329 tests / 14 files** retains its earlier revision attribution, not this batch's.

| Check                                                   | Reported result                                                                                                       |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Focused handling tests                                  | PASS: 36 tests / 1 file                                                                                               |
| Fixed progress-store, persistence and maintenance tests | PASS: 66 tests / 3 files                                                                                              |
| Earlier targeted progress and calendar tests            | PASS, exit 0; no totals recorded                                                                                      |
| `vp fmt --check`                                        | PASS: 359 files                                                                                                       |
| `vp check`                                              | PASS, exit 0; only the existing `tools/record-pickup-study/marker-fonts.js:91` `no-floating-promises` warning remains |
| `vp test run`                                           | PASS: 421 tests / 15 files                                                                                            |
| `vp build`                                              | PASS: 43 modules                                                                                                      |
| Independent review                                      | Progress, calendar, storage, fixtures and handling: no outstanding issues                                             |

Initial formatting drift in the evidence and progress/calendar/store/handling files
was corrected. The initial `vp check` stopped at formatting before lint/types;
the final gates above supersede that failed checkpoint. A newly reported fixture
`unbound-method` warning was corrected by binding `getItem` before the final check.
Static review identified a transient storage-getter per-version isolation gap;
the implementation was corrected with regression coverage before the passing
66-test run. That was a review finding, not a failed runtime checkpoint. No failing
runtime test result was reported; no fail-first execution result is inferred.

The initial document pass resolved 99 local links and 38 anchors across `tasks.md`,
`plan.md` and this record, with valid selector/task state and tracked patch whitespace.
Final document reconciliation passes scoped `vp fmt` (exit 0), all 100 local links
and 39 anchors, selector/task-state validation, tracked patch whitespace and new
evidence whitespace checks. T001/T003–T011 are checked; T012–T027 remain unchecked.
Final repository `vp fmt --check` passed on 359 files after documentation reconciliation.
The [README](../../readme.md) remains the command source. No browser or physical-device
checks were performed for this foundation batch.

**Phase checkpoint:** setup and shared foundations are complete. T004–T007 pass against
T008–T011; current app callers remain compatible. T012–T020 are subsequently completed
with the limited real-component demonstration. T021 actual live owner approval remains
pending before T022–T027 integration.

## Owner review and retained acceptance

The accepted studies supply the visual baseline. T020's real-component demonstration
is delivered; T021's QR-005/SC-006 actual live owner decision remains pending, including
the specified phone/orientation/viewport and normal-speed review. Demonstration delivery
and automated checks do not establish that owner approval.

Feature 003 T001–T040 and phases 4/5 remain complete under the permanent owner waiver
in [current acceptance scope](../acceptance-scope.md#feature-003-standalone-study-acceptance-waiver--2026-11-29).
Preserve its owner-reported full V7 pass and unrecorded metadata as attributed.
Separate S02 physical Safari verification retains its existing status. Formal
performance tasks T002/T052/T053 are retired and create no readiness dependency.

## Release evidence and remaining gates

Foundation work establishes no production acceptance. Feature 002's subsequent
real-scene, production-browser and physical A2275/iOS 27.2.1 bundled-Safari gates
remain applicable, with both 375 × 667 / 667 × 375 CSS orientations at 2× and actual
viewport/zoom, installed-version, console and background/resume records.

Inherited feature 001 publication/release requirements remain: T039 curated content,
intentional empty-date approval and destination confirmation; T042 production/browser
completion; T043 intended-phone acceptance. Existing static deployment applies;
root/subdirectory artifact, retry and replacement checks remain release work. The
authored edition and frozen historical performance fixture remain their own sources.
