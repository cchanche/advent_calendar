# R3.C2 browser evidence

Historical baseline. The current unwrap revision and its checks are recorded in
[R3.C3 evidence](r3-c3/README.md). These seven captures preserve the earlier pose study.

**Captured:** 2026-11-26, Chromium `159.0.8154.6`, headless Linux, isolated temporary
profile, local `index.html`, synthetic content. Recovered when continuing the design
session; the capture report is newer than all three study source files.

## Results

[browser-checks.json](browser-checks.json) records:

- Six poses × four CSS viewports: 320 × 568, 375 × 667 at 2× density, 568 × 320,
  and 667 × 375. The other responsive checks used 1× density.
- Zero page horizontal-overflow cases, zero visible control targets below 44 × 44,
  and no horizontal text overflow in the inspected inside faces.
- Both inside scroll areas could reach their final content programmatically.
- Close/reopen selected the left; the labelled right action selected the right.
- Emulated touch scrolled both reading faces at 375 × 667, with hit testing reaching
  the intended reading face.
- A 375 × 667 → 667 × 375 rotation retained the right selection and its 240px
  scroll offset. This single example is not a complete rotation matrix.
- Reduced-motion emulation yielded zero jacket/paper transition duration.
- No recorded console warnings/errors or runtime exceptions.

The report's `readable` array is a legacy metric name: it records CSS visibility
and overflow, including the attached offscreen face and scaled overview. It does
not establish that both faces are simultaneously on-screen or legible in overview.
Pose captures disable transitions to inspect settled geometry. Some behavior checks
use DOM clicks; touch scrolling was exercised separately. Touch operation at the
other viewports, moving geometry, and visible Safari controls are not established.

## Captures

These scene crops are from 375 × 667 CSS pixels at 2× density; they include content
beyond a single viewport. They are not screenshots of a complete visible phone screen.

- [Wrapped gift](wrapped.png)
- [Partly unwrapped](partial.png)
- [Closed cover](closed.png)
- [Left inside](left.png)
- [Right inside](right.png)
- [Right inside, scrolled](right-scrolled.png)
- [Two-panel overview](spread.png)

The left, scrolled-right and partial-unwrap captures were re-inspected on continuation.
The same-jacket reading composition is visible; the articulated wrapping still reads
as fairly rigid/faceted. Physical-feel approval remains an owner judgement.

## Acceptance boundary

This is supplementary browser evidence for a standalone design study, not the
intended iPhone SE / Safari 15.8+ acceptance run or QR-005 live demonstration.
Record actual phone generation, viewport, iOS and Safari/WebKit versions and outcomes
before release. Performance budgets and the full lift/unwrap/fold/return journey
remain unverified. The application entry graph does not include this study.
