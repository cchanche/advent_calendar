# Accepted R3.C6–R3.C8 baseline and future studies

**Final closure — 2026-11-30:** S01–S03 are closed; remaining S02/S03 phone evidence
is permanently waived, not passed. Feature 003 stays closed. [Final disposition](../../acceptance-closure.md)
supersedes the historical pending-phone wording below. Do not reopen evidence collection.

**Owner decisions: 2026-11-27. Status: S01 implemented in study R3.C7; new motion and
physical iPhone Safari verification owner-approved. S02 implemented in R3.C8 and design
owner-approved 2026-11-28; physical Safari verification pending. Separate S03.4 staged
handling and `tap-r1` / `close-r1` / `skip-r1` simplified UI are implemented and
owner-accepted as reviewed on 2026-11-29. The owner subsequently accepts all three
current standalone design areas: quiet/swipe UI, collection presentation and the full
inherited journey. Real-scene T020/T021 and physical Safari verification remain pending.**
Authority: [specification](../spec.md#session-2026-11-27), [current acceptance scope](../../acceptance-scope.md).
Review surface: [record-material study](../../../tools/record-material-study/README.md#current-handoff).

## Accepted baseline

The owner explicitly accepts what R3.C6 already demonstrates and closes the pending
normal-speed judgment questions: same-jacket full-size reading, complete one-tap unwrap,
interruptible opening/closing, left-first settling, integrated perceptible/natural handling
lean, frontal cover/flat reading, skips, reversal, cancellation, reduced motion and fallbacks.
This records owner acceptance by instruction, not a newly observed live/device test.

Keep the current paper removal, segmented construction and lower-boundary exit. The former
independent roll looked odd; do not restore it. A short exit fade could soften clipping cheaply,
but is only an option for a future owner request. More articulated strips, curved meshes or
cloth simulation add complexity without a current need. Paper refinement is not pending work.

“Opening pull-back” means briefly reducing the jacket's apparent size to show both insides,
then centering/enlarging the left face for reading. Keep the existing sequence and pacing;
there is no separate pacing iteration scheduled. Existing angles/durations are accepted
design-reference values, not new timing thresholds or a requirement to copy lab internals.

R3.C7 adds owner-approved S01 panel travel and physical iPhone Safari study verification.
This is direct owner confirmation; exact device measurements were not supplied and the agent
did not operate the phone. See the [approval record](../../../tools/record-material-study/evidence/r3-c7/README.md#owner-approval--2026-11-27).
R3.C8's S02 design was subsequently owner-approved on 2026-11-28; its physical Safari check
was not explicitly confirmed. See [C8 approval](../../../tools/record-material-study/evidence/r3-c8/README.md#owner-approval--2026-11-28).
Preserve that accepted baseline in S03. The current standalone journey is accepted below;
T020/T021's integrated real scene and full type-coverage review remain incomplete.

## S01 — Animated inside-panel travel

S01/S02 below describe the independent material-lab baseline and its historical
labelled alternatives. The later S03 pickup-only swipe direction supersedes those
UI alternatives for pickup, without changing that lab or claiming its pending phone check.

**Implemented and owner-approved in the R3.C7 study iteration, 2026-11-27.**
[Decisions, actual checks and owner approval](../../../tools/record-material-study/evidence/r3-c7/README.md).
Trace: FR-007–009, FR-014–015;
US1.4–5, US3.3/5–6; QR-001/005; SC-001/003/004/006.

- **View right inside** animates the view across the already-open jacket to the right;
  **View left inside** returns. Both faces remain attached; do not close/reopen, turn
  another leaf, crossfade between unrelated articles or shrink the destination text to fit.
- Keep the accepted unwrap/open/close/handling baseline. Opening/reopening starts left;
  the right is reached only by explicit tap or the S02 gesture.
- Preserve each panel's visit-local scroll position when switching; reset for a fresh
  opening and clamp after resize. Controls stay labelled, unscaled and ≥44 × 44.
- Selection commits intent immediately. Reading/exit must not require decorative travel
  to finish; provide an immediate settle/skip path consistent with existing study controls.
  Rapid opposite actions retarget from the current pose or settle coherently; no stale
  completion may override the latest selected panel.
- Close, reset, pose changes and rotation cancel/rebase travel. The eventual product's
  Put back and navigation also supersede it. Reduced motion or failed animation settles
  immediately on the selected readable face. Panel travel creates no progress event.

**Review:** both directions at normal speed; long/unbroken text and retained scrolling;
rapid reversal, close during travel, rotation and reduced motion at the two target
orientations. Record owner feedback and actual checks separately. No benchmark campaign.

## S02 — Optional horizontal swipe between inside panels

**Implemented in R3.C8; design owner-approved 2026-11-28. Physical Safari verification
pending.** [Decisions, thresholds, approval and actual checks](../../../tools/record-material-study/evidence/r3-c8/README.md).
Trace: FR-017, FR-007–009/014–015;
US3.9; QR-001; SC-003/005. Required to implement, optional for the visitor to use.

- Swipe left within the reading region to go from left inside to right inside; swipe
  right to return. Use the same destination command and travel as labelled taps.
- Recognize deliberate predominantly horizontal intent with forgiving distance/direction
  thresholds tuned in the study. No minimum flick speed, precision drag or edge-to-edge
  gesture is required. An outward swipe at the first/last panel does nothing; no wrapping.
- Vertical or ambiguous/diagonal movement remains native vertical scrolling; do not
  switch panels on ordinary reading scrolls. Preserve text selection, links/buttons,
  multi-touch/pinch and Safari edge navigation; do not claim those gestures.
- Cancellation settles to the last committed destination without a late switch. Repeated
  gestures/taps use the same latest-intent and close/return precedence as S01.
- Labelled taps remain visible and fully sufficient, including reduced motion. Do not add
  new progress, automatic opening, listening or another page-turn metaphor.

**Review:** both directions, long-text scroll, ambiguous/short/cancelled gestures, control
taps, boundaries, rapid tap/swipe alternation and reduced motion. Verify the gesture/scroll
tradeoff on the intended Safari device before release; emulation is supplementary.

## S03 — Separate pickup and return study

**Authorized and implemented as standalone S03.1 on 2026-11-28** at
[`tools/record-pickup-study/`](../../../tools/record-pickup-study/README.md).
[Historical music-direction decisions and checks](../../../tools/record-pickup-study/evidence/s03-music/README.md).
S03.4's staged handling and all three current standalone design areas are owner-accepted;
real-scene T020/T021 and physical Safari verification remain pending. Trace:
FR-001–006/009/014–015; US1.1–3/6, US3.5–6; QR-005; SC-001/006.

**Staged S03.4 handoff, 2026-11-29:** feature 003's background review is closed and
`staged-r1` handling is implemented and owner-accepted: “that's perfect. You can validate.”
Accurate page positioning, unveiled extraction before centering/veil, gather-first
reverse return and compact browsing form the accepted study baseline as reviewed.
[Acceptance, actual evidence and next scope](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#staged-handling-owner-acceptance-and-fresh-session-handoff--2026-11-29).
This is scoped design acceptance, not individual viewport/phone outcomes or completion
of T020/T021. Integrated real-scene review and phone acceptance remain pending. Further
implementation or integration requires explicit authorization.

**Earlier scoped UI acceptance, 2026-11-29:** "the simplified ui is good enough"
accepts delivered `tap-r1` / `close-r1` / `skip-r1` as reviewed, with no further UI
adjustment requested. [Attribution and next scope](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#simplified-ui-owner-acceptance--2026-11-29).
No new environment or verification outcome was supplied. The next scope then was
remaining collection/full inherited-journey observations one at a time; the three-area
acceptance below supersedes that pending design review. Real-scene T020/T021 and phone
gates remain pending. The delivery checkpoints below retain their attribution.

**Later quiet-UI revision:** the owner requests removal of pickup top/bottom banners
and redundant held-view pose/side/action/gesture explanations, including outside-return
instructions. Narrowly authorized `quiet-r1` is delivered with passing affected browser
checks; repository/document gates and renewed scoped owner review were pending at
delivery. The three-area acceptance below supplies current standalone design status.
[Current delivery](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#quiet-ui-delivery--2026-11-29).
Retain actual content, labelled functional controls, actual permission/loading/error
feedback, ≥44 × 44 targets and outside return independently of veil opacity. No
replacement hint/gesture; independent material-lab controls remain. Earlier guidance
wording below describes the pre-quiet delivery.

**Latest swipe-only pickup revision:** the owner requests removal of See both halves
and both View left/right buttons: “Swiping is enough.” This explicitly replaces
mandatory labelled alternatives/optional-swipe presentation for pickup. `swipe-r1`
has passing affected/inherited/material browser, repository and document checks;
owner review was pending at delivery and is superseded by the three-area acceptance
below. [Delivery and scope](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#swipe-only-delivery-and-verification--2026-11-29).
Retain disabled Listen/content/study controls and internal spread/fold construction.
Swipes preserve native reading scroll, selection, pinch and edge protections, offsets,
latest intent and return precedence without precision or timed flick. Fresh reading
contact during opening settles left only; a subsequent fresh swipe switches. Wheel
reading settles too. This preserves immediate reading, not a new special gesture.
Material-lab buttons and default behavior remain independent; S02 phone is still pending.

**Current three-area owner design acceptance — 2026-11-29:** after “you can validate
all 3 already”, the owner explicitly clarified **“Accept all three designs”**. Current
quiet/swipe UI, collection presentation and the full standalone inherited journey are
accepted, with no adjustment requested. [Attribution and scope](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#three-area-owner-design-acceptance--2026-11-29).
No new environment, device measurements or check outcomes were supplied. This accepts
the full standalone journey design without claiming formal integrated-task quality or
per-scenario verification. Real-scene T020/T021, S02 physical Safari, feature 003
T035–T040 and production/release remain pending. No further execution, implementation,
phone, integration or Git authorization is granted.
The later task-by-task instruction separately authorizes feature 003 T035 and its
narrow pickup scroll-ownership repair. [Current verification and outcomes](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#t035-task-by-task-execution--2026-11-29)
supersede that earlier execution stop for T035; accepted designs and separate
real-scene, phone and integration gates remain in force.
T035 is now [complete](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#t035-completion--2026-11-29);
feature 003's [T037 review record and Photo 1-only scope](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#photo-1-only-review-and-retirement--2026-11-29)
are complete. T036 preserves the actual [owner-reported full V7 pass](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r1/phone.md).
**2026-11-29 OWNER WAIVER:** remaining feature 003 T036 / QR-001 / SC-005 phone
evidence is durably waived; its acceptance is COMPLETE and phases 4/5 are closed.
Unknown facts remain unrecorded, with no further feature 003 phone follow-up.
[Current closure](../../003-macro-vinyl-background/tasks.md#owner-waiver-and-current-continuation--2026-11-29)
retains no tuning/evidence reuse. Feature 002 T020/T021, separate S02 Safari and
production/release gates remain pending; no feature 002 checkbox changes follow.

- Use a small viewport-filling collection with native page scrolling and stable study dates,
  **Subsequent input revision, 2026-11-29 — `tap-r1` implemented:** replace dedicated
  unwrap/open buttons with a fresh tap/click on the held wrapped record to unwrap,
  then a separate fresh tap/click on its revealed closed cover to open. Preserve accepted
  paper/fold/panel choreography, distinct held pauses, one command per contact,
  non-tap/cancel rejection and outside-return precedence. Use concise non-button
  action/state guidance and ≥44 × 44 object targets. [Attributed intake](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#direct-record-tap-intake--2026-11-29).
  The owner subsequently authorized narrow subagent implementation and affected checks.
  Input `tap-r1` was delivered with passing evidence and owner review next; the later
  combined UI acceptance above supersedes that pending status.
  [Delivery record](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#direct-record-tap-delivery--2026-11-29).
  Background/staged handling remain accepted; broader gates, phone verification and
  integration remain separate.

**Subsequent `close-r1` follow-up:** the owner confirmed removing Close sleeve,
leaving outside-tap gather/return without a separate close-and-hold action or new
reading gesture. The authorized revision is implemented with affected checks.
Its delivery-time pending review is superseded by the combined UI acceptance above.
[Delivery and evidence](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#close-sleeve-removal-delivery--2026-11-29).

**Delivered `skip-r1` follow-up:** the owner requested no dedicated animation-only
interruption UI in pickup, including See cover now and Read left/right now. The
authorized subagent completed implementation/docs/checks exclusively. Ordinary input and
existing settling remain immediate; no new gesture or animation wait. Material-lab
skip controls remain local to that demonstration. [Historical delivery evidence](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#animation-skip-removal--2026-11-29).
The later combined UI acceptance above supplies its current review status.

- Use a small viewport-filling collection with native page scrolling and stable study dates,
  neighboring sleeves and dividers. The music-direction revision uses ten real reference album
  covers, documented locally with sources, while notes and dates remain study fixtures.
  A full calendar, production content, storage and date authorization are not needed.
- **Owner revision, 2026-11-28:** browsing automatically lifts a nearby sleeve modestly,
  without click-selected outlines. A single sleeve tap picks up directly, with no dedicated
  button or prerequisite inspection. Date-only labels sit on divider tabs; jackets nearly
  fill the dividers rather than fitting the synthetic title. The final product box is the
  fullscreen browsing experience, not an embedded scrollable section.
- Direct pickup first positions the page so the selected dated holder and extraction
  path are fully visible; visibly draw the same jacket out from current measured
  position/scale/orientation with the collection unveiled. Then center it to a frontal
  held pose while introducing the white/cream veil. Leave a recognizable gap, not a
  second jacket. Relative neighboring-slot positions stay stable while the collection
  may move together; this supersedes the old unchanged-scroll route. No full-cover-height
  action row appears.
- Include wrapped and already-unwrapped samples. Pickup preserves wrapping; each held
  state persists until input. Reuse the accepted jacket treatment where practical.
- **Put back** is a tap outside the jacket on the surrounding area, with an ample
  reachable target and no routine instruction or dedicated button. Preserve the owner-liked
  veil at centered hold; its opacity does not control return availability during
  positioning/unveiled extraction or approach/insertion. Jacket/control taps and non-tap gestures must not return.
  It works from wrapped hold, unwrapped hold and either open inside face,
  including during pickup/folding/panel travel. Gather open leaves closed first, then
  accurately position the current selected holder; fade the veil while approaching,
  then visibly slide the same jacket in. Keep earned unwrapping; do not spontaneously rewrap.
- Resume browsing at that final selected-holder position, without snapping to the old
  pickup offset. Remeasure after owned page positioning/scrolling/orientation/viewport
  changes using current usable viewport, holder/path and document range. Exact placement,
  geometry, timing/easing and short-landscape/document-end fitting remain design details;
  no numeric setting or successful fallback is approved. When a continuous route is
  impossible, use a coherent short settle/fade and locate the selected divider rather
  than teleporting to stale coordinates or jumping to the collection start.
- Repeated input, cancellation, background/resume and reduced motion leave one usable
  scene. Stale completion cannot duplicate/reopen the object or restore old page coordinates.
  Put back supersedes motion; repeated outside taps may settle immediately. Reduced motion
  uses instant positioning/placement or restrained fades. Under feature 003, freeze the
  background before handling-owned page movement through return/recovery, then rebase at
  the final page position without catch-up rotation (003 FR-012/013/018).

The owner reviewed the uncommitted S03.1 in the VS Code integrated browser and requested
these refinements; this is not full S03 approval or physical Safari verification. See the
[review refinement evidence](../../../tools/record-pickup-study/evidence/s03-review/README.md).

**Subsequent music-direction steering, 2026-11-28:** the owner found the presentation too
papery/craft-like, the left-aligned date labels undesigned, the drawn box odd and the synthetic
covers soft. Replace the current study's Winter Study artwork with ten actual album covers;
draw on the first draft's music-oriented typography/palette. Stop drawing a literal box.
Floating dated sleeves over a blurred record café or similar music-space photograph are an
authorized exploration. Keep the accepted construction/motion and direct-tap interactions.
The specific restyle is pending review: [music-direction evidence](../../../tools/record-pickup-study/evidence/s03-music/README.md).

**Review, when authorized:** normal-speed staged continuity in both orientations,
high/low/clipped and first/last holders, visible-controls viewports, wrapped/unwrapped
return, gather before positioning from either panel, interruptions in each new stage,
repeated outside taps, reduced motion, rotation and understandable lost-geometry recovery.
Check fully visible paths and frozen-background/final-position rebasing; existing
direct-route results are not verification of the requested staging. Lab reset is clearly labelled. No listening/progress acceptance is
claimed by synthetic state controls. Keep a concise README, decisions and actual evidence
beside the new study. This exploration informs, but does not replace, T020's real scene.

## Suggested sequence and completion boundary

S01 → S02; S03 is independently schedulable. The owner chooses which later session starts
next. Do not reopen accepted material/pacing topics as prerequisites. Later explicitly
authorized implementation carries the chosen interactions into T014–T020; T021 reviews
the complete integrated journey before broad integration. Device and publication checks
remain separate. No implementation task is marked complete by these briefs.
