# Research: photographic turntable study

**Date:** 2026-11-28. **Scope:** technical planning for [feature 003](spec.md).
Decisions below select an implementation approach; they do not certify prepared
photographs, live appearance or device behavior. Delivery remains sequential under
[the plan](plan.md). No source pixels were edited during research. Source-plan
observations are preserved below, with technical proposals resolved by R1–R9.
Phase completion belongs in standard plan/tasks and study evidence, per the owner's
workflow revision recorded in the requirements checklist.

## Research questions and resolution

| Question                                                                           | Resolution                                                                                                         |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| How can calibration and repair remain reproducible without a runtime image engine? | R1–R2: offline, measured preparation; original-resolution transparent derivatives and explicit recipes.            |
| How do moving parts remain registered to a stationary photograph?                  | R3: one source coordinate system, measured spindle, shared rotation and placement; readiness-gated composition.    |
| Which implementation fits direct-file and static-server use?                       | R4: existing classic-script study, native images and CSS; no runtime dependency.                                   |
| How can scroll reversal and lifecycle continuity coexist?                          | R5–R6: anchored native position, explicit suspension reasons, post-recovery rebasing and stable viewport geometry. |
| How does asynchronous A/B choice avoid stale replacement?                          | R7: detached image readiness and latest-request ownership, independent of pose ownership.                          |
| How can the new controls and verification preserve the existing journey?           | R8–R9: browsing-only controls, targeted integration hooks and observable browser scenarios.                        |

All planning questions are resolved. Measured calibration coefficients, repair
quality, framing, artistic gain and final photograph are delivery/review outputs,
not unspecified product behavior. A failed preparation or unavailable review blocks
its delivery gate rather than being silently treated as satisfactory.

## R1 — Preparation toolchain and source preservation

**Decision:** use a local Python 3/Pillow preparation script with checked-in,
revisioned parameters, masks and source-based repair instructions. Pin Pillow
13.0.0 for the initial recipe environment after verifying its interpreter support;
record the actual Python/Pillow versions. Keep this optional authoring environment
isolated from the application and npm lockfile. Initial exports are full-detail RGBA
PNG; copy the player WebP and Photo 2 PNG without lossy re-encoding where no pixel
correction is necessary. Never overwrite the three root originals.

**Rationale:** Pillow supplies decoding, alpha masks, affine/projective transforms,
compositing and lossless exports. These are offline asset-authoring capabilities,
not an alternative application build/test toolchain. Parameters and repair masks
make work resumable without a graphics editor's private state. Combine geometric
operations into one final resample where practical and record interpolation and
colour-profile handling. Record local source checksums for integrity; do not use
them as provenance or photographic-quality evidence.

**Alternatives considered:** runtime Canvas/WebGL correction adds loading and
rendering failure modes to a decorative study; a full 3D renderer cannot recover
missing texture from one photo; undocumented editor-only repairs are not adequately
reproducible. ImageMagick/OpenCV are unnecessary starting dependencies. Generative
replacement would not preserve the supplied photographic character.

