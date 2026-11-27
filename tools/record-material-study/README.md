# CSS record material study — R3.C7

**Standalone design artifact / R3.C7 motion and physical iPhone Safari verification
owner-approved 2026-11-27.** R3.C6's baseline remains accepted. The owner cannot install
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
   the selected panel action, or touching the reading area settles immediately. Try rapid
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
7. Future checks target 375 × 667 and 667 × 375 at 2× density,
   with visible Safari controls, rotation and reduced motion.

CSS uses perspective, separate front/back faces, a spine, edge strips and nested
paper segments. These are transformed surfaces, not a mesh renderer. The segmented
paper is an approximation; shading is manually authored and cannot produce genuine
self-shadowing. No photographic texture conceals those limitations.

## R3.C7 — S01 animated inside-panel travel

The full-size, already-open jacket translates as one connected spread; the hinge and
reading scale stay fixed. The accepted study traverse is 520ms with eased departure and settle,
without a new pull-back or handling arc. An opposite action samples the current transform
before cancelling, so rapid reversals remain continuous. Selection and skip/close controls
update immediately; no content or action waits for completion.

Native per-face scroll containers retain offsets through switching, overview and interruptions.
A fresh opening resets both; resize clamps both. Touching the reading area or using a wheel
settles before ordinary reading input, with no gesture recognition or prevention of native
scrolling. Reset, still views, close, rotation, viewport/lifecycle changes and reduced motion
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
  Reopening starts left. No swipe recognition, slot return, progress or permission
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

[R3.C7 evidence](evidence/r3-c7/README.md) records the S01 checks and captures actually run
for this revision. The checked-in browser driver uses local synthetic HTML and an existing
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

**2026-11-27 — owner workflow decision.** This live study is the default design-review
surface and this README is the current continuation entry point. The owner reviews
the study directly. Routine iterations do not require or automatically perform
Penpot connection, screenshot uploads, board creation, canvas audits or exports.

- **Current checkpoint:** R3.C7, implementing authorized S01 over the accepted R3.C6
  material/reading, one-tap unwrap, interruptible folds and integrated handling. Labelled
  right/left travel translates the connected open spread, retains per-panel scrolling,
  supports latest-intent reversal and close, and offers immediate reading skips. New panel
  motion and physical iPhone Safari study verification are **owner-approved 2026-11-27**.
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
- **Later-session work:** [S02 optional swipe and S03 separate
  pickup/return study](../../specs/002-physical-record-opening/design/study-follow-ups.md).
  S01 is implemented here; S02/S03 remain specified, not implemented. The lab still does not exercise product
  listening, permission or progress behavior.
- **Evidence:** [R3.C7](evidence/r3-c7/README.md) records this iteration's supplementary
  Chromium checks, captures and repository gates. [R3.C6](evidence/r3-c6/README.md) preserves
  the historical 116-check run and captures. Keep future concise decisions, requirement references,
  owner feedback and new checks alongside this study; distinguish recorded results
  from checks actually rerun. Earlier evidence remains historical, including its
  then-pending export notes; those do not create a new synchronization obligation.
- **Authority and gates:** resolve [the active selector](../../.specify/feature.json),
  then follow the approved specification, constitution 3.0.0 and
  [current acceptance scope](../../specs/acceptance-scope.md). The
  [study brief](../../specs/002-physical-record-opening/design/3d-study-brief.md) maps
  the exploration to them. T020's real-scene demonstration and T021/QR-005/SC-006
  complete-journey owner approval remain pending. Device acceptance now targets
  iPhone SE (2nd generation, A2275), iOS 27.2.1 bundled Safari, 375 × 667 / 667 × 375
  at 2× plus actual visible-controls viewports. Formal performance gates are retired.
  Production integration needs explicit authorization.

**Next session:** implement S02 optional horizontal swipe through the accepted S01 panel
command. Preserve native vertical/ambiguous scrolling, selection, controls, pinch and Safari
edge navigation. Reconcile gesture tracking with the current pointerdown-to-settle shortcut;
keep immediate reading available. Carry forward C7 approval without reopening its motion as
a prerequisite. Review and verify the new swipe behavior separately on the intended phone,
recording actual versions/viewports and outcomes when available.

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
