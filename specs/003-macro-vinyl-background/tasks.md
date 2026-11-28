---
description: "Executable, story-organized delivery tasks for the photographic turntable study"
---

# Tasks: Scroll-coupled photographic turntable background

**Input**: Design documents from `specs/003-macro-vinyl-background/`.

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [prepared-assets contract](contracts/prepared-assets.md), [study contract](contracts/turntable-study.md), and [quickstart.md](quickstart.md). Apply [constitution 3.0.0](../../.specify/memory/constitution.md), [current acceptance scope](../acceptance-scope.md), and the inherited [002 interaction contract](../002-physical-record-opening/contracts/record-interaction.md).

**Status**: Task generation only, 2026-11-28. All delivery tasks are initially unchecked. Explicit implementation authorization is the first prerequisite; asset preparation, runtime implementation, live review and phone verification are future work.

**Tests**: Behavior-focused checks are requested by spec QR-002, SC-002–005 and the V1–V8 validation scenarios. Extend the existing browser driver for observable choice, scroll and recovery behavior, with controlled readiness/frame ordering. Add each story's regression scenarios before its corresponding runtime implementation and confirm the relevant failures. Preparation fidelity uses reproducibility checks and visual evidence; assertions must not duplicate the rotation formula or fix an artistic gain. No TDD approach is imposed on visual preparation.

**Organization**: Tasks are grouped by user story, with US1's preparation and static-comparison checkpoints preserving the plan's sequential delivery. Equal-priority P1 stories follow specification order. Task phases below are distinct from the plan's delivery-phase numbers; the mapping is explicit below.

## Format: `[ID] [P?] [Story] Description`

- `[P]` identifies an optional, file-independent task within a named ready batch. Complete its prerequisites before starting that batch. Sequential execution remains the default.
- `[US1]`, `[US2]`, `[US3]` map exactly to the specification's stories.
- Every task names repository-relative implementation or evidence paths. Paths for future outputs are deliberate creation targets, not claims that files exist.
- Field citations use the exact entity heading and field from `data-model.md`, for example `Comparison choice.requestedId`; each link resolves to that entity's canonical definitions. These headings are documentation names, not prescribed JavaScript class names.

## Path Conventions

- Standalone implementation: `tools/record-pickup-study/index.html`, `study.css`, `study.js`, and new `turntable.js` in that same directory; retain deferred classic scripts and direct-file compatibility.
- Preparation: `tools/record-pickup-study/prepare-turntable.py`, `requirements-preparation.txt`, and `assets/turntable/` in that same directory.
- Evidence: `tools/record-pickup-study/evidence/s03-macro-vinyl/r1/README.md` is the first revision's phase/check index. Keep captures, source-scale comparisons and browser reports beside it; use fresh later revision directories for changed outputs.
- Record completed task IDs, exact recipe/scene revisions, actual outcomes and blockers in that evidence index and link them from the completed task. Store source-integrity values locally in the recipe; diagnostic output uses safe field/error categories.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Establish authorized execution, the pinned tools and a freshly inspected baseline.

**Prerequisites**: Completed design documents and this task list; no asset/runtime work before T001.

**Outputs / exit evidence**: Authorization record, usable preparation environment and browser, and an attributed live-baseline record. Missing permission/tooling blocks the applicable work.

- [ ] T001 Confirm explicit asset/runtime implementation authorization and Git `main`, then record its scope/date and the selected plan delivery sequence in `specs/003-macro-vinyl-background/tasks.md`; retain existing owner changes and the three root originals identified by `specs/003-macro-vinyl-background/contracts/prepared-assets.md`.
- [ ] T002 Select and verify `.nvmrc` in each shell using the preamble in `specs/003-macro-vinyl-background/quickstart.md`, use `vp pm ci` only if a clean install is needed, create `tools/record-pickup-study/requirements-preparation.txt` with the planned Pillow pin after checking interpreter support, provision its isolated environment, resolve an existing executable through `CHROME_BIN`, and document actual versions/setup in `tools/record-pickup-study/assets/README.md` without changing global defaults.
- [ ] T003 Inspect `tools/record-material-study/index.html` and then `tools/record-pickup-study/index.html` live following their README sequences, using direct files or the owner's existing visible server; record same-jacket pickup/reading/return, current centered sleeve geometry, viewport and console observations in `tools/record-pickup-study/evidence/s03-macro-vinyl/r1/README.md` before any visual implementation.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Establish shared evidence and measured source identities before the story implementations.

**Prerequisites**: T001–T003. This phase blocks every story.

**Outputs / exit evidence**: Revisioned phase tracking and measured source inventory, with the originals preserved and no assumed historical geometry. Research R1/R9 and plan delivery phase 1 apply.

