# R3.C8 — S02 optional horizontal panel swipe

**2026-11-27 · standalone study iteration from `3d46f75` on `main`.** S02 was explicitly
authorized. **S02 design owner-approved 2026-11-28; physical Safari verification pending.**
R3.C6's material/unwrap/fold/handling and R3.C7's S01 panel travel stay accepted. C7 phone
approval remains [attributed to owner confirmation](../r3-c7/README.md#owner-approval--2026-11-27);
exact device measurements were not supplied. That approval does not extend to S02.

## Owner approval — 2026-11-28

The owner confirmed that everything looks good for S02 and requested a new-session handoff
to proceed with S03. This accepts R3.C8's swipe design at implementation commit `4706ad6`;
carry it forward as the study baseline without reopening its design review as a prerequisite.
Source: direct owner confirmation, not approval inferred from automated checks.

The owner did not explicitly confirm a physical Safari check for S02 or supply device
versions/viewports and scenario outcomes. Its phone verification remains pending. S03 is
the selected next study; neither this approval nor S03 completes T020/T021 or authorizes
production integration. This approval update changes documentation/display copy only;
the browser and repository results below remain the implementation-session evidence.

## Decisions and requirement trace

- Swipe left within the selected inside's reading region to select right; swipe right to
  return left. Commit only on release via the same `viewPanel` command as labelled taps.
  Accepted 520ms travel, connected full-size faces, immediate skips, scroll offsets,
  fresh-opening reset, resize clamping and animation recovery remain shared. No gesture-owned
  scene, drag-following transform, progress state, extra leaf turn or wrapping at boundaries.
- Thresholds in CSS pixels: **48px** toward the other panel; **2:1** horizontal-to-vertical
  displacement after **12px** initial tolerance. More than 12px backtracking cancels. Outward
  or ambiguous movement permanently disqualifies that contact, even if it later straightens.
  No minimum speed or maximum duration. This is a direction-and-release shortcut, not a flick.
- **28px viewport-edge exclusion** on either side. Starts on controls, links, editable or
  draggable content are excluded. Selected text, selection start/change, context menu,
  multiple fingers, actual touch cancellation, scrolling or page zoom abandon recognition.
  Zoomed reading uses native pan plus labelled taps. No `preventDefault`, pointer capture,
  click suppression, `touch-action` restriction or selection disabling is introduced.
- Use passive Touch Events for observation. With `touch-action:auto`, browsers can cancel
  their Pointer Events stream when taking native pan ownership; this alone is not an actual
  touch cancellation. Continued Touch Events may recognize a horizontal release, but any
  native scroll or `touchcancel` invalidates the candidate. A slightly slanted movement may
  be declined once the browser starts scrolling. Prioritizing native reading over maximizing
  swipe recognition is deliberate; Safari arbitration needs physical review.
- S01 pointerdown-to-settle wins for the whole touching contact, with a Touch Events fallback.
  It settles the latest committed destination immediately; release cannot also switch. Lift
  and start a fresh swipe to switch. Labelled taps can still retarget travel continuously.
- Every pose command cancels the current candidate. Reset, close/reopen, pose replacement,
  orientation/viewport changes, blur, pagehide/pageshow, visibility and motion-preference
  changes invalidate it synchronously. No gesture timer or delayed commit callback exists.
  Native selection/pinch/control input is never used as panel intent.
- Trace: **S02 / FR-017 / US3.9**, FR-007–009/014–015, QR-001, SC-003/005;
  [interaction contract §§4, 7, 9](../../../../specs/002-physical-record-opening/contracts/record-interaction.md).
  S01's FR-007 and motion-independent reading guarantees continue to apply.

## Verification actually run

Before editing, reviewed the direct local HTML using the existing browser driver and inspected
its fresh captures. All **72 baseline checks** passed; baseline rerun output went only to
`/tmp/opencode/record-s02-baseline`, preserving historical C7 evidence. An initial runner
invocation failed before launching the browser; corrected the module-loading invocation.

The extended [driver](../../verify-panel-travel.mjs) uses pinned **Node 24.22.3**, existing
cached **Chromium 159.0.8154.6**, an isolated temporary profile and direct local synthetic HTML.
No server or dependency installation. Reproduce after selecting the pinned Node:

```sh
CHROME_BIN=/path/to/existing/chrome node tools/record-material-study/verify-panel-travel.mjs
vp fmt tools/record-material-study/evidence/r3-c8/browser-checks.json
```

It now writes only C8 evidence, including [browser-checks.json](browser-checks.json).
Browser-dispatched touch journeys are distinct from DOM-dispatched race/threshold probes;
both are supplementary desktop automation, not physical Safari verification.

- **375 × 667 / 667 × 375 at 2×**, plus **375 × 540 / 667 × 280 at 2×** reduced-height
  proxies; recorded emulated layout/visual viewports match those sizes at scale 1. The
  shorter proxies do not simulate Safari's actual controls.
- Both swipe directions and retained offsets in all four layouts; complete unwrap/open,
  native touch scroll on both panels, labelled controls and immediate reading, connected
  1:1 geometry, long/unbroken text/end passage, ≥44 × 44 targets, horizontal containment,
  closing and fresh reopening. Inspected all four final captures listed below.
- Native Chromium diagonal scroll, slow horizontal swipe, short/ambiguous/outward/reversing/
  cancelled input, two-finger pinch that actually changes viewport scale, and control taps.
  DOM probes cover threshold boundaries, selection persistence/change, edge-start exclusion,
  nested control categories and unreleased candidates superseded by commands/lifecycle.
- Settle-only travel contact then fresh swipe; rapid tap/swipe retargeting, stale animation
  callbacks, close during swipe travel, reset/close-and-reopen before delayed release, rotation,
  reduced motion and preference change, missing/throwing animation setup, external animation
  cancellation and dropped completion. Original S01 geometry/interruption regressions rerun.
- Pagehide/pageshow, visibility and blur probes are **synthetic lifecycle signals**, not
  actual phone background/resume. DOM selection/edge-start checks do not prove iOS selection
  handles or Safari history navigation. Browser warnings/errors/exceptions are counted.
- Initial extension runs exposed harness issues: an existing collapsed selection needed
  clearing before adding the selection fixture; repeated top-level lexical declarations
  needed avoiding in the browser evaluation context. Corrected those fixtures and reran.

Final browser run: **149 passing checks; zero browser warnings/errors/exceptions**.
Pinned-toolchain repository gates: `vp fmt --check`, `vp check`, `vp test run`
(**329 tests in 14 files**) and `vp build` passed. The initial format/check invocation
flagged the generated JSON report; formatted that report with Vite+ and reran those gates.
`git diff --check` passed; 84 local links across changed Markdown files resolved. The root
README's pre-existing external homelab deployment link remains outside this checkout.

Captures are paused S01 travel and settled reading, not a normal-speed swipe recording:

- [Toward right, portrait](travel-right-375x667.png)
- [Toward left, portrait](travel-left-375x667.png)
- [Portrait end of long note](reading-375x667.png)
- [Landscape end of long note](reading-667x375.png)

Visual review: faces remain connected, destinations readable at baseline size, one travel
caption, unchanged material/handling and clear unscaled controls. The optional-swipe hint
wraps to two lines in portrait. Landscape keeps the accepted native page scrolling for controls.

## Owner review sequence

Open the live study directly or at `/tools/record-material-study/` on your existing server.
On **iPhone SE (2nd generation, A2275), iOS 27.2.1 / bundled Safari**:

1. **Reset study → Unwrap gift → Open sleeve**. Scroll the left credit partway vertically.
2. From the writing away from a screen edge, **swipe left and release** (roughly 50–80 CSS px;
   slow is fine). Scroll the right note partway. **Swipe right and release**. Check both
   retained positions by repeating the pair, including the long final passage.
3. On each panel try a short swipe, a diagonal/vertical reading scroll and an outward swipe
   (rightward on left; leftward on right). None should change panels. Begin a swipe then add
   a second finger/cancel; no late switch. Long-press/select text and adjust selection; pinch
   and pan while zoomed. Try Safari Back/Forward from the edges with history available.
4. **View right inside → touch the writing while it moves → move right and release**:
   it should settle right immediately and stay there. **Lift → fresh rightward swipe** returns
   left. Try **Read left/right now**, repeated selected labels and rapid alternating taps/swipes.
5. **Swipe left → Close sleeve during travel → Open sleeve**: left-first, both offsets reset.
   Repeat with **Reset study**, still cover and **See both halves**. Rotate or background Safari
   with a finger down and with travel running; resume/release must not switch an obsolete panel.
6. Repeat in landscape and portrait with visible Safari controls, then with **Reduce Motion**:
   both swipes and labelled actions should select immediately without spatial travel.

**Design review closed by owner confirmation on 2026-11-28.** The submitted questions
concerned threshold comfort, conservative slanted-swipe rejection and settle-first handling.
Physical confirmation of scrolling, selection, pinch and Safari edge behavior remains pending.

**Device record pending:** installed iOS/build, identifiable Safari/WebKit version, actual
layout/visual viewports in both orientations with controls visible, density/page/display zoom,
scenario outcomes and console warnings, and actual background/resume.
No device values/outcomes are inferred from the target or C7 confirmation.

S02's phone gate remains open; design approval is recorded above. S03 is the next session's work. Production integration,
T020/T021 and production tasks remain incomplete. Formal benchmarks/timing gates are retired;
historical reports and approvals remain preserved.
