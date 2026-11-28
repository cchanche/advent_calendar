# S03.1 evidence — 2026-11-28

**Historical initial implementation evidence.** These checks were run in the implementation
session and used the earlier dedicated pickup/return controls. The owner subsequently reviewed
S03.1 in VS Code's integrated browser and requested refinements; see
[the new review evidence](../s03-review/README.md). S03 approval and physical A2275 Safari
verification remain pending. The results and captures below are preserved, not relabelled as
the current presentation's evidence.

## Run in the initial implementation session

- Before editing: reviewed direct local R3.C8 HTML with its existing browser driver;
  **149 checks passed**, zero warnings/errors/exceptions. Inspected fresh travel and
  landscape-reading captures. Output: `/tmp/opencode/record-s03-baseline`; historical
  C7/C8 evidence was preserved.
- After the shared material-controller/CSS instance adaptation: **149 R3.C8 regression
  checks passed**, zero warnings/errors/exceptions. Output:
  `/tmp/opencode/record-s03-material-regression`. Accepted unwrap/fold/travel/swipe
  behavior remains covered by the original driver.
- [S03 report](browser-checks.json): **94 passing checks** using pinned **Node 24.22.3**,
  existing cached **Chromium 159.0.8154.6**, isolated temporary profile and direct local
  synthetic HTML. No server, install, production content or external listening requests.
- **375 × 667 / 667 × 375**, plus **375 × 540 / 667 × 280** reduced-height proxies,
  all at **2×**, visual viewport scale **1**. Actual emulated layout/visual viewport
  dimensions are in the report. Shorter proxies do not reproduce Safari browser controls.
- Native browser-dispatched touch browsing/reading/swipe and labelled actions; fixed
  neighbor/scroll geometry, source gap and same DOM jacket, alternating wrapped/unwrapped
  samples, earned cover on return/revisit, both open-panel returns, long/unbroken text,
  reachable end passage, ≥44 × 44 targets and no horizontal document overflow.
- Ten-second observations of wrapped and closed holds without input. Measured frame-zero
  pickup geometry and continuous mid-pickup reversal; return during unwrap/open/close/
  panel travel; actual open-leaf gathering, rapid return and late control rejection.
- Rotation during pickup, reading and return; preserved panel/offset; offscreen-source
  relocation and forced lost-geometry fade. Reduced motion and preference changes;
  missing/throwing animation APIs, external cancellation and dropped completion recovery.
- Synthetic pagehide/pageshow/blur/visibility signals; delayed DOM-dispatched swipe release
  after return. These are **not actual iPhone background/resume or Safari gesture arbitration**.
- Initial runner hit a repeated top-level lexical declaration on its second layout;
  scoped that evaluation and reran. Visual review removed sticky opening controls that
  overlaid landscape text, and suppressed ghost intro/action copy beneath the held wash.
  Added continuous gathering from an already-closing hinge rather than snapping it shut.
  Removed the slot button's native tap-highlight flash (the inspected divider remains
  visibly outlined). All seven final captures were inspected.

Repository gates with the pinned toolchain: **`vp fmt --check`, `vp check`, `vp test run`
(329 tests / 14 files) and `vp build` passed**. `vp check` reports zero warnings, lint or
type errors. `git diff --check` and changed repository-local Markdown links passed;
the root README's pre-existing external homelab link requires the owner's separate checkout.
No physical-device check, normal-speed phone recording or benchmark was performed.

## Captures

These are browser stills, including an explicitly paused fold frame, not normal-speed
motion approval or a physical-device recording:

- [Box and overlapping dated slots](box-375x667.png)
- [Held cover and source gap](held-375x667.png)
- [Mid-pickup](pickup-375x667.png)
- [Interrupted pickup returning to its slot](return-375x667.png)
- [Open-leaf gathering](gather-375x667.png)
- [Portrait end of long note](reading-375x667.png)
- [Landscape end of long note](reading-667x375.png)

Historical command (the driver now verifies the refined interactions and defaults to
`evidence/s03-review/`; do not overwrite this historical run). Select `.nvmrc` as documented
in the root README before using the current driver:

```sh
CHROME_BIN=/path/to/existing/chrome node tools/record-pickup-study/verify-pickup.mjs
vp fmt tools/record-pickup-study/evidence/s03-review/browser-checks.json
```

The driver uses Node built-ins and Chromium's pipe protocol, following the existing
material-study tooling. `STUDY_OUTPUT=/tmp/opencode/another-run` redirects new evidence.
Only synthetic check metadata and screenshots are captured; browser errors are counted
without dumping raw bodies.

## Physical record and remaining gates

Target, not measured environment: **iPhone SE 2nd generation / A2275 / iOS 27.2.1 /
bundled Safari 27.2 release line**. Pending owner confirmation: installed OS/build,
identifiable Safari/WebKit, actual layout/visual viewports in both orientations with
controls visible, density/page/display zoom, touch/reading/return and console outcomes,
and actual background/resume. No values are inferred from Chromium or S01 approval.

Follow [the exact live sequence and owner questions](../../README.md#open-and-review).
S03 approval and physical verification, S02's pending phone verification, the full
T020/T021 real-scene/owner gate and production acceptance remain separate. No production
task is completed here. Historical evidence and scoped approvals remain preserved.
