# R3.C5 — restrained handling within the actions

**2026-11-26 · proposal responding to owner review.** The review liked the 3D feel
but found a dedicated tilt interaction unnatural, and asked for modest tilt within
the existing animations. This fits FR-006/FR-015's material and motion direction,
while retaining FR-005's stable held-closed cover and FR-007/008's flat reading.
No approved behavior was changed and praise was not treated as overall approval.

## Actual changes

- Removed the dedicated “Tilt the closed jacket to see its edges” checkbox and
  its 12° pitch / −22° yaw / −3° roll pose.
- Unwrap now carries the jacket and its attached paper through one small arc:
  4° pitch / −7° yaw / −0.8° roll at 40%, then back to frontal at completion.
  Continuing the paused-paper comparison peaks at 24% of its shorter run.
- Opening/closing carries a gentler 3° / −5° / −0.6° arc alongside the spine fold,
  peaking at 30% of opening or 65% of closing. Reading settles flat. No idle motion,
  opposite-direction rocking, moving light or animated gloss was introduced.
- Existing durations remain 1600ms unwrap, 1000ms from paused paper, 900ms open,
  780ms close and 420ms reversal. These are authored durations, not performance results.
- Opening during unwrap samples the current jacket transform. Fold reversal uses
  the current pose and settles directly without introducing another tilt arc.
  All motion shares the existing cancellation/skip/reduced-motion/failure cleanup.

## Recorded browser checks

[browser-checks.json](browser-checks.json) records **104 passing checks**, with no
recorded warnings/errors. Chromium `159.0.8154.6`, headless Linux, isolated temporary
profile, pinned Node `24.22.3`, direct local `index.html`. Existing cached Chromium
was driven via CDP; no browser/dependency/server installation. The owner-run server
on port 5173 was verified and used to transfer synthetic captures to Penpot.

- Touch journeys at 320 × 568, 375 × 667 at 2×, 568 × 320 and 667 × 375 (others 1×).
  Unwrap completes closed; open settles left; closing from either inside and the
  optional overview works; reopening selects left.
- Both faces move with emulated touch at each size. Programmatic end scrolling
  reaches final text without horizontal text overflow. Touch movement is not proof
  of manually traversing every line. Sampled visible targets are at least 44 × 44;
  no sampled page horizontal overflow.
- Reading actions skip folds; cover action skips closing. Both fold reversals,
  reset with explicitly invoked stale callbacks, pose changes, resize, retained
  right-panel scroll across rotation, reduced motion and preference changes pass.
- Integrated tilt is observed on the actual jacket during unwrap/open/close;
  each tested destination is flat with zero remaining animations. Authored lighting
  stays fixed. Unwrap-to-open carries its current tilt into the fold.
- During tilted unwrap: skip, reset/stale completion, resize, synthetic pagehide,
  preference change and repeated intent clear the motion. Paused-paper continuation
  completes. Missing animation API, immediate setup failure, and failure at the
  jacket after other animations have started settle and cancel outstanding work.
- Pagehide is a synthetic event, not real mobile background/resume evidence.

The first run reported one continuity failure because it compared serialized CSS
matrix strings exactly. A focused inspection found a maximum coefficient difference
of roughly `4e-8` after browser matrix decomposition, with identical placement
matrices. The final check compares matrix coefficients at `1e-5` tolerance; both
reversal directions passed. No motion-code change was needed for that diagnostic.

Recorded visual/touch checks are appropriate for this reversible presentation study;
no duplicate geometry unit tests were added. The temporary browser driver was
adapted from the C4 checker; this folder preserves results and captures.

## Visual evidence

Six full **375 × 667 CSS viewport / 2×** captures on the new Penpot board:

1. [Paper lifting and jacket leaning, actual animations paused at 640ms](01-unwrapping.png)
2. [Cover resting frontal](02-unwrapped.png)
3. [Opening hinge and handling, paused at 180ms](03-opening.png)
4. [Both inside faces, paused at 560ms](04-both-insides.png)
5. [Left reading, flat at rest](05-sleeve-opened.png)
6. [Closing hinge and handling, paused at 507ms](06-closing.png)

Extra captures: [paper exiting at 1180ms](removal-1180ms.png),
[unwrapped again](unwrapped-again.png), and scene-scrolled reading views at
[320 × 568](reading-320x568.png), [375 × 667](reading-375x667.png),
[568 × 320](reading-568x320.png) and [667 × 375](reading-667x375.png).

The unwrap, opening, both-inside, closing, small-portrait and short-landscape
captures were visually inspected, along with the final Penpot board export. The
small spread remains a construction cue; landscape still uses ordinary page
scrolling, and the attached other leaf can show at the edge. Paper retains its
rigid frame-like silhouette and lower clipping-boundary exit. These captures are
**stills, not a normal-speed recording**; review the live sequence for physical feel.

## Penpot

Expected file/page verified before editing. New board:
`5c38b31e-8473-80b8-8009-017839bd5229` — **R3.C5 — Depth within the action — ACTUAL
CHROMIUM CAPTURES**. Six actual captures embedded via MCP media-data upload. C4
received a continuation note; C2a/C2b/C3/C4 retain their seventeen earlier images.
All five boards passed descendant and painted-text containment checks; file
validation returned zero errors. Final C5 PNG export visually inspected; canvas
centered on C5. Native `.penpot` checkpoint export remains pending.

## Repository checks and remaining review

Pinned Node/Vite+ checks passed: `vp fmt --check`, `vp check`, all **329 tests in
14 files** via `vp test run`, and `vp build`. All 56 checked local links in the
changed handoff/evidence documents resolve. Before and after build, production
output contained one JavaScript file, **76,617 bytes gzipped** by the same Python
gzip method. The study remains outside the production entry graph, with no new
dependency. No runtime trace, SC-004 measurement or performance-compliance claim
is made.

Try **Unwrap gift → Open sleeve → Close sleeve**, then **Replay unwrapping**. Review
whether the handling is quietly present without feeling like a reflection exercise.
The opening pull-back/pacing, paper rigidity, panel travel, pickup/return and optional
swipe remain review/future-work topics. No broader redesign was inferred from praise.

Intended-iPhone generation, actual CSS viewport, iOS/WebKit, Safari 15.8+, visible
Safari controls, real mobile lifecycle, normal-speed physical-feel approval and
runtime performance compliance remain unverified. Production integration still
requires an explicit request. This does not complete T020/T021 or QR-005.
