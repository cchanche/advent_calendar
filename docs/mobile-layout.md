# Mobile collection layout — 2026-11-30

Owner input: the supplied production screenshot from an iPhone 13 shows a background
ending above the bottom, overflowing gift-tag text, and a narrow collection.

## Correction

- The fixed background used `100svh`, which only covers the small viewport. Use
  `100lvh` to cover the expanded viewport while keeping the registered photograph
  stable during toolbar movement.
- Tags had percentage dimensions but fixed-pixel type/padding, with inherited
  `overflow-wrap: anywhere`. Give each tag an inline-size container and an inset
  print area: number, month, spacing and punch-hole scale with the tag; the month
  stays on one line. This works for both browsing and the held jacket.
- The browse factor fitted roughly two jackets into the available height. In
  portrait, size the collection from width instead, retaining divider/rotation
  gutters. Dividers occupy approximately 80% of the portrait viewport; short
  landscape keeps the compact arrangement.

## Verification

Presentation-only changes use browser geometry, screenshots and the existing
interaction suite rather than duplicate component assertions.

- Node 24.22.3: `vp fmt --check`, `vp check`, `vp build`, and `git diff --check`
  pass. Static checking reports zero errors and one existing warning.
- `vp test run --maxWorkers=2`: **762 tests / 29 files pass**. Default-worker runs
  failed with timeouts (15 initially, 29 in the diagnostic run); bounded concurrency
  completes the full suite without increasing test timeouts.
- Separate Chrome for Testing **159.0.8154.6**, owner's existing development
  server, intercepted synthetic edition: **384 checks / eight scenarios pass**.
  Layouts: 375 × 667, 667 × 375, 390 × 844 and 844 × 390 CSS pixels, all at DPR 2;
  normal and reduced motion. The iPhone 13-sized runs are layout checks, not a
  reproduction of that phone's physical pixel density or Safari chrome.
- Checked background bounds, portrait width, contained number/month text on all
  tags and held paper, horizontal overflow, pickup/unwrap/open/return, long and
  unbroken reading content, swipe, rotation and labelled touch-target geometry.
  Zero console warnings/errors, exceptions or network failures. Portrait browsing
  and held-tag screenshots were inspected.
- Local runner: `/tmp/opencode/verify-mobile-layout.mjs`; screenshot directories:
  `/tmp/opencode/record-production-current-LKFefs` (SE dimensions) and
  `/tmp/opencode/record-production-current-0tPanh` (13 dimensions).
  Initial harness failures are retained in
  `/tmp/opencode/record-production-current-wbWyD4`: the historical harness waited
  for a persistent native scroll timeline to finish and rejected SVG link hit
  testing. The local runner excludes scroll timelines from finite-animation
  settlement and checks the current source-link dimensions/name/center hit.

Chromium viewport bounds do not verify Safari's expanding browser toolbar. No
physical-phone result is claimed or requested. These changes are local; no
deployment was performed.
