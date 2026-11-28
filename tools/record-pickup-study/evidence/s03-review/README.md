# S03.1 — owner-review refinements · 2026-11-28

**Historical direct-tap refinement pass; S03 approval and physical Safari verification pending.**
The subsequent [music-direction revision](../s03-music/README.md) replaces this pass's
six synthetic covers and drawn crate. The reports/captures below are preserved.
This is a separate evidence record from the [initial implementation](../s03/README.md).

## Feedback and decisions

The owner reviewed the current uncommitted study at `/tools/record-pickup-study/` in the
**VS Code integrated browser**, and supplied screenshots. Preserve the white/light veil
hiding the box after pickup. Requested changes: single sleeve-tap pickup, outside-veil return,
automatic lift on scrolling with no focused selection, date-only labels on the actual tabs,
a fullscreen final box rather than an embedded scroll section, and jackets nearly the size
of their dated dividers. The “S03 design approval” field contained a sizing request, not an
approval. No physical-device version/measurement or S02 phone confirmation was supplied.

Implemented in this standalone study:

- Native page-level box scrolling, viewport-wide wooden context and stable slot pitch.
  Automatic 12px lift near the upper third of the view is a review proposal. Any visible
  sleeve can be picked up directly, regardless of which is lifted.
- Date-only divider tabs and near-divider-width jackets, independent of “Winter Study”
  typography. No outline-selected sleeve, dedicated pickup or return button.
- Outside taps hit the light veil, including its fixed labelled top area. The jacket,
  text and controls keep their own input. Movement/cancellation rejects non-taps; a second
  outside tap settles a pending return immediately. Existing return intent still overrides
  shared unwrap/fold/panel motion and delayed gesture input.
- Larger box jackets revealed a rotation defect: stale wide geometry could expand the
  mobile layout viewport and trigger automatic zoom. Horizontal clipping at the box
  surface fixes the overflow without creating a nested scroller. A four-layout viewport/
  zoom regression checks the result.

Authority updated in feature 002: spec clarifications, US1/US2, FR-001/002/004/009,
interaction contract §§1/3 and S03 brief. Prior specification edits and shared accepted
material controller/CSS work are preserved. T020/T021 and production tasks remain incomplete.

## Checks actually run in this review session

- Inspected Git status/history first: `main`, HEAD `dcf4e3f`; existing modified tracked
  documents/shared controller/CSS and untracked S03 study were preserved.
- Direct local HTML **before edits: 94 checks passed**, zero warnings/errors/exceptions.
  Inspected fresh baseline box/held captures. Output: `/tmp/opencode/s03-review-baseline`.
- [Final refined-study report](browser-checks.json): **114 passing checks**, pinned
  **Node 24.22.3**, existing cached **Chromium 159.0.8154.6**, isolated temporary profile,
  synthetic direct local HTML. **Zero warnings/errors/exceptions**. No server started.
- **375 × 667 / 667 × 375 at 2×**, plus **375 × 540 / 667 × 280** reduced-height proxies;
  recorded layout/visual viewport values and scale **1** in the report. Proxies do not
  reproduce visible Safari controls.
- Browser-dispatched touch: native page browsing without pickup, single tap on non-lifted
  sleeve, cover tap without return, outside tap return, veil drag without return/source
  scroll, native long-text reading, optional swipe. Automatic lift changes without neighbor
  reflow; date tabs/jacket sizing and target geometry are checked in all four layouts.
- Retained prior checks: same mounted jacket/source gap, frame-zero pickup continuity,
  continuous mid-pickup reversal, current-slot return endpoint, earned visit-local unwrapping,
  ten-second wrapped/closed holds, both open-panel gathers, return during unwrap/open/close/
  panel travel, late action/gesture rejection, reduced motion, rotate/scroll/lost geometry,
  missing/throwing/cancelled/dropped animation completion. Synthetic lifecycle events are
  not real background/resume.
- **149 material-study regressions passed**, zero warnings/errors/exceptions, same pinned
  Node/direct HTML setup. Archived output: `/tmp/opencode/s03-review-material-regression`. This is a
  newly run regression result, separate from the historical 149-check handoff record.
- The material driver initially ignored `STUDY_OUTPUT` and rewrote its default C8 artifacts.
  The report's parsed content and captures matched the historical files; archived the rerun,
  restored report formatting, and added output-directory support so future regressions can
  preserve historical evidence directly.
- Initial refinement run passed portrait/landscape interactions but failed after rotation
  to a shorter portrait proxy due to layout auto-zoom. Fixed overflow, reran successfully,
  and added the explicit viewport/zoom checks above.

Repository gates with Node 24.22.3: **`vp fmt --check`, `vp check`, `vp test run`
(329 tests / 14 files) and `vp build` passed**. `vp check` reported zero warnings, lint
errors or type errors. **`git diff --check` passed; 143 repository-local Markdown file
links resolved**. One existing homelab reference requires the owner's separate checkout.
The first format check caught the material runner's expanded JSON output; formatting
restored that historical report byte-for-byte before the final passing checks.

## Captures inspected

All seven final captures were inspected. These are Chromium stills (including a paused
gather frame), not normal-speed motion approval or phone evidence:

- [Fullscreen box, date tabs and larger jackets](box-375x667.png)
- [Held jacket and surrounding return veil](held-375x667.png)
- [Measured pickup](pickup-375x667.png)
- [Interrupted pickup returning](return-375x667.png)
- [Open-leaf gathering](gather-375x667.png)
- [Portrait long-note ending](reading-375x667.png)
- [Landscape long-note ending](reading-667x375.png)

Reproduce after selecting `.nvmrc` per the root README:

```sh
CHROME_BIN=/path/to/existing/chrome node tools/record-pickup-study/verify-pickup.mjs
vp fmt tools/record-pickup-study/evidence/s03-review/browser-checks.json
```

Use `STUDY_OUTPUT=/tmp/opencode/another-run` to preserve this record on subsequent runs.

## Remaining acceptance and handoff

Follow [the exact next review sequence](../../README.md#open-and-review). Review the
direct-tap/outside-return feel, automatic lift and larger proportions at normal speed.
Physical target: **A2275 iPhone SE 2nd generation, iOS 27.2.1 and bundled Safari**. Pending:
installed OS/build and identifiable Safari/WebKit, actual layout/visual viewports, density/
page/display zoom, both orientations with visible controls, long text/touch/return, console,
and actual background/resume. No values or approval are inferred from screenshots or Chromium.

S01's motion/phone approval remains owner-attributed, with detailed measurements unsupplied.
S02 design is accepted; its physical Safari verification remains pending. This review does
not complete S03 approval, T020/T021, production integration, or product progress/listening
acceptance. Only standalone refinements were authorized.
