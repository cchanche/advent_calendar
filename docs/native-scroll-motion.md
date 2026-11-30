# Native scroll-linked rotation — 2026-11-30

Owner reports remaining stutters during a single quick finger flick followed by
native momentum scrolling. The page already uses native scrolling. The turntable
now progressively enhances its rotation with a root `ScrollTimeline`, so normal
fling frames do not require JavaScript transform writes. Existing rotation gain,
direction, reduced-motion behavior and pickup/reading suspension are preserved.
Suspension samples the timeline pose before cancellation; resumption rebases at the
current scroll position. Unsupported/failed timeline setup retains the existing
event-driven fallback. No additional dependency.

## Verification

- Node 24.22.3: `vp fmt --check`, `vp check`, `vp build` pass. The existing
  `marker-fonts.js` floating-promise warning remains. Build transforms 56 modules.
- `vp test run --maxWorkers=2`: 762 tests / 29 files pass, including native timeline
  ownership and pickup-pose sampling plus existing fallback/toolbar/zoom checks.
  Initial default-worker execution alongside the browser check hit three existing
  integration-test deadlines and exposed an absent jsdom `scrollingElement` getter
  in the new test setup. The fixture was corrected; the complete bounded-worker
  rerun passed without increasing timeouts.
- Separate Chrome 159.0.8154.6 session against the owner's existing Vite server,
  synthetic real-component preview, touch emulation at 375 × 667 and 667 × 375,
  DPR 2: 36 checks pass. Covers quick touch flick, root timeline attachment,
  absence of per-frame inline rotation writes, horizontal containment, reachable
  labelled ≥44px targets, pickup/unwrap/open, long right-panel reading and reduced
  motion. Zero console errors/warnings. Temporary harness/report:
  `/tmp/opencode/verify-native-scroll.mjs`, `/tmp/opencode/native-scroll-report.json`.

This verifies the native mechanism and interactions in Chromium emulation, not
physical Safari frame pacing or elimination of all reported stutters. Phone evidence
remains waived under constitution 4.0.0. No deployment is performed by this iteration.
