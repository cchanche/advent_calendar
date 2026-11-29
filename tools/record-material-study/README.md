# CSS record material study — R3.C8

**Standalone design artifact / S02 swipe owner-approved 2026-11-28; physical Safari
verification pending.** R3.C6's baseline and R3.C7's S01 motion/phone verification remain
owner-accepted (2026-11-27). The owner cannot install
Blender on this machine and suggested HTML/CSS. This is a geometry-first CSS
comparison following the [active-feature study brief](../../specs/002-physical-record-opening/design/3d-study-brief.md),
not the application's record-opening implementation or T020's live demonstration.

## Open

Open `index.html` directly in a browser. Keep `study.css`, `study.js` and
`paper-grain.svg` beside it. A small local script drives unwrap, fold and panel travel; no installation,
external font, remote artwork, application data or server is needed.
If the owner already runs `vp dev`, the same artifact is at
`/tools/record-material-study/`; the agent has not started a server.

## Inspect

1. Tap **Unwrap gift** once. The folds lift and the paper, band and tag travel fully
   away in about 1.6 seconds, automatically leaving the same jacket closed.
   Paper clears before the strongest lean, leaving the exposed cover visibly settling frontal.
   **See cover now** skips the remaining motion. **Open sleeve** is usable during
   removal too. With reduced motion, unwrapping is immediate.
2. Take a moment with the cover, then choose **Open sleeve**. The front turns around
   its spine, briefly shows both insides, and settles left at full size in about 0.9s.
   **Read left now** or either panel action skips the fold immediately. Title, artist
   and long sample credit remain live HTML on the jacket itself.
3. Scroll the left credit partway, then choose **View right inside**. The same open jacket
   travels horizontally in about half a second. Scroll the right note, then **View left
   inside**; each face keeps its scroll position. Trivia, the note and a deliberately
   unbroken synthetic string stay inside the same jacket. **Read left/right now**, repeating
   the selected panel action, or touching the reading area settles immediately. Alternatively,
   **swipe left across the writing** to view right; **swipe right** to return left. Release
   after a deliberate sideways movement; no flick speed is required. A touch during travel
   only settles it for reading: lift, then use a fresh swipe to switch. Try rapid
   right/left reversal and **Close sleeve** during travel; the latest action wins.
4. **See both halves** shows a small construction overview. Use the labelled left/right
   actions to return to full-size reading. **Close sleeve** folds back to the same
   unwrapped cover in about 0.78s. **See cover now** skips closing. Close/reopen
   mid-fold to reverse from the current position; reopening always starts left and resets
   both panels' reading offsets.
   Reduced motion opens/closes immediately.
5. **Replay unwrapping** repeats the sequence; **Reset study** restores the wrapped
   sample. These are lab controls, not product rewrapping behavior. Only the optional
   **Inspect lifted paper (paused)** stops halfway; **Continue unwrapping** finishes
   from that pose. **Inspect cover (still)** offers a static comparison.
6. **Hide artwork and wrapping pattern** is the optional material comparison.
   Printed artwork is on initially. Tilt is now part of the unwrap/fold, with no
   dedicated control. Reading always faces you. Lighting is fixed upper-left,
   with authored CSS shading.
7. Try short/diagonal/cancelled gestures, ordinary vertical scrolling and outward swipes
   at either boundary: none should switch. Select text, pinch and use Safari edge navigation.
   Repeat at 375 × 667 and 667 × 375 at 2× density, with visible Safari controls, rotation,
   actual background/resume and reduced motion. New swipe device verification is pending.

CSS uses perspective, separate front/back faces, a spine, edge strips and nested
paper segments. These are transformed surfaces, not a mesh renderer. The segmented
paper is an approximation; shading is manually authored and cannot produce genuine
self-shadowing. No photographic texture conceals those limitations.

## R3.C8 — S02 optional inside-panel swipe

