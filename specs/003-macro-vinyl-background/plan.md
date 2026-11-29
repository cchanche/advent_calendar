# Implementation Plan: Scroll-coupled photographic turntable background

**Branch**: `main` | **Date**: 2026-11-28 | **Spec**: [spec.md](spec.md)

**Input**: `specs/003-macro-vinyl-background/spec.md` and [preparation research](research.md).
**Status — 2026-11-29**: Feature 003 complete by explicit **OWNER WAIVER** of the
remaining T036/SC-005/QR-001 phone-record requirement. Phase 4 acceptance is closed
by waiver; phase 5 is complete. No further feature-003 phone follow-up is required.
Preserve preparation R2 / unfiltered `scroll-r2-v3-accepted` and the
accepted settings/tradeoffs in the [specification](spec.md#background-design-review-closure--2026-11-29).
T035 integrated verification and repository gates pass for their recorded revision.
The owner authorizes [Photo 1-only scope](spec.md#photo-1-only-scope-and-review-clarification--2026-11-29),
retiring live Photo 2 comparison while preserving its assets and evidence.
T036 is checked as **OWNER-REPORTED EXECUTION PASS** for full V7 on the intended
iPhone SE. [T038–T040 reconciliation](tasks.md#t038t040-continuation--2026-11-29)
follows the confirmed no-tuning-needed feedback.
T037 review reconciliation is complete in the [formal owner-review record](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r1/owner-review.md),
which joins existing seven-quality acceptance and the clarified Photo 1-only motion
observations with affected runtime verification. No new general approval is needed.
The [phone report](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r1/phone.md)
records full V7 with details unrecorded: installed versions, measured viewports/density/zoom,
console findings and tested revision remain unrecorded. The [owner waiver](spec.md#owner-waiver-and-feature-completion--2026-11-29)
closes the remaining record requirement without new technical verification.
Feature 002/T020/T021, S02, production integration and release gates remain unchanged.
[Requirement and phase-exit reconciliation](phase-exit-review.md).
[Current completion and next step](#current-next-step).
The dedicated
request authorized narrow staged-handling implementation/checks, then live review.
S03.4 `staged-r1` and delivered `tap-r1` / `close-r1` / `skip-r1` simplified UI are
owner-accepted as reviewed; [latest scoped acceptance](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#simplified-ui-owner-acceptance--2026-11-29).
The later narrowly authorized `quiet-r1` explanatory-text cleanup is implemented,
with passing affected browser checks. Repository/document gates were pending at that
historical delivery checkpoint; recorded `swipe-r1` results in Current next step below
supersede that gate status. The owner subsequently accepted the current quiet/swipe UI,
collection presentation and full standalone inherited-journey designs, with no adjustment
requested. [Three-area design acceptance](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#three-area-owner-design-acceptance--2026-11-29).
That design acceptance supplied no phone result; the later owner-reported V7 pass
and its evidence gaps are recorded above.
The preparation/tool availability observations and earlier pending-task/phone
statements below describe historical checkpoints, superseded for feature 003 by
the current completion disposition. Earlier results retain their attribution.

The active selector resolves this directory while work stays on the single trunk.
`setup-plan.sh --json` returned `003-macro-vinyl-background` in its `BRANCH` field;
that is the feature identifier, not the actual Git branch. Git was verified as `main`.

## Summary

Replace the pickup study's café backdrop with a registered photographic player,
prepared Photo 1 as the sole current record source. Photo 2's live option and the
A/B chooser are retired; preserve originals, prepared assets and historical evidence.
The neutral dotted rim
and mounted record share one native-scroll-driven rotation, while the player stays
fixed. Prepare source-quality derivatives first, validate static full-turn alignment,
then add immediate scroll reversal and explicit freeze/rebase boundaries around
handling, lifecycle, viewport changes and reduced motion.

Use the existing direct-file HTML/CSS/classic-JavaScript study, a small local
background controller, native image readiness and a reproducible offline preparation
recipe. Preserve inherited C6–C8/S03 jacket identity, scrolling, reading and return.
Research decisions and alternatives are in [research.md](research.md); the
[data model](data-model.md), [UI contract](contracts/turntable-study.md) and
[asset contract](contracts/prepared-assets.md) define state and interface boundaries.

## Technical Context

**Feedback-led trial closed, 2026-11-29:** after reviewing the requested 0.4px
whole-background blur trial, the owner requests removing blur and approves the
design's existing reflections. Restore the unfiltered `scroll-r2-v3-accepted` scene;
preserve preparation, accepted framing/gain and foreground presentation. R2 retains
the rejected trial's distinct revision and checks alongside the new acceptance and
removal verification. This scoped decision does not complete T035–T040 or authorize
production integration.

**Language/Version**: existing HTML/CSS and browser JavaScript classic scripts for
the standalone study; Node **24.22.3** selected with nvm for repository tooling.
Production remains React/strict TypeScript. Offline preparation uses Python 3 with
Pillow **13.0.0**, isolated and version-recorded when provisioned.

**Primary Dependencies**: existing shared record-material controller/CSS, native
DOM/CSS transforms, requestAnimationFrame, HTMLImageElement readiness, matchMedia,
VisualViewport and browser lifecycle events. No new browser runtime package.
Existing repository checks use pinned **Vite+ 1.6.0**, Tailwind 3.4 and the npm lockfile.
Pillow is an authoring-only dependency for transforms/masks/exports.

**Storage**: local original/derivative files, recipes and evidence; in-memory
source-readiness and pose state only. No persisted source state or angle and no calendar
data-model change.

**Testing**: existing Node-built-in CDP pickup driver extended for new observable
behavior; controlled readiness/frame seams for races; source-scale/full-turn visual
review; owner-operated intended-phone Safari checks. Repository `vp fmt --check`,
`vp check`, `vp test run`, `vp build` after runtime changes. Documentation-only
planning uses formatting, links, requirement consistency and whitespace validation.

**Target Platform**: direct local HTML and the existing static-server study URL;
iPhone SE 2nd generation A2275, iOS 27.2.1 bundled Safari 27.2 release line.
375 × 667 and 667 × 375 CSS pixels at 2×, plus measured visible-controls viewports.

**Project Type**: standalone frontend design study in the existing static web repository.

**Performance Goals**: input-driven reversal on the next eligible display update,
no autonomous movement and no content/action dependence on decoration. Original
quality first; investigate observed costs after visual review. Formal budgets,
benchmarks, calibrated timings and Lighthouse/trace campaigns remain retired.

**Constraints**: native scrolling/zoom, ≥44 × 44 labelled controls, readable long
text, source fidelity and untouched originals, local-file compatibility, owner
review, explicit implementation authorization and sequential phase/task evidence.
No backend, service worker, playback, haptics or production integration.

**Scale/Scope**: one study, ten inherited fixture jackets, one active record photograph
(Photo 1), preserved historical Photo 2 assets, one shared player and one intended
visitor/owner review surface.

**Execution prerequisites**: Python exists but Pillow is absent; Chromium/Chrome
was not found on PATH. Provision an isolated preparation environment and supply an
existing browser via `CHROME_BIN` before their respective execution phases. Exact
measured geometry and final framing/gain are planned delivery outputs. No unresolved
technical clarification remains.

## Constitution Check

Historical planning-check authority: constitution **3.0.0**. See the
[constitution 3.1.0](../../.specify/memory/constitution.md) and [current acceptance scope](../acceptance-scope.md)
for current governance. The table below retains its original planning attribution;
feature-003 completion follows the dated scoped waiver above and the
[durable phone-record exception](../../.specify/memory/constitution.md#feature-003-standalone-study-phone-record-exception)
adopted 2026-11-29. Planning compliance is distinct
from passing future implementation or release gates.

| Gate                                  | Before research                                                                                        | After design                                                                                                                                                                                                  |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| I — maintainable boundaries and reuse | PASS: study-only scope; preserve shared material controller and production strict-TypeScript baseline. | PASS: separate background/choice owner, explicit pickup hooks, static assets; no speculative framework. Pillow has an offline-only maintenance purpose.                                                       |
| I — validation and recovery           | PASS: photo failures must not block the jacket.                                                        | PASS: finite calibration checks, image readiness/generations, shared-layer readiness and dark fallback specified.                                                                                             |
| II — behavior-focused verification    | PASS: scroll/async/lifecycle behavior requires meaningful regressions.                                 | PASS: quickstart V1–V8 cover new boundaries; preparation uses visual evidence. No formula-mirroring tests or unrelated calendar behavior added.                                                               |
| III — touch/readability and UI states | PASS: confirmed phone, both orientations, long text and ≥44px controls required.                       | PASS: selected/loading/error/retry/fallback and held/reduced/zoom states defined; visible-controls, native pinch and actual resume checks retained.                                                           |
| Static stack and bounded scope        | PASS: frontend-only local/static study.                                                                | PASS: classic scripts preserve direct-file use; no production integration, persistence, installation or infrastructure dependency. Study JS is not misreported as strict-TypeScript-covered application code. |
| Workflow and evidence                 | PASS: sequential preparation precedes composition and motion.                                          | PASS: phases declare prerequisites, outputs and exit evidence; owner/device results remain pending; document-only checks are appropriate now.                                                                 |
| Retired principle IV                  | PASS: no formal performance gate.                                                                      | PASS: functional responsiveness retained without reinstating budgets.                                                                                                                                         |

**Result:** initial and post-design planning gates PASS; no constitution exception
is needed. Re-evaluate before implementation and at change/release review. Missing
preparation/browser tooling blocks execution of that check, not this documentation
design. Live baseline inspection must occur before a visual implementation pass;
this session reviewed source and documented baseline only.

## Project Structure

### Documentation (this feature)

```text
specs/003-macro-vinyl-background/
├── spec.md
├── checklists/requirements.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── design/
│   └── holder-path-fit.md       # Implemented fit; scoped owner design acceptance
├── contracts/
│   ├── prepared-assets.md
│   └── turntable-study.md
└── tasks.md                    # Generated sequential delivery tasks
```

### Source Code (repository root)

```text
tools/
├── record-pickup-study/
│   ├── index.html              # Registered layers and full-turn inspection lab
│   ├── study.css               # Layer fit, readiness and fallback styles
│   ├── study.js                # Pickup/return/recovery integration
│   ├── turntable.js            # Classic-script pose/source-readiness owner
│   ├── verify-pickup.mjs       # Existing driver; extend targeted scenarios
│   ├── prepare-turntable.py    # Planned offline preparation entry point
│   ├── requirements-preparation.txt # Planned authoring-only pin
│   ├── assets/
│   │   ├── README.md           # Existing credits plus derivative mapping
│   │   ├── turntable/          # Preserved originals, revisioned outputs and recipe
│   │   └── separators/         # Separate study and preserved separator original
│   ├── evidence/
│   │   └── s03-macro-vinyl/    # Planned fresh per-revision evidence
│   └── README.md               # Update current review when it exists
└── record-material-study/      # Shared accepted controller/CSS
```

These are planned runtime/asset paths, not files generated by this command.
`src/`, production edition content and calendar persistence are outside the change.

**Source-location update, 2026-11-29:** the owner authorized root-image cleanup.
Original Photo 1 is preserved as `assets/turntable/photo-1-source.jpg`; Photo 2/player
reuse their byte-identical `photo-2-source.png` / `player-source.webp` copies. The
separate separator original is `assets/separators/separator-source.png`. Paths here
are under `tools/record-pickup-study/`; [cleanup mapping](../../tools/record-pickup-study/assets/README.md#original-upload-cleanup--2026-11-29).

**Structure Decision**: retain the standalone study and one small local controller.
`turntable.js` loads before `study.js` in the existing deferred classic-script order.
Its initialization failure leaves a dark base and foreground controller usable.
Recipes are offline records; runtime configuration uses validated static local paths
without a `file://` JSON fetch.

## Phase 0 — Research completed

Research covered measurement/repair, transparent exports, decoding, registration,
direct-file architecture and native scroll/viewport/lifecycle semantics. One read-only
research agent inspected study integration points and harness capabilities; findings
were checked against the specification. [research.md](research.md) records decisions,
rationale, alternatives and references.

Key findings: `browse()` has active/unchanged-nearest early returns;
`completeReturn()` runs `locate()` before clearing the held object; `recover()` may
complete return before viewport recalculation; `resetSamples()` already avoids
scroll-to-top; blur has no matching focus listener. These require explicit boundary
hooks rather than animation attached only to slot selection.

## Phase 1 — Design and contracts completed

- [data-model.md](data-model.md): source/derivative registration, Photo 1 request/
  display readiness, common pose, suspension reasons and evidence transitions.
- [contracts/prepared-assets.md](contracts/prepared-assets.md): source integrity,
  measured coordinates, reproducible export and full-turn fidelity gates.
- [contracts/turntable-study.md](contracts/turntable-study.md): controls, loading/
  failure, continuous pose and integration ordering.
- [quickstart.md](quickstart.md): prerequisites/commands and observable scenarios,
  including explicit pending phone/owner outcomes.

The external interface is the study UI and locally prepared assets; there are no
HTTP service endpoints. Post-design constitution review is recorded above.

## Staged-handling reconciliation — 2026-11-29

**Implemented under subsequent narrow authorization.** The owner confirmed the reverse
return sequence after requesting distinct extraction before centering. The dedicated
implementation request then authorized S03.4 `staged-r1` and affected checks. Earlier
R2 reports describe the historical direct route; fresh staged evidence is recorded
in the [implementation record](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#staged-handling-implementation--2026-11-29).
[Decision and requirement trace](spec.md#staged-pickup-and-reverse-return--2026-11-29).

The foreground controller continues to own the one jacket, current dated holder,
page positioning, motion and return intent. The background controller owns only
the frozen common angle and final-position rebase. Required observable order:

1. Commit pickup after applying the latest eligible browse pose; suspend background
   coupling **before** any handling-owned scroll or layout change. Position the page
   from current usable viewport/holder/path geometry, visibly extract without veil,
   then center the same jacket as the veil appears.
2. Return intent cancels conflicting pickup/open/panel work immediately. Gather open
   leaves closed first; then position the current selected holder for reinsertion,
   move toward it while fading the veil, and visibly insert. Remeasure after owned
   page movement and any viewport/layout change; departure coordinates are not a
   return target. Keep the source gap until that same jacket is restored.
3. Complete all owned positioning, insertion/recovery and control/layout restoration
   before rebasing the frozen angle at the actual final page position. Remove only
   the applicable suspension; resume on future eligible browsing. Old scroll or
   animation callbacks must neither earn rotation nor overwrite the final position.

**Scroll contract:** deliberate positioning replaces the old unconditional
unchanged-offset route. Preserve the selected date and relative slot layout; the
whole collection may move together. Retain an already suitable position; do not
snap back to the departure offset after purposeful positioning. Merely being
partly on screen does not establish room for extraction/reinsertion. Lost/invalid
geometry still uses coherent short settle/fade and selected-divider recovery.

**Input/recovery:** the visible veil and outside-return hit area have separate
responsibilities. A reachable outside target must work during positioning
and unveiled extraction, through veil fade and insertion. Jacket/control touches,
scroll/pan/pinch and cancelled contacts never count as outside taps. A repeated
outside tap may settle return immediately; stale positioning/open/panel completions
cannot reopen or restart it. Reduced motion uses immediate positioning/placement or
restrained fades, preserving usable actions and the selected date. Resize, rotation,
lifecycle or lost geometry supersede obsolete paths; no decorative stage blocks exit.

**Fit implemented; handling result owner-accepted:** [viewport-aware holder/path fit](design/holder-path-fit.md)
uses the full swept envelope and current usable visual area to select the nearest
feasible page position, retaining an already suitable offset. It implements upward
release at source scale before centering, fresh reverse geometry on return, stable
outer layout reserves for document-end limits and explicit no-fit recovery.
Foreground visual-area measurements remain separate from the background's stable fit.

**Compact-layout direction owner-approved, 2026-11-29:** the owner's “yes” permits
a proportionally smaller browsing collection—jackets, holders and spacing—before
pickup when the full path cannot otherwise fit. Dates stay readable, targets remain
≥44 × 44 and held reading keeps its accepted size. This resolves design agreement
for the associated constrained-fit size/spacing/gutter change; preserve relative
slot positions throughout handling. Scrolling or extra page length alone cannot
solve an oversized path. S03.4 now implements measured fit, release/occlusion, pacing
and reserves with supplementary evidence. The later “that's perfect. You can validate”
accepts the result as reviewed; no exact numeric threshold, per-viewport success or
physical-phone outcome is inferred. [Result acceptance](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#staged-handling-owner-acceptance-and-fresh-session-handoff--2026-11-29).
Background choices and separate separator/font studies retain their existing scope.

**Original verification plan, now exercised by the narrow staged revision:** extend affected V5/V6 checks before
the corresponding runtime work: high/low/clipped and first/last slots; visible
extraction before veil; gather before return positioning; approach before insertion;
wrapped/unwrapped identity and relative neighbors; interruption at every new phase,
repeated outside taps and stale callbacks; reduced motion, changed/lost geometry and
final-position freeze/rebase. Use both orientations and visible-controls proxies;
the original V7 plan required actual phone viewports and background/resume. At that
checkpoint, V8/T037 still needed integrated owner judgment and T035–T040 remained
pending. T001–T034 keep their historical completion; later decisions above supersede
that checkpoint's outstanding work.

Trace: 003 FR-012/013/018, SC-004/006; 002 FR-001/004/009/014/015,
[interaction §§3/7](../002-physical-record-opening/contracts/record-interaction.md),
[navigation return contract](../002-physical-record-opening/contracts/navigation.md#return-destination-and-scene-ownership)
and [S03](../002-physical-record-opening/design/study-follow-ups.md#s03--separate-pickup-and-return-study).

## Direct record activation follow-up — 2026-11-29

**Historical delivery checkpoints:** the then-pending tap/close UI review below is
superseded by [combined simplified UI acceptance](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#simplified-ui-owner-acceptance--2026-11-29).
Their affected checks retain their original revision attribution.
The hint guidance and next-review wording below describe those delivery checkpoints;
later quiet/swipe direction and three-area acceptance govern the current study.

The owner requests removing the dedicated unwrap/open buttons: a fresh tap/click
on the held wrapped record invokes unwrap, then a separate fresh tap/click on the
closed revealed cover invokes open. [Direction and scope](spec.md#direct-record-taps-for-unwrap-and-open--2026-11-29).
Input `tap-r1` is implemented with affected evidence; accepted S03.4 staging and
background remain. Owner review of the new input/UI is pending.

The authorized implementation routes object activation through existing semantic
commands and state/permission guards. One contact, including synthesized click, may
invoke only one command across reparenting and state changes. Preserve immediate
fresh-input actions during decoration, non-tap cancellation, return precedence and
current-generation ownership. Use concise state/action guidance rather than replacement
buttons; keep targets ≥44 × 44 and preserve disabled/loading feedback. Exact hint
presentation is a design detail. Existing material motion and progress boundaries
remain authoritative; justify any shared-runtime change and verify affected behavior.

Affected V5 checks cover tap/click parity, independent pickup/unwrap/open
contacts, held pauses, non-tap/cancelled input, repeated actions, return interruption,
reduced motion and both orientations. Existing evidence remains attributed to its
original input model. New owner review and actual phone acceptance remain distinct.
The owner subsequently [authorized narrow subagent implementation and affected checks](tasks.md#direct-record-tap-implementation-authorization--2026-11-29),
then a stop for review. No T035–T040 batch, phone work or integration is authorized.
The [delivery record](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#direct-record-tap-delivery--2026-11-29)
now links passing input/staged/inherited/background checks and a fresh shared-material
regression for the minimal command-export/optional-button binding change. Runtime
gates pass with the recorded existing marker-font warning. Owner review is next.
[Concrete follow-ups](tasks.md#direct-record-tap-follow-ups--2026-11-29).

**Authorized close-control follow-up:** remove the pickup UI's dedicated Close sleeve
control and standalone close-and-hold action. Outside return continues to use the
existing internal gather/fold, including from either panel or interrupted opening/travel.
No replacement reading gesture is introduced. Preserve the material lab's independent
close demonstration; if its shared close-button binding must become optional, make
only that narrow API accommodation and rerun its affected regression. New checks
exercise control absence, reading input, outside gather/return, fresh unwrapped pickup
and left-first open, repeated return and reduced motion. `close-r1` now delivers this
follow-up with passing affected checks and the optional shared close binding's fresh
material regression. Evidence stays separate from tap-r1; owner review is next.
[Delivery](tasks.md#close-sleeve-removal-delivery--2026-11-29).

## Sequential delivery plan for task generation

**Historical narrow controls authorization and delivery, `skip-r1`:** the owner authorized
the subagent alone to remove pickup animation-only skips and perform documentation
and checks. The revision removes See cover now, Read left/right now and empty rows/promotional
hints; retain existing semantic commands, ordinary immediate intent and reading-touch
settling. Shared references to optional controls must be guarded at every use, while
the standalone material lab keeps them. The delivery records affected groups and
test-first absence/interruption checks, followed by the later scoped UI acceptance.
[Delivery evidence](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#animation-skip-removal--2026-11-29).
No later-task batch is completed or authorized by that acceptance.

The planning command's research/design phases above are complete. Delivery phases
below are the separate multi-session sequence required by QR-004. Generate tasks
in order; planning does not authorize implementation.

| Delivery phase                   | Prerequisites                                                                                     | Durable outputs                                                                                                | Exit evidence / stop rule                                                                                                                                                         |
| -------------------------------- | ------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0 — Specify, plan, tasks         | Active feature and approved scope                                                                 | Existing spec/checklist, this design set, then phase-scoped tasks                                              | Specification, planning and task generation complete; task-generation validation is recorded in tasks.md. Explicit authorization is required before asset/runtime work.           |
| 1 — Calibrate and prepare        | Plan/tasks, explicit authorization, preparation tools; live baseline review before visual changes | Photo 1 first, then neutral rim; Photo 2/player copies; landmarks, recipe/masks and source-scale evidence      | Untouched originals, repeatable full-detail exports and clean full-turn geometry/rim. Unresolved fidelity blocks dependent assembly.                                              |
| 2 — Static scene and live review | Phase 1 assets/calibration                                                                        | Fixed/moving layers, Photo 1 readiness/fallback, manual-angle lab and phone framing                            | Photo 1 aligns across full turn; no live A/B chooser, glow/ghost rim or mat/spindle leaks; readable controls and useful lower-gutter exposure.                                    |
| 3 — Scroll and continuity        | Phase 2 registered scene                                                                          | Anchored coupling, freeze/rebase, lifecycle/zoom/reduced-motion and current-pose image commits                 | Input reversals/stops/bounds, held/final-return recovery, queued work and load/retry races pass targeted checks.                                                                  |
| 4 — Verify and review            | Integrated Phase 3 revision                                                                       | Fresh inherited regressions, repository gates, Photo 1 evidence, attributed owner review and phone record      | V1–V8 outcomes attributed; seven owner qualities and sole-source choice recorded. Missing runtime/device results remain pending.                                                  |
| 5 — Feedback-led tuning          | Actual Phase 4 feedback                                                                           | Attributable revisions or explicit no-tuning decision, affected evidence or applicable reuse, reconciled links | Repeat affected checks only for changes; retain Photo 2 retirement/history and unresolved acceptance gates. No-change task completion does not close incomplete Phase 4 evidence. |

**Dated exit override — 2026-11-29:** the owner's explicit waiver closes phase 4's
remaining T036/SC-005/QR-001 phone-record requirement. The original exit rules above
remain historical for that waived requirement; phase 5 is complete with no tuning.

The 2026-11-29 Photo 1-only authorization supersedes current both-candidate exits
and FR-007's former retention-until-retirement condition. Earlier completed A/B
phases and their evidence remain historically attributed, not rewritten or rerun
as current requirements. The narrow runtime change's passing affected checks are
joined to T037; it changes no accepted handling or collection design.

Track phase completion in the standard task breakdown, linking exact source,
derivative/recipe/evidence paths and revisions, selected versus proposed decisions,
actual checks and blockers. Preserve existing evidence and owner files. Update
current-review links only when a new live revision exists. Missing evidence and
explicit waivers remain identifiable. The owner's revised workflow requires no custom continuation
document or additional per-session report.

**Current exit disposition — 2026-11-29:** feature 003 is complete. Phases 0–3 retain
completion; phase 4 acceptance is closed by **OWNER WAIVER** of the remaining phone
record. The prior T036 owner-reported full V7 pass stands with missing data unrecorded.
Phase 5's no-tuning/reuse/reconciliation outputs are complete. No feature-003 phone
follow-up remains. [Task/evidence matrix and separate gates](phase-exit-review.md).

## Acceptance and verification mapping

| Requirement group      | Design / validation                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-001–006; SC-001     | Asset contract; V1 preserved preparation and V2 Photo 1 static/full-turn review.                                                                                                                                                                                                                                                                                                                                                       |
| FR-007–009; SC-002     | Sole-source readiness/UI contract; V2 absent A/B control and in-place continuity; V3 delayed/failure/retry race cases.                                                                                                                                                                                                                                                                                                                 |
| FR-010–011; SC-003     | Common pose; V4 input-driven reversal, momentum, stops and bounds for Photo 1 in both orientations.                                                                                                                                                                                                                                                                                                                                    |
| FR-012–013; SC-004     | Freeze before owned positioning; staged hold/final-position rebase: [completed integrated T035 evidence](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/t035-r1/README.md) retains its attribution; affected Photo 1 retirement checks are separate. [Full V7 has an owner-reported execution pass](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r1/phone.md), with required phone metadata still unsupplied. |
| FR-014–016; SC-004     | Suspension/stable fit; V6 reduced motion, focus/visibility/restoration, toolbar, orientation and native zoom.                                                                                                                                                                                                                                                                                                                          |
| FR-017–018; SC-004–005 | Dark fallback/inherited staged contract; V3 failures and affected V5/V7 visible extraction/reinsertion, interruption and recovery.                                                                                                                                                                                                                                                                                                     |
| QR-001–003; SC-005–006 | V7 actual intended-phone touch/long-text/console record; V8 attributable normal-speed Photo 1 live review and existing affirmative acceptance mapped across seven qualities, joined with the clarification and additional affected runtime evidence.                                                                                                                                                                                   |
| QR-004; SC-007         | Sequential phase exits and task completion linked to recipes/evidence.                                                                                                                                                                                                                                                                                                                                                                 |

## Complexity Tracking

The original planning review recorded no constitution violations or exceptions.
The current feature-003 phone-record retirement is the scoped constitution 3.1.0
exception linked above. One local controller and offline recipe
serve current ownership/reproducibility requirements. No general rendering framework
or application/toolchain replacement is planned.

## Planning validation — 2026-11-28

- Completed research and design artifacts: this plan, research, data model, two
  contracts and quickstart. No blocking technical clarification remains.
- Pinned Node **24.22.3** selected. Scoped `vp fmt --check` passed on all six
  artifacts after formatting; **32 local links/anchors** resolved and
  `git diff --check` passed. Plan coverage includes all **18 FR**, **4 QR** and
  **7 SC** identifiers. Initial and post-design constitution checks pass.
- Reconciled the owner's concurrent workflow revision: source-plan observations
  remain in research; standard plan/tasks and study evidence track delivery. The
  removed custom continuation document was not recreated. Specification/checklist
  edits and the three existing image inputs were preserved.
- `.specify/extensions.yml` was absent at both pre-plan and mandatory post-plan
  checks; no hooks were registered or dispatched. Git remains on `main`.
- This was documentation-only planning. Image preparation, live baseline/browser
  scenarios, application test/build gates and physical-phone/owner acceptance were
  not performed. Constitution II and workflow §4 permit document validation here.
  Pillow and a supplied Chromium executable remain execution prerequisites.

## Current next step

**Feature 003 is complete, 2026-11-29.** The explicit owner waiver supersedes the
earlier skip-nothing instruction and missing-phone-record follow-up. No further
feature-003 phone work is required; separate feature-002/S02/production/release
gates retain their scope. [Waiver](spec.md#owner-waiver-and-feature-completion--2026-11-29)
and [phase-exit disposition](phase-exit-review.md).
**T035 is complete:** integrated direct-file and existing-server checks each pass
561/561, and final repository gates pass with one existing strict-check warning.
[Completion and evidence](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#t035-completion--2026-11-29).
**T036 is checked as OWNER-REPORTED EXECUTION PASS:** the owner confirms full V7 on
the intended iPhone SE, including both orientations, reading/touch, zoom, reduced
motion, rotation and actual background/resume, with details unrecorded. [Phone report](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r1/phone.md).
Installed OS/build/browser versions, measured layout/visual viewports and density/zoom,
console findings and tested revision remain unrecorded. The remaining
T036/SC-005/QR-001 record requirement is owner-waived; no new device result is inferred.
T037's formal integrated review reconciliation is complete independently after T035.
[Formal review record](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r1/owner-review.md).
The owner confirmed the earlier live short reversals, lower-sleeve rotation and
pickup/return observations concerned Photo 1 only, then selected **“Yes, Photo 1 only”**.
This authorizes retiring live Photo 2/A/B controls, the narrow implementation,
specification/review updates and affected checks. Preserve all originals, prepared
assets and historical comparison/selection evidence. Existing acceptance maps to
all seven qualities; no new general design approval or phone result is implied.
T037 is complete with this attribution and passing affected direct/server and
repository checks joined. T038 confirms no tuning needed; completed [T039/T040 reconciliation](tasks.md#t038t040-continuation--2026-11-29)
uses applicable evidence. Phase 4 acceptance is now closed by waiver and phase 5
is complete; the missing record is retained as unrecorded without further follow-up.
Historically, the landscape reading-to-next-pickup trace identified a held-scroller
reset event settling positioning before extraction/centering. The owner's
“Repair and verify (Recommended)” selection authorized the completed narrow repair
and T035 checks, preserving accepted staging and actual-input interruption.

The owner explicitly selected **“Accept all three designs”** after clarification between
design acceptance and running checks: current quiet/swipe UI, collection presentation
and full standalone inherited journey are accepted, with no adjustment requested.
[Attributed acceptance](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#three-area-owner-design-acceptance--2026-11-29).
That acceptance alone granted no execution authority; the later instruction above
authorized the completed T035 step. Background and staging remain closed.

Delivered [swipe-r1](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#swipe-only-panel-direction--2026-11-29)
has no left/right/overview buttons and uses swipes alone for panel switching,
under the owner's explicit supersession of labelled alternatives. Real touch/native
guard/offset/return checks, fresh material regression, repository gates and final document
validation pass as recorded at delivery; its then-pending owner review is superseded
by the acceptance above. [Delivery results](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#swipe-only-delivery-and-verification--2026-11-29).
The pickup-only opening-settle
option preserves immediate reading: fresh reading contact or wheel settles left;
the contact cannot also switch, and a subsequent fresh swipe can. Return gathering
cannot reopen; the default independent material demonstration retains its controls.
Actual content, disabled Listen/study controls, permission/loading/error feedback,
≥44 × 44 remaining targets, quiet handling inset, staging and background continuity remain.
Quiet-r1's 558-check record is pre-swipe evidence; previous UI acceptance is historical.
No new environment, device or check outcomes, or itemized seven-quality judgments,
were supplied by that design acceptance. At that checkpoint, T036–T040, feature 002
T020/T021 and S02 physical Safari remained pending.
Acceptance authorizes no later execution, tests, implementation, phone verification,
integration or Git mutations.
The recorded `main` checkpoint was `a12a680ff07e0172b89672ed61c5a1340ce1d0e2`.
The phone-report commit authorization is consumed; current authorization covers
documentation-only waiver reconciliation, with no further Git mutation. T035 runtime evidence remains attributed
to `828ef2ad2088af3640b6b0d1e452957d51cb8e8d` plus the then-uncommitted repair and
verification-driver changes, not a fresh run at this checkpoint. T035 used the
existing owner-run server; its lifecycle remains owner-controlled.
