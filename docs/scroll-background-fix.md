# Scroll-linked background correction — 2026-11-30

Owner reports severe background-animation stutter while scrolling in iOS Safari.
The integrated scroll path treated every viewport-height change as a layout change,
discarding rotation deltas and refitting the photographic assembly when Safari's
toolbar resized the viewport. This is a code-level failure mechanism; physical
Safari smoothness after the correction remains unverified.

- Distinguish toolbar-height changes from document-layout, width and zoom changes.
- Refit the assembly only when its actual frame changes; preserve lifecycle and
  zoom rebasing, held/reading pauses, reduced motion and the accepted rotation gain.
- Give the moving record/rim a shared transform-compositing hint.
- Regression tests exercise repeated toolbar resizes during scrolling, subsequent
  orientation changes, zoom and document extent changes.

## Verification

Node 24.22.3, existing Vite+ toolchain:

- `vp fmt --check`: passed.
- `vp check`: passed, zero errors and one existing warning.
- `vp test run --maxWorkers=2`: 761 tests / 29 files passed. Two earlier
  default-parallel suite runs timed out at the existing 5-second test limit:
  maintenance in both runs and the calendar journey in the run concurrent with
  browser checks. Test limits and test behavior were not changed.
- `vp build`: passed, 55 modules.
- Separate headless Chrome 159.0.8154.6 on Linux, existing development server,
  synthetic real-component preview: 32 checks passed at 375 × 667 and 667 × 375
  CSS pixels, DPR 2. Covered native touch scrolling/rotation, compositing hint,
  horizontal containment, labelled ≥44 × 44 pickup/unwrap/open targets, held
  and reading states, long right-panel text and swipe access, and reduced motion.
  No console errors or warnings. Initial harness attempts failed because the
  synthesized scroll did not move the page and later because a pickup-center tap
  missed the exposed sleeve; explicit touch movement and hit-tested tap positions
  resolved those harness failures.

Chromium emulation is supplementary evidence, not a physical Safari result.
Existing acceptance closure and permanent phone-evidence waivers remain in force.
