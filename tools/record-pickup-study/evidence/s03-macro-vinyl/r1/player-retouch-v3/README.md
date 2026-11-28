# T009 rail remeasurement and row-preserving repair assessment

**2026-11-28 · agent-run offline Pillow diagnostics · T009 remains blocked.**
This fresh assessment follows the [rejected V2 investigation](../player-fit-v2/README.md).
It improves the measured outer rail but does not supply a faithful neutral rim.
The selected R1 recipe and derivatives retain `needs-revision`; no diagnostic has
been promoted. Authority: [FR-003/005/006 and SC-001](../../../../../../specs/003-macro-vinyl-background/spec.md)
and the [preparation stop rule](../../../../../../specs/003-macro-vinyl-background/tasks.md#us1-a-calibration-and-preparation--plan-delivery-phase-1).

## Rail measurement

[Fit and all 72 measurements](fit.json) preserve the source spindle `(818, 982)`
and canonical spindle `(650, 650)`. The previous fit supplies only a narrow search
window: canonical radii 635–644. An eleven-column angular median suppresses dot
crossings; a local-baseline-weighted centroid finds the same bright outer rail.
Fit all 36 even rays and withhold all 36 odd rays, without rejecting samples.

- Withheld radial RMS: **0.177px**; largest absolute residual: **0.447px**.
- The previous broad rail measurements had **2.664px** withheld RMS and included
  apparent alternate-rail selections. The new result measures a more consistent
  boundary; it is not an independently known camera calibration or a fidelity pass.
- Inspected the [source overlay](fit-overlay.png) and
  [unwrapped source-scale strip](remeasured-polar.png). The outer rail tracks the
  source visibly better. Full-turn sharpness and inner/outer rail treatment still
  need satisfactory prepared material before promoting this fit.

## Local tone and photographic row donors

[Red channels](red-channels.png) and [blue channels](blue-channels.png) expose the
information available in the illuminated sectors. Three gains per sector compare
local black/white normalization using the illuminated channel, with neighboring
source quantiles and a smooth angular blend. This retains each original dot's
location instead of using the minimum channel. [Measured levels](tonal-measurements.json)
and the reference-gain [red](red-local-1.0.png) / [blue](blue-local-1.0.png)
results show uneven brightness and persistent highlight patches. **Rejected.**

The next diagnostic registers each of four dot rows and two rails separately,
using nearby non-illuminated source texture. It searches angular phase against
both target boundaries, then matches donor tone to the unaffected edges.
[Offsets, correlations and tone parameters](row-donors.json) retain every choice.
The [red comparison](red-row-comparison.png), [blue comparison](blue-row-comparison.png)
and [full source-scale strip](row-donor-polar.png) show that colour removal improves,
but boundary dots become shortened, doubled or unevenly spaced. **Rejected.**
Correlation ranking does not establish intact dot shapes or visual continuity.

## Full-turn diagnostic and exit

Inspected [12 poses at 30° intervals](full-turn-contact-sheet.png) and
[source-scale quarter-turn crops](full-turn-source-scale.png), using the new fit,
row-donor trial and existing Photo 1 candidate mounted at radius 575. The stationary
lamp housings retain their original lights. The temporary original-pixel spindle
cap and mount are diagnostic only. The polar round trip introduces an extra
resample, so these images are not original-detail production exports.

The lower geometric residual does not resolve broken repair-boundary dots, local
tone differences or the complete full-detail rail treatment. **T009 remains
unchecked; T010–T020 remain blocked.** T011's rejection matrix, Photo 2/hardware,
live static comparison and owner/phone acceptance have not been performed.

**Next action:** obtain an owner decision on supplying an unlit photograph of the
same player, or on continuing a dedicated source-scale manual retouch of the supplied
image. An alternative source needs an explicit source-contract update and fresh
inventory/calibration; neither a substitution nor a fidelity waiver is assumed.

## Reproduction and verification

Select Node **24.22.3** using the [repository preamble](../../../../../../readme.md#development).
The existing isolated **Python 3.12.3 / Pillow 13.0.0** environment was used. From
the repository root, supply fresh paths for each run:

```bash
tools/record-pickup-study/.venv/bin/python \
  tools/record-pickup-study/evidence/s03-macro-vinyl/r1/player-retouch-v3/assess-retouch.py \
  --output /tmp/opencode/player-retouch-fresh
tools/record-pickup-study/.venv/bin/python \
  tools/record-pickup-study/evidence/s03-macro-vinyl/r1/player-retouch-v3/assess-row-donors.py \
  --source /tmp/opencode/player-retouch-fresh \
  --output /tmp/opencode/player-row-donors-fresh
```

- Both Python scripts parse and execute. Two fresh runs produce byte-identical
  output sets: **14 tone/calibration files and 7 row/full-turn files**.
- All three originals still match Git `HEAD` and their recipe integrity records.
- Eighteen assessment files are retained here with both exact generators; earlier
  evidence, selected recipe and existing prepared candidates are preserved.
- Scoped `vp fmt --check`, **151 local Markdown links/anchors** and
  `git diff --check` pass. Checked-in measurement JSON is formatter-normalized;
  its parsed values match the generated files. The requirements checklist is
  unchanged. Extension hooks are absent at both pre- and post-execution checks.
- Applicable ignore patterns already cover Node/Python output, local environments,
  secret-bearing files and local editor files. The npm package is private; no other
  publishing/tool-specific ignore file is required by the detected setup.
- No application or study runtime changed. Verification uses reproducibility,
  source-scale inspection, document/link checks and whitespace validation; inherited
  passing browser/application suites are not new results for these offline trials.
