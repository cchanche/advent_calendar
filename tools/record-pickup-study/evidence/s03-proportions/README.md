# S03.1 — sleeve clearance, dates and square covers · 2026-11-28

The owner requested more visible dated-sleeve clearance around each record, a larger and
vertically centered **DEC**, and verification of unpicked cover proportions.
Trace: FR-001/004/006/010, QR-001, SC-001/003. Design review and physical Safari verification
remain pending.

## Changes and findings

- Browsing applied `scaleY(0.86)` after uniform scaling. The source jackets were square,
  but their displayed artwork was compressed vertically by 14%. Removed that compression
  from both resting and lifted positions; the slight rotation remains.
- The old viewport-based jacket size exceeded the divider at the collection's maximum
  width. Size now follows the actual list content width, with an 18px nominal inset on
  each side. Rotation and jacket thickness leave roughly 14–15px of visible side clearance.
- Increased divider height and adjusted the jacket's vertical placement to enclose the
  square even during its 12px browsing lift. Updated the final sleeve's touch area and
  collection footer spacing to follow the taller geometry.
- **DEC** increases from 10px to 13px. Flex alignment already centered its line box, but
  the two fonts' visible letters did not align optically; a 2px downward correction centers
  the month beside the numeral. The staggered tabs keep their existing dimensions.

## Measured local-browser layout

Direct local HTML, isolated Chromium at 2× density and 1× zoom. Layout and visual viewport
both measured **375 × 667** and **667 × 375**. Measurements use rendered cover bounds,
including the slight rotation and local jacket perspective.

| Layout    | Before: cover width × height | After: cover width × height | After: left/right clearance |
| --------- | ---------------------------- | --------------------------- | --------------------------- |
| 375 × 667 | 328.50 × 283.98              | 308.90 × 308.90             | 15.05px                     |
| 667 × 375 | 488.18 × 422.02              | 448.57 × 448.57             | 13.71px                     |

Before, landscape covers protruded **6.09px** beyond each side of their divider; resting
covers also extended below it. After, top clearance is at least **7.79px** even while lifted;
the resting bottom clearance is at least **19.64px**. All ten covers share the square geometry.
The two intrinsically non-square source images still use proportional `contain` rendering.

Portrait/landscape collection and full final-record captures were visually reviewed during
the refinement. This is a reversible presentation adjustment; the existing browser journey
is rerun with its layout assertion updated to check square rendered covers, sleeve containment
and readable month size. No separate unit-test suite is needed.

**123 browser checks passed**, with zero warnings/errors/exceptions. The fresh
[report](browser-checks.json) covers both target orientations and the 375 × 540 / 667 × 280
reduced-height proxies at 2×. Square covers and sleeve containment passed for all ten slots;
pickup frame zero, interrupted pickup/return and the return endpoint matched current geometry.
Touch browsing, direct pickup/outside return, wrapping, reading, long text, rotation,
reduced motion and existing interruption/fallback checks also passed.

Current captures include the [portrait collection](box-375x667.png),
[landscape collection](box-667x375.png) and [complete final cover](last-album-375x667.png).
The held Air, pickup and landscape reading captures were also visually reviewed.

Repository gates on pinned **Node 24.22.3**: **`vp fmt --check`, `vp check`, `vp test run`
(329 tests / 14 files), `vp build` and `git diff --check` passed**. Local Markdown file links
in this evidence and the study README resolved.

The [previous music-direction evidence](../s03-music/README.md) is historical and preserved.
Its image-fit check verified `contain`, but did not detect distortion on the ancestor transform.
The current check measures the displayed cover instead.

Real iPhone SE/Safari review, installed versions, actual visible-controls viewports/zoom and
background/resume remain pending. Chromium measurements are supplementary.
