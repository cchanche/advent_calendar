# Viewport-aware holder and path fit — accepted study baseline

**2026-11-29 · S03.4 `staged-r1` implemented and owner-accepted as reviewed.**
The owner's “that's perfect. You can validate” accepts the delivered handling result,
including the presented compact fit and pacing. Preserve this baseline. Exact values
remain study settings rather than separately approved numeric thresholds; no itemized
viewport, recovery or physical-phone result is inferred. [Attribution and next scope](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#staged-handling-owner-acceptance-and-fresh-session-handoff--2026-11-29).
The implementation checkpoint below records the delivered settings. The original
proposal sections preserve their earlier attribution and the rationale for
[agreed staged handling](../spec.md#staged-pickup-and-reverse-return--2026-11-29).

## Implementation checkpoint

`study.js` owns one generation for date, stage, source/release/path geometry,
cancellable rAF positioning, jacket/veil animations and gather observation. It uses
current VisualViewport offsets/scale, measured holder/tab, projected source square
and the complete straight translation envelope, document range and measured header.
The usable area leaves an 8px upper allowance and 60px lower action reserve. Upward
release clears the opening by 8px with a 4px silhouette allowance. These are study settings.

Browsing uses a width-based base square `min(512, width) − 72`, capped by a height
estimate `(usableHeight − header − 84) / (2.04 × base + 64)`, with 64px square floor.
Actual path validation, not this estimate, authorizes full-path motion. Slot pitch
is proportional with 60px floor; dates retain at least 24px numerals/13px month,
tabs at least 34px tall and hit targets ≥44px. Held squares stay at the accepted
180–340px width-based size. Toolbar contraction can compact browsing; expansion
does not pump it larger until width/orientation changes. Foreground recovery retires
obsolete source scale; background stable fitting is unchanged.

Stable leading reserve uses existing document content first (62px minimum), and
trailing reserve covers the last holder beyond its pitch with an 84px allowance.
They remain through return. Final control restoration and selected-tab correction
precede background rebase. No old offset restoration occurs. A next-divider/tab
screen-space clipping aperture preserves occlusion while the same mounted jacket
extracts/inserts; no duplicate photographic cover or separator is introduced.

Current pacing: 360ms position, 520ms extract/insert, 440ms center/approach and
veil, 420ms interrupted early reverse, 160/180ms recovery. Positioning permits one
remeasured correction and settles after 900ms if frames are lost. These are study
settings, not separately approved numeric values or timing gates. Missing/infeasible/zoomed
geometry uses labelled recovery, never a claimed full-path pass. Current browser
outcomes and exact live-review limits are in [R2](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#staged-handling-implementation--2026-11-29).

The following numbered sections preserve the design rationale and original proposal
attribution; their future-tense wording describes the pre-implementation checkpoint.

Authority: [003 integration §4](../contracts/turntable-study.md#4-foreground-integration-ordering),
[002 interaction §§3/7](../../002-physical-record-opening/contracts/record-interaction.md)
and [return-position ownership](../../002-physical-record-opening/contracts/navigation.md#return-destination-and-scene-ownership).
Trace: 003 FR-012/013/018, QR-001, SC-004/006; 002 FR-001/004/009/014/015.

## 1. Placement rule and measured inputs

**Proposed rule:** keep an already suitable page position; otherwise choose the
nearest reachable position that contains the selected holder and the entire
extraction/insertion sweep. Do not target a fixed screen percentage or merely test
whether a divider intersects the screen.

Measure together after handling ownership is established, with background frozen:

- **Usable area:** current visual viewport bounds and offsets in layout CSS pixels,
  intersected with the actual visible page area. Account for safe areas and the
  measured outside-return hint/target and any other fixed obstruction. Reserve a
  clear ≥44 × 44 target outside the moving jacket. Browser controls are already
  reflected in the visual viewport; do not subtract an invented toolbar height.
  DPR is evidence metadata, not a coordinate multiplier. If viewport information
  is missing or inconsistent, do not claim full-path visibility from layout size alone.
- **Holder:** current selected slot/divider, dated tab, opening edge, source anchor
  and gap. Include the holder's projected extent, not just the slot's row height.
- **Jacket:** outer wrapped/unwrapped silhouette, thickness, actual source scale,
  orientation and current automatic lift. Freeze the sampled lift for this handling
  transaction so positioning does not switch the automatically lifted record.
- **Path:** the union of holder bounds and all projected jacket bounds from the
  sampled source pose to the proposed released pose. Include rotation/thickness and
  necessary visual clearance. Check the whole sweep, not only two endpoints.
- **Document:** actual scrolling element, current fractional position and usable
  range after relevant layout changes. Keep all rectangles in one coordinate space;
  convert viewport measurements to document coordinates once for the placement solve.

Normal handling uses the ordinary unzoomed geometry. Native zoom/pan remains usable;
zoom during a route invalidates it and uses interruption recovery without forcing
zoom back, counter-scaling text or treating pan as owned page positioning.

For a fixed layout snapshot, let `Etop`/`Ebottom` be the vertical extent of the
holder/path envelope in document coordinates and `Utop`/`Ubottom` the usable area
in layout-viewport coordinates. Feasible vertical document positions are:

```text
[Ebottom - Ubottom, Etop - Utop] intersect [0, maximumDocumentScroll]
```

When that interval is nonempty, choose its point nearest the current page position.
Horizontal containment is a separate requirement; vertical scrolling cannot repair
excess width. Remeasure after positioning, because controls, scroll anchoring and
Safari's visual area may change the snapshot. Only the resulting contained geometry
permits the normal extraction/insertion stage. This is a proposed calculation, not
a measurement or browser result.

Containment is necessary but not sufficient: the dated tab, opening and changing
source gap must also be recognizable. Existing neighboring overlap may still hide
parts of the holder; no independent neighbor movement is proposed to expose them.
Normal-speed review must establish that the jacket actually appears to leave its
holder rather than slide over an unrelated rectangle.

## 2. Proposed release geometry and pacing

Use the current divider's upper opening edge as the candidate release reference.
Extract predominantly upward along its local plane, retaining source scale and
orientation until the jacket's lower edge visibly clears that opening. The released
pose has a small visible separation from the opening; its amount is a later visual
tuning value. It must show more than the inherited automatic browsing lift.

Keep the real source relationship/occlusion continuous during departure and insertion;
moving the object into a foreground wrapper must not suddenly reveal an entire
previously occluded jacket. The current study has dividers and overlapping jackets,
not a newly modelled pocket. Whether this edge/release treatment conveys extraction
is a live handling-review question after authorization. It introduces no photographic
separator or marker-font integration and no second jacket image.

- **Pickup:** apply the latest eligible browse pose and freeze the background before
  claiming the active date or changing layout. Establish return input, then position
  with the jacket still aligned to its holder. Once current geometry fits,
  extract with the collection unveiled. Only after release, travel toward the held
  center while changing to the frontal held pose and introducing the cream veil.
- **Return:** commit return intent and cancel competing work immediately. Gather
  open leaves closed first using the accepted fold. Position the current selected
  holder, then approach its freshly calculated released pose as the veil fades.
  Reach that pose with the collection unveiled before sliding down into the holder.
  Recompute the source endpoint, including its intended browsing lift, for this
  return; do not replay departure coordinates after a viewport change.
- **Pacing:** propose one cancellable, eased page-positioning movement when needed,
  followed by distinct extraction and centering movements; reverse those spatial
  stages on return after gathering. Give the release boundary a perceptible change
  of movement, without a mandatory dwell, bounce or extra flourish. No movement is
  needed when the existing page position fits. Exact durations/easing and clearance
  remain unapproved; the direct route's 820ms/740ms values do not set staged timings.

Held reading retains its accepted size, panel behavior and native text scrolling.
The holder/path fit does not shrink the reading surface to make all content fit in
one screen. Centering/approach must also keep the outside target clear and connect
coherently to that held layout; their detailed scale/pose interpolation remains to
review. Explicit unwrap/open/read actions can settle decorative pickup to the usable
held destination and proceed immediately. Return intent always wins; a repeated
outside tap can bypass the decorative stages and complete placement/recovery.
Return during positioning or extraction starts from the current jacket pose; it
does not need a detour through centered hold or a newly opaque veil before settling
back to the selected holder.

## 3. Fit outcomes and accommodations

| Measured outcome                                                                 | Proposed disposition                                                                                                           | Review/evidence status                                                                             |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| Entire envelope fits at the current offset                                       | Retain the offset; begin extraction after validation.                                                                          | Proposed, unimplemented.                                                                           |
| Envelope fits at another reachable offset                                        | Use the nearest feasible offset; remeasure before extraction/insertion.                                                        | Proposed, unimplemented.                                                                           |
| Envelope fits the usable area but its required offset lies beyond a document end | Use the outer-layout reserve proposal below; remeasure the resulting real range.                                               | Proposed; reserve amount and edge behavior unverified.                                             |
| Envelope is taller/wider than the usable area                                    | Positioning or extra page length cannot fix it. Use the approved compact-collection direction below.                           | Design direction approved; sizing and full-fit results pending.                                    |
| Geometry is missing, changes repeatedly, or remains infeasible                   | Stop the obsolete spatial route; use coherent short settle/fade and current selected-divider recovery, keeping actions usable. | Required recovery direction; new-stage results pending. This is not a normal-path visibility pass. |

**Document-end proposal:** use existing leading/trailing document space first. Where
insufficient, reserve only the additional outer collection space needed for the
first/last holder's feasible placement, calculated from the same envelope. Keep
internal slot relationships and the source gap intact; do not insert a per-slot
spacer or full-cover-height action row. Establish reserves in the browsing layout
before handling, retain them through final return/control restoration and keep
them in the resulting browsing layout. Removing temporary padding at return would
invalidate the target or clamp the page to another position. Recalculate only as
part of a coherent layout recovery, with the background suspended and a fresh solve.
The proposed reserve's visual amount still needs review.

**Short-area direction — owner-approved 2026-11-29:** permit a height-aware compact
collection when a full release cannot fit at the current collection scale. Use the
largest uniform collection scale that fits the holder/path while keeping dates
readable. Apply it consistently to jackets, holders and relative slot spacing in
the browsing layout, before pickup; retain the resulting layout through return.
Avoid a selected-holder-only shrink or a scale change halfway out of its holder.
Keep hint/action hit areas at least 44 × 44, outside decorative scaling, and preserve
the accepted held-reading size. Fit against the usable visual area, including visible
controls; do not continually pump collection scale during Safari toolbar movement.
If the viewport changes during handling, invalidate and recover using current
geometry rather than keep an obsolete compact fit.

This permits the associated browsing size/spacing and exposed-gutter changes under
FR-002/018 for the constrained fit; implementation still needs explicit authorization.
It does not select a particular scale or spacing value. Source inspection shows the current
study sizes the collection from width; scrolling alone cannot guarantee a fit in
short landscape. That is a geometric limitation, not a newly observed phone failure.
No minimum readable scale, clearance or successful compact fit has been measured.
If readable labels and unscaled touch targets cannot coexist with a full path,
record that limitation rather than shrink them further or silently call recovery
successful normal staging.

**Approval attribution:** the owner answered “yes” to allowing a proportionally
smaller browsing collection—jackets, holders and spacing—established before pickup
where the full path cannot fit, with readable dates, ≥44 × 44 targets and the accepted
held-reading size. [Recorded decision](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#compact-collection-direction-approval--2026-11-29).
Do not repeat this design question. The answer supplies no numeric settings, observed
fit result or authorization for implementation or physical-phone verification.

**Design refinement after approval:** treat compactness as a browsing-layout fit,
not an animation stage. Establish the chosen size/spacing before pickup and keep
relative slot positions stable throughout that handling transaction; true geometry
changes use the existing invalidation/recovery boundary. Select the largest fitting
scale subject to readable dates and independent unscaled touch areas. The threshold
for readable dates, handling of toolbar-dependent fit changes and measured fit across
the first/last holders remain to resolve in the design and later authorized evidence.

## 4. Ownership, invalidation and final position

Use one foreground transaction for date, stage, current geometry revision and all
owned scroll/jacket work. New intent, viewport/layout change, lifecycle interruption
or reduced-motion preference invalidates old positioning completions as well as
animation completions. Cancel the underlying owned scroll too; ignoring its callback
alone does not stop stale movement. Allow bounded remeasurement/correction, with a
settle/recovery exit rather than an endless scroll/resize feedback loop. Bounds and
timing are implementation details requiring affected evidence.
Unexpected native document travel invalidates the sampled path too. Stop owned
positioning and settle/recover rather than fight a visitor's scroll or repeatedly
pull the page back during their gesture; do not misclassify that gesture as return.

The outside-return input layer and visible hint remain active independently of veil
opacity, including positioning and unveiled extraction. Prevent click-through to
other jackets, and consume the completed return contact so it cannot pick up another
record when browsing resumes. Preserve ordinary scroll/pan/pinch/selection and
cancelled-contact discrimination. No automatic unwrap, stale reopening or action
delay is introduced. Reduced motion uses instant positioning/placement or restrained
fades, retaining semantic destinations without requiring the spatial stages.

Freeze the background before the first owned scroll/layout change and through
insertion/recovery, reserve/control restoration and final positioning. Foreground
fit uses the changing usable visual viewport; that does not authorize toolbar-driven
refitting of the accepted stable turntable composition. Remeasure final holder context
after controls return, perform any needed owned correction while still frozen, then
rebase at the actual final page position and clear only the relevant suspension.
Never restore the obsolete pickup offset or allow a late callback to overwrite this
position. Browsing resumes around the selected date.

## 5. Evidence boundary and next scope

Future authorized V5/V6 coverage should distinguish **already fits**, **repositioned**,
**document-range limited**, **intrinsically too large**, **geometry lost/changed** and
**interrupted/reduced-motion settle**. Record selected date, actual usable viewport,
holder/path bounds, page range, chosen/final offset, fit disposition and visible stage
order. Cover first/last and high/low/clipped holders, both wrapping states, both return
panels, both target orientations and visible-controls proxies. Exercise invalidation
of the underlying scroll, restoration-induced range changes, outside taps during
transparent stages and all overlapping background suspension reasons.

Those are additions to [future V5 verification](../quickstart.md#v5--freeze-inherited-handling-and-current-slot-recovery),
not new runnable groups or results. Live normal-speed owner review must assess the
release/occlusion cue, the approved compact-layout direction as rendered, pacing and recovery. Physical-phone
verification requires separate explicit authorization and actual measured viewports.
Existing passing runtime evidence describes the direct route. T035–T040 and feature
002's gates remain pending; background design review remains closed.

**Current next scope, superseding the original proposal's pending review:** preserve
owner-accepted handling and continue remaining integrated review intake/documentation.
Keep new decisions in [R2](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#staged-handling-owner-acceptance-and-fresh-session-handoff--2026-11-29)
and [tasks.md](../tasks.md#staged-handling-owner-acceptance--2026-11-29).
Further implementation, later-task execution and phone verification require explicit
permission; commit only on request.
