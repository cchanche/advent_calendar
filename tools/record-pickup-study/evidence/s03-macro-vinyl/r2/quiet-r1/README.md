# Quiet held UI — quiet-r1

2026-11-29 · supplementary browser verification · new owner approval pending.

## Baseline checkpoint

`quiet-r1` was confirmed absent before creating this evidence. Baseline runtime is
HEAD `f5487b1` on `main`, with 14 pre-existing owner-acceptance documentation edits
and new verification-driver changes only. Existing evidence is preserved.

`baseline-server/browser-checks.json`: **8/8 checks**, **4 captures**, zero browser
warnings/errors/exceptions, Node **24.22.3**, existing Chromium **159.0.8154.6**.
The already-running owner server answered a read-only availability probe. Both
**375 × 667** and **667 × 375** CSS layouts used **DPR 2**, scale 1. No server
lifecycle action was taken. Captures are sampled stills, not motion recordings.

At mid-extraction both layouts reproduce the opaque top held-status/return-hint
strip and bottom pose-caption strip. Portrait left reading shows the status strip,
pose caption, reading hint, and scroll/panel instruction around the real record
content. Landscape's header consumes 44 CSS px and the held scroll can place panel
controls above its visible region. Both have connected full-size inside faces,
44 px minimum control targets, a real backdrop hit at `(20, 24)`, and successful
touch return. Screenshot inspection corroborates the reported furniture.

## Affected surface and verification

- Remove assertions requiring `.pose-caption` guidance; retain meaningful object
  target, fresh-contact, no-auto-advance, and ordinary motion-interruption checks.
- Replace `.end-mark` fixture endpoint checks with the actual final retained
  paragraph; verify native long-text scrolling, containment and retained offsets.
- Check absence of held heading/caption/hints and redundant inside labels through
  pickup, hold, unwrap, opening, panel travel, reading, overview and return.
- Validate actual reachable backdrop independently of the removed heading,
  same-jacket ordered extraction/return, accepted extraction inset and full-size
  reading, panel/overview/disabled Listen and retained lab controls.
- After the runtime-finished signal, affected focused/input, inherited and staged
  groups ran serially, using direct-file and the existing server. Prior
  [motion and shared-material evidence](../skip-r1/README.md#actual-verification)
  remains applicable: this revision changes neither runtime.

## Final browser results

Checked revision: **HEAD `f5487b1` plus uncommitted quiet-r1 runtime, drivers and
documentation over the prior accepted-document edits**. New quiet-r1 owner design
approval remains pending. Environment matches the baseline above. Both required
layouts run at DPR 2, scale 1; inherited/staged also retain their labelled
375 × 540 and 667 × 280 reduced-height proxies. These are supplementary Chromium
checks, not physical Safari, real Safari-controls measurements or release acceptance.

| Report directory      |  Passed | PNG files |
| --------------------- | ------: | --------: |
| `focused-direct-v2`   | 135/135 |        24 |
| `focused-server`      | 135/135 |        24 |
| `inherited-direct-v3` | 123/123 |        12 |
| `staged-direct`       | 123/123 |         8 |
| `presentation-server` |   42/42 |        10 |

**558 passing checks, 78 final-run PNG files, zero browser warnings/errors/exceptions.**
Counts include overlapping assertions, not unique requirements. No runtime bug was
found and no runtime correction was made during verification.

- Quiet presentation covers pickup, wrapped/closed hold, unwrap, opening, left/right,
  overview, panel transition and gathering; removed furniture is absent, not merely
  hidden. Album/title/artist/year/date metadata and both long sample fixtures remain.
- The same connected reading squares measure **311 CSS px portrait / 340 CSS px
  landscape**. Explicit geometry checks retain **52/44 px extraction insets** plus
  the existing 8 px margin, independent of any heading node.
- Return touches use a hit-tested clear backdrop region rather than an assumed
  header coordinate. Labelled panels, overview, disabled Listen and expandable
  geometry controls retain ≥44 × 44 targets; expanded controls are individually
  reachable by outer scrolling. Photo/wrapping/manual controls remain present.
- Existing input/outside groups retain real touch/mouse contacts, rejected gestures,
  same-contact arbitration, immediate ordinary interruption, stale/repeated input,
  identity and background freeze. Inherited coverage retains native reading/swipe,
  offsets, long/unbroken text, no automatic advance, rotation, lifecycle signals,
  reduced motion and fallback. Staged coverage retains ordered measured extraction,
  gather/approach/insertion, same source holder, freeze/rebase and interrupted work.
- Final-passage checks use the real retained `.sample-credit:last-child`, require
  the synthetic unbroken fixture, actual overflow and bottom scroll position,
  containment within the reading face and visibility in the viewport.

## Preserved checkpoints and capture attribution

All baseline and failed reports remain alongside the passing reports:

- `focused-direct`: 34 checks passed, then an overstrict new check expected both
  expanded geometry controls simultaneously onscreen in landscape. The corrected
  driver scrolls to and hit-tests each control; it does not require a fixed modal
  height or remove either control assertion.
- `inherited-direct`: 67 checks passed, then the new long-text check expected the
  entire 340 px reading face to fit a 280 px reduced-height viewport. The meaningful
  requirement is reachability of the final retained passage through outer scrolling.
- `inherited-direct-v2`: 16 checks passed; scrolling the final child directly also
  altered the native article offset. The final driver first positions the article,
  scrolls that article fully to its end, then moves only the outer held viewport as
  needed. All containment/end-of-scroll/visibility assertions remain.
- The two passing focused reports record 26 capture events but have 24 PNG files
  each: the inherited tap subgroup reused the two `left-*` names within that same
  new run. Those files remain as captured. The focused presentation driver now uses
  distinct `quiet-left-*` names, and `presentation-server` supplies ten unambiguous
  presentation captures without repeating the full behavioral suite.

Inspected baseline pickup/reading and final pickup, portrait/landscape left and
landscape right captures. Top/bottom strips and excessive labels are gone; actual
record content, labelled panels, overview/Listen and the geometry disclosure remain.
Landscape preserves the large face and uses vertical outer scrolling to reach its
lower content/actions. Right captures include a blue highlight on the just-touched
panel label. Captures are stills, not normal-speed motion recordings or design approval.

## Reproduction and handoff

Select/verify Node from `.nvmrc` in each shell, use the existing `CHROME_BIN`, and
choose a **fresh** `STUDY_OUTPUT`. Run
`STUDY_GROUP=quiet node tools/record-pickup-study/verify-pickup.mjs` for focused
presentation plus skip/outside/input coverage; `quiet-presentation` is the smaller
presentation-only group. Other affected groups are `inherited` and `staged`.
`STUDY_URL` may target an already-running owner server. Optional `STUDY_REVISION`
records exact working-revision attribution.

All browser work completed before releasing the coordinator's repository checks.
Repository gates belong to the coordinator's evidence. New owner review, physical
Safari, integration and release gates retain their pending status.

During the later swipe-r1 verification, the coordinator authorized scoped repository
formatting of these nine newly generated `browser-checks.json` reports. Formatting
completed on Node 24.22.3; local before/after comparison confirmed every parsed JSON
value unchanged and all 102 baseline/checkpoint/final PNG files byte-identical.
Historical outcomes and failed checkpoints are preserved.
