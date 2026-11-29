# Contract: prepared photographic assets

**Status:** planning contract, 2026-11-28. Authority: [feature specification](../spec.md),
FR-002–006; [data model](../data-model.md). Producer: offline preparation phase.
Consumer: static scene/comparison phase. This contract does not claim assets exist.

## 1. Source and output boundary

Original bytes remain untouched. The owner's 2026-11-29 cleanup relocates/removes
root uploads only after byte-identical preservation in the study assets:

| Source                 | Role                       | Planned first-review output                                                                                                    |
| ---------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `record_1.jpg`         | Preferred red-label record | `tools/record-pickup-study/assets/turntable/photo-1-r1.png`                                                                    |
| `record_2.png`         | White-label comparison     | `tools/record-pickup-study/assets/turntable/photo-2-source.png` (byte-identical copy unless correction is documented)          |
| `at-lp120xusb_04.webp` | Shared player              | `tools/record-pickup-study/assets/turntable/player-source.webp`, `platter-neutral-r1.png` and only necessary `hardware-r1.png` |

These source names identify historical uploads. Current originals are
`assets/turntable/photo-1-source.jpg`, `photo-2-source.png` and `player-source.webp`
under `tools/record-pickup-study/`. The latter two already were byte-identical source
copies and also remain live assets. Photo 1's prepared PNG is a distinct, trimmed
derivative. [Canonical paths and cleanup verification](../../../tools/record-pickup-study/assets/README.md#original-upload-cleanup--2026-11-29).
Historical recipes retain their identity/integrity values; the preparation tool
resolves their explicit original-name aliases to the current protected sources.

Use later revision suffixes rather than silently replacing reviewed derivatives.
Optional hardware output is omitted when no visible overlap requires it. Preserve
prior café asset/credits and historical evidence even after retiring active use.
Only local relative assets are used in the study; no source upload is necessary.

## 2. Reproducible recipe interface

Planned authoring entry point: `tools/record-pickup-study/prepare-turntable.py`.
Record its actual invocation in the asset README after implementation. Its interface
accepts an explicit recipe path and fresh output directory, validates inputs before
writing, refuses any original as a destination and exits nonzero on invalid recipe,
missing source, failed transform/export or failed integrity check.

Planned recipe: `tools/record-pickup-study/assets/turntable/preparation-r1.json`,
with referenced masks/landmarks stored beside it. Required sections:

- Source identity, original dimensions/format and local integrity checks.
- Pixel-coordinate conventions, measured landmarks, fitted transform and independent
  residual checks for spindle, outer edge, grooves and label.
- Crop bounds, retained radius, alpha boundary and repaired target/donor regions.
- Neutral-rim colour and luminance operations and unchanged stationary hardware.
- Export dimensions, interpolation, combined transform order, alpha/colour-profile
  handling, Python/Pillow versions and lossless output settings.
- Named output relationships and source-scale before/after evidence paths.

Unknown/nonfinite/degenerate geometry is an error, not an assumed centre/radius.
The preparation script must report concise source/field/error categories. The recipe
is an offline document; runtime must not fetch it from a local-file origin.

## 3. Coordinate and compositing contract

1. Measure each actual spindle; do not equate canvas centre with disc centre.
2. Photo 1 correction occurs in the prepared raster before rotation. Use the least
   complex measured correction that stabilizes edge and rings without stretched
   lettering. Record any conservative trim and its label/groove consequences.
3. Both candidates mount to the same physical disc radius with uniform scaling after
   correction. Preserve genuine label proportions. Orientation offsets are permitted
   only when recorded; common scroll displacement and gain stay identical.
4. Neutral platter is registered to a canonical circular plane and mapped to the
   measured player spindle. If perspective correction is needed, record plane-to-
   player projection after common rotation; never distort the stationary chassis.
5. Fixed base and necessary hardware patches use the same player coordinates and
   source-to-viewport placement. The rotating group contains only record and rim/mat.
6. The neutral layer fully conceals original coloured rim and exposed mat/logo at
   every angle. Outer alpha does not reveal duplicate dots or fringes. Use one
   documented visible spindle treatment, not two overlapping photographed spindles.

## 4. Quality and readiness

**Owner decision, 2026-11-28:** the selected V3 row-donor rim is acceptable with
its documented residual dot/tonal defects and extra polar resampling. Apply the
[revision-specific acceptance](../spec.md#owner-visual-acceptance--2026-11-28)
at the preparation exit; preserve the measured findings rather than changing them
to defect-free results. The accepted derivative uses a new revision path.

Photo 1: stand/tabletop/exterior removed; recognizable wear/grooves/label retained;
no conspicuous repeated repair, white fringe, stretched text or orbital wobble.
Photo 2: transparent exterior and opaque white label retained. Neutral rim: red/
blue patches and conspicuous travelling luminance hotspots removed while keeping
metal texture, dot spacing and sharpness. Stationary indicator housings remain fixed.

First review keeps original-resolution detail and lossless prepared exports. A
larger canvas alone is not detail preservation. Document source sampling, resampling
and any lost crop. Aggressive resizing/compression and inherited café blur are not
acceptable substitutions. Later tuning requires observed concerns and visual comparison.

The owner withdrew the 2026-11-29 whole-background blur trial and approved the
design's existing reflections. The current scene and prepared files remain
unfiltered. Preserve the trial evidence and documented preparation defects; this
acceptance does not imply physical relighting or a final candidate choice.

Decode required shared layers and a candidate before revealing the photographic
assembly. Missing/failed shared material leaves the dark base; missing new candidate
retains the last complete scene. Fallback never exposes unprepared coloured rim,
blocks foreground use or triggers repeated uncontrolled loads.

## 5. Delivery exit evidence

Before phase 2 assembly is accepted, record:

- Verified unchanged originals and repeatable recipe output relationships.
- Source-scale Photo 1 edge/spindle/rings/label before/after, repair regions and
  justified identity/affine/projective choice; trim comparison when applicable.
- Neutral-rim before/after including luminance and every repaired sector.
- Full-turn inspection against fixed references, both mounted candidates and common
  diameter/spindle; fixed hardware, clean edge, no mat/logo/spindle/dot leakage.
- Candidate-specific alignment/orientation/crop differences, actual tools and
  outcomes; unresolved fidelity concerns and concrete next action.

Planned evidence root: `tools/record-pickup-study/evidence/s03-macro-vinyl/`, with
fresh revision directories. Visual pass remains an attributable review result;
dimensions, checksums and deterministic exports alone cannot establish fidelity.
