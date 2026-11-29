# Contract: Photo 1 turntable and browsing

**Current disposition — 2026-11-29:** feature 003 is complete by explicit **OWNER WAIVER**
of the remaining T036/SC-005/QR-001 phone-record requirement. Phase 4 acceptance is
closed by waiver; phase 5 is complete. No further feature-003 phone follow-up is required.
See the [waiver](../spec.md#owner-waiver-and-feature-completion--2026-11-29),
[canonical phone record](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r1/phone.md)
and [phase-exit review](../phase-exit-review.md). Earlier pending-task/phone statements
below are historical checkpoints superseded by this disposition.

**Status:** Phase 1 UI/integration contract, 2026-11-28; staged-handling ordering
reconciled 2026-11-29 and delivered as owner-accepted S03.4 `staged-r1` with affected
supplementary evidence. Delivered `tap-r1` / `close-r1` / `skip-r1` simplified UI is also
[owner-accepted as reviewed](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#simplified-ui-owner-acceptance--2026-11-29).
T035/T037 integrated verification/review are complete. T036 has the owner-reported
full V7 execution pass below; missing phone data remain unrecorded under the waiver.
The subsequent `quiet-r1` explanatory-text cleanup is delivered with passing affected
browser checks. Repository/document gates were pending at that historical delivery
checkpoint; the recorded `swipe-r1` results below supersede that gate status.
Owner acceptance was pending at delivery and is superseded by the later acceptance below.
[Quiet delivery checkpoint](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#quiet-ui-delivery--2026-11-29).
The later `swipe-r1` direction removes pickup's overview and left/right buttons, making
swipes the sole panel-switch input. Affected/inherited/material browser checks pass;
repository/document gates pass as recorded at delivery; its pending owner review is
superseded by the later three-area acceptance.
[Latest scope](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#swipe-only-panel-direction--2026-11-29).
The owner explicitly selected **“Accept all three designs”** after clarification between
design acceptance and running checks: current quiet/swipe UI, collection presentation
and the full standalone inherited journey are accepted, with no adjustment requested.
[Attributed acceptance](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#three-area-owner-design-acceptance--2026-11-29).
No new environment, device/check outcomes or itemized seven-quality judgments were supplied.
At that checkpoint, T035–T040, feature 002 T020/T021 and S02 physical Safari remained pending. Background and
staged handling stay closed. That acceptance alone authorized no later execution,
tests, implementation, phone verification, integration or Git mutations. The owner
subsequently chose to skip nothing and proceed task by task with subagents:
**T035 integrated verification is complete**. [Completion and outcomes](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#t035-completion--2026-11-29).
The earlier pending-task range describes the acceptance checkpoint.
**T036 is checked as OWNER-REPORTED EXECUTION PASS:** the owner confirms full V7 on
the intended iPhone SE, including both orientations, reading/touch, zoom, reduced
motion, rotation and actual background/resume, with details unrecorded. The [phone record](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r1/phone.md)
lists unsupplied installed OS/build/browser versions, measured layout/visual viewports
and density/zoom, console findings and tested revision. The remaining record
requirement is now owner-waived; the prior owner-reported pass stands, with no
new technical verification or fabricated data.
T037 review reconciliation is complete independently after T035 in the [formal owner-review record](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r1/owner-review.md).
The owner now confirms earlier short reversals, rotation behind lower sleeves and
pickup/return observations concerned Photo 1 only, then selects **“Yes, Photo 1 only”**.
The [dated supersession](../spec.md#photo-1-only-scope-and-review-clarification--2026-11-29)
retires live Photo 2/A/B scope and former FR-007 retention, authorizing the narrow
runtime/specification change and affected checks. Preserve originals, prepared assets
and historical selection/comparison evidence. Existing acceptance maps to the seven
qualities; no new general approval or phone test is implied. T037 joins acceptance
and passing changed-runtime verification in the formal record. T038 confirms no
tuning needed; [T038–T040 reconciliation](../tasks.md#t038t040-continuation--2026-11-29)
retains actual evidence gaps and the no-tuning decision. Phase 4 acceptance is closed
by waiver and phase 5 is complete. Accepted background, staging, UI, collection and
full standalone journey remain in force.
Authority: [feature 003](../spec.md); inherited jacket behavior follows the
[feature 002 interaction contract](../../002-physical-record-opening/contracts/record-interaction.md).
This interface is local/static study UI, not playback, calendar state or a web API.

## 1. Entry, controls and feedback

Entry loads **Photo 1 — red label**, the sole current record source. Photo 2 and
the A/B chooser are absent from the live study following explicit owner retirement.
The control group is labelled **Background inspection**; **Retry Photo 1** and
**Retry background** identify source and shared-layer recovery. Full-turn inspection
and applicable retry controls retain ≥44 × 44 labelled targets.
Reserve control/feedback space so loading/error
does not shift the collection. Keep centred slot geometry and existing near-divider
square covers. Verify controls do not cover dates, sleeves or essential actions in
short landscape viewports; any gutter redistribution needs owner agreement.

| State                         | Visible result                                                      | Allowed actions                                       |
| ----------------------------- | ------------------------------------------------------------------- | ----------------------------------------------------- |
| Initial loading               | Dark scene, labelled Photo 1 loading; collection usable             | Browse, pick up                                       |
| Ready                         | Complete registered Photo 1 scene                                   | Browse, inspect full turn, pick up                    |
| Retrying Photo 1 before ready | Hidden assembly over dark fallback; labelled loading                | Browse/pickup                                         |
| Photo 1 error                 | Hidden assembly over dark fallback; identify unavailable source     | **Retry Photo 1**, all foreground actions             |
| Required shared-layer failure | Dark base, concise “Background unavailable”                         | **Retry background**, all foreground actions          |
| Pickup through return         | Frozen background; inspection lab hidden with no active hit targets | All inherited jacket/reading/outside-return actions   |
| Reduced motion or native zoom | Static complete scene/current fallback; browsing controls usable    | Foreground actions, applicable retry; native zoom/pan |

No decorative request disables a sleeve, blocks disclosure or substitutes an album.
The active configuration is the single `turntableStudyConfig.record`, not a
`candidates` collection. `data-state` remains `loading`, `ready` or `error`, with
`data-shared` retained for shared-layer readiness. Removed `data-requested` and
`data-displayed` attributes and source-selection buttons are not current UI contracts.
No backend, remote listening request, audio or persistence results from this UI.
Decoration is pointer-transparent, uses empty image alt text and is hidden from
accessibility output; controls remain separate labelled elements.

## 2. Source continuity and request ownership

A Photo 1 load/retry commits only after successful readiness. Keep scroll
position, common angle, rim/player pose, automatic lift, wrapping and collection
state. Preserve accepted spindle/diameter, current gain and unfiltered treatment.
Document source preparation/orientation; no live source switch is offered.

Each detached load/decode has a request generation. Only the latest Photo 1 request
can commit. A newer retry invalidates old work; an older success/error cannot
replace text or image. Initial loading/error and pre-ready retries keep the assembly
hidden over the dark fallback. Once Photo 1 is ready, repeated photo retry is a no-op
that preserves the complete scene rather than starting a reload. The assembly appears
directly at the current transform when all required material is ready, without a long
crossfade. Readiness while held/reduced/zoomed cannot change angle, remove suspension
or expose hidden controls.

## 3. Shared rotation and normal browsing

The record and dotted rim share exactly one common displacement about the calibrated
spindle. Body, arm, controls, lamps and fixed occluders do not rotate with scroll.
Real document travel, including native momentum, drives rotation; touching without
reversed travel does not reverse it. Use fractional native position clamped to the
actual document range. Same position restores displacement within one uninterrupted
segment. Elastic overscroll beyond either boundary adds no turn or rebound.

The next eligible scheduled display update uses the latest actual position. No
easing, velocity filtering, deadband, autonomous spin/coast, spring or snap is added.
Stop scheduling when there is no event/work. Artistic gain and source orientation
are review settings, not hardcoded acceptance thresholds. Inspect visible cues
behind lower sleeves as well as at the introduction.

## 4. Foreground integration ordering

The background controller exposes narrow operations for initialization,
eligible browse update, pickup flush/freeze, suspend/rebase/resume, fit and readiness/retry.
Names may follow surrounding code; the observable ordering below is contractual.
The inherited controller remains the owner of jacket routes, wrapping and geometry.

| Integration boundary                                            | Required ordering                                                                                                                                                                         |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `browse()` / `scheduleBrowse()`                                 | Update eligible background before unchanged-nearest early return. Recheck held/lifecycle eligibility when the queued frame runs.                                                          |
| New `pickup(record)`                                            | Flush latest eligible clamped position, then suspend before active/layout changes or any handling-owned page positioning; repeated pickup must not flush held travel.                     |
| Pickup positioning → extraction → centering/veil                | Position current holder/path fully in the usable viewport, extract the same jacket with collection unveiled, then center while adding veil; owned page travel earns no rotation.          |
| Wrapped/closed hold, unwrap/fold/panel/held scroll              | Keep held reason and frozen angle throughout; no delayed callback moves it.                                                                                                               |
| Return intent → gather → position → approach/veil fade → insert | Cancel conflicting work; gather closed first if open; position current selected holder; fade veil while approaching; then visibly insert. Keep held suspension through all stages.        |
| `completeReturn()` / `locate()`                                 | Finish owned positioning, current-slot insertion or selected-divider recovery and final viewport/control layout; rebase frozen angle at actual final scroll before eligible browsing.     |
| `resetSamples()`                                                | Preserve existing no-scroll-to-top behavior and current pose/source. If held, complete return first; suspend reset transaction, preserve final browsing position and rebase after layout. |
| `recover()`                                                     | Suspend decoration first; let existing route/material/viewport recovery finish; rebase last. A visibility notification is not permission to resume every reason.                          |

The same wrapped/unwrapped jacket is reparented and returned, with a measured source
gap and stable relative neighboring-slot positions. Intentional page positioning may
move the collection together; it does not permit independent slot rearrangement or
an eventual snap to the old pickup offset. Use current usable viewport, holder/path
geometry and document range; a partly visible divider alone is insufficient. Remeasure
after positioning or layout change. If geometry is lost or continuity is impossible,
retain coherent short settle/fade and selected-divider recovery, never stale coordinates
or a jump to the collection start. Exact fitting, geometry and timing remain study
settings; the delivered S03.4 handling result is owner-accepted as reviewed. Its
supplementary short-viewport/document-end outcomes are recorded
separately from phone acceptance.

Preserve the ≥44 × 44 reachable outside-return hit area throughout, including
when veil opacity is zero. Its transparency must not enable accidental other-jacket
pickup; ordinary scrolling, selection, jacket/control taps and non-tap gestures must
not return. Return intent supersedes pickup/open/panel work; a repeated outside tap
may settle immediately. Obsolete scroll/animation callbacks cannot restart positioning,
reopen the jacket or overwrite the final position. Reduced motion and interruptions
may settle directly to the current usable destination without waiting for decorative
stages. Preserve square covers,
accepted unwrap/fold pacing, left-first reading, swipe-only panel travel and per-panel
offsets. Preserve native scroll/selection/pinch/edge arbitration, no precision/timed flick
and immediate ordinary-input settling. The narrow pickup opt-in opening-settle adjustment
preserves immediate reading after button removal; fresh reading contact settles left
without also switching, then a subsequent fresh swipe switches. Wheel input can settle
opening too; return gathering cannot reopen. Affected and fresh material regressions pass;
repository/document gates pass as recorded at delivery; the then-pending scoped owner
review is superseded by the three-area acceptance above.

Trace: 003 FR-012/013/018; 002 FR-001/004/009/014/015 and interaction §§3/7.
The owner confirmed this sequence, then authorized narrow implementation/checks in
the dedicated request. S03.4 `staged-r1` implements it and is owner-accepted as reviewed;
[reconciliation and authorization](../plan.md#staged-handling-reconciliation--2026-11-29).

The [holder/path-fit proposal](../design/holder-path-fit.md) develops placement and
fit accommodations under this ordering. The owner approved proportional compact
browsing where the full path cannot otherwise fit, established before pickup with
readable dates, ≥44 × 44 targets and the accepted held-reading size. Relative slots
stay stable during handling. Its nearest-feasible solve, release geometry and outer
reserves are implemented as study settings under the later narrow request. Subsequent
result acceptance closes the scoped handling review, with no separately approved
numeric thresholds or physical-phone acceptance.

**Requested direct object activation, 2026-11-29:** fresh taps/clicks on the held
wrapped record and then its revealed closed cover invoke unwrap and open respectively,
without dedicated buttons. Follow [inherited input arbitration](../../002-physical-record-opening/contracts/record-interaction.md#1-stable-visitor-states-and-actions):
one command per contact, no pickup/unwrap click-through, non-tap/cancel rejection,
immediate fresh-input actions and return precedence. These commands retain held
suspension and use the existing material journey. The subsequent quiet-UI direction
removes routine object-action/state instructions; ≥44 × 44 object targets and actual
permission/loading/error feedback remain required. Input `tap-r1` implements this revision
with affected evidence and is included in the scoped UI acceptance above. [Delivery history](../tasks.md#direct-record-tap-delivery--2026-11-29).

**Close-and-hold removal, 2026-11-29:** outside return gathers the open jacket and
puts it back; no dedicated Close sleeve control or replacement close gesture remains
in the intended pickup UI. Preserve internal gather/fold cancellation, panel reading,
return priority and held suspension through final insertion/layout/rebase. A fresh
pickup retains the unwrapped closed cover and fresh opening starts left. The narrow
revision is implemented as `close-r1` with affected checks and is included in the
scoped UI acceptance above. [Decision and scope](../spec.md#outside-return-replaces-close-and-hold--2026-11-29).

## 5. Lifecycle, reduced motion and viewport

**Quiet-UI direction:** remove pickup/held explanatory banners, routine pose/current-side
labels, gesture hints and the outside-return hint without replacement instructions.
Keep actual album/artist/credit/note content, labelled panel/overview/disabled sample
Listen controls and study controls. Target reachability, immediate ordinary commands
and independent material-lab presentation remain; `quiet-r1` has passing affected browser
evidence. Repository/document gates were pending at that historical checkpoint;
the recorded `swipe-r1` results above supersede that gate status. The later three-area
acceptance supersedes the delivery-time pending quiet/swipe review.
This is the pre-swipe inventory; latest `swipe-r1` removes only the pickup panel/overview
buttons while retaining disabled Listen/content/other study controls and material-lab UI.

**Historical pre-swipe `skip-r1` control inventory:** no See cover now or Read left/right
now buttons, skip-promoting captions or replacement special gesture. Fresh object
intent, labelled panel commands, existing reading-touch-to-settle and outside return
still supersede motion immediately. These ordinary commands preserve held suspension,
generation ownership and final return rebase; removal changes no progress boundary.
The material lab retains its independent skip demonstration controls.

- Entry reduced motion is static. Enabling it freezes displayed angle; disabling it
  rebases and follows only future travel. Remaining controls stay usable.
- Hidden/pagehide/blur suspends at the displayed pose and cancels stale writes.
  Visibility/focus/pageshow removes only its own reason after current foreground
  recovery. Add the missing focus path; never integrate hidden elapsed time.
- Initial restored scroll and bfcache restoration appear settled. Rebase after
  relevant load/pageshow/layout settlement without replaying an old scroll anchor.
- Toolbar-only visual-area changes preserve material fit, angle and spindle position.
  True orientation/stable-size changes refit all layers together, keep angle and
  rebase after page/foreground recovery. Geometry-induced range changes are not
  scroll displacement. Do not continually derive gain from dynamic viewport height.
- Native pinch zoom and pan remain usable. Detect scale with rounding tolerance,
  suspend during zoom, and rebase after ordinary scale/layout returns. No scroll
  prevention, counter-zoom transform or viewport-meta zoom restriction is introduced.
- Concurrent reasons compose: focus return while reduced/held/zoomed stays frozen.
  Photo readiness and old frames cannot override suspension or recovered geometry.

## 6. Static full-turn inspection

An optional expandable **Inspect full turn** lab provides labelled coarse/fine
angle steps, an angle readout and **Resume scroll coupling**. It is off at entry
and hidden during handling. Entering pauses coupling; steps rotate record/rim
together while player stays fixed. Photo 1 load/retry retains inspection angle and page
position. Exiting rebases at that pose; pickup exits inspection then freezes through
handling. No slider/precision gesture is required and no idle spin is introduced.

This lab permits complete repaired-sector/boundary review even if page length and
gain do not span a full turn. Its explicit steps are review controls, not evidence
of native-scroll reversal or a new product milestone.

## 7. Validation obligations

**Current exception:** the remaining feature-003 phone-record obligation below is
owner-waived on 2026-11-29; it is preserved as historical procedure, not a request
for further phone work. Missing data remain unrecorded in the canonical phone record.

[Quickstart](../quickstart.md) maps runnable scenarios V1–V8 to requirements.
Use Photo 1 in both target orientations, intro/lower positions, bright/dark
poses, failure/race cases and actual current-slot return. Screenshots establish
composition; normal-speed review establishes reversal/reflective feel. Record actual
layout/visual viewports, density/zoom, installed phone/browser versions and console
findings. Physical background/resume and Safari behavior remain phone checks.

Use the [formal seven-quality matrix](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r1/owner-review.md#seven-quality-matrix)
to join existing affirmative acceptance mapped across recognizable vinyl, fidelity, neutral/clean edges,
reversal feel, lower-gutter visibility, rotating reflections and pickup/return continuity
with the clarified Photo 1-only motion observations and explicit sole-source choice.
Retain attributable normal-speed Photo 1 live review and affirmative owner acceptance,
supplied by the existing decisions and clarification; overall acceptance is distinct
from itemized quotations. T037 also requires affected verification of the changed runtime;
those checks supplement rather than replace the owner review and joined record.
No new general approval or Photo 2 comparison is required. Feature 003 is complete
under the dated waiver; separate feature-002/T020/T021, S02, production integration
and release gates remain unchanged. Standard task completion links recipes and study evidence with actual
outcomes and pending checks; no custom per-session report is required.
