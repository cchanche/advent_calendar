# Data model: photographic turntable study

**Status:** Phase 1 design, 2026-11-28; current source scope reconciled 2026-11-29
under the [Photo 1-only authorization](spec.md#photo-1-only-scope-and-review-clarification--2026-11-29).
Feature 003 is complete as of 2026-11-29: phase 4 acceptance is closed by explicit
**OWNER WAIVER** of the remaining T036/SC-005/QR-001 phone-record requirement; phase 5
is complete. See [phase completion and evidence](#6-phase-completion-and-evidence).
Authority: [spec.md](spec.md).
This is an asset/document and transient UI model, not a database schema.
All runtime values are visit-local; there is no storage migration or calendar
progress change. Paths below identify planned outputs unless marked existing.

## 1. Source photograph

| Field                                     | Meaning / validation                                                                                                                                                                                                                                            |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`                                      | Exactly `photo-1`, `photo-2` or `player`.                                                                                                                                                                                                                       |
| `path`                                    | Preserved repository-relative original under `tools/record-pickup-study/assets/turntable/`: `photo-1-source.jpg`, `photo-2-source.png`, `player-source.webp`, respectively. Historical upload-name aliases resolve to these bytes. Never an output destination. |
| `role`                                    | Active Photo 1 record, retired Photo 2 record preserved for history, or shared stationary-player source.                                                                                                                                                        |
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
`fixed-occluder`. Photo 2's historical byte-identical local copy and registration
retain their recorded source relationship. Preserve its opaque white label,
transparent exterior and all prepared assets; it is not a current runtime source.
Fixed-player and fixed-occluder use the same player coordinates.
One preparation record may produce several related outputs.

Recipe shape and phase exit evidence are in [prepared-assets.md](contracts/prepared-assets.md).
Trace: FR-003–006, QR-002/004, SC-001/007.

## 3. Mounted scene configuration

| Field                         | Meaning / validation                                                                                                                                                                                                                             |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `revision`                    | Exact scene/calibration revision used by evidence.                                                                                                                                                                                               |
| `playerExtent`, `playerPivot` | Source width/height and measured common spindle.                                                                                                                                                                                                 |
| `platterPlane`                | Canonical circular-plane bounds, neutral rim/mat reference and optional measured projection into player coordinates.                                                                                                                             |
| `recordMount`                 | Photo 1 disc radius and common pivot; coherent mat/rim ratio. Preserve accepted registration.                                                                                                                                                    |
| `record`                      | `turntableStudyConfig.record`: single Photo 1 source, local asset path, prepared pivot/edge, uniform mount scaling and documented orientation offset. No active `candidates` collection; historical configuration remains with earlier evidence. |
| `fixedOccluders`              | Only measured overlapping stationary hardware or one spindle-cap treatment, registered to the player source.                                                                                                                                     |
| `placement`                   | Uniform scale and translation from source to viewport, with orientation-specific review settings. Finite values and positive scale.                                                                                                              |
| `gain`                        | Finite degrees per CSS pixel, shared by record/rim in a given fit; a design setting, not an acceptance constant.                                                                                                                                 |
| `tonalTreatment`              | Accepted unfiltered Photo 1 presentation and documented preparation tradeoffs.                                                                                                                                                                   |

Transform order is prepared record calibration → source-specific orientation →
common plane rotation → measured plane-to-player projection if required → common
scene placement. Fixed player/occluders receive only scene placement. Validate
finite/invertible registration before displaying material; invalid decoration falls
back locally. Preparation data is not fetched at runtime.

Shared-material readiness is `loading`, `ready` or `failed`, with per-required-layer
status. A complete assembly requires all configured shared layers and a ready record.
Initial loading/error and pre-ready retries keep the assembly hidden over the dark
base. Once Photo 1 is ready, repeated photo retry is a no-op; a complete scene stays
complete. No state permits raw coloured rim leakage.

Trace: FR-002–003/005–006/008/017.

<a id="4-comparison-choice"></a>

## 4. Photo 1 readiness

The historical `Comparison choice` anchor is retained for completed T016's
two-source implementation citation; its requested/displayed IDs belonged to that
superseded interface. The current sole-source model follows below.

| Field                            | Meaning                                                                                                                       |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Active source                    | The single `turntableStudyConfig.record` is Photo 1; readiness does not require requested/displayed source IDs.               |
| `requestGeneration`              | Monotonic request owner, independent of pickup and pose generations.                                                          |
| `status` / `data-state`          | `loading`, `ready` or `error`. Initial loading/error and pre-ready retry use the dark fallback; ready photo retry is a no-op. |
| Shared readiness / `data-shared` | Retained shared-layer state; a complete scene needs Photo 1 and all required shared layers ready.                             |
| `pendingImage`                   | Detached image for the current pre-ready request; the assembly remains hidden until all required material is ready.           |
| `errorKind`                      | Safe category such as missing, load or decode; no raw exception/URL dump in UI.                                               |
| `inspectionVisible`              | Derived from ordinary browsing and lab state; false throughout pickup/hold/gather/return. No photo chooser exists.            |

### Readiness transitions

| Event                                                 | Result                                                                                                              |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Entry                                                 | Request Photo 1; dark scene until a complete composition is ready.                                                  |
| Current request becomes ready                         | Atomically install only the record at the current shared transform; mark ready.                                     |
| Old request succeeds/fails                            | Ignore; no UI or pose write.                                                                                        |
| Current request fails                                 | Label Photo 1 failure; keep the assembly hidden over the dark fallback and offer applicable photo/background retry. |
| Retry before Photo 1 is ready                         | New request generation; labelled loading and dark fallback, retaining every pose/foreground state.                  |
| Repeated photo retry after readiness                  | No-op; preserve the ready Photo 1 and complete scene without starting a reload.                                     |
| Ready completion while held, zoomed or reduced-motion | Commit at frozen pose; do not remove any suspension reason or show held inspection controls.                        |

The delivered UI retains `data-state` and `data-shared`; `data-requested` and
`data-displayed` are removed. Text distinguishes ready Photo 1 from loading/
unavailable states. **Background inspection**, **Retry Photo 1** and **Retry background**
replace source-selection presentation with inspection and recovery only.
Load/retry cannot mutate document scroll, lift, wrapping,
jacket identity or common angle. Earlier A/B request races remain historical evidence;
current generation guarantees apply to overlapping Photo 1 requests. Trace: FR-007–009, SC-002.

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
6. **Wrapping reset:** retain current browsing position/pose and source. If held,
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
2026-11-29 implementation/check request and owner-accepted as reviewed. T035/T037
integrated verification/review are complete; T036 has an owner-reported full V7
execution pass with phone evidence gaps recorded below. See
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
Safari/WebKit version. Each acceptance outcome is pass, fail, pending, blocked or
explicitly owner-waived with date and scope. A waiver is not a technical pass;
missing values remain unrecorded rather than inferred from selected target versions.
Historical results retain their date/revision and cannot be counted as a fresh pass.

A delivery phase advances with its dependencies and exit evidence or an explicit,
scoped owner waiver of an outstanding requirement. Phase 4
visual acceptance uses the [formal seven-quality matrix](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r1/owner-review.md#seven-quality-matrix)
and the owner's clarified earlier Photo 1 motion observations. The explicit 2026-11-29
Photo 1-only authorization retires Photo 2 live use, preserving originals, prepared
assets and historical evidence. T037 is complete with joined acceptance and passing
changed-runtime verification recorded; the clarification is not a new phone test.
T036 is checked as **OWNER-REPORTED EXECUTION PASS**: the owner confirms full V7 on
the intended iPhone SE, including both orientations, reading/touch, zoom, reduced
motion, rotation and actual background/resume, with details unrecorded. The [phone record](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r1/phone.md)
retains attribution and unsupplied installed OS/build/browser versions, measured
layout/visual viewports and density/zoom, console findings and tested revision.
The later **OWNER WAIVER — 2026-11-29** closes the remaining T036/SC-005/QR-001
phone-record requirement, not by supplying measurements or new technical verification.
The prior owner-reported full V7 pass stands. Feature 003 is complete: phase 4
acceptance is closed by waiver and phase 5 is complete; no further feature-003 phone
follow-up is required. T038 remains complete with no tuning needed;
[T038–T040 reconciliation](tasks.md#t038t040-continuation--2026-11-29) records evidence
reuse. The [phase-exit review](phase-exit-review.md) and canonical phone record above
retain the current disposition and actual evidence gaps. Feature 002/T020/T021,
S02, production integration and release gates remain separate and unchanged.
Trace: QR-001–004, SC-005–007.
