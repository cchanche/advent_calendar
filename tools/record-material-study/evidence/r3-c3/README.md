# R3.C3 — complete unwrapping evidence

**2026-11-26 · proposal, not owner approval.** Chromium `159.0.8154.6`, headless
Linux, isolated temporary profile, local `index.html`, synthetic content, pinned
Node `24.22.3`. Browser driven over CDP using the already installed Chromium cache;
no browser dependency was added. The owner's existing Vite server was used only
to transfer the synthetic screenshots to Penpot.

## Change prompted by review

The owner found the lifted-paper resting state confusing and wondered whether a
complete unwrap was intended. The previous study really was a pose selector.
R3.C3 makes **Unwrap gift** play a continuous 1.6-second lift/removal and settle on
the closed cover. **See cover now** skips motion; **Open sleeve** can interrupt it.
Paused paper is available only through **Inspect lifted paper (paused)** under
optional comparisons. **Replay unwrapping** and **Reset study** are lab controls.

The closed jacket remains the same DOM object. No sleeve opening occurs automatically.
Reduced motion or unavailable animation support settles immediately. No production
permission/progress model is implemented by this artifact.

## Recorded checks

[browser-checks.json](browser-checks.json) contains the actual results:

- Touch tap journey at 320 × 568, 375 × 667 at 2×, 568 × 320 and 667 × 375.
  Remaining viewport cases use 1×. One unwrap tap entered motion and automatically
  reached closed with all paper hidden; explicit opening reached left, panel switch
  reached right, and close/reopen returned left.
- No page horizontal overflow or visible targets below 44 × 44 during the sampled
  unwrap or settled reading checks. Emulated touch scrolled **both** faces at each
  size. Programmatic end scrolling reached the final text with no horizontal text
  overflow. Touch scroll checks establish movement, not touch traversal of every line.
- Immediate skip, opening during motion, reset plus an explicitly invoked obsolete
  completion callback, repeated unwrap, replay interrupted by rotation, and changing
  motion preference all settled correctly with zero surviving animations.
- Reduced motion began and ended closed without a spatial animation. Explicit paused
  inspection remained partial; continuing from it completed automatically.
- A **synthetically dispatched** `pagehide` exercised the lifecycle handler. This
  is not a real mobile app-switch/background/resume result.
- Right-panel selection and a 200px text scroll offset survived one landscape-to-
  portrait resize. A closed cover remained closed for a ten-second observation.
- No recorded console warnings/errors or runtime exceptions.

The first timing curve cleared the paper too early; it was replaced with segment-
specific easing. The final capture/check run above followed that revision. Automated
checks cover observable study behavior; still-image inspection supports the reversible
visual changes without duplicating the rig in unit tests.

## Captures and visual review

These are **complete 375 × 667 CSS viewport** captures at 2×, not full-page crops.
The controls below the viewport remain available by ordinary page scrolling.
Motion snapshots pause the actual Web Animations instances at the labelled times;
they are not a normal-speed recording and cannot establish physical feel.

1. [Wrapped / before tapping](01-wrapped.png)
2. [Lifting / 480ms](02-lifting.png)
3. [Clearing / 960ms](03-clearing.png)
4. [Paper beyond the scene / 1360ms](04-leaving.png)
5. [Settled held cover](05-cover.png)
6. [Left inside after separate opening](06-left.png)

The lifting, clearing and leaving captures were visually inspected after the pacing
change, and the four-column Penpot export was inspected. The paper lifts, moves away
and leaves an unobstructed closed cover; it no longer ends halfway. Fold segments
still read fairly rigidly, with a frame-like silhouette during removal. Motion exits
through the scene's lower clipping boundary. These material/choreography qualities
remain for live owner judgement rather than being presented as realistic cloth.

## Penpot and acceptance limits

Existing C2a/C2b boards and their seven images are retained with updated continuation
notes. New R3.C3 board: `5c38b31e-8473-80b8-8009-016edc3af706`, four actual browser images.
Its PNG export was inspected; descendant and painted-text bounds passed for all three
boards, with zero file validation errors. Canvas centered on R3.C3. Native `.penpot`
checkpoint export remains pending.

## Repository checks

Using the pinned Node/Vite+ workflow: `vp fmt --check` and `vp check` passed;
`vp test run` passed all 329 tests in 14 files; `vp build` passed. The initial format
gate found only the pre-existing `captures/evidence.json` formatting. That historical
report was formatted with Vite+ and its parsed JSON values compared equal before
and after. No source/fixture content was changed to make tests pass.

The final browser rerun also followed a small inspection-continuation fix: a band/tag
already removed in the paused pose stays absent while the remaining paper leaves.
The normal unwrap screenshots and Penpot sequence remain representative.

The study is outside the production entry graph and adds no dependency. No runtime
performance trace or budget claim is made for its new standalone motion controller.

Safari controls, physical iPhone SE generation/viewport/iOS/WebKit, Safari 15.8+,
real lifecycle interruptions, normal-speed owner motion approval and performance
compliance remain unverified. This is not T020/T021 or QR-005 completion. Book-like
fold, brief spread cue, animated panel travel, pickup/return and optional swipe remain
future study work. Application integration requires a separate explicit request.