- [ ] T004 Establish the delivery-phase entries and check/outcome format in `tools/record-pickup-study/evidence/s03-macro-vinyl/r1/README.md`, preserving T003's observations and implementing the canonical definitions of [Phase completion and evidence.phase](data-model.md#6-phase-completion-and-evidence), [Phase completion and evidence.taskIds](data-model.md#6-phase-completion-and-evidence), [Phase completion and evidence.status](data-model.md#6-phase-completion-and-evidence), [Phase completion and evidence.prerequisites](data-model.md#6-phase-completion-and-evidence), [Phase completion and evidence.outputs](data-model.md#6-phase-completion-and-evidence), [Phase completion and evidence.checks](data-model.md#6-phase-completion-and-evidence), [Phase completion and evidence.ownerFeedback](data-model.md#6-phase-completion-and-evidence), [Phase completion and evidence.deviceRecord](data-model.md#6-phase-completion-and-evidence), [Phase completion and evidence.pendingGates](data-model.md#6-phase-completion-and-evidence), [Phase completion and evidence.decisions](data-model.md#6-phase-completion-and-evidence), and [Phase completion and evidence.nextAction](data-model.md#6-phase-completion-and-evidence); populate only actual results and identify all future exits as pending.
- [ ] T005 Measure the three originals and create the source inventory in `tools/record-pickup-study/assets/turntable/preparation-r1.json`, with source relationships documented in `tools/record-pickup-study/assets/README.md`, implementing [Source photograph.id](data-model.md#1-source-photograph), [Source photograph.path](data-model.md#1-source-photograph), [Source photograph.role](data-model.md#1-source-photograph), [Source photograph.format](data-model.md#1-source-photograph), [Source photograph.width](data-model.md#1-source-photograph), [Source photograph.height](data-model.md#1-source-photograph), [Source photograph.byteLength](data-model.md#1-source-photograph), [Source photograph.integrity](data-model.md#1-source-photograph), [Source photograph.alphaSummary](data-model.md#1-source-photograph), [Source photograph.colourProfile](data-model.md#1-source-photograph), and [Source photograph.provenance](data-model.md#1-source-photograph); use this inventory for later unchanged-input verification.

**Checkpoint**: Shared prerequisites are ready. Begin US1 preparation; later stories remain dependent on its registered scene.

---

## Phase 3: User Story 1 — Compare convincing prepared photographs (Priority: P1) — MVP

**Goal**: Provide faithful prepared photographs on one registered static player, starting with Photo 1, with in-place A/B choice, full-turn inspection and recoverable loading/failure states.

**Independent test**: Run quickstart V1–V3 at 375 × 667 and 667 × 375 CSS pixels, 2× density: compare originals and source-scale preparations, inspect both candidates through a full turn at matching introduction/lower positions, switch without changing foreground state, and exercise delayed/failed/A/B/A requests. This increment is testable with static/manual angles before native-scroll coupling exists.

### US1-A: Calibration and preparation — plan delivery phase 1

**Prerequisites**: Phase 2 complete. Prepare Photo 1 first, then the neutral rim and remaining copies.

**Outputs**: Measured recipe/landmarks/masks, original-detail derivatives, asset mappings and V1 evidence.

- [ ] T006 [US1] Calibrate Photo 1's spindle, outer boundary, groove rings and label in `tools/record-pickup-study/assets/turntable/landmarks-r1.json` and `tools/record-pickup-study/assets/turntable/preparation-r1.json`, comparing the least complex adequate correction with independent residual checks per research R2; implement [Preparation record and derivative.sourceLandmarks](data-model.md#2-preparation-record-and-derivative) and [Preparation record and derivative.fit](data-model.md#2-preparation-record-and-derivative), and retain source-scale assessment views beside `tools/record-pickup-study/evidence/s03-macro-vinyl/r1/README.md` (FR-004).
- [ ] T007 [US1] Implement the recipe-driven offline entry point in `tools/record-pickup-study/prepare-turntable.py` per prepared-assets contract §§1–3, accepting explicit recipe/fresh-output paths, validating geometry and destinations before writes, checking source integrity and returning concise nonzero error categories; implement [Preparation record and derivative.revision](data-model.md#2-preparation-record-and-derivative), [Preparation record and derivative.sourceId](data-model.md#2-preparation-record-and-derivative), [Preparation record and derivative.export](data-model.md#2-preparation-record-and-derivative), and [Preparation record and derivative.outputs](data-model.md#2-preparation-record-and-derivative), and document the exact reproducible invocation in `tools/record-pickup-study/assets/README.md` (FR-006).
- [ ] T008 [US1] Prepare `tools/record-pickup-study/assets/turntable/photo-1-r1.png` using the measured correction and restrained source-based stand/exterior repair, with masks/donor regions recorded beside `tools/record-pickup-study/assets/turntable/preparation-r1.json`; implement [Preparation record and derivative.crop](data-model.md#2-preparation-record-and-derivative), [Preparation record and derivative.repairMasks](data-model.md#2-preparation-record-and-derivative), and [Preparation record and derivative.repairDonors](data-model.md#2-preparation-record-and-derivative), retaining an explicit repair-versus-trim comparison if needed and source-scale label/groove/edge evidence in `tools/record-pickup-study/evidence/s03-macro-vinyl/r1/README.md` (FR-004/006).
- [ ] T009 [US1] Measure player spindle/rim/mat and fixed overlaps in `tools/record-pickup-study/assets/turntable/landmarks-r1.json`, then prepare `tools/record-pickup-study/assets/turntable/platter-neutral-r1.png` with recorded circular-plane/projection registration and sector repairs in `tools/record-pickup-study/assets/turntable/preparation-r1.json`; implement [Preparation record and derivative.neutralization](data-model.md#2-preparation-record-and-derivative), inspecting chroma and luminance, dot spacing and full-turn coverage against fixed references per research R2/R3 (FR-003/005/006).
- [ ] T010 [US1] Create `tools/record-pickup-study/assets/turntable/photo-2-source.png` and `tools/record-pickup-study/assets/turntable/player-source.webp` from their originals, measure Photo 2 independently and prepare `tools/record-pickup-study/assets/turntable/hardware-r1.png` only if measured fixed overlap/spindle treatment requires it; record derivative purposes, alpha handling, shared coordinates and source-specific alignment/crop/orientation differences in `tools/record-pickup-study/assets/turntable/preparation-r1.json` and `tools/record-pickup-study/assets/README.md` per prepared-assets contract §§1–4 (FR-003/006/008).
- [ ] T011 [US1] Execute V1 and the preparation-interface rejection checks from `tools/record-pickup-study/prepare-turntable.py` using synthetic invalid recipes and fresh output directories, covering invalid/nonfinite/singular geometry, missing source, unsafe destination, export failure and integrity mismatch; reproduce valid exports, verify all originals unchanged and inspect full-detail Photo 1/rim/Photo 2 results, then record [Preparation record and derivative.evidence](data-model.md#2-preparation-record-and-derivative) and [Preparation record and derivative.reviewStatus](data-model.md#2-preparation-record-and-derivative) in `tools/record-pickup-study/assets/turntable/preparation-r1.json` with outcomes in `tools/record-pickup-study/evidence/s03-macro-vinyl/r1/README.md` (SC-001; plan delivery phase 1 exit).

**Preparation exit / stop rule**: T011 must identify repeatable outputs, clean full-turn source geometry/rim and attributable fidelity findings. Unresolved defects block static assembly; reproducibility alone is not visual approval.

### US1-B: Static scene and live comparison — plan delivery phase 2

**Prerequisites**: US1-A exit. Implement the prepared-assets consumer and study contract §§1–2/6.

**Outputs**: Registered layers, safe readiness, labelled A/B and inspection controls, both-orientation framing and V2/V3 evidence.

#### Tests before corresponding runtime implementation

- [ ] T012 [US1] Extend `tools/record-pickup-study/verify-pickup.mjs` with US1 V2/V3 scenarios, controlled image-load/decode completion and explicit scenario groups for staged runs: initial Photo 1, direct-file readiness, in-place switching, A/B/A and stale success/error, candidate/shared-layer retry, invalid calibration/initialization fallback, inspection steps and hidden held controls; assert rendered state/foreground continuity, use fresh `STUDY_OUTPUT`, define stable control/layer selectors, and confirm relevant failures before T013–T018.

#### Implementation

- [ ] T013 [P] [US1] Add the dark-base/fixed-player/common-moving-group/fixed-occluder markup, labelled photo chooser, reserved feedback, retry actions and expandable coarse/fine full-turn controls to `tools/record-pickup-study/index.html` using T012's selectors; load `turntable.js` before `study.js` in deferred classic-script order and apply the decorative/labelled-control separation from study contract §§1/6 (FR-001/007/017).
- [ ] T014 [P] [US1] Implement source-registered layer placement, both-orientation framing, localized heading backing, pointer-transparent decoration, state feedback and ≥44 × 44 browsing-control layouts in `tools/record-pickup-study/study.css` using T012's selectors; retire active café blur, preserve centered square sleeves/date geometry, and reserve usable introduction/lower-collection and short-landscape control space per study contract §1 (FR-002/003/018; QR-001).
- [ ] T015 [US1] Implement validated static scene configuration and required-shared-layer readiness/retry in `tools/record-pickup-study/turntable.js`, including dark fallback on invalid configuration or incomplete assembly and the research R3 transform order; implement [Mounted scene configuration.revision](data-model.md#3-mounted-scene-configuration), [Mounted scene configuration.playerExtent](data-model.md#3-mounted-scene-configuration), [Mounted scene configuration.playerPivot](data-model.md#3-mounted-scene-configuration), [Mounted scene configuration.platterPlane](data-model.md#3-mounted-scene-configuration), [Mounted scene configuration.recordMount](data-model.md#3-mounted-scene-configuration), [Mounted scene configuration.candidates](data-model.md#3-mounted-scene-configuration), [Mounted scene configuration.fixedOccluders](data-model.md#3-mounted-scene-configuration), [Mounted scene configuration.placement](data-model.md#3-mounted-scene-configuration), [Mounted scene configuration.gain](data-model.md#3-mounted-scene-configuration), and [Mounted scene configuration.tonalTreatment](data-model.md#3-mounted-scene-configuration) from the accepted preparation outputs (FR-002/003/005/006/008/017).
- [ ] T016 [US1] Implement detached-image load/decode, latest-request ownership, direct current-pose commits, retry and showing-versus-requested feedback in `tools/record-pickup-study/turntable.js` per study contract §§1–2, implementing [Comparison choice.requestedId](data-model.md#4-comparison-choice), [Comparison choice.displayedId](data-model.md#4-comparison-choice), [Comparison choice.requestGeneration](data-model.md#4-comparison-choice), [Comparison choice.status](data-model.md#4-comparison-choice), [Comparison choice.pendingImage](data-model.md#4-comparison-choice), [Comparison choice.errorKind](data-model.md#4-comparison-choice), and [Comparison choice.chooserVisible](data-model.md#4-comparison-choice); cover reselection of the displayed photo while another is pending and load fallback where decode is unavailable (FR-007–009/017).
- [ ] T017 [US1] Implement the optional manual-angle lab and common-angle/suspension primitives in `tools/record-pickup-study/turntable.js` per study contract §6, implementing [Browsing pose and geometry epoch.inspectionAngle](data-model.md#5-browsing-pose-and-geometry-epoch), [Browsing pose and geometry epoch.displayedAngle](data-model.md#5-browsing-pose-and-geometry-epoch), [Browsing pose and geometry epoch.suspensions](data-model.md#5-browsing-pose-and-geometry-epoch), and [Browsing pose and geometry epoch.frameGeneration](data-model.md#5-browsing-pose-and-geometry-epoch); route both moving layers through one pose, preserve it on choice changes, and expose inspection-exit/rebase hooks for subsequent coupling (FR-003/008; V2).
- [ ] T018 [US1] Connect fail-isolated background initialization, ordinary-browsing chooser visibility and inspection exit at pickup in `tools/record-pickup-study/study.js`, restoring controls only after final return and preserving the existing jacket/veil/outside-tap ownership when decoration is unavailable; verify that hidden controls have no active hit targets per study contract §§1/4/6 (FR-001/007/017/018).
- [ ] T019 [US1] Run the implemented V2/V3 browser scenarios and inspect both candidates through a full turn at matching introduction/lower positions in both target orientations at 2×, in direct-file and existing static-server modes; store matching captures, source-specific differences, console findings, readiness failures and geometry/fringe/rim/logo/spindle findings in `tools/record-pickup-study/evidence/s03-macro-vinyl/r1/README.md`, resolving preparation/registration defects before advancing (SC-001/002; plan delivery phase 2 exit).
- [ ] T020 [US1] Publish the working static-comparison review sequence, reproducible preparation invocation and proposed-versus-reviewed source/framing decisions in `tools/record-pickup-study/README.md` and `tools/record-pickup-study/assets/README.md`, linking T019's evidence and keeping scroll-motion/owner/phone outcomes pending; update `tools/record-material-study/README.md` and `readme.md` current-review pointers only now that the new live revision exists (QR-002–004).

**Checkpoint**: US1 is an independently reviewable static-comparison MVP. Its completion requires V1–V3 evidence, not US2's movement. Unresolved source or registration defects stop dependent motion work. Final feature owner/device acceptance remains in Phase 6.

---

## Phase 4: User Story 2 — Feel the record follow browsing (Priority: P1)

**Goal**: Couple the registered record/rim to actual native document travel, including immediate reversal, momentum, stops and clamped boundaries.

**Prerequisites**: US1's static-scene exit. This is the first part of plan delivery phase 3.

**Independent test**: Run V4 for both photos/orientations, including short forward/reverse travel without changing the lifted sleeve, same-position restoration, flick/stop, both boundaries and lower-sleeve bright/dark poses. Check fixed chassis reference points and shared moving-layer displacement without asserting an artistic gain. Handling interruption acceptance belongs to US3.

**Outputs / exit evidence**: Native-scroll controller integration and attributable V4 results; actual Safari elasticity and owner's motion-feel judgment remain in Phase 6.

### Tests before corresponding implementation

- [ ] T021 [US2] Add V4 input-driven scroll and controlled-frame scenarios to `tools/record-pickup-study/verify-pickup.mjs`, covering unchanged-nearest-sleeve movement, next-eligible-update reversal, same-position restoration, native momentum/stop, fractional position, clamped boundary samples and stationary chassis/arm controls; record any unreproducible desktop elasticity as pending and confirm relevant failures before T022–T023.

### Implementation

- [ ] T022 [US2] Implement anchored native-position updates and angle-preserving rebase operations in `tools/record-pickup-study/turntable.js` per research R5 and study contract §3, implementing [Browsing pose and geometry epoch.anchorAngle](data-model.md#5-browsing-pose-and-geometry-epoch), [Browsing pose and geometry epoch.anchorY](data-model.md#5-browsing-pose-and-geometry-epoch), [Browsing pose and geometry epoch.maxScrollY](data-model.md#5-browsing-pose-and-geometry-epoch), and [Browsing pose and geometry epoch.gain](data-model.md#5-browsing-pose-and-geometry-epoch); use T017's common pose and generation ownership, wire inspection exit to real rebasing, and retain logical eligible pose while assets load (FR-010/011).
- [ ] T023 [US2] Integrate eligible background sampling into the existing `browse()` / `scheduleBrowse()` frame path in `tools/record-pickup-study/study.js` before unchanged-nearest early returns, rechecking current suspension/frame ownership at execution and adding no independent animation loop, easing or touch-delta source; preserve direct sleeve pickup and native document input per study contract §§3–4 (FR-003/010/011).
- [ ] T024 [P] [US2] Document the implemented proposed gain, initial orientations and matching-position normal-speed comparison procedure in `tools/record-pickup-study/assets/README.md` and `tools/record-pickup-study/README.md`, deriving settings from `tools/record-pickup-study/turntable.js` and distinguishing design choices from acceptance thresholds (FR-008/010; QR-003).
- [ ] T025 [P] [US2] Run the V4 scenario group in `tools/record-pickup-study/verify-pickup.mjs` after T023 and inspect slow reversals/flick-stop/lower-gutter cues for both candidates and orientations at normal speed; record actual input, fixed/moving reference outcomes, dot/reflection observations and pending phone/owner judgments in `tools/record-pickup-study/evidence/s03-macro-vinyl/r1/README.md` (SC-003).

**Checkpoint**: Ordinary browsing passes V4 independently. Continue US3 before claiming plan delivery phase 3 or the integrated feature complete.

---

## Phase 5: User Story 3 — Read and return without a background jump (Priority: P2)

**Goal**: Freeze at pickup, preserve the accepted jacket journey and resume only future travel after return, preference, lifecycle, viewport and zoom boundaries.

**Prerequisites**: US2's observable coupling plus US1 choice/inspection. This completes plan delivery phase 3.

**Independent test**: Execute V3's held/reduced/zoomed completion cases and V5–V6: wrapped/unwrapped holds, both reading panels and long scrolling, interrupted gather/return, selected-divider recovery, wrapping resets, queued frames, overlapping suspension reasons, restored positions, orientation/toolbar changes and native zoom. Compare the displayed pose before/after each boundary and verify one usable jacket scene. Actual phone background/resume is the final device gate.

**Outputs / exit evidence**: Explicit freeze/rebase integration and deterministic interruption/race results, with phone-specific outcomes pending until measured.

### Tests before corresponding implementation

- [ ] T026 [US3] Extend `tools/record-pickup-study/verify-pickup.mjs` with V3/V5 controlled pickup-frame and image-readiness races, all held/reading/return stages, offscreen/lost-geometry recovery, repeated return and wrapping resets while browsing/held; assert latest eligible pickup pose, frozen subsequent frames, final-position continuation, one jacket and usable fallback, and confirm relevant failures before T028–T029/T032.
- [ ] T027 [US3] Add V6 preference/lifecycle/restoration/viewport scenarios to `tools/record-pickup-study/verify-pickup.mjs`, including queued work before suspension, independently overlapping reasons, focus versus pageshow ordering, restored lower scroll, stable toolbar fit versus true refit, zoom/pan and readiness after suspended range changes; label synthetic device signals as supplementary and confirm relevant failures before T030–T032.

### Implementation

- [ ] T028 [US3] Implement synchronous latest-eligible pickup flush followed by held suspension/invalidation in `tools/record-pickup-study/turntable.js` and invoke it before `active` assignment/layout mutation in `tools/record-pickup-study/study.js`; repeated pickup and panel/held scrolling must retain the frozen pose throughout pickup, wrapped/closed hold, unwrap, fold, gather and return per study contract §4 (FR-012).
- [ ] T029 [US3] Integrate final-return, `locate()`, `recover()` and `resetSamples()` boundaries in `tools/record-pickup-study/study.js` using `tools/record-pickup-study/turntable.js` rebase operations: complete foreground/viewport recovery first, anchor the frozen pose at final document position, clear only the relevant suspension and make repeated completion idempotent; held resets finish return before preserving/rebasing browsing position and choice (FR-013; V5).
- [ ] T030 [US3] Implement reduced-motion, visibility, blur/focus, pagehide/pageshow and initial restored-scroll suspension/recovery in `tools/record-pickup-study/turntable.js`, with ordered foreground recovery hooks in `tools/record-pickup-study/study.js`; apply [Browsing pose and geometry epoch.suspensions](data-model.md#5-browsing-pose-and-geometry-epoch) and [Browsing pose and geometry epoch.frameGeneration](data-model.md#5-browsing-pose-and-geometry-epoch) to freeze displayed pose, discard stale frames, remove only the applicable reason and rebase after settled layout per study contract §5 (FR-014/015).
- [ ] T031 [US3] Implement stable-size/orientation fitting and native-zoom pause/resume in `tools/record-pickup-study/turntable.js`, coordinating `viewport()` recovery in `tools/record-pickup-study/study.js` and stable viewport units in `tools/record-pickup-study/study.css`; implement [Browsing pose and geometry epoch.geometryEpoch](data-model.md#5-browsing-pose-and-geometry-epoch) and [Browsing pose and geometry epoch.geometrySignature](data-model.md#5-browsing-pose-and-geometry-epoch), preserve toolbar-only spindle placement, rebase geometry-induced range changes, and retain native pinch/pan with conservative missing-viewport handling per research R6 (FR-016).
- [ ] T032 [US3] Complete deferred-choice and inspection integration in `tools/record-pickup-study/turntable.js` and `tools/record-pickup-study/study.js` so ready images commit at the current common pose during held/reduced/zoomed/refitting states, without clearing suspension or exposing hidden controls; ensure inspection exit/pickup rebases before handling, controller/shared-asset failure preserves foreground actions, and late callbacks cannot restore obsolete geometry (FR-009/012/014–018).
- [ ] T033 [P] [US3] Run the V3 held/preference/zoom race cases and V5–V6 scenario groups from `tools/record-pickup-study/verify-pickup.mjs`, including long/unbroken text and missing-decoration journeys, then record freeze/rebase, restored-position, focus/geometry and current-slot recovery results in `tools/record-pickup-study/evidence/s03-macro-vinyl/r1/README.md`; keep real Safari toolbar/elasticity/pinch/background checks explicitly pending (SC-004; plan delivery phase 3 exit).
- [ ] T034 [P] [US3] Update the implemented continuity/recovery walkthrough and runnable scenario-group commands in `tools/record-pickup-study/README.md` and `specs/003-macro-vinyl-background/quickstart.md` after T032, including pending owner/device gates, the actual control labels and fresh-output requirement; preserve historical evidence attribution and inherited feature 002 review status (FR-018; QR-002–004).

**Checkpoint**: Automated story-level behavior is ready for integrated review. This is not a physical-Safari or affirmative owner result.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Complete plan delivery phase 4 verification/review, then phase 5 feedback-led tuning and final evidence reconciliation.

**Prerequisites**: US1–US3 exits. T038 requires actual review feedback; final completion requires the applicable affirmative owner and actual phone outcomes.

**Outputs / exit evidence**: Fresh integrated checks, matching visual evidence, attributed phone/owner records, subsequent tuning revisions if requested, and completed-task links with remaining blockers accurately retained.

- [ ] T035 Execute the integrated V2–V6 matrix and full inherited pickup regressions in `tools/record-pickup-study/verify-pickup.mjs` with a fresh `STUDY_OUTPUT`, capture both photos at matching introduction/middle/lower/final/held/inside/reduced-motion poses, verify direct-file and owner-run static-server use, run classic-script syntax checks and `vp fmt --check`, `vp check`, `vp test run`, `vp build`, and `git diff --check` per `specs/003-macro-vinyl-background/quickstart.md`; record actual revision/console/outcomes in `tools/record-pickup-study/evidence/s03-macro-vinyl/r1/README.md`, running `tools/record-material-study/verify-panel-travel.mjs` with fresh output only if shared material runtime changed (FR-001/018; QR-002; SC-001–004).
- [ ] T036 [P] Perform owner-operated V7 on the intended A2275/iOS 27.2.1 bundled Safari, covering both 2× target orientations, actual visible-controls viewports, long text, ≥44 × 44 targets, native scrolling/elastic bounds, pinch/pan, orientation, reduced motion and real background/resume across V2–V6; record actual OS/build and identifiable Safari/WebKit version, layout/visual viewports, density/display/page zoom, console access/findings and per-scenario outcomes in `tools/record-pickup-study/evidence/s03-macro-vinyl/r1/phone.md`, leaving unavailable checks pending (QR-001/002; SC-005).
- [ ] T037 [P] Conduct V8 live owner review of both candidates at matching normal-speed poses and record explicit judgments on recognizable vinyl, photographic fidelity, neutral/clean edges, reversal feel, lower-gutter visibility, rotating reflections and pickup/return continuity in `tools/record-pickup-study/evidence/s03-macro-vinyl/r1/owner-review.md`, with affirmative acceptance or requested adjustments and a final-photo decision or explicit pending choice; retain Photo 2 absent explicit retirement (QR-003; SC-006).
- [ ] T038 Assess T036/T037 feedback and implement only attributable requested source/crop/framing/gain/quality changes in `tools/record-pickup-study/turntable.js`, `tools/record-pickup-study/study.css` and, for changed assets, a fresh `tools/record-pickup-study/assets/turntable/preparation-r2.json` with revisioned outputs; record decisions and affected tasks in `tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md`, obtain owner agreement before any gutter redistribution, and record an explicit no-tuning-needed outcome instead if review requests none (plan delivery phase 5; FR-002/006/008; QR-004).
- [ ] T039 Verify any T038 revision with affected V1–V8 scenarios, inherited checks and required runtime gates from `specs/003-macro-vinyl-background/quickstart.md`, updating `tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md` with new preparation/matching-photo evidence and renewed owner/phone outcomes where affected; if T038 made no changes, reference the existing passing results rather than manufacture a rerun, and keep requested-but-unverified tuning incomplete (SC-001–006).
- [ ] T040 Reconcile every completed task and plan delivery exit in `specs/003-macro-vinyl-background/tasks.md` with exact recipe/scene/check/owner/device links in `tools/record-pickup-study/evidence/s03-macro-vinyl/r1/README.md` and any later revision index, update current review and asset pointers in `tools/record-pickup-study/README.md`, `tools/record-pickup-study/assets/README.md`, `tools/record-material-study/README.md` and `readme.md`, and confirm coverage against `specs/003-macro-vinyl-background/spec.md`; preserve historical artifacts and all pending gates without inferring feature 002 completion or production authorization (QR-004; SC-007).

---

## Dependencies & Execution Order

### Phase mapping and stop rules

| Plan delivery phase           | Tasks                   | Prerequisites                                | Durable outputs and exit                                                                                                        |
| ----------------------------- | ----------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| 0 — Specify, plan, tasks      | This generated document | Active feature/design documents              | Document validation; no delivery task implicitly completed                                                                      |
| 1 — Calibrate and prepare     | T001–T011               | Explicit authorization, tools, live baseline | Inventory, recipe, landmarks/masks, derivatives and V1 exit; unresolved fidelity blocks assembly                                |
| 2 — Static scene and live A/B | T012–T020               | T011 preparation exit                        | Registered complete composition, safe A/B/inspection and V2/V3 evidence; full-turn defects block motion                         |
| 3 — Scroll and continuity     | T021–T034               | T019/T020 static exit                        | US2 mapping plus US3 suspension/recovery; V3–V6 outcomes, updated runnable review                                               |
| 4 — Verify and review         | T035–T037               | Both motion-story exits                      | Integrated regressions/gates, matching captures, actual phone and seven-quality owner records; pending results block acceptance |
| 5 — Feedback-led tuning       | T038–T040               | Actual phase 4 feedback                      | Attributable revisions or no-change decision, affected checks/reviews and reconciled completion links                           |

### Story dependency graph

```text
Setup T001–T003 → Foundation T004–T005
  → US1 preparation T006–T011 → US1 static comparison T012–T020 [MVP]
  → US2 native browsing T021–T025
  → US3 calm handling/recovery T026–T034
  → Integrated verification T035
  → Phone T036 + Owner T037
  → Feedback T038 → Affected verification T039 → Reconciliation T040
```

US2 depends on US1's registered scene; US3 depends on observable US2 motion to prove freeze/rebase. These are genuine dependencies required by the approved sequential plan. Each story has its own independent acceptance procedure on that prerequisite baseline; do not attempt cross-story implementation in parallel.

### Within each story

- US1 preparation order is T006 calibration → T007 recipe tool → T008 Photo 1 → T009 rim → T010 copies/hardware → T011 exit. Static comparison starts only afterward.
- Runtime regression groups precede corresponding implementation: T012 before T013–T018, T021 before T022–T023, and T026/T027 before their US3 implementation tasks.
- T013/T014 form one optional independent batch after T012 fixes selectors; T015–T018 then complete the runtime sequentially. T019 and T020 follow the implemented scene and its checks.
- T024/T025 may run together after T023; both must finish before US3.
- T026/T027 both edit `verify-pickup.mjs` and are sequential. T028–T032 share runtime files and are sequential. T033/T034 may run together after T032.
- T036/T037 may be scheduled independently after T035, subject to owner/device availability. They write separate evidence files; T040 merges their references into the phase index. Missing review is not a completed task.
- Feedback-led repair may proceed from actual failed-review observations; affirmative final acceptance still waits for affected checks and reviews. A pending owner/source/device outcome is never converted into a pass by task bookkeeping.

### Parallel opportunities

Eight tasks carry `[P]`, forming four optional ready batches: T013/T014, T024/T025, T033/T034 and T036/T037. This is a dependency description, not a request to launch agents. All work can be executed sequentially on `main`; avoid concurrent edits to the shared controller, driver or phase index.

---

## Parallel Example: User Story 1

After T011's preparation exit and T012's failing scenarios/selector contract:

```text
T013: Add semantic layers and labelled controls in tools/record-pickup-study/index.html.
T014: Style those contracted selectors in tools/record-pickup-study/study.css.
Join before T015–T018; verify the integrated scene at T019.
```

## Parallel Example: User Story 2

After T022–T023 implement native coupling:

```text
T024: Document current settings/procedure in tools/record-pickup-study/assets/README.md and tools/record-pickup-study/README.md.
T025: Run V4 and record actual results in tools/record-pickup-study/evidence/s03-macro-vinyl/r1/README.md.
Neither task edits runtime; join before beginning US3.
```

## Parallel Example: User Story 3

After T028–T032 implement all continuity boundaries:

```text
T033: Run V3/V5/V6 and record outcomes in tools/record-pickup-study/evidence/s03-macro-vinyl/r1/README.md.
T034: Update walkthrough/commands in tools/record-pickup-study/README.md and specs/003-macro-vinyl-background/quickstart.md.
Keep unobserved results pending in documentation; join before T035.
```

---

## Requirement & Contract Coverage

| Scope                                  | Implementing / verification tasks                                          |
| -------------------------------------- | -------------------------------------------------------------------------- |
| FR-001 study/local-file boundary       | T012–T018, T019, T035                                                      |
| FR-002 composition/readability         | T014–T015, T019, T025, T036–T038                                           |
| FR-003 stationary/moving registration  | T006, T009–T011, T013–T017, T019, T021–T025                                |
| FR-004 Photo 1 preparation             | T005–T008, T011, T019                                                      |
| FR-005 neutral rim                     | T009, T011, T015, T019                                                     |
| FR-006 source fidelity/traceability    | T005–T011, T020, T038–T040                                                 |
| FR-007 chooser                         | T012–T018, T019, T026, T032                                                |
| FR-008 fair comparison                 | T010, T012, T015–T017, T019, T024–T025, T032                               |
| FR-009 readiness/failure               | T012, T015–T016, T019, T026–T027, T032–T033                                |
| FR-010 direct coupling                 | T021–T025, T035–T037                                                       |
| FR-011 stops/bounds                    | T021–T023, T025, T035–T036                                                 |
| FR-012 held freeze                     | T026, T028, T032–T033, T035–T036                                           |
| FR-013 final return/reset              | T026, T029, T033, T035–T036                                                |
| FR-014 reduced motion                  | T027, T030, T032–T033, T035–T036                                           |
| FR-015 lifecycle/restoration           | T027, T030, T033, T035–T036                                                |
| FR-016 viewport/zoom                   | T027, T031–T033, T035–T036                                                 |
| FR-017 fallback                        | T012, T015–T016, T018–T019, T026, T032–T033, T035                          |
| FR-018 inherited behavior              | T003, T014, T018, T026, T028–T029, T032–T036                               |
| QR-001; SC-005 phone usability         | T014, T019, T033, T035–T036, T039                                          |
| QR-002 meaningful/fresh evidence       | T004, T011–T012, T019, T021, T025–T027, T033, T035–T039                    |
| QR-003; SC-006 explicit review         | T020, T024, T037–T040                                                      |
| QR-004; SC-007 sequential resumability | T001, T004, T011, T019–T020, T025, T033–T040; phase mapping above          |
| SC-001 prepared fidelity               | T005–T011, T019, T035, T037–T039                                           |
| SC-002 fair choice                     | T012, T015–T019, T026, T032–T033, T035                                     |
| SC-003 hand coupling                   | T021–T025, T035–T037                                                       |
| SC-004 calm continuity                 | T026–T033, T035–T036                                                       |
| Prepared-assets contract §§1–5         | US1 T005–T011 producer; T015/T019 consumer and full-turn exit              |
| Study contract §§1–2/6                 | US1 T012–T019; US3 T028/T032 completes coupling-bound inspection/readiness |
| Study contract §3                      | US2 T021–T025                                                              |
| Study contract §§4–5                   | US3 T026–T033; US1 T018 establishes static control hiding                  |
| Study contract §7; quickstart V1–V8    | Story exits T011/T019/T025/T033 and integrated review T035–T039            |

## Implementation Strategy

### MVP First — User Story 1

1. Obtain T001 authorization and complete Setup/Foundation.
2. Complete measured Photo 1 preparation, neutral rim and remaining registered sources; stop if V1 fidelity fails.
3. Implement static complete-scene readiness, fair A/B and full-turn controls; complete V2/V3 in both orientations and both local/static modes.
4. Stop at T020 for a live static-comparison demonstration. This MVP answers the photograph/preparation question; it does not claim native-scroll or integrated handling acceptance.

### Incremental Delivery

1. US1 delivers reviewable photographs and reliable comparison.
2. US2 adds direct native browsing on that registered composition and verifies V4.
3. US3 completes calm handling, lifecycle and geometry recovery, verifying V3/V5/V6.
4. Run the integrated regression/repository gates once on the coherent revision, then obtain the actual phone and seven-quality owner records.
5. Tune from observed feedback, retain revisioned assets/evidence and rerun affected checks. Keep blocked tasks unchecked and record their concrete next action.

### Verification Scope

During task generation, validate Markdown formatting, local links/anchors, checklist sequencing, story labels, constraint citations and requirement/phase coverage. Application/browser/device execution belongs to the unchecked tasks above. During implementation, follow the pinned toolchain and the quickstart's runtime gates; desktop results supplement, rather than establish, intended-phone Safari outcomes.

### Task-generation Validation — 2026-11-28

- 40 sequential unchecked tasks: Setup 3, Foundation 2, US1 15, US2 5, US3 9, and cross-cutting review/tuning 6. Every task has its required ID, phase-appropriate labels and file paths; eight `[P]` tasks form four dependency-qualified batches.
- All 61 canonical data-model fields have explicit implementing-task citations; 73 relative document links/anchors resolve. Coverage includes all 18 FR, 4 QR, 7 SC, both contracts, V1–V8 and every sequential delivery exit.
- Node 24.22.3 selected; scoped `vp fmt --check`, checklist/field/link checks, new-document whitespace validation and `git diff --check` passed. Documentation validation is sufficient for this task-generation change under constitution II and workflow §4; delivery checks and approvals remain unchecked above.
