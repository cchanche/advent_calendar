# Photographic dated-sleeve templates — R2

**2026-11-29 · asset proposal for owner review.** The owner supplied
[`separator.png`, preserved as `separator-source.png`](separator-source.png) and requested reusable left, center and
right date-tab variants, with rounding consistent with the pickup study. After
positive R1 feedback, the owner requested **five positions**, permitting horizontal
overlap. R2 adds **center-left** and **center-right** at equal intervals.

Open **[`../../separators.html`](../../separators.html)** directly or visit
**`/tools/record-pickup-study/separators.html`** on the owner's existing server.
The review includes live date typography, dark/light backgrounds, downloads and a
static five-album arrangement. [Blank-template contact sheet](contact-sheet.png).

## Asset contract

| Asset                                                      | Tab left edge       | Tab center          |
| ---------------------------------------------------------- | ------------------- | ------------------- |
| [`separator-left.png`](separator-left.png)                 | 18 px / 3%          | 98 px / 16.333333%  |
| [`separator-center-left.png`](separator-center-left.png)   | 119 px / 19.833333% | 199 px / 33.166667% |
| [`separator-center.png`](separator-center.png)             | 220 px / 36.666667% | 300 px / 50%        |
| [`separator-center-right.png`](separator-center-right.png) | 321 px / 53.5%      | 401 px / 66.833333% |
| [`separator-right.png`](separator-right.png)               | 422 px / 70.333333% | 502 px / 83.666667% |

- All five: **600 × 722 px, RGBA PNG**, with transparent exterior and antialiased edges.
- Body: x = 0–600, y = 86–722; **600 × 636 px**. Tab: **160 × 86 px**.
- Equal position spacing: **101 image px**; adjacent tab footprints overlap by
  **59 image px** (about **33.3 CSS px** at a 339px divider width).
- Body/tab convex corners and inward shoulders: **6 image-pixel radius**. At a
  339 CSS-pixel divider width this is **3.39 CSS px**, between the study's existing
  2px divider / 3px label / 4px control corners. This is a proposed asset geometry,
  not a new approved design-system token.
- At that same width the tab is 90.4 × 48.59 CSS px, close to the existing 90 × 49px
  date label. Its vertical date area is the first **11.911357%** of image height.
- Dates are live HTML. No day, month, album art, shadow or background is baked into
  the exported templates. `separators.css` demonstrates aligned date placement and
  the existing Barlow Condensed / Courier typography.
- Preserve the full image aspect ratio (width 100%, height auto); avoid stretching
  the photo independently along either axis. The preview's stacked arrangement is
  static. Wiring the templates into the interactive pickup scene is a later step.

## Preparation and fidelity

The byte-identical `separator-source.png` is the preserved original: **1024 × 1024 RGB PNG**,
with a white studio background and a centered tab. Its photographed body occupies
approximately (193, 220)–(832, 902). Source/provenance beyond the owner's supplied
image was not provided.

The owner authorized moving the formerly untracked root upload into this asset
directory and removing the root file on 2026-11-29. [Cleanup mapping and verification](../README.md#original-upload-cleanup--2026-11-29).

`../../prepare-separators.py` performs deterministic local preparation with the
existing pinned Pillow authoring environment:

1. Inset the measured body boundary to (197, 224)–(827, 898), excluding the white
   exterior. Retain its photographed color, scuffs, fibers and edge wear.
2. Resample to a common 600 × 636 body. Remap only the four 52-source-pixel corner
   regions from the original rounded contour into the smaller new corners. This
   locally compresses corner texture; the newly squared tips are reconstructed,
   not newly photographed. The center face is not regenerated or mirrored.
3. Extract the original tab's interior (406, 133)–(620, 292), resize it to the
   shared tab geometry and blend its bottom 36px into the face. Move that same tab
   material to each position, retaining the light direction. All variants deliberately
   share the same wear pattern.
4. Apply a 4× supersampled small-radius silhouette and a restrained cut-edge highlight.
   Export transparent PNGs and the dark-background contact sheet. No AI generation,
   color grading, blur or external upload is involved.

The 600px-wide assets stay close to the photograph's usable source resolution.
Displaying them at 2× density does not create additional photographic detail.

From the repository root:

```bash
tools/record-pickup-study/.venv/bin/python \
  tools/record-pickup-study/prepare-separators.py
```

Use `--output /tmp/opencode/separator-rebuild` for an isolated comparison.
Dependency/setup instructions remain in the [shared asset record](../README.md#feature-003-preparation-setup).

## Review and verification

**R2 — five positions:** the owner liked R1 and requested the two intermediate
positions. All five exported canvases, alpha channels and opaque body interiors
were inspected; the original three PNGs reproduce byte-for-byte. Current checks
and captures are in [R2 evidence](../../evidence/separators-r2/README.md).

Review the small-radius silhouette, joined tab shoulders, visible wear and date
legibility on both preview backgrounds, then the static album arrangement.
Five-position visual review and intended-phone review are pending.

### Historical R1 verification

- Local asset inspection: all three PNGs have the expected identical canvas,
  RGBA transparency, fully transparent exterior corners and opaque body interiors.
- Fresh pre-change pickup baseline: **123/123 existing inherited checks passed**,
  zero warnings/errors/exceptions, using the cached Chromium against direct local
  HTML. This records the inspected baseline; it is not a test of integrated assets.
- Preview Chromium **15/15 checks passed**, with zero warnings/errors/exceptions:
  local images/font, live date bounds, no horizontal overflow, ≥44px link/radio
  targets, touch-operated light-surface choice, portrait → landscape → portrait
  and native 2× zoom. CSS layout/visual viewports were **375 × 667 / 667 × 375**,
  density **2**, initial zoom **1**. These are supplementary emulation results;
  physical Safari controls/background-resume were not exercised.
  [Browser results and captures](../../evidence/separators-r1/).
- Inspected the blank contact sheet, desktop comparison, portrait stack and
  landscape light-surface captures. New small corners and inward shoulders are
  coherent; photographic body wear and unmirrored light direction remain visible.
- Node **24.22.3** / `vp test run`: **329 tests passed across 14 files**;
  `vp build`, `vp fmt --check` and `vp check` passed. Rebuilding the four PNGs
  reproduced identical bytes; preview and handoff local references resolved.

This is a reversible material/shape proposal under feature 002 S03 / FR-001–004
and the constitution's consistent touch-first presentation principle. It adds no
calendar or interaction behavior; visual/geometry and touch checks are appropriate
instead of new behavior tests. Feature 003's background work retains its separate
owner review gates.