Leftward release selects right; rightward release selects left via the existing `viewPanel`
command and accepted 520ms S01 travel. Both faces stay attached at full reading size, with
retained offsets and unscaled labelled alternatives. No drag-following scene or progress state.

Study thresholds: **48 CSS px** toward the other panel, **2:1 horizontal-to-vertical** intent
after a **12px** initial tolerance; reversing by more than 12px abandons the candidate.
Starts within **28px of either viewport edge** are reserved for browser navigation. No speed
or duration threshold. Once ambiguous/outward, a contact cannot become a swipe later.

Passive Touch Events observe movement and release; native `touch-action`, selection, click
and zoom defaults remain intact. Any native scroll, selection, control start, second finger,
touch cancellation or zoomed viewport excludes/abandons switching. This conservative choice
may decline a slanted swipe once Safari starts scrolling: labelled taps remain sufficient.
S01 pointerdown-to-settle wins for that entire contact; a fresh contact can switch. Pose
commands, resize/rotation, lifecycle and preference changes invalidate unreleased candidates.
No delayed gesture callback is scheduled.

Trace: S02 / FR-017; FR-007–009/014–015; US3.9; QR-001; SC-003/005;
[interaction contract §§4, 7, 9](../../specs/002-physical-record-opening/contracts/record-interaction.md).
[C8 decisions, actual verification and phone review sequence](evidence/r3-c8/README.md).
**S02 design owner-approved 2026-11-28; physical Safari verification remains pending.**
See [approval attribution](evidence/r3-c8/README.md#owner-approval--2026-11-28).

## R3.C7 — S01 animated inside-panel travel (accepted baseline)

The full-size, already-open jacket translates as one connected spread; the hinge and
reading scale stay fixed. The accepted study traverse is 520ms with eased departure and settle,
without a new pull-back or handling arc. An opposite action samples the current transform
before cancelling, so rapid reversals remain continuous. Selection and skip/close controls
update immediately; no content or action waits for completion.

Native per-face scroll containers retain offsets through switching, overview and interruptions.
A fresh opening resets both; resize clamps both. Touching the reading area or using a wheel
settles before ordinary reading input. C7 had no gesture recognition; C8 adds the optional
swipe above without preventing native scrolling. Reset, still views, close, rotation, viewport/lifecycle changes and reduced motion
supersede travel. Missing/throwing animation setup, external cancellation and lost completion
events settle at the current destination. Generation guards reject obsolete completions.

Trace: S01; FR-007–009/014–015; US1.4–5, US3.3/5–6; QR-001/005; SC-001/003/004/006;
[interaction contract §§3–4, 7, 9](../../specs/002-physical-record-opening/contracts/record-interaction.md).
The owner approved S01's new motion and physical iPhone Safari verification on 2026-11-27;
the accepted C6 unwrap/fold/handling choreography remains the baseline.
[C7 evidence, approval attribution and remaining gates](evidence/r3-c7/README.md).

## R3.C6 — let the handling show

The owner found C5's unwrap tilt obscured by the falling paper and could not perceive
the open/close tilt. This pass changes the timing and scale as well as the angle:

- Paper travels straight down in the jacket's tilted coordinate system, without
  the former independent −9° roll. It clears at 66% of unwrapping (56% from paused
  inspection), leaving the remaining motion to the exposed cover's settle.
- The single handling lean reaches 8° pitch / −16° yaw / −2° roll, then returns
  frontal. Its peak follows paper clearance rather than hiding behind the flaps.
- Opening establishes the lean while the jacket is still at 94% scale and the
  hinge is only 24° open. Closing returns through the same near-cover pose before
  settling. A 6° / −12° / −1.5° lean carries through the small inside overview.
- Durations remain 1.6s unwrap, 0.9s open and 0.78s close. Lighting stays fixed;
  there is no dedicated tilt action, reflection sweep, idle motion or repeated rock.

Opening during removal samples the current jacket tilt. Mid-fold reversal settles
from the current pose directly, without starting a second handling arc. Skip,
reset, reduced motion and interruption cleanup also clear the jacket motion.
The owner accepted the existing material-motion result on 2026-11-27. This is the
design baseline, with full integrated-journey approval still reserved for T021.

## Deliberate study boundaries

- Full-size reading is on each inside face. Opening/closing now demonstrate the spine
  fold, with a brief two-inside cue on opening. The reduced overview is not a reading
  view; immediate reading actions skip it. Labelled panel travel now crosses the flat open
  jacket; a panel action during the opening fold or overview still settles immediately.
- Pose selection, the small local motion controller and native radio state are lab controls, not application state.
  Reopening starts left. Optional swipe uses the same panel command. No slot return, progress or permission
  logic is included.
- The continuous unwrap is proposed CSS-surface choreography, not a paper simulation.
  The owner accepts the angular folds, paper rigidity and lower-boundary exit as-is.
  Skip, reset, another pose, viewport changes and lifecycle signals cancel decorative
  work; obsolete completion callbacks cannot reopen or rewrap the sample. Fold
  interruptions settle at the latest chosen open/closed destination. The 3D fold
  hands back to equivalent flat leaf geometry for reliable native text scrolling.
- Listen is visibly disabled for synthetic content. Product Listen and Put back
  remain required; the lab does not pretend to exercise them.
- Chromium evidence is supplementary. S01's physical iPhone Safari verification is
  owner-approved; detailed installed versions/viewports and per-scenario outcomes were not
  supplied. New interactions and the production journey need their own verification.

## Recorded browser evidence

[R3.C8 evidence](evidence/r3-c8/README.md) records this revision's swipe checks, S01 regressions
and captures. The checked-in browser driver writes C8 evidence, preserving earlier reports.
For a regression rerun, set `STUDY_OUTPUT=/tmp/opencode/another-run` to preserve the C8
record too; the driver accepts this override as of the S03 review-refinement session.

[R3.C7 evidence](evidence/r3-c7/README.md) preserves the historical S01 checks and captures.
The browser driver uses local synthetic HTML and an existing
Chromium executable. Subsequent owner approval of the new motion and physical iPhone Safari
verification is recorded separately from agent-run checks.

[R3.C6 evidence](evidence/r3-c6/README.md) records the exposed-cover handling pass and
its actual checks and captures. Review **Unwrap gift → Open sleeve → Close sleeve**
at normal speed; use **Replay unwrapping** to repeat.

[R3.C5 evidence](evidence/r3-c5/README.md) preserves the earlier, insufficiently
visible handling pass. Passing matrix checks did not establish perceptible tilt.

[R3.C4 evidence](evidence/r3-c4/README.md) records the earlier animated open/close, four-size
touch journeys, reversal, scrolling, skip/reset, rotation, reduced motion and failure
fallbacks. Six sequence captures pause actual fold frames; four reading captures
show the target viewports. These are stills, not a normal-speed motion recording.
[R3.C3 evidence](evidence/r3-c3/README.md) preserves the previous unwrap checks.
[Earlier R3.C2 evidence](evidence/README.md) remains available as a historical baseline.

## Current handoff

**2026-11-29 — feature 003 acceptance COMPLETE:** the owner durably waives remaining
T036 / QR-001 / SC-005 phone evidence, closing phases 4/5. T035 integrated verification/
evidence reconciliation is complete in the pickup study. [Completion
and results](../record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#t035-completion--2026-11-29).
T036 is now an [owner-reported full V7 phone pass](../record-pickup-study/evidence/s03-macro-vinyl/r1/phone.md),
with unknown metadata/console facts left unrecorded. T037's [formal review record](../record-pickup-study/evidence/s03-macro-vinyl/r1/owner-review.md)
maps existing acceptance and confirmed Photo 1 normal-speed review. The owner
explicitly retires Photo 2's live option; its assets/history remain preserved.
[Passing retirement checks and T037 completion](../record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#photo-1-only-review-and-retirement--2026-11-29).
[T038–T040 are complete](../record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#owner-waiver-and-current-continuation--2026-11-29):
no tuning needed, attributed evidence reuse and phase-exit reconciliation. Preserve
the actual owner-reported full V7 execution pass; no further feature 003 phone follow-up
is required. Next: separately authorized feature 002 work.
Reuse this material study's recorded regression while its shared runtime remains
unchanged; its separate S02 phone verification and feature 002's real-scene gates
remain pending. The earlier dated workflow and acceptance records below are preserved.

**2026-11-27 — owner workflow decision.** This live study is the default design-review
surface and this README is the current continuation entry point. The owner reviews
the study directly. Routine iterations do not require or automatically perform
Penpot connection, screenshot uploads, board creation, canvas audits or exports.

- **Current checkpoint:** R3.C8, implementing authorized S02 over accepted R3.C6/R3.C7.
  Optional horizontal swipe selects the same panel command; taps, per-panel scrolling,
  latest-intent reversal, close and immediate reading skips remain available. **S02 design
  owner-approved 2026-11-28; physical Safari verification remains pending.** The owner
  confirmed the result looks good and selected S03 for the next session. No new phone
  check or device measurements were supplied; see [approval attribution](evidence/r3-c8/README.md#owner-approval--2026-11-28).
- **S01 approval source:** direct owner confirmation following the R3.C7 handoff/review
  sequence. The agent did not observe the phone; exact installed versions, measured viewports/
  zoom and detailed scenario outcomes were not supplied. See the [approval record](evidence/r3-c7/README.md#owner-approval--2026-11-27).
- **Owner decision, 2026-11-27:** accept the existing same-jacket reading, unwrap,
  interruptible folds, perceptible/natural integrated lean and settled poses, including
  skips/reversal/cancellation/reduced-motion/fallback behavior. This is explicit owner
  direction, not approval inferred from captures and not a newly performed live test.
- **Keep as-is:** segmented paper with straight-down lower-boundary exit, and opening's
  brief smaller two-inside view followed by full-size left reading (“pull-back”). The
  former independent paper roll stays removed. No material/pacing iteration is pending.
- **Study follow-ups:** [S02 optional swipe and S03 separate
  pickup/return study](../../specs/002-physical-record-opening/design/study-follow-ups.md).
  S01/S02 designs are accepted; S02 phone verification remains pending. **S03.4 staged
  handling and simplified UI are implemented and owner-accepted as reviewed** in the
  [separate pickup/return study](../record-pickup-study/README.md). Its current quiet/swipe
  UI, collection and full standalone inherited journey are now also design-accepted;
  T035/T037 integrated verification/review are complete, and T036 has an owner-reported
  full V7 pass with remaining feature 003 evidence durably waived on 2026-11-29.
  [Latest three-area acceptance](../record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#three-area-owner-design-acceptance--2026-11-29).
  The lab still does not exercise product
  listening, permission or progress behavior.
- **Evidence:** [R3.C8](evidence/r3-c8/README.md) records this iteration's supplementary
  Chromium checks, captures and repository gates. [R3.C7](evidence/r3-c7/README.md) preserves
  historical S01 checks and owner-attributed approval. [R3.C6](evidence/r3-c6/README.md) preserves
  the historical 116-check run and captures. Keep future concise decisions, requirement references,
  owner feedback and new checks alongside this study; distinguish recorded results
  from checks actually rerun. Earlier evidence remains historical, including its
  then-pending export notes; those do not create a new synchronization obligation.
- **Authority and gates:** resolve [the active selector](../../.specify/feature.json),
  then follow the approved specification, [constitution 3.1.0](../../.specify/memory/constitution.md) and
  [current acceptance scope](../../specs/acceptance-scope.md). The
  [study brief](../../specs/002-physical-record-opening/design/3d-study-brief.md) maps
  the exploration to them. Feature 002's T020 real-scene demonstration and
  T021/QR-005/SC-006 real-scene complete-journey gate remain pending, separately from
  the accepted standalone journey. Device acceptance now targets
  iPhone SE (2nd generation, A2275), iOS 27.2.1 bundled Safari, 375 × 667 / 667 × 375
  at 2× plus actual visible-controls viewports. Formal performance gates are retired.
  Production integration needs explicit authorization.

**Current review — 2026-11-29:** open **`/tools/record-pickup-study/`** on the existing
server, or its local `index.html`. Follow [S03.4's review sequence](../record-pickup-study/README.md#open-and-review)
for feature 003's **staged pickup/reverse return over the accepted photographic turntable**.
Photo 1 is now the sole live source. The following dated comparison history retains
the earlier Photo 2 option; [current retirement scope](../record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#photo-1-only-review-and-retirement--2026-11-29)
supersedes it. The owner authorized closer framing and T021–T034 with required checks, then a
stop for another review. The new framing trial enlarges the player assembly 25%.
Choose Photo 1/Photo 2 in place, scroll down/up to turn
record/rim, and use **Inspect full turn** for optional manual ±30°/±1° inspection;
**Resume scroll coupling** retains that pose. The V3 rim's documented repair
tradeoffs remain owner-accepted; the owner also accepted the closer framing on
2026-11-29 (“the framing feels great”), then accepted the current rotation speed.
The owner subsequently tried very slight whole-background blur, then requested its
removal and **approved the design's reflections**. The unfiltered scene is restored
with accepted framing/gain; see [decision and retained trial evidence](../record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#blur-withdrawal-and-reflection-acceptance--2026-11-29).
The owner then approved **Photo 1 as the final source choice**;
[current fresh-session handoff](../record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#photo-1-approval-and-fresh-session-handoff--2026-11-29).
The owner subsequently closed **background design review**, accepting the current
result with no further adjustment requested. Remaining background prompts are closed
by that overall decision; no separate source-scale inspection or itemized results
are claimed. [Attributed closure and next scope](../record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#background-design-review-closure--2026-11-29).
**S03.4 `staged-r1` is now implemented and owner-accepted as reviewed:** “that's perfect.
You can validate.” It positions → extracts unveiled → centers with veil; return gathers
→ positions → approaches while veil fades → inserts, with compact browsing and final-position
background rebase. [Acceptance, evidence and fresh-session scope](../record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#staged-handling-owner-acceptance-and-fresh-session-handoff--2026-11-29).
The owner now accepts the current quiet/swipe UI, collection presentation and full
standalone inherited journey, with no adjustment requested. [Clarified acceptance](../record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#three-area-owner-design-acceptance--2026-11-29).
At that acceptance checkpoint, T035–T040 were pending. Later task-by-task execution
completed T035/T037 and T038–T040; T036 has the owner-reported full V7 execution pass.
The subsequent owner waiver retires remaining feature 003 phone evidence and closes
phases 4/5 and feature acceptance under the [current continuation](../record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#owner-waiver-and-current-continuation--2026-11-29).
Separate feature 002/S02 and production/release gates remain.
**Latest input revision:** the separately authorized `tap-r1` now replaces the pickup
study's unwrap/open buttons with fresh taps on the held wrapped record and then its
revealed closed cover. [Delivery and affected evidence](../record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#direct-record-tap-delivery--2026-11-29).
This material study retains its existing standalone controls; the minimal shared
command-export/optional-button change passed the recorded 149-check delivery regression.
The later `close-r1` removes the pickup study's Close sleeve control in favor of
outside-tap gather/return; this material lab keeps its independent close demonstration.
[Follow-up delivery and fresh checks](../record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#close-sleeve-removal-delivery--2026-11-29).
The later pickup-only **`skip-r1`** removes See cover now and Read left/right now
plus their empty action row. Ordinary commands and reading-touch settling remain;
this material lab retains its independent demonstration controls. [Current delivery](../record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#animation-skip-removal--2026-11-29).
The owner subsequently accepts the delivered `tap-r1` / `close-r1` / `skip-r1` UI:
"the simplified ui is good enough". No further UI adjustment is requested; no new
environment or verification outcome was supplied. [Acceptance and next scope](../record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#simplified-ui-owner-acceptance--2026-11-29).
That checkpoint's next-review scope is superseded by the later three-area acceptance;
the current continuation above records subsequent task outcomes and scoped owner-waiver closure.
**Later `quiet-r1` cleanup:** the owner requests removing pickup/held explanatory
banners and redundant state/side/gesture/return text. The authorized pickup-only revision
was delivered with passing affected browser checks; repository/document gates and
renewed scoped owner review were pending at that checkpoint. The latest verified
swipe-r1 delivery below supersedes its current handoff status. Actual
content and labelled functional controls remain; this material lab is unchanged.
[Current direction and scope](../record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#quiet-ui-intake-and-authorization--2026-11-29).
[Delivery and evidence](../record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#quiet-ui-delivery--2026-11-29).
Earlier simplified UI acceptance applies to the pre-quiet presentation.
**Latest pickup-only `swipe-r1`:** the owner removes See both halves and both panel
buttons, approving swipes alone as pickup's panel input. Its affected/inherited browser
checks, fresh 149-check material regression and repository/document gates pass;
the current quiet/swipe design is now owner-accepted. The narrow shared
opening-settle option is enabled only by pickup; this material lab's default controls
and behavior remain. [Latest direction](../record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#swipe-only-panel-direction--2026-11-29).
[Actual delivery evidence](../record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#swipe-only-delivery-and-verification--2026-11-29).
Quiet-r1 evidence is pre-swipe; S02's optional-swipe/material baseline and pending phone
status are preserved.
Ten actual reference covers, square floating sleeves, bold staggered dates, automatic
lift, direct pickup/outside return and the accepted material journey remain. Use
**Try gift wrapping** to exercise unwrap; initial review shows all covers.
[Current framing/motion evidence](../record-pickup-study/evidence/s03-macro-vinyl/r2/README.md)
records actual checks and pending gates, preserving
[static milestone and first feedback](../record-pickup-study/evidence/s03-macro-vinyl/r1/README.md)
and historical
[music-direction evidence](../record-pickup-study/evidence/s03-music/README.md),
[direct-tap refinement evidence](../record-pickup-study/evidence/s03-review/README.md),
[initial S03 evidence](../record-pickup-study/evidence/s03/README.md)
and historical C6–C8 results. This material study's controller/CSS
now support independent instances shared with S03; all 149 material regressions were
rerun successfully in the earlier direct-tap refinement session too. This material study
retains its accepted synthetic motion-reference artwork; the current S03 design uses the
real album selection. Keep S02's pending physical
verification separate; use [the C8 phone sequence](evidence/r3-c8/README.md#owner-review-sequence)
when recording actual versions/viewports, console and background/resume outcomes. S02's
accepted design does not need another review before beginning S03.

The [native archive](../../design/archive/README.md) and
[historical Penpot record](../../specs/002-physical-record-opening/design/penpot.md)
are optional references, especially for collection, return and fallback/error
explorations beyond the study. They are not current design sources or synchronization
targets; the supplied export's exact revision/board coverage is unverified.

### Documentation review — 2026-11-27

Recorded the owner's scoped R3.C6 acceptance, future S01–S03 study briefs and amended
device/performance scope. Documentation only: 24 Markdown files changed, including the
constitution and inherited acceptance notices; study runtime and historical captures/JSON
are unchanged. Pinned Node 24.22.3 / `vp fmt --check` passed for the changed documents;
40 introduced relative links resolved, requirement/task consistency and `git diff --check`
passed. Two unchanged deployment links require the owner's external homelab checkout.
No browser/device journey, capture, benchmark, application test or build was rerun.
