# Contract: turntable comparison and browsing

**Status:** Phase 1 UI/integration contract, 2026-11-28; staged-handling ordering
reconciled 2026-11-29 and delivered as owner-accepted S03.4 `staged-r1` with affected
supplementary evidence. Delivered `tap-r1` / `close-r1` / `skip-r1` simplified UI is also
[owner-accepted as reviewed](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#simplified-ui-owner-acceptance--2026-11-29).
Broader integrated and physical-phone gates remain pending.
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
T035–T040, feature 002 T020/T021 and S02 physical Safari remain pending. Background and
staged handling stay closed. That acceptance alone authorized no later execution,
tests, implementation, phone verification, integration or Git mutations. The owner
subsequently chooses to skip nothing and proceed task by task with subagents:
**T035 integrated verification is complete**. [Completion and outcomes](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#t035-completion--2026-11-29).
The earlier pending-task range describes the acceptance checkpoint; T036–T040
remain pending. The intended phone is unavailable, so T036 remains unverified;
T037 can proceed independently. [Latest disposition](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#commit-request-phone-unavailable-and-fresh-session-handoff--2026-11-29).
Authority: [feature 003](../spec.md); inherited jacket behavior follows the
[feature 002 interaction contract](../../002-physical-record-opening/contracts/record-interaction.md).
This interface is local/static study UI, not playback, calendar state or a web API.

## 1. Entry, controls and feedback

Entry selects **Photo 1 — red label**. **Photo 2 — white label** remains available
until explicit owner retirement. A browsing-only chooser stays reachable at the
introduction and lower collection, with ≥44 × 44 labelled targets and a selected
indicator plus text beyond colour. Reserve control/feedback space so loading/error
does not shift the collection. Keep centred slot geometry and existing near-divider
square covers. Verify controls do not cover dates, sleeves or essential actions in
short landscape viewports; any gutter redistribution needs owner agreement.

| State                         | Visible result                                                           | Allowed actions                                                |
| ----------------------------- | ------------------------------------------------------------------------ | -------------------------------------------------------------- |
| Initial loading               | Dark scene, “Loading Photo 1 — red label”; collection usable             | Choose either photo, browse, pick up                           |
| Ready                         | Complete registered scene, explicit displayed choice                     | Choose either photo, browse, inspect full turn, pick up        |
| Loading another choice        | Retain displayed photo; identify both showing and loading choice         | Either choice, browse/pickup                                   |
| Candidate error               | Retain displayed photo/dark fallback; identify failed choice             | **Retry photo**, either choice, all foreground actions         |
| Required shared-layer failure | Dark base, concise “Background unavailable”                              | **Retry background**, photo choices and all foreground actions |
| Pickup through return         | Frozen background; chooser/lab hidden with no active hit targets         | All inherited jacket/reading/outside-return actions            |
| Reduced motion or native zoom | Static complete scene/current fallback; chooser available while browsing | All choices and foreground actions; native zoom/pan            |

No decorative request disables a sleeve, blocks disclosure or substitutes an album.
No backend, remote listening request, audio or persistence results from this UI.
Decoration is pointer-transparent, uses empty image alt text and is hidden from
accessibility output; controls remain separate labelled elements.

## 2. Fair comparison and request ownership

A choice changes only the mounted record after successful readiness. Keep scroll
position, common angle, rim/player pose, automatic lift, wrapping and collection
state. Both photos share spindle/diameter, current gain and common initial tonal
treatment. Document all necessary source-specific preparation/orientation differences.

Each detached load/decode has a request generation. Only the latest requested
choice can commit. A/B/A must invalidate B even when A is already displayed; an
older success/error cannot replace text or image. Loading/failure retains the last
complete image. Ready replacement is direct, at the current transform, without a
long crossfade. A ready completion while held/reduced/zoomed may change material
but cannot change angle, remove suspension or expose hidden controls.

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
eligible browse update, pickup flush/freeze, suspend/rebase/resume, fit and choice.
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
| `resetSamples()`                                                | Preserve existing no-scroll-to-top behavior and current pose/choice. If held, complete return first; suspend reset transaction, preserve final browsing position and rebase after layout. |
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
  rebases and follows only future travel. Choices remain usable.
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
together while player stays fixed. Photo changes retain inspection angle and page
position. Exiting rebases at that pose; pickup exits inspection then freezes through
handling. No slider/precision gesture is required and no idle spin is introduced.

This lab permits complete repaired-sector/boundary review even if page length and
gain do not span a full turn. Its explicit steps are review controls, not evidence
of native-scroll reversal or a new product milestone.

## 7. Validation obligations

[Quickstart](../quickstart.md) maps runnable scenarios V1–V8 to requirements.
Use both candidates and both target orientations, intro/lower positions, bright/dark
poses, failure/race cases and actual current-slot return. Screenshots establish
composition; normal-speed review establishes reversal/reflective feel. Record actual
layout/visual viewports, density/zoom, installed phone/browser versions and console
findings. Physical background/resume and Safari behavior remain phone checks.

Owner feedback covers recognizable vinyl, fidelity, neutral/clean edges, reversal
feel, lower-gutter visibility, rotating reflections and pickup/return continuity,
plus final source choice or requested adjustments. Pending review is not acceptance.
Feature 002's complete demonstration/release and production authorization remain
separate. Standard task completion links recipes and study evidence with actual
outcomes and pending checks; no custom per-session report is required.
