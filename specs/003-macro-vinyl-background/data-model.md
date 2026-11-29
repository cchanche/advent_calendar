# Data model: photographic turntable study

**Status:** Phase 1 design, 2026-11-28. Authority: [spec.md](spec.md).
This is an asset/document and transient UI model, not a database schema.
All runtime values are visit-local; there is no storage migration or calendar
progress change. Paths below identify planned outputs unless marked existing.

## 1. Source photograph

| Field                                     | Meaning / validation                                                                                                                                                                                                                                            |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`                                      | Exactly `photo-1`, `photo-2` or `player`.                                                                                                                                                                                                                       |
| `path`                                    | Preserved repository-relative original under `tools/record-pickup-study/assets/turntable/`: `photo-1-source.jpg`, `photo-2-source.png`, `player-source.webp`, respectively. Historical upload-name aliases resolve to these bytes. Never an output destination. |
| `role`                                    | Preferred record, comparison record or shared stationary-player source.                                                                                                                                                                                         |
| `format`, `width`, `height`, `byteLength` | Measured from source; positive dimensions/length and supported format. Historical dimensions are not fresh calibration.                                                                                                                                         |
| `integrity`                               | Locally recorded source checksum used to verify an unchanged input before/after preparation.                                                                                                                                                                    |
| `alphaSummary`, `colourProfile`           | Measured alpha/colour facts needed for export; no arbitrary metadata dump.                                                                                                                                                                                      |
| `provenance`                              | Owner-supplied; licence/creator unknown unless later supplied.                                                                                                                                                                                                  |

A source has one or more derivative revisions and preparation records. All three
originals survive every phase. Source identity is independent of the held album.
Trace: FR-004–006, SC-001.

## 2. Preparation record and derivative

| Field                                 | Meaning / validation                                                                                                                                                                      |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `revision`, `sourceId`                | Stable preparation revision and a valid source relationship.                                                                                                                              |
| `sourceLandmarks`                     | Measured spindle, outer/ring/label boundaries and repair regions in source pixels; finite coordinates with stated origin/axes.                                                            |
| `fit`                                 | Identity, affine or projective transform, coordinate direction and residual/independent-check results. Coefficients finite; matrix invertible; no denominator singularity in used extent. |
| `crop`, `repairMasks`, `repairDonors` | Explicit boundaries and source-based edits; retained/lost groove and label proportions documented. No implicit 90% crop.                                                                  |
| `neutralization`                      | Rim chroma/luminance repair regions/parameters and before/after observations; not a global material desaturation.                                                                         |
| `export`                              | Tool/interpreter versions, interpolation, colour/alpha handling, original-detail dimensions and lossless format/settings.                                                                 |
| `outputs`                             | Named paths and dimensions, purpose, spindle/edge registration and local integrity values. All outputs separate from originals.                                                           |
| `evidence`, `reviewStatus`            | Source-scale before/after, full-turn results and explicit `pending`, `needs-revision` or `reviewed`; owner approval attributed separately.                                                |

Derivative purposes are `record`, `neutral-platter`, `fixed-player`, or
`fixed-occluder`. Photo 2 may be a byte-identical local copy with runtime registration;
it still has a recorded source relationship. Preserve its opaque white label and
transparent exterior. Fixed-player and fixed-occluder use the same player coordinates.
One preparation record may produce several related outputs.

Recipe shape and phase exit evidence are in [prepared-assets.md](contracts/prepared-assets.md).
Trace: FR-003–006, QR-002/004, SC-001/007.

## 3. Mounted scene configuration

| Field                         | Meaning / validation                                                                                                                        |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `revision`                    | Exact scene/calibration revision used by evidence.                                                                                          |
| `playerExtent`, `playerPivot` | Source width/height and measured common spindle.                                                                                            |
| `platterPlane`                | Canonical circular-plane bounds, neutral rim/mat reference and optional measured projection into player coordinates.                        |
| `recordMount`                 | Common disc radius and pivot; coherent mat/rim ratio. Both photos use the same mounted diameter.                                            |
| `candidates`                  | Exactly two entries: IDs, visible labels, local asset paths, prepared pivot/edge, uniform mount scaling and documented orientation offsets. |
| `fixedOccluders`              | Only measured overlapping stationary hardware or one spindle-cap treatment, registered to the player source.                                |
| `placement`                   | Uniform scale and translation from source to viewport, with orientation-specific review settings. Finite values and positive scale.         |
| `gain`                        | Finite degrees per CSS pixel, shared by both photos in a given fit; a design setting, not an acceptance constant.                           |
| `tonalTreatment`              | Common/minimal initial treatment and any explicitly reviewed source-specific difference.                                                    |

Transform order is prepared record calibration → source-specific orientation →
common plane rotation → measured plane-to-player projection if required → common
scene placement. Fixed player/occluders receive only scene placement. Validate
finite/invertible registration before displaying material; invalid decoration falls
back locally. Preparation data is not fetched at runtime.

Shared-material readiness is `loading`, `ready` or `failed`, with per-required-layer
status. A complete assembly requires all configured shared layers and a ready record.
Initial failure leaves the dark base. Candidate failure later retains the previous
complete scene. No state permits raw coloured rim leakage.

Trace: FR-002–003/005–006/008/017.

## 4. Comparison choice

| Field               | Meaning                                                                                                       |
| ------------------- | ------------------------------------------------------------------------------------------------------------- |
| `requestedId`       | Latest explicit candidate, initially `photo-1`.                                                               |
| `displayedId`       | Last successfully committed candidate or `null` before readiness.                                             |
| `requestGeneration` | Monotonic request owner, independent of pickup and pose generations.                                          |
| `status`            | `loading`, `ready` or `error`. A selected displayed image may coexist with a different loading/error request. |
| `pendingImage`      | Detached image for the current request; never blank the displayed image first.                                |
| `errorKind`         | Safe category such as missing, load or decode; no raw exception/URL dump in UI.                               |
| `chooserVisible`    | Derived from ordinary browsing; false throughout pickup/hold/gather/return.                                   |

### Choice transitions

| Event                                                       | Result                                                                                                       |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Entry                                                       | Request Photo 1; dark scene until a complete composition is ready. Photo 2 remains usable as an alternative. |
| Select different candidate                                  | Advance generation, show labelled loading, retain current image and every pose/foreground state.             |
| Select already displayed candidate while another is pending | Advance generation to invalidate the other request, retain displayed candidate and show ready.               |
| Current request becomes ready                               | Atomically install only the record at the current shared transform; mark displayed/ready.                    |
| Old request succeeds/fails                                  | Ignore; no UI or pose write.                                                                                 |
| Current request fails                                       | Label failed request, retain last image/dark fallback; offer retry and either choice.                        |
| Retry                                                       | New generation for the failed requested candidate.                                                           |
| Ready completion while held, zoomed or reduced-motion       | Commit at frozen pose; do not remove any suspension reason or show held chooser.                             |

`requestedId` alone never proves a displayed selection. Text distinguishes “Showing”
from “Loading”/“Unavailable”. Choice cannot mutate document scroll, lift, wrapping,
jacket identity or common angle. Trace: FR-007–009, SC-002.

## 5. Browsing pose and geometry epoch

| Field                                | Meaning / invariant                                                                                                       |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| `displayedAngle`                     | Last committed common displacement in degrees; finite, continuous across turns.                                           |
| `anchorAngle`, `anchorY`             | Angle and clamped document position defining the uninterrupted browsing segment.                                          |
| `maxScrollY`                         | `max(0, scrollHeight - clientHeight)` of the scrolling element; fractional scroll is retained.                            |
| `geometryEpoch`, `geometrySignature` | Fit revision and stable layout-width/height/orientation signature. Toolbar-only visual height does not recenter material. |
| `gain`                               | Current shared configuration gain; changing gain requires angle-preserving rebase.                                        |
| `suspensions`                        | Set of held, reduced, hidden, unfocused, page-hidden, zoomed, refitting, restoring or inspection reasons.                 |
| `frameGeneration`                    | Invalidates obsolete queued decorative work.                                                                              |
| `inspectionAngle`                    | Optional explicit lab pose; inspection pauses document coupling until rebased exit.                                       |

Eligibility is derived: initialized and no suspension reason. Shared asset loading
does not block foreground interaction; logical pose may follow eligible browsing
before the first image is ready, so readiness installs at the current pose.

### Pose transitions and ordering

1. **Initialize/restoration:** start with a static composition; sample actual restored
   position after initialization/load/pageshow layout recovery. Rebase without
   replaying scroll zero. Clear restoring only for settled current geometry.
2. **Eligible document travel:** sample clamped current position on the next scheduled
   display update. Write one shared rotation before unchanged-nearest-slot returns.
3. **Pickup commit:** flush latest eligible position synchronously, add held reason,
   invalidate pending background writes, then let inherited pickup position the page
   or mutate layout. Handling-owned travel is never eligible browsing displacement.
4. **Held journey:** pickup positioning, unveiled extraction, centering/veil,
   wrapped/closed hold, unwrap, fold, panel/held scroll, gather, return positioning,
   approach/veil fade and insertion retain the same common angle.
5. **Final return:** owned positioning, current-slot insertion or inherited `locate()`
   recovery and final viewport/control layout finish;
   rebase frozen angle at actual final page position; remove held only, then resume
   if other reasons permit. Repeated return/recovery is idempotent.
6. **Wrapping reset:** retain current browsing position/pose and selection. If held,
   first finish current-slot return; then suspend the reset transaction and rebase
   after resulting layout. Existing reset has no explicit scroll-to-top behavior.
7. **Suspend:** reduced/hidden/blur/pagehide/zoom changes freeze displayed pose and
   invalidate queued work. Do not flush undisplayed travel for these boundaries.
8. **Resume:** remove only the applicable reason, recover foreground/layout, rebase
   and follow future travel. No elapsed-time integration or hidden-travel replay.
9. **Refit:** true stable-size/orientation change preserves angle while all layers
   refit together. Rebase after resultant scroll/range changes. Native zoom/pan
   remains independent; toolbar visual changes keep the spindle stable.
10. **Inspection:** explicit lab steps select a common angle with no autonomous spin;
    exit/pickup closes the lab and rebases before ordinary browsing/holding.

Trace: FR-010–016, SC-003–004.
The staged-handling ordering is implemented in S03.4 `staged-r1` under the dedicated
2026-11-29 implementation/check request and owner-accepted as reviewed. Broader integrated
review and physical-phone acceptance remain pending. See
[contract §4](contracts/turntable-study.md#4-foreground-integration-ordering).

The [fit proposal](design/holder-path-fit.md#4-ownership-invalidation-and-final-position)
keeps foreground path measurements and owned positioning in the inherited foreground
transaction. Its usable-visual-area revision is distinct from the background's stable
`geometrySignature`: a toolbar change may invalidate a jacket path without recentering
the turntable. Runtime snapshots are transient source/release/envelope/usable-range
measurements owned by the foreground generation, not persisted entities. Owned rAF
scroll, jacket/veil animations and gather callbacks are cancelled together; all owned
work obeys the ordering above.

## 6. Phase completion and evidence

Recorded in standard tasks and linked study evidence: `phase`, later `taskIds`,
`status`, `prerequisites`, `outputs` with exact
paths/revisions, `checks` with actual environment/scenario/outcome, `ownerFeedback`
with attribution, `deviceRecord`, `pendingGates`, `decisions` and `nextAction`.
Status is `not-started`, `in-progress`, `ready-for-next-phase` or `blocked`.
No separate custom continuation file or per-session report is required.

Every evidence record references the scene/derivative revisions and photo ID, page
position/angle, layout and visual viewport, density/zoom and motion preference when
applicable. Physical records also identify installed OS/build and identifiable
Safari/WebKit version. Each acceptance outcome is pass, fail, pending or blocked;
historical results retain their date/revision and cannot be counted as a fresh pass.

A delivery phase advances only with its dependencies and exit evidence. Phase 4
visual acceptance needs affirmative owner judgment and physical acceptance needs
actual phone outcomes. A pending final-photo decision is recorded without retiring
either candidate. Trace: QR-001–004, SC-005–007.
