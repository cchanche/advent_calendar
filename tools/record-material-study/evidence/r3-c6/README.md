# R3.C6 — expose the cover and keep handling visible

**Later owner decision — 2026-11-27:** R3.C6's demonstrated material, reading,
unwrap/fold and integrated lean are accepted by explicit owner direction; paper exit
and opening pacing stay as-is. The pending-review/device/performance/export notes below
record the original checkpoint, not current obligations. See the [current handoff](../../README.md#current-handoff),
[future briefs](../../../../specs/002-physical-record-opening/design/study-follow-ups.md)
and [acceptance scope](../../../../specs/acceptance-scope.md). The 116-check JSON and
captures are unchanged historical evidence; no checks were rerun for this decision.

**2026-11-26 · proposal following live owner feedback.** The owner reported that
C5's falling paper hid the unwrap tilt and seemed to move differently, and that
no tilt was perceptible during opening/closing. C5's transform checks established
movement in the browser, not a successful perceptual result.

## What changed

- Paper lift ends at 32% of normal unwrap, with full exit at 66% (10% and 56% when
  continuing the paused-paper inspection). The wrapping remains on the jacket's
  transform chain, but now travels straight down without its independent −9° roll
  or outward depth travel. Flap articulation is retained.
- The jacket leans progressively to 8° pitch / −16° yaw / −2° roll as the paper
  clears, leaving 544ms of the existing 1600ms run for an exposed-cover settle.
  This makes the jacket itself the final visible motion cue.
- Opening shows the stronger lean at 216ms with 94% object scale and a 24° hinge
  opening, before pulling back. Closing goes through the equivalent near-cover
  pose at approximately 593ms. A 6° / −12° / −1.5° lean carries through the overview.
- Durations remain 900ms open / 780ms close / 420ms reversal. No dedicated tilt
  control, reflection sweep, looping motion or additional dwell. Cover rests frontal
  and the selected reading face settles flat. Existing skip/reduced-motion and
  interrupted-transform cleanup are retained.

This is material-motion tuning under FR-006/FR-015 and the existing FR-005/007/008
destinations. No specification change or physical-feel approval is implied.

## Checks and captures

[browser-checks.json](browser-checks.json) records **116 passing supplementary
Chromium checks**, with zero recorded warnings/errors, on `159.0.8154.6`.

- Four touch journeys: 320 × 568, 375 × 667 at 2×, 568 × 320 and 667 × 375.
  Both inside faces touch-scroll; programmatic end scrolling reaches final text.
  No sampled page/text horizontal overflow or visible targets below 44 × 44.
- Each size additionally checks the stronger handling pose during unwrap/open/close:
  cover contained within the scene, projected cover width at least 65% of the
  untransformed jacket width, and no paper bounding box overlapping the cover at
  unwrap's peak. This is visibility/geometry evidence, not owner perception.
- Automatic destinations, reading/cover skips, close/reopen, both reversals,
  unwrap-to-open continuity, repeated intent, reset/stale callbacks, pose changes,
  resize/rotation, selected-panel scroll retention, reduced motion and preference
  changes pass. Missing animation API and partial setup failure settle cleanly.
- Pagehide is simulated, not actual mobile background/resume. Lighting remains
  fixed; all checked resting destinations have no remaining jacket animation.

The initial stronger pose clipped a raised cover corner at 375px during open/close.
Adding a small downward displacement (4% of jacket size) to the near-cover pose
resolved both checks. The final 116-check run and captures include that correction.

Six **375 × 667 / 2×** captures:

1. [Paper clear, cover lean at 1056ms](01-exposed-cover.png)
2. [Frontal cover](02-unwrapped.png)
3. [Near-cover opening at 216ms](03-opening.png)
4. [Both insides at 585ms](04-both-insides.png)
5. [Flat left reading](05-sleeve-opened.png)
6. [Near-cover closing at 593ms](06-closing.png)

Additional files preserve [paper lift at 512ms](paper-lift-512ms.png),
[closed again](unwrapped-again.png), four scene-scrolled reading views, and twelve
scene-scrolled handling views (`unwrap-`, `open-`, `close-` at each target size).
The sequence, small-portrait opening and short-landscape closing were visually
inspected. These are paused actual animation frames, not a motion recording.

The browser driver uses the existing cached Chromium over CDP with an isolated
temporary profile, direct local HTML and synthetic content, under pinned Node
24.22.3. No server or dependency was installed. The owner-run port 5173 was verified
to serve C6. No video was made; the study remains the live review surface.

## Penpot and repository checks

Expected file/page verified. Board **R3.C6 — Let the handling show — ACTUAL CHROMIUM
CAPTURES**, ID `5c38b31e-8473-80b8-8009-017acfb90023`, contains the six sequence
captures. C5 gained a continuation note; all earlier capture boards/images remain.
Final C6 PNG export visually inspected. All six capture boards passed descendant
and painted-text containment; file validation returned zero errors. Canvas centered
on C6. These remain supplementary design artifacts, not intended-device acceptance.

Pinned Node/Vite+ format, lint/type checks, **329 tests in 14 files**, and build
passed (`vp fmt --check`, `vp check`, `vp test run`, `vp build`). Production output
remains one JavaScript file, **76,617 gzipped bytes before and after** using the same
Python gzip method. No dependency or production integration. No runtime trace,
SC-004 timing measurement or performance-compliance claim is made.

## Remaining review

Try **Unwrap gift → Open sleeve → Close sleeve**, then **Replay unwrapping**. The
review question is whether the exposed-cover lean now reads clearly without
feeling like a separate inspection gesture. Owner perception at normal speed is
still required; paused captures and computed angles cannot establish it.

Paper remains segmented/rigid and exits through the lower clipping boundary.
The reduced spread is a construction cue. Panel travel, pickup/return and optional
swipe remain unfinished. Landscape still uses page scrolling; the other attached
leaf can remain visible. Intended-iPhone generation/viewport/iOS/WebKit, Safari
15.8+, visible Safari controls, real background/resume and runtime performance
acceptance remain pending. Native Penpot checkpoint export remains pending.
