# R3.C7 — S01 animated inside-panel travel

**2026-11-27 · standalone study iteration from `d23a062` on `main`.** The owner authorized
S01 only. R3.C6's material, paper exit, opening pull-back/pacing and handling remain the
accepted baseline. **Owner approved the new panel motion and physical iPhone Safari
verification on 2026-11-27.**

## Owner approval — 2026-11-27

Following the implementation handoff and review sequence, the owner explicitly approved
R3.C7's new panel motion and physical iPhone Safari verification. Record S01's motion review
and study-level intended-phone verification as **owner-approved**, for the selected
**iPhone SE (2nd generation, A2275), iOS 27.2.1 and bundled Safari** target.

Source: direct owner confirmation in this session. The agent did not operate or observe the
phone. Exact installed OS/build, identifiable Safari/WebKit, measured layout/visual viewports,
density/zoom and per-scenario console/background-resume results were not supplied. The target
environment is not a substitute for those measurements; no such values or detailed outcomes
are inferred. The automated Chromium evidence below remains separately attributed.

This approval establishes the accepted S01 baseline for S02. S02's new gesture behavior needs
its own review and device verification; the complete production journey and T020/T021 remain
separate pending gates.

## Decisions and requirements

- Translate the existing, already-open flat spread as one object, at 1:1 scale. Both faces
  and their live text stay attached; the front artwork stays hidden. Accepted study travel: 520ms,
  `cubic-bezier(.4, 0, .2, 1)`. These are design-reference values, not acceptance timing gates.
- Commit the selected radio pose before animation. Reverse from the sampled current transform;
  repeated selection settles immediately. Keep unscaled labelled panel, close and dynamic
  **Read left/right now** controls. Touch/wheel in the reading area settles before native input.
  A panel action during the accepted opening fold or construction overview still skips directly.
- Keep native scroll containers mounted. Switching retains both offsets; fresh opening resets
  both; resize clamps both. Close samples the moving spread before folding the same jacket.
- Reset, pose changes, cancellation, rotation, viewport changes, lifecycle signals and reduced
  motion settle the latest intent. Missing/throwing animation setup and a lost completion
  event fall back to the same readable destination. Run ownership rejects stale callbacks.
- Scope trace: S01; FR-007–009/014–015; US1.4–5, US3.3/5–6; QR-001/005;
  SC-001/003/004/006; [interaction contract §§3–4, 7, 9](../../../../specs/002-physical-record-opening/contracts/record-interaction.md).

## Verification actually run

The [browser report](browser-checks.json) and four PNGs are from this revision, using existing
cached Chromium **159.0.8154.6**, an isolated temporary profile, direct local HTML and synthetic
content under pinned **Node 24.22.3**. No server or dependency installation was needed.

- Touch journeys at **375 × 667** and **667 × 375**, plus **375 × 540 / 667 × 280**
  reduced-height proxies for browser-controls constraints; all at **2×**, visual viewport scale
  **1**. Emulated layout and visual viewport dimensions match each requested size in the report.
  These shorter viewports do not reproduce actual Safari controls.
- Complete unwrap/open, native touch scrolling on each face, labelled travel both ways,
  retained offsets, immediate skip, final long/unbroken passage, ≥44 × 44 visible targets,
  horizontal containment, close/reopen and fresh-opening reset in each layout.
- Sampled mid-travel connection, full-size geometry, hidden cover and unscaled controls;
  continuous rapid reversal, stale-callback rejection, repeated intent, close during travel,
  close/reopen interruption, reset/still/overview, pointer/animation cancellation, touch/wheel
  settle, rotation/clamping, reduced motion and preference change, missing/throwing animation
  setup, dropped completion-event recovery and panel selection during opening.
- Pagehide/visibility checks dispatch synthetic events. They are **not actual mobile
  background/resume**. Browser console warnings, errors and exceptions are counted in the report.
- Visual inspection of actual paused travel and end-of-note captures found a duplicated
  settled/travelling caption caused by CSS specificity. Corrected it and added a regression
  check for exactly one caption during travel. Initial browser-driver runs also required waiting
  for viewport/preference layout events before frame inspection; these were harness corrections.

Captures (paused animation frames and settled text, not a normal-speed recording):

- [Travel toward right](travel-right-375x667.png)
- [Travel toward left](travel-left-375x667.png)
- [Portrait long/unbroken text, end of note](reading-375x667.png)
- [Landscape long/unbroken text, end of note](reading-667x375.png)

The reproducible [browser driver](../../verify-panel-travel.mjs) uses Chromium's pipe protocol
and Node built-ins, without a new dependency. After selecting the pinned Node per the root
README, run `CHROME_BIN=/path/to/existing/chrome node tools/record-material-study/verify-panel-travel.mjs`.
It writes only synthetic check metadata and captures here. Paused-frame checks extend only the
travel recovery timer in the harness to avoid racing screenshot capture; the actual timer is
restored and verified in the dropped-event case. Ordinary touch journeys run at normal speed.

Pinned-toolchain repository gates passed: `vp fmt --check`, `vp check`, `vp test run`
(**329 tests in 14 files**) and `vp build`. `git diff --check` and changed local Markdown
links passed. Final browser run: **72 passing checks**, **zero warnings/errors/exceptions**.
The four final captures were visually inspected. The agent performed no physical-device check,
motion recording or benchmark. Owner device approval is recorded separately above.

## Review sequence and remaining gates

Open the live study. At normal speed:

1. **Unwrap gift → Open sleeve**; scroll the left credit partway.
2. **View right inside**; scroll the note, then **View left inside → View right inside**.
   Check that the seam and attached faces read as one open jacket and both offsets return.
3. Rapidly alternate **View left inside / View right inside**. Try **Read left/right now**,
   repeating the selected action, and touching the reading area during travel.
4. **Close sleeve** during travel, then **Open sleeve**: left-first, both offsets reset.
5. Rotate during travel and repeat with reduced motion and visible Safari controls.

The submitted review questions concerned continuity across one open jacket, natural departure/
settle in both directions at normal speed, and comfortable skip/reversal/close by touch. The
owner's subsequent approval closes this S01 review; it is not inferred from screenshots or tests.

Physical **A2275 / iOS 27.2.1 bundled Safari** study verification is owner-approved as recorded
above; detailed device measurements were not supplied. Landscape retains the baseline's native
page scrolling to reach controls. Desktop emulation is supplementary. Formal benchmarks/timing
campaigns are retired. Earlier evidence is historical and preserved. S02 swipe and S03 separate
pickup/return are later-session work; T020/T021 and production tasks remain incomplete.