**Availability, freshly checked:** Python and the project's `vp` exist; Pillow,
NumPy, OpenCV, ImageMagick and FFmpeg were not available in this shell. Preparation
environment provisioning is a delivery-phase-1 prerequisite, not a completed check.
The three source byte sizes match the [preserved historical inventory](#preserved-source-plan-observations).
Dimensions, alpha counts and fitted geometry were not newly measured.

Trace: FR-004–006, QR-004, SC-001/007.

## R2 — Calibrate Photo 1 first, then neutralize the moving rim

**Decision:** measure the spindle, outer boundary, multiple groove rings and label
at source scale; retain landmarks and fitted residuals. Test identity/translation
and the least complex adequate affine correction before a projective correction.
Use independent edge/ring landmarks to check the fit. Do not infer a unique camera
pose from one apparent ellipse. Rectification precedes common runtime rotation.

Recover a near-full Photo 1 silhouette using restrained nearby source texture where
the stand occludes the edge. Record donor/target regions and masks. If repair is
visibly repetitive, retain that candidate and compare a documented conservative
trim: show altered groove extent and label-to-disc proportions. The historical 90%
aperture is not the default. Preserve opaque label pixels in Photo 2; never key out
white globally. Recheck its actual spindle independently of its canvas centre.

For the player, measure outer moving rim, mat, spindle and overlapping fixed
hardware. Neutralize both chroma and excess luminance in red/blue illuminated rim
sectors, preserving same-radius dot spacing and metallic detail. Local masked tone
repair and carefully registered donor texture are permitted; simple desaturation
is insufficient if a bright travelling patch remains. Keep stationary indicators
and hardware separate. Retain source-scale before/after views and inspect every
sector through a full turn against fixed references.

**Rationale:** a centered but elliptical disc can still wobble; rotating a raw
ellipse followed by a fixed screen stretch does not correct the material. Rim
cleanup and edge coverage must succeed before motion tuning can be meaningful.
Photographed reflections cannot be physically relit by this process.

**Alternatives considered:** deep crop by default loses grooves and changes label
prominence; global decolouring damages unrelated texture; darkness, blur or motion
conceals rather than resolves defects. Additional correction is warranted only by
measured residuals and visible results.

Trace: FR-003–006, US1.1–2, SC-001.

## R3 — Registered photographic layers and safe readiness

**Decision:** compose dark base → fixed full player → opaque neutral rim/mat layer
and mounted record in one rotating plane → necessary fixed hardware patches →
localized heading backing → inherited foreground. The player stays outside rotation.
Calibrate in player-source coordinates, use one spindle, and apply one uniform
source-to-viewport placement to all photographic layers. Both records share mounted
diameter and common displacement, with documented source-specific initial orientation.

Start with circular plane registration. If measured player perspective is materially
noncircular, rectify the moving source into its canonical plane and map that plane
back through the measured player projection after rotation. This represents the
existing photograph, not a new decorative scene tilt. Keep the chassis unwarped.
Record the projection and full-turn residuals; a fit that cannot cover the original
rim cleanly blocks scene assembly. Do not independently `cover`-fit each layer.

The neutral layer must conceal original coloured rim/mat pixels at all angles.
Preserve true outer silhouette/alpha, avoiding broad blending that exposes ghost dots.
Resolve any spindle duplication with one documented fixed cap or masked source hole.
Reveal the assembled scene only when the required base, neutral layer, mounted record
and any necessary occluding patch are ready. Until then use the dark base. On later
choice failure retain the last complete scene; an invalid shared layer hides the
photographic assembly rather than exposing the unprepared rim.

**Rationale:** common registration prevents drift, and readiness is necessary for a
believable fallback, not a prerequisite for foreground use. Existing centered sleeve
geometry is the initial layout. Start framing with the source plan's right-side spindle
proposal and compare lower-gutter exposure before asking for any redistribution.

**Alternatives considered:** rotating the full player moves fixed hardware; a
transparent ring alone can reveal the original mat/logo; independent background
sizes and unregistered patches cause seams. Rendering an incomplete photographic
assembly risks showing the defects this feature is meant to remove.

Trace: FR-002–003/005–006/008/017, SC-001/004.

## R4 — Preserve the standalone classic-script architecture

**Decision:** retain ordinary HTML/CSS/JavaScript and local relative URLs in
`tools/record-pickup-study/`. Add a small classic `turntable.js` controller before
`study.js`, with explicit calls from the pickup controller. Keep background state,
choice readiness and inherited jacket state separately owned. Define static local
configuration in the script; the preparation JSON is an authoring record, not a
runtime `fetch()` dependency. Use native `<img>`/`Image` loading for `file://` support.

**Rationale:** the existing study already shares C6–C8 material code without a build
step. A dedicated local controller gives decoration one responsibility without
creating a general scene framework. The production React/strict-TypeScript baseline
is unaffected. Strict app checking does not cover these classic study scripts;
format/lint, syntax checks and real-browser behavior remain necessary for changes.

**Alternatives considered:** moving the study into the application or ES-module-only
runtime conflicts with direct-file scope; a package or global event bus is excessive.
Inline expansion of all background concerns into the already substantial pickup
controller would obscure its motion/return ownership.

Trace: FR-001/017–018; constitution I and project constraints.

## R5 — Native scroll mapping with explicit integration boundaries

**Decision:** anchor angle to clamped fractional document scroll position and a
finite degrees-per-CSS-pixel gain. On an eligible display update use
`anchorAngle + (clampedY - anchorY) × gain`. Positive travel starts clockwise for
the proposed right-side spindle. The same orientation's gain is shared by both
photos; artistic values remain review settings. Preserve continuous internal angle,
without adding a CSS transition, easing, velocity filter or autonomous frame loop.

Use the existing browsing animation-frame scheduler. Sample latest native scroll
when the frame executes; update background before slot-selection early returns.
Recheck eligibility at execution. At pickup commit, synchronously flush the latest
eligible browsing position before setting the held suspension reason. Held and
inside-panel scrolling do not feed the document mapping. After return and any
`locate()` recovery, anchor the frozen angle at the final document position.

Wrapping reset already avoids an explicit reset-to-top. Preserve that behavior and
the background pose: perform reset as a suspended transaction, preserve/clamp its
saved page position after layout, then rebase and resume only when otherwise
eligible. Keep photo selection independent of fixture reset. When reset starts
while holding, finish the inherited current-slot return before capturing the
browsing position; its geometry recovery remains authoritative.

**Rationale:** absolute travel within each uninterrupted segment gives immediate
reversal and exact return-to-position without accumulating event rounding error.
Safari can report negative or beyond-maximum overscroll; clamp to
`max(0, scrollingElement.scrollHeight - scrollingElement.clientHeight)` without
rounding fractional scroll. No displacement is earned by bounce beyond either end.

**Alternatives considered:** touch/wheel deltas do not reflect native momentum or
clamping; elapsed time creates catch-up spin; per-slot changes miss small reversals;
CSS scroll timelines alone do not model held/recovered segment anchors.

Trace: FR-010–013, US2, SC-003–004.

## R6 — Composable suspension and stable viewport fit

**Decision:** use a set of suspension reasons, including held, reduced motion,
hidden, unfocused, page-hidden, zoomed, refitting and restoring. Freeze at the
displayed angle on lifecycle/preference suspension; only pickup requires a final
eligible flush. Cancel pending decorative work and invalidate its generation.
Removing one reason never resumes while another remains. Rebase after foreground
recovery/layout, then permit subsequent document travel.

Handle `visibilitychange`, `blur`/`focus`, `pagehide`/`pageshow` and initial load
explicitly. A `pageshow` alone does not imply visibility/focus. Initially establish
the static pose at the actual restored page position; load/pageshow/layout settlement
must invalidate earlier anchors rather than animate from scroll zero. Preserve
browser-managed scroll restoration. Do not use arbitrary elapsed-time delays.

Fit using layout width and a stable small-viewport height (`svh`, with a recorded
stable-height fallback), not continuously varying `visualViewport.height` or `dvh`.
Cache a geometry signature. Toolbar-only visual-area changes may update control
reachability, but do not reposition the spindle or change gain. True width/stable-
height/orientation changes suspend, refit the entire scene, preserve angle, recover
the foreground and rebase after resulting scroll changes. A scroll-range change
caused by layout/chrome is a rebase boundary, not earned travel.

Use `visualViewport.scale` with a small rounding tolerance around 1 to suspend
coupling during native pinch zoom; observe its resize/scroll notifications without
preventing default input or counter-scaling the scene. Pan remains native. On return
to ordinary scale, rebase after geometry settles. Missing viewport information must
fail conservatively rather than introduce gesture interception.

**Rationale:** lifecycle and held reasons overlap. One boolean resumes too early;
dynamic viewport recentering visibly drifts the spindle during Safari toolbar travel.
Native APIs provide signals but actual Safari behavior still needs physical testing.

**Alternatives considered:** resetting the angle on every resize breaks continuity;
tracking hidden elapsed time violates static suspension; gesture cancellation or
`user-scalable=no` violates native zoom; a resume timer cannot identify final layout.

Trace: FR-012–016, US3.1–4, SC-004–005.

## R7 — Latest-ready image choice

**Decision:** keep requested and displayed candidate IDs distinct. Each request has
a monotonically increasing ID and its own detached image. Use `decode()` readiness
with local error handling; where unavailable use load plus valid natural dimensions.
Only the current request may commit. Install into the existing rotating group at
its current pose, never a request-time angle. Selecting the already displayed photo
invalidates a pending other request immediately. Allow retry and either choice while
loading/error; do not disable the only way out of a slow request.

**Rationale:** A/B/A, failure and resolution during pickup are independent of motion.
A successful swap changes only the record node; it does not resume a frozen scene,
reset the common transform, alter fixture state or reparent a jacket. Keep the last
complete image while waiting, with reserved labelled feedback and a direct ready swap.
Bound any image cache to the two candidates and release superseded pending references.

**Alternatives considered:** modifying one live image's URL can blank it and muddle
request ownership; fetch/blob loading complicates local-file use; a prolonged
crossfade impairs direct photographic comparison.

Trace: FR-007–009/014/017, US1.4–5, SC-002.

## R8 — Study-only comparison and full-turn inspection

**Decision:** provide a compact fixed browsing-only chooser with two ≥44 × 44
labelled buttons, explicit selected/loading/error text, and retry. Reserve a
non-overlapping browse control area; retain existing collection alignment and slot
dimensions. Hide the entire chooser throughout pickup/hold/return, including its
hit targets. Decoration itself is pointer-transparent and hidden from accessibility
output. Native zoom remains enabled.

Provide an expandable, clearly labelled preparation-inspection lab for static
full-turn review with coarse/fine step buttons and angle readout. It uses the same
common transform, disables scroll coupling during inspection and rebases on exit.
It is initially off, hidden during handling, and is neither playback nor a required
browsing gesture. Both photos can be inspected at identical angles/positions.

**Rationale:** full-turn edge review must not depend on page length/gain, yet the
normal study must expose direct scrolling rather than a competing drag gesture.
Controls must fit short landscape screens without covering dates or essential actions.

**Alternatives considered:** a chooser only at the introduction prevents lower-
collection comparison; an unlabelled colour toggle fails state clarity; a precision
slider alone is insufficient for touch inspection.

Trace: FR-002/007–009/018, QR-001–003, SC-001–002/006.

## R9 — Verification proportional to behavior and phase

**Decision:** extend the existing CDP/Chromium pickup driver for input-driven scroll,
choice races/failures, transform/foreground continuity and lifecycle boundaries.
Use controllable image-readiness and animation-frame scheduling seams for races;
assert rendered outcomes, not a duplicate of the angle formula or a fixed artistic
gain. Keep static preparation review visual, with recipes and source-scale evidence.
Fresh run directories preserve existing evidence. Run inherited pickup regressions
and repository gates once for a completed runtime revision, rerunning affected
checks only for subsequent changes or unresolved failures.

**Rationale:** behavior changed by scroll anchors, reset integration and async selection
needs meaningful regression coverage. Crop/tone choices need matching visual evidence,
not implementation-mirroring unit tests. Real iPhone Safari and live owner review
remain independent acceptance gates; synthetic lifecycle events are supplementary.

**Alternatives considered:** screenshots alone do not establish reversal feel;
formula-only tests cannot catch stale DOM writes; adding another browser framework
duplicates the current driver. Formal performance budgets remain retired.

**Availability:** no Chromium/Chrome executable was found on this shell's PATH.
The driver accepts an existing browser through `CHROME_BIN`; availability must be
resolved before live-baseline or browser execution. Planning inspected the documented
baseline and source architecture; it did not perform a live browser review.

**Read-only research-agent findings:** `browse()` exits for an active jacket and
again for unchanged nearest sleeve; `completeReturn()` calls `locate()` before
reattaching the jacket and clearing `active`; `recover()` performs return settlement
before `viewport()` and scheduling. `resetSamples()` does not reset scroll or
schedule browsing when already in the collection. Existing recovery listens for
blur but not focus. Keep image-request ownership separate from pickup generations.
The existing driver has touch/geometry/animation-failure checks but needs new
focus, zoom, A/B race and background-pose scenarios. A pending image may commit
while held at the current frozen transform (FR-009/012 and overlapping-event scope);
the research suggestion to defer all held swaps is unnecessary and is not selected.

Trace: FR-001–018, QR-001–004, SC-001–007.

## References consulted

- Repository: [constitution](../../.specify/memory/constitution.md), [acceptance scope](../acceptance-scope.md),
  [pickup baseline](../../tools/record-pickup-study/README.md), [proportions evidence](../../tools/record-pickup-study/evidence/s03-proportions/README.md),
  [inherited interaction contract](../002-physical-record-opening/contracts/record-interaction.md)
  and the preserved source-plan observations below. Existing results remain historical.
- [Pillow ImageTransform](https://pillow.readthedocs.io/en/stable/reference/ImageTransform.html):
  inverse affine/projective mapping and available transform operations.
- [MDN image decode](https://developer.mozilla.org/en-US/docs/Web/API/HTMLImageElement/decode):
  detached readiness, request/decode failures and safe insertion.
- [MDN scrollY](https://developer.mozilla.org/en-US/docs/Web/API/Window/scrollY):
  fractional position and Safari overscroll beyond the usable range.
- [MDN VisualViewport](https://developer.mozilla.org/en-US/docs/Web/API/VisualViewport)
  and [viewport units](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/length):
  visual/layout distinction, native zoom scale and stable small-viewport units.
- [MDN pageshow](https://developer.mozilla.org/en-US/docs/Web/API/Window/pageshow_event):
  load/restoration ordering and why pageshow is not equivalent to visible focus.

Public API documentation was fetched on 2026-11-28. It informs implementation;
it does not establish installed phone versions or execution results.

## Preserved source-plan observations

The following source inventory and preparation/tuning brief preserve the committed
planning inputs. They describe historical inspection and proposals, not fresh image
measurements. R1–R9 above resolve the technical approach; the plan owns phase
dependencies, and the quickstart owns current validation commands/scenarios.

### Source authority and selected baseline

Scope is only `/tools/record-pickup-study/`. The specification, inherited feature
002 interaction contract/S03 brief, constitution and current acceptance scope are
authoritative. The external personal source plan is not needed to resume work.

Owner-selected: photographic macro vinyl; stationary body/parked arm/controls;
native-scroll-driven record and dotted rim; immediate actual-travel reversal;
preferred Photo 1 with exterior removal and measured correction; mandatory moving-
rim red/blue cleanup; original quality first; retained Photo 2; sequential delivery
on `main`. Final prepared appearance, exact source/crop/gain and fidelity tradeoffs
remain owner-review choices. No audio, autonomous spin or production scope is added.

Preserve ten reference jackets dated 05–14, initially unwrapped, with alternating
fixtures under **Try gift wrapping**; local Barlow Condensed and cream/charcoal/red
styling; square near-divider covers and staggered tabs. Historical slot pitch/lift
were 184px/12px, not new acceptance thresholds. Direct pickup, one mounted jacket,
source gap, stable neighbors, veil/outside-tap arbitration, current-slot recovery,
C6–C8 unwrap/fold/reading/panel travel/swipe/offsets and interruptions remain.

C6 and C7 design are owner-accepted; C7 phone approval is owner-attributed with
detailed measurements unsupplied. C8 swipe design is accepted, its phone checks
pending. S03 review and 002 T020/T021 remain pending. None approves this revision.

### Source inventory and historical calibration

| Source                 | Historical dimensions / bytes | Preparation context                                                                                                                                    |
| ---------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `record_1.jpg`         | 3000 × 2318; 742,281 bytes    | Worn dark vinyl, track bands, uneven lighting, red printed label; white exterior/tabletop and bottom stand overlapping edge; disc roughly 2200px wide. |
| `record_2.png`         | 1000 × 1000; 393,418 bytes    | Glossy vinyl, diagonal silver reflections, opaque white label; disc roughly 950px wide and transparent exterior.                                       |
| `at-lp120xusb_04.webp` | 2000 × 2000; 1,028,988 bytes  | Dark mat, dotted platter, parked arm/controls, transparent exterior and baked-in red/blue rim light; not a third record candidate.                     |

Provenance/licence is unsupplied; identify owner-supplied sources without invented
credits. Preserve root originals; local copies/derivatives and mappings belong in
the pickup study's assets and asset README. Dimensions/bytes alone prove neither
sharpness nor a performance issue. Only byte lengths were rechecked during planning.

Historical alpha inspection:

- Photo 2: indexed 8-bit PNG, palette transparency; 291,477 transparent and 708,523
  opaque pixels, no partial alpha; bounds `x=25…974`, `y=26…973`. Corners transparent,
  sampled white label/spindle opaque. Do not globally remove white.
- Player: 1,708,320 transparent, 2,283,658 opaque, 8,022 partial-alpha pixels; bounds
  `x=143…1854`, `y=278…1658`, transparent corners. Enlarging its square canvas cannot
  fill the viewport outside its silhouette; keep a dark fallback.

| Source  | Estimated spindle (not fitted) | Other historical estimates                                                               |
| ------- | ------------------------------ | ---------------------------------------------------------------------------------------- |
| Player  | `(818, 982)`                   | Outer platter radius 640–645px; mat/inner rim 575–580px. Pivot is left of canvas centre. |
| Photo 1 | `(1500, 1160)`                 | Slight noncircular/off-axis appearance; verify edge, concentric bands and label.         |
| Photo 2 | `(499, 501)`                   | Verify spindle and boundary separately from canvas centre.                               |

Both labels were estimated near one third of disc radius. Centring does not correct
perspective; player circularity and all cut boundaries need measurement.

### Retained preparation brief

Prepare Photo 1 first. Measure spindle, outer edge and several groove/label rings;
distinguish offset, affine ellipse, projective perspective and local irregularity.
Record fitted residuals. One photograph cannot uniquely recover camera pose or
missing texture. Compare the least complex adequate correction, then remove exterior/
tabletop/stand with restrained source repair. If repair repeats visibly, compare a
conservative trim and its lost grooves/label ratio. Roughly 90% aperture was a fallback
proposal, never the default. Preserve wear/label/grooves; do not invent unrelated detail.

Export a named transparent high-quality derivative with measured points, parameters,
crop/repair masks, interpolation and export recipe; avoid repeated resampling.
Inspect a full turn against a fixed reference for wobble, fringes, stand remnants,
stretched lettering and repeated repairs. Correction precedes plane rotation;
rotating an uncorrected ellipse before a fixed stretch is not rectification.

Next prepare the neutral rim. Remove red/blue chroma and conspicuous luminance
hotspots, preserving metal/dot detail and spacing. Candidate source-local colour/
tone/donor repairs must avoid obvious clones. Exclude stationary chassis, lamps,
controls, parked arm and fixed well/shadow boundaries. Their indicators stay fixed.
No recreation of coloured spill is required; no technique physically relights all
photographic reflections. Record repaired sectors and inspect a full turn.

Mount both records with common mat/spindle and uniform scale after correction.
Document deeper trims and resulting label-to-disc changes; a common fractional
aperture may be compared only if useful. Never resize labels/thicken the rim
independently. Cover mat logo and resolve duplicate spindle visibility.

### Retained composition and tuning proposals

Proposed construction, now selected structurally in R3: dark fallback, full fixed
player, aligned neutral rim/mat and mounted record in one rotating plane, necessary
fixed hardware patches, restrained fixed text backing, then foreground sleeves/veil.
Cover the stationary coloured rim at all angles; broad alpha blending can reveal
ghost dots/logo. Fit actual boundaries instead of concealing mismatch with blur.
Use one source-to-viewport transform, not independent `cover`, mirroring or tiling.
Keep the full player source for flexible framing without requiring the whole player
on the phone. No additional decorative scene tilt is selected.

| Topic                 | Historical starting proposal                                 | Qualification                                                             |
| --------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------- |
| Spindle               | 100–108% viewport width, 45–55% stable height                | Near/beyond right edge; crop unapproved.                                  |
| Portrait illustration | 375 × 667, pivot `(390, 333.5)`, radius 384px, left edge 6px | Mat about 344px radius and rim 40px; analytical, not rendered.            |
| Label exposure        | About 100px intrusion, 110px with illustrative 90% aperture  | Occlusion varies; not a guaranteed restrained glimpse.                    |
| Photo 2 sampling      | About 1.5–1.6× enlargement at 2×                             | Judge actual fidelity, not dimensions alone.                              |
| Exposed gutters       | About 18px/side portrait and 95.5px landscape                | Cover-to-divider 14–15px clearance is opaque stock, not a vinyl window.   |
| Later gutter fallback | Portrait 28px left / 8px right from total 36px               | Requires owner agreement; preserve square sleeve size and review shadows. |
| Scroll gain           | 20°/184px slot; explore 15–25°, about 0.109°/px              | Artistic starting point, not fixed acceptance value.                      |

Put dotted rim cues in the actual exposed left gutter behind lower sleeves. Spaces
near tabs may be preceding opaque sleeves; the Photo 2 right gutter near spindle
height may be plain white label. Avoid dark wash hiding the only motion cue.
Concentric grooves alone cannot show rotation; asymmetric wear/print/reflections
and dots can. Dot aliasing may look static/reversed during a fast flick; inspect
slow reversals too. A fixed wash cannot relight rotating baked reflections and an
orientation offset cannot hold one highlight in one gutter. Do not add a synthetic
moving highlight. Compare Photo 2 spotlight-like reflections with Photo 1 subtlety.

Superseded disc-only proposals: farthest-corner cover sizing, 145%-width pivot,
180/245px label intrusions and 20° portrait versus 11–15° landscape gains. These
are historical, not defaults. Compose first, then tune gain; orientation-specific
gain may equalize visible speed but must be shared across photos and toolbar-stable.

### Retained integration and verification considerations

The source plan identified `.listening-room`, `study.css`, `study.js` functions
`viewport`, `browse`/`scheduleBrowse`, `pickup`, `completeReturn`/`locate`, `resetSamples`
and `recover`. Research verified those boundaries. Preserve foreground markup and
material controller; no saved decoration state. Future assets/evidence/current-review
updates belong beside the study, with historical café credits and captures retained.

R5–R7 adopt its anchor mapping, pickup flush/freeze, final-position return rebase,
reduced/lifecycle/zoom continuity and latest-ready current-pose swaps. No extra
easing, touch-delta integration, stale-frame motion or prolonged crossfade is selected.
The plan retains delivery order 0 planning/tasks → 1 calibration/preparation →
2 static A/B → 3 scroll/continuity → 4 owner/device verification → 5 feedback tuning,
each with dependencies and exit evidence. Standard tasks and linked study evidence
track completion; no custom per-session continuation document is required.

The existing driver defaults to historical `evidence/s03-proportions`; use a fresh
`STUDY_OUTPUT` and existing `CHROME_BIN`. Historical 123 browser checks and 329 tests
in 14 files are not fresh macro evidence. Preserve inherited regressions and add
input-driven motion, delayed/failed choice, geometry recovery and overlapping
lifecycle cases, without tests that merely restate a formula or lock artistic gain.

Capture both photos at matching target orientations/2×, introduction, middle/lower
collection, final sleeve/footer, held cover, inside reading, reduced-motion still
and multiple rim/chassis angles. Identify source revision, crop, orientation, page
position and common pose. Inspect upscaling/sharpness, groove/dot aliasing, moving
reflections, fringes, white flashes, logo/spindle holes, contrast and console findings.
Source-scale Photo 1/rim comparisons accompany full-turn evidence. Reduced-height
375 × 540 / 667 × 280 proxies and tall/wide spot checks are supplementary, not
measured phone viewports or additional mandatory devices.

Normal-speed owner review: start Photo 1 then Photo 2; short down/up movements;
flick/stop; lower dates 11–14; pickup/unwrap/read/outside return; landscape/controls/
orientation/actual background-resume; reduced-motion comparison; repeat matching
bright/dark poses. Record all seven QR-003 qualities and source choice/adjustments.
Stills cannot establish feel. Actual phone versions/viewports/zoom and outcomes
remain required; pending review is not a passed gate. The quickstart now provides
the executable V1–V8 sequence and plan/tasks hold phase completion.
