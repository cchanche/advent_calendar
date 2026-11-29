# Implementation Plan: Physical Record Opening

**Branch**: `main` | **Date**: 2026-11-24 | **Spec**: [spec.md](spec.md)

**Input**: Clarified specification in `specs/002-physical-record-opening/spec.md`.

**Status — 2026-11-29**: The owner authorizes the explicit feature transition and
T001/T003–T011 foundation batch, kept uncommitted on `main`. T001 readiness is complete;
T003–T011 implementation, automated gates and independent review are complete. See
[implementation evidence](implementation-evidence.md). The owner subsequently authorizes
T012–T020, now complete with the real-component preview, reviewed source, passing tests/build
and reconciled browser evidence. Final repository formatting passes on 371 files;
full `vp check` passes with only the inherited marker warning.
Actual T021 live owner approval still precedes T022–T027 broad integration.

**T001 renderer decision — 2026-11-29:** retain the accepted HTML/CSS study and the
CSS/native WAAPI plan with existing runtime dependencies. The
[specification's R3.C6 acceptance](spec.md#session-2026-11-27) and
[geometry-first brief](design/3d-study-brief.md) resolve the earlier renderer
evaluation below: WebGL remains an unselected research candidate, with no mandatory
comparison and no completed WebGL experiment claimed. Preserve accepted materials,
paper exit, pacing and handling; T020/T021 still verify the real-component journey.

**Rendering follow-up (2026-11-24):** The owner found the R2 visual study too flat.
[Realism research](design/realism-research.md) recommends evaluating a limited
WebGL2 object + HTML reading study. The CSS/WAAPI and no-new-dependency choices
below remain the recorded baseline, not approval of a replacement renderer.
Reconcile the selected approach, maintenance/bundle impact and affected tasks at
T001 before implementation. D1–D3 remain intact; acceptance follows the 2026-11-27 amendment.

**Study/workflow update (2026-11-27):** The owner cannot install Blender and suggested
HTML/CSS. The [live-study handoff](../../tools/record-material-study/README.md#current-handoff)
is the default review surface through R3.C6: same-jacket HTML reading, continuous
unwrap, interruptible open/close and integrated handling, with supplementary Chromium
evidence. The [geometry-first brief](design/3d-study-brief.md) connects it to requirements.
The owner accepts R3.C6's existing physical result. Animated panel travel, optional swipe
and a separate pickup/return study are scoped in [S01–S03](design/study-follow-ups.md).
Full real-scene owner review and selected-device verification remain pending; T020/T021
are not completed by the existing study approval.
Routine Penpot synchronization is retired; retain concise repository decisions and
evidence, with [archived designs](../../design/archive/README.md) as optional history.

Historical setup resolved the feature through `.specify/feature.json`. Its JSON `BRANCH` value was
`002-physical-record-opening`, a feature identifier; the verified Git branch is `main`.
The authorized 2026-11-29 transition sets the current `feature_directory` field to
`specs/002-physical-record-opening`. All work stays on that trunk.

## Summary

Replace the iteration-one discovery presentation with one continuously handled Christmas
gift/jacket: browse with automatic lift, tap once to pick up, freshly tap to unwrap,
hold closed, freshly tap to open left-first, optionally swipe to the right inside,
then tap outside to gather and return to the same dated slot. Use source-owned React
components, CSS materials and cancellable basic native Web Animations API (WAAPI), with
semantic state and authorization independent of decorative movement.

Add separately remembered unwrapped progress alongside opened progress, with validated
read-through migration of legacy openings. Preserve the current edition/content model,
local-date calendar behavior, static deployment and explicit external listening. A successful
opening means readable left content plus complete, ready, reachable right content; it does
not require a right-panel visit or animation completion.

## Technical Context

**Language/Version**: Strict TypeScript 6.0.3; Node 24.22.3 via nvm in every shell.

**Primary Dependencies**: React/React DOM 19.3.1, Vite+ 1.6.0, Tailwind 3.4.19,
PostCSS 8.5.33, Autoprefixer 10.6.2. No new runtime dependency. Use existing browser
APIs with capability-safe settling and Safari-compatible production targets.

**Storage**: Visit-local normalized unwrapped/opened sets; silent best-effort localStorage
v2 envelope keyed by edition ID. Read legacy v1 independently, union valid history,
enforce opened ⊆ unwrapped and write v2 only on a successful new milestone.

**Testing**: Existing Vite+ runner, Testing Library 16.3.3 and jsdom 31.0.1; synthetic
fixtures, injected clocks/storage/renderers, controlled promises and lifecycle events.
Recorded live owner review, production-browser journeys and physical Safari checks.

**Target Platform**: Confirmed iPhone SE (2nd generation, A2275), iOS 27.2.1 with its
bundled Safari (27.2 release line). Standard CSS layouts: 375 × 667 and 667 × 375
at 2× density; verify actual layout/visual viewports, zoom, visible controls and rotation.
See [current acceptance scope](../acceptance-scope.md); the old Safari floor is retired.

**Project Type**: Existing frontend-only static React application.

**Usable response**: Formal performance budgets and calibrated timing gates were
retired by the owner on 2026-11-27 under constitution 3.0.0. Reading, actions and exit
remain independent of decorative motion (SC-004); no benchmark campaign is required.

**Constraints**: ≥44 × 44 labelled touch targets, complete vertical reading, stable slots,
one visible active jacket, no required precision gesture, no motion-gated access/progress.
Existing authoring schema, content validation, build-pinned snapshot, date fragments and
relative static base remain authoritative. State/DOM/animation failures have explicit
recoverable outcomes. Progress failure remains silent.

**Scale/Scope**: One visitor, one active edition, 24 dated entries, two monotonic milestones
per date, one active physical scene and two reading panels for every selection type.

**Resolved research**: [research.md](research.md), R1–R10. No outstanding technical or
product clarification blocks planning. Visual tuning and actual device results have defined
later review gates rather than assumed outcomes.

## Constitution Check

The table records the 2026-11-27 planning assessment under constitution 3.0.0.
T001 rechecked it against current constitution 3.1.0 and the current acceptance scope
on 2026-11-29; see [implementation evidence](implementation-evidence.md). Feature 003's
permanent standalone-study exception remains scoped to that completed feature.

| Principle / constraint      | Pre-research                                                       | Post-design assessment and evidence obligation                                                                                                                                                                                                                 |
| --------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| I — Maintainable quality    | PASS: existing strict stack and module boundaries fit              | PASS: pure permission/progress logic, small session reducer, browser motion/storage adapters, source-owned scene; no new dependency; runtime changes require format/lint/types/build                                                                           |
| II — Behavior-focused tests | PASS: acceptance and failure boundaries identified                 | PASS: deterministic matrix in quickstart covers migration, both presentation acknowledgements, dates, content changes, stale work and navigation; visual checks cover physical appearance                                                                      |
| III — Touch-first SE        | PASS: confirmed A2275, two orientations at 2× and explicit actions | Current 2026-11-29 owner direction supersedes pickup labelled panel alternatives with forgiving swipe-only switching; vertical reading/native gesture protections, reduced motion and viewport recovery remain. Actual selected-phone verification is pending. |
| Retired performance scope   | Owner removed formal benchmark gates                               | No required size/Lighthouse/trace/timing evidence; functional motion-independent usability remains required                                                                                                                                                    |
| Static platform/toolchain   | PASS: reuse React/Vite+/npm lockfile and nvm                       | PASS: no runtime server, hosting change or service-worker dependency; existing static/edition/listening contracts retained                                                                                                                                     |
| Scope and authority         | PASS: D1–D3 resolved in current canonical spec                     | PASS: only the explicit 002 changes supersede 001; authored schema stays sufficient; historical drafts do not prescribe implementation                                                                                                                         |
| Design/release gates        | PASS: QR-005/SC-006 and device gates identified                    | R3.C6 baseline accepted; full real-scene owner approval precedes broad integration; selected-phone and publication evidence precede release                                                                                                                    |

**Result:** Both planning reviews PASS, with no unjustified violation or exception.
These historical results assess the design, not delivered behavior. The T001 recheck
records the accepted visual handoff, authorized foundation scope and remaining gates.
Missing live-review/device/measurement evidence blocks its applicable later gate.

## Project Structure

### Documentation (this feature)

```text
specs/002-physical-record-opening/
├── spec.md                         # Canonical clarified requirements (existing)
├── checklists/requirements.md      # Existing specification checklist
├── plan.md                         # This plan
├── research.md                     # Phase 0 decisions/rationale/alternatives
├── data-model.md                   # Phase 1 entities, validation, transitions
├── contracts/
│   ├── record-interaction.md       # Visitor states, actions, rendering/readiness
│   ├── record-progress.md          # Storage versioning, migration and invariants
│   └── navigation.md               # Fragments, entry causes, interruption/return
└── quickstart.md                   # Runnable validation and evidence guide
```

The implementation task breakdown is recorded in [tasks.md](tasks.md). The
[live-study README](../../tools/record-material-study/README.md#current-handoff)
owns the current design handoff and links its evidence; [design/penpot.md](design/penpot.md)
preserves historical explorations. Later implementation work can add
`implementation-evidence.md` for measured results.

### Source Code (repository root)

```text
src/
├── domain/
│   ├── edition.ts                 # Existing validated authored shape
│   ├── calendar.ts                # Extend independent wrapping/action capabilities
│   └── progress.ts                # Two-set validation/normalization/migration
├── browser/
│   ├── clock.ts                   # Existing fresh-date/lifecycle checks
│   ├── edition-loader.ts          # Existing build snapshot/retry
│   ├── navigation.ts              # Date-only routes, entry-cause integration
│   ├── progress-store.ts          # v1/v2 recovery and best-effort v2 writes
│   ├── useRecordMotion.ts         # Existing visible collection motion
│   └── useRecordSceneMotion.ts    # Proposed cancellable scene/geometry adapter
├── app/
│   ├── CalendarApp.tsx            # Orchestrate collection and active scene
│   ├── useCalendarSession.ts      # Guarded pickup/unwrap/open/panel/outside-return actions
│   ├── record-handling.ts         # Proposed pure semantic transition reducer
│   ├── ReadableDiscovery.tsx      # Left-readability + complete-right acknowledgement
│   └── DiscoveryBoundary.tsx      # Recoverable content/render failures
├── components/
│   ├── Calendar.tsx              # Fixed slots, inspection, active source gap
│   ├── CalendarDoor.tsx          # Independent labels/wrapping/capabilities
│   ├── RecordScene.tsx            # Proposed one-visible-object handling scene
│   ├── RecordJacket.tsx           # Proposed shared paper/cover/spine/panel surfaces
│   ├── RecordInside.tsx           # Proposed complete two-panel reading projection
│   ├── RecordCover.tsx            # Reuse proportions/fallback, gate artwork inputs
│   ├── CalendarModal.tsx          # Existing Help/shared modal behavior as applicable
│   └── TouchAction.tsx            # Reuse labelled controls and shared states
├── content/                       # Existing edition/artwork authoring
└── styles/calendar.css            # Shared materials, layout and motion tokens
tests/
├── unit/                          # Progress, capabilities, semantic transition cases
├── integration/                   # Journey, lifecycle, migration, failures, navigation
└── fixtures/                      # Synthetic content/browser doubles/frozen timing data
tooling/validate-edition-plugin.ts  # Existing publication boundary
```

**Structure Decision:** Extend the existing single frontend project. Proposed modules
separate responsibilities demanded by the feature; exact private helper names may follow
implementation needs. Replace the old pickup-immediately-reveals composition in
`CalendarApp`, `DiscoveryPreview` and `DiscoveryView` through these boundaries. Keep
inherited domain/publication regression coverage while updating explicitly superseded
presentation assertions.

## Phase 0 — Research Outcome

Research agents examined progress, navigation/readiness and motion independently. The
consolidated [research](research.md) selects:

1. Versioned two-set storage with legacy salvage and monotonic union.
2. Independent date/content/progress authorization for pickup, cover, unwrap and open.
3. Candidate-bound committed acknowledgements; generation changes cancel stale work.
4. Date-only fragments; live pickup enters held state, retained-opened cold links read left.
5. One visible active jacket, fixed source slots and current-geometry return.
6. Basic cancellable WAAPI/CSS, with semantic access independent of decoration.
7. Full identity/type on left; all labelled trivia/notes on right; no content-schema change.
8. Existing toolchain/test adapters and bounded source-owned components.
9. Permission-gated local artwork, unchanged explicit listening and static deployment.
10. Limited live review and selected-phone verification; formal performance protocols retired on 2026-11-27.

## Phase 1 — Design and Contracts

### Semantic flow and progress

Use the [data model](data-model.md) and [interaction contract](contracts/record-interaction.md).
The session owns intent/permission/selected panel; the renderer owns geometry/decorative
motion. Inspect and pickup create no milestone. Explicit unwrapping presents a usable
closed cover/fallback and can then establish U. Explicit opening presents readable left
plus all right content ready/reachable and can then establish O. O implies U; U never
implies O. Artwork success, animation completion and panel visitation are not boundaries.

Separate candidates for unwrap/open retain current edition/date/snapshot/generation and
expected stage. Verify them before disclosure and commit; exits invalidate synchronously.
Panel switching changes the semantic destination immediately without another progress
candidate. Error boundaries cover both panels so failed right rendering prevents new O.

### Geometry and reading

Measure the actual in-slot pose before changing layout/scroll locks. Position the selected
holder and extraction path fully in the usable viewport, remeasure current geometry,
extract the same jacket with the collection unveiled, then center it as the cream veil
appears. Transfer rendering ownership in one paint, leaving a gap/divider; relative
neighboring-slot positions stay stable through page movement. Keep one scene through
wrapped hold, paper removal, closed cover, hinge and both reading positions. Use separate
transforms for travel, tilt and fold. Bound detailed layers to the active jacket; collection
scrolling remains native. Controls stay outside scaled surfaces and readable text can grow vertically.

Immediately usable reading must coexist with the brief connected two-panel cue. The live
limited review must verify this tension rather than treating a mounted hidden panel as
success. Panel action and exit can supersede decoration immediately. Outside return gathers
closed first if open, positions the current selected holder, approaches as the veil fades,
then visibly inserts. Remeasure after owned positioning or viewport changes and resume
browsing at the final selected-holder position, without restoring an obsolete pickup offset.
The outside target stays reachable throughout; repeated outside return can settle immediately.
Use the specified coherent settle/fade and selected-divider recovery if the route is impossible.
Viewport/lifecycle changes rebase motion and retain the selected readable panel.

The owner accepted R3.C6's existing material/reading/unwrap/fold/handling on 2026-11-27.
Retain paper exit and opening pacing. [S01–S03](design/study-follow-ups.md) records the
earlier material study's labelled panel travel/optional swipe and separate pickup study.
The later 2026-11-29 owner direction makes swipe the sole pickup panel input, removing
left/right/overview buttons while preserving the same commands and native vertical
scroll/selection/pinch/Safari-edge protections. Pickup's ordinary reading input settles
opening immediately; a fresh contact is needed to switch afterward. Independent material
controls remain. These explorations do not implement storage/routing or complete T020/T021;
affected/inherited/material `swipe-r1` browser, repository and document checks pass,
with owner review pending at delivery. [Delivery](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#swipe-only-delivery-and-verification--2026-11-29).
The owner subsequently clarified **“Accept all three designs”**: current quiet/swipe
UI, collection presentation and the full standalone inherited journey are accepted,
with no adjustment requested. [Three-area acceptance](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#three-area-owner-design-acceptance--2026-11-29).
No new environment/device/check outcomes or further execution authorization follow.
Real-scene T020/T021, S02 physical Safari, feature 003 T035–T040 and production/release
gates remain pending; standalone acceptance does not establish their formal verification.
That paragraph records the acceptance checkpoint. Later owner authority starts
feature 003 T035 and its narrow pickup scroll-ownership repair; [current verification
and outcomes](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#t035-task-by-task-execution--2026-11-29)
do not complete this feature's real-scene or production-integration tasks.
T035 is now [complete](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#t035-completion--2026-11-29);
feature 003's [T037 review record and Photo 1-only scope](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#photo-1-only-review-and-retirement--2026-11-29)
are complete. T036 preserves the actual [owner-reported full V7 pass](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r1/phone.md).
**2026-11-29 OWNER WAIVER:** remaining feature 003 T036 / QR-001 / SC-005 phone
evidence is durably waived; its acceptance is COMPLETE and phases 4/5 are closed.
Unknown facts remain unrecorded, with no further feature 003 phone follow-up.
[Current closure](../003-macro-vinyl-background/tasks.md#owner-waiver-and-current-continuation--2026-11-29)
retains no tuning/evidence reuse; feature 002 real-component T020/T021, separate S02
Safari and production/release gates remain pending, with all feature 002 checkboxes unchanged.

### External interfaces

- [Record interaction](contracts/record-interaction.md): touch actions, safe disclosure,
  both-panel readiness, artwork/failure behavior and motion invariants.
- [Record progress](contracts/record-progress.md): v2 envelope, v1 import, validation,
  recovery, persistence and idempotence.
- [Navigation](contracts/navigation.md): compatible fragments, cold/history entry,
  explicit pickup and retry/return.
- Existing [edition content contract](../001-music-advent-calendar/contracts/edition-content.md):
  unchanged authoring format. Listening remains an explicit external HTTP(S) link; no
  application API or service integration is introduced.

### Delivery ordering and review gates

1. Recheck constitution and contract consistency against the accepted study baseline and
   future study decisions. Evolve deterministic domain/progress and session contracts.
2. Develop a limited synthetic live scene, informed by the live study and concise
   repository decisions/evidence. Cover the required poses, panels, long text, types and
   viewports. Record owner QR-005/SC-006 approval of construction and physical handling;
   the standalone study does not itself satisfy this gate. No Penpot synchronization
   is required.
3. Only after that approval, broadly integrate the selected presentation with calendar,
   storage, routing, lifecycle and content boundaries; retain meaningful regressions.
4. Run the [validation guide](quickstart.md), including all automated gates, production
   journeys and the confirmed A2275/iOS 27.2.1 bundled Safari. Record results and
   inherited publication/release blockers; no earlier iteration result substitutes for these.

This sequence guides later task generation; Phase 1 ends with design artifacts.

## Acceptance and Risk Coverage

| Scope                              | Planned evidence                                                                                                                                              |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| US1; FR-001–009; SC-001, 006       | Fixed-slot inspection, extraction/wrapping/hinge/panel/return touch recordings and live owner review; semantic action integration tests                       |
| US1 boundaries; FR-010–012; SC-002 | No artwork before eligible unwrap; two committed milestone boundaries; return without open; no-right-visit success; incomplete-panel rejection; v1/v2 restore |
| US2; FR-003, 013; SC-005           | Controlled local-date/rollback/midnight/resume and content-availability matrix; no future supplied/empty leak; unlimited catch-up/year boundaries             |
| US3; FR-008–017; SC-003, 005       | Long text/types, artwork failures, content changes, repeated intent/history, reduced motion, selected-panel retention and swipe/scroll arbitration            |
| QR-001–002; SC-003                 | Both A2275 orientations at 2×, actual Safari controls/viewports, ≥44 × 44 controls and physical-phone production records                                      |
| QR-003–004; SC-004                 | Reading/action/exit usable during motion; interruption and gesture outcomes, without timed benchmark batches                                                  |
| Inherited calendar contract        | Existing validation/build, date/schedule, storage, retry, navigation, maintenance, listening and publication regression suites                                |

Highest-risk seams are cover permission during an uncommitted unwrap, right-panel render
readiness, same-date stale completions, old history migration, 3D text readability and
return geometry after rotation. The contracts specify guarded boundaries and the quickstart
provides positive, negative and interruption cases for each.

## Complexity Tracking

No constitutional violations or exceptions. The scene reducer, two-set progress and
motion adapter each address explicit behavior; no speculative framework or extra runtime
dependency is planned.

## Planning Validation

- Pinned Node 24.22.3 selected and verified; scoped `vp fmt --check` passes for all seven
  generated Markdown artifacts after formatting.
- All 33 local Markdown links/anchors resolve; generated documents use project-relative
  references and contain no unresolved clarification or template markers.
- Reviewed all feature FR/QR/SC groups, inherited behavior, the two milestone boundaries,
  migration, navigation, interruption rules and measurement conditions for consistency.
- Documentation-only verification is sufficient for this checkpoint under constitution II
  and the workflow gates: runtime behavior is unchanged. Application tests/build, live review,
  physical-device checks are later implementation evidence. Formal performance gates
  were subsequently retired on 2026-11-27.
