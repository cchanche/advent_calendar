# R3.C4 — animated sleeve opening and closing

**2026-11-26 · proposal, not owner approval.** Chromium `159.0.8154.6`, headless
Linux, isolated temporary profile, direct local `index.html`, synthetic content,
pinned Node `24.22.3`. Existing cached Chromium driven over CDP; no dependency or
server was installed. The existing owner-run server on port 5173 was verified and
used to transfer synthetic captures to Penpot.

## Review response

Opening now visibly turns the existing front leaf around its spine, pauses briefly
with both insides apparent, then centers the left at full size (900ms total).
Closing folds to the same unwrapped cover (780ms) from either inside or overview.
Mid-fold reversal starts at the actual current transforms (420ms settle).

Read left now or either panel action skips opening; See cover now skips closing.
Reduced motion, missing animation support and thrown animation setup errors settle
immediately. Resize/lifecycle changes settle the latest chosen destination. The
same live HTML faces retain native vertical scrolling after the fold, using the
existing flat reading geometry. Captions explicitly label each state. Panel and
two-line caption space is reserved to avoid a vertical jump on small screens.

## Recorded checks

[browser-checks.json](browser-checks.json) contains the actual 81-check Chromium run:

- Touch journeys at 320 × 568, 375 × 667 at 2×, 568 × 320 and 667 × 375 (others 1×).
  Unwrap automatically finishes; open starts motion and automatically settles left;
  closing from each inside animates and finishes unwrapped; reopening starts left.
- Emulated touch scroll moves both faces at every size. Programmatic end scrolling
  reaches final text without horizontal text overflow; touch movement alone does
  not establish touch traversal of every line.
- No sampled page horizontal overflow or visible targets under 44 × 44.
- Read-now, selected-left and right-panel interruption; skip close; open during
  unwrap; both reversal directions; repeated open/close; static-pose interruption.
- Computed transforms before reversal equal those at the replacement motion's
  starting frame. Reset plus explicitly invoked obsolete callbacks leaves wrapped.
- Rotation during each fold settles its destination. Settled right-panel selection
  and a 180px scroll position survive a portrait-to-landscape resize.
- Motion preference changes during a fold; reduced unwrap/open/close; tilt comparison;
  close from overview; missing animation API and deliberately thrown setup failure.
- Synthetic `pagehide` dispatch during each direction. This is **not** a real mobile
  background/resume result.
- No recorded console warnings/errors or runtime exceptions.

These are recorded presentation/touch checks for a reversible standalone study,
not duplicated geometry unit tests or production behavioral coverage.

## Visual evidence

Six full **375 × 667 CSS viewport / 2×** sequence captures:

1. [Unwrapped](01-unwrapped.png)
2. [Opening, actual animation paused at 180ms](02-opening.png)
3. [Both insides, paused at 560ms](03-both-insides.png)
4. [Sleeve opened, left reading](04-sleeve-opened.png)
5. [Closing, paused at 530ms](05-closing.png)
6. [Unwrapped again](06-unwrapped-again.png)

Four additional reading captures, with the page scrolled to the scene, cover
[320 × 568](reading-320x568.png), [375 × 667](reading-375x667.png),
[568 × 320](reading-568x320.png), and [667 × 375](reading-667x375.png).
Landscape uses ordinary page scrolling to reach the jacket/actions.

The first intermediate captures exposed the moving front leaf being hidden by
more-specific reading-pose CSS. Corrected captures show the hinged leaf and both
insides. Stills pause the actual animations; **no normal-speed recording or owner
approval is claimed**. The small spread is a construction cue, not readable text.
Immediate reading requires using a labelled reading action to settle early.

## Penpot

File/page matched the expected design. Tab suspension was temporary; resumed MCP
inspection preceded edits. New board `5c38b31e-8473-80b8-8009-0172a77a21f6` embeds
six actual viewport captures. C2a/C2b/C3 retain their eleven prior images, with
continuation notes updated. The final C4 PNG export was visually inspected: the
sequence shows the hinge, both insides, left reading and returning cover. All four
boards passed descendant and painted-text containment checks; file validation
returned zero errors. Canvas centered on C4. Native `.penpot` checkpoint export
remains pending.

## Checks and limits

Pinned Node/Vite+ checks passed: `vp fmt --check`, `vp check`, all **329 tests in
14 files** via `vp test run`, and `vp build`. Changed-document local links resolve.
The final browser run followed the caption-height correction: all 81 checks passed,
zero recorded warnings/errors. Final sequence captures and the 320px/short-landscape
reading captures were visually inspected; landscape reading requires ordinary page
scrolling, and a strip of the attached other leaf can remain visible.

Before and after build, production output contained one JavaScript file, **76,617
bytes gzipped** (same Python gzip method). The standalone study is outside the
production entry graph; no new dependency. No runtime trace, SC-004 measurement or
performance-compliance claim is made.

Pending: intended-iPhone generation/actual viewport/iOS/WebKit, Safari 15.8+, visible
Safari controls, real lifecycle changes, normal-speed physical feel and performance.
Animated panel travel, pickup/return, optional swipe, product permission/progress
remain unfinished. Paper segmentation/rigidity and the lower clipping-boundary exit
remain as recorded in C3. This does not complete T020/T021 or QR-005. Production
integration needs an explicit request.
