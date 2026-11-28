# Research: Photographic turntable background

**Date:** 2026-11-28. **Status:** source-plan observations and candidate approaches
for `/speckit.plan`; technical decisions and implementation remain pending.

These notes preserve the technical preparation context from the external
`2026-11-28-record-pickup-macro-vinyl.md` planning document. The
[specification](spec.md) defines selected outcomes. Measurements below are attributed
to that historical planning inspection; techniques and numeric examples remain
proposals until measured and reviewed. Subsequent planning should resolve them
here and reference the resulting decisions from the plan and tasks.

## 1. Source authority

Scope is only `/tools/record-pickup-study/`. Read repository `AGENTS.md` and
`readme.md`, the [pickup study](../../tools/record-pickup-study/README.md),
[material-study baseline](../../tools/record-material-study/README.md), and
[proportions evidence](../../tools/record-pickup-study/evidence/s03-proportions/README.md).
Inherited [002 requirements](../002-physical-record-opening/spec.md),
[interaction contract](../002-physical-record-opening/contracts/record-interaction.md),
[study follow-ups](../002-physical-record-opening/design/study-follow-ups.md),
[constitution 3.0.0](../../.specify/memory/constitution.md) and
[acceptance scope](../acceptance-scope.md) remain authoritative. The macro-player
direction replaces this study's record-shop backdrop proposal only.

## 2. Selected outcomes and inherited scene

### Owner-selected on 2026-11-28

- Oversized **photographic** vinyl rather than authored procedural vinyl.
- A supplied player provides context beyond the record edge. Player body, parked
  tonearm, controls and surrounding hardware stay fixed; dotted platter rim and
  mounted record rotate together about the spindle from native page scrolling.
- Short actual scroll reversals turn the shared moving surfaces immediately;
  there is no independent spinning, coasting or scratch audio.
- **Photo 1 is preferred:** remove stand/exterior and assess/correct photographed
  geometry as needed. Measurement, not an assumed 3D reconstruction, determines work.
- Remove **blue/red baked-in illumination** from the moving rim. Removal is settled;
  the technique and any remaining fidelity tradeoff require preparation review.
- Preserve untouched originals and original-quality review material. Retain Photo 2
  as a live in-place comparison until the owner explicitly retires it. Final
  prepared-result acceptance and A/B selection are pending.
- Work sequentially in resumable phases on `main`, using the standard plan and
  tasks to track dependencies and completion. Parallel execution is unnecessary.
  Specification is not implementation authorization.

### Proposed or open

The full stationary source plus an aligned rotating cutout, exact masks/foreground
patches, Photo 1 correction/repair method, responsive framing, label exposure,
source orientation, tonal wash, gain and any later gutter redistribution remain
proposals. Retain the full player source for flexible framing; this does not require
showing the whole player on the phone or add another-device acceptance matrix.
Original quality precedes optimization. Review loading/scroll costs after a working
visual result; no compression campaign or formal timing/performance budget is required.

### Baseline to preserve

The current S03.1 has ten reference albums dated 05–14 December, unwrapped initially;
**Try gift wrapping** enables alternating fixtures. Bold staggered date tabs,
square covers, local Barlow Condensed type and cream/charcoal/muted-red colours sit
over a blurred `record-cafe.jpg`. Native page scrolling uses a historically observed
184px slot pitch and 12px automatic lift. These are baseline values, not new gates.

Preserve direct sleeve-tap pickup, one mounted jacket, measured source gap and stable
neighbors, the light veil, outside-tap arbitration, gathering/current-slot return
and geometry recovery. Keep shared C6–C8 unwrap/fold/handling, left-first reading,
labelled panel travel, optional swipe, per-panel offsets, long text, immediate
settling and interruptions. Comparison changes must not alter wrapping/collection
state. No production listening, permission or saved-progress behavior is added.

**Approval attribution:** C6 material/reading/unwrap/fold/handling is owner-accepted
(2026-11-27). C7 panel travel and its phone verification are owner-approved, with
exact device measurements unsupplied. C8 swipe design is accepted (2026-11-28), its
physical Safari checks pending. S03 design/phone review and 002 T020/T021 remain
pending. None of those results establishes macro-background approval.

## 3. Sources and calibration observations

These are **historical observations from the source plan**, not measurements or
image inspection newly performed by this specification session. Recheck originals
and measure boundaries before using estimated centres/radii as calibration.

| Role               | Original path, relative to repository root | Historical size              | Preparation context                                                                                                                                                    |
| ------------------ | ------------------------------------------ | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Preferred Photo 1  | `record_1.jpg`                             | 3000 × 2318; 742,281 bytes   | Worn dark vinyl, track bands, uneven light, red printed label. White surroundings/tabletop and bottom stand overlapping the rim. Disc roughly 2200 source pixels wide. |
| Comparison Photo 2 | `record_2.png`                             | 1000 × 1000; 393,418 bytes   | Glossy vinyl, strong diagonal silver reflections, opaque white label. Disc roughly 950 source pixels wide; transparent exterior.                                       |
| Shared player      | `at-lp120xusb_04.webp`                     | 2000 × 2000; 1,028,988 bytes | Dark padded mat, dotted metal platter, parked arm, controls; transparent exterior and red/blue light baked into the rim. Not a third record candidate.                 |

Identify sources as **owner-supplied**; provenance/licence has not been supplied.
Do not invent credits. Dimensions/bytes establish neither final sharpness nor a
performance problem. Keep root originals intact; later clearly named local copies
or derivatives belong under `tools/record-pickup-study/assets/`, with their mapping
and preparation history in its `README.md`.

### Historical transparency inspection

- **Photo 2:** indexed 8-bit PNG with palette transparency; 291,477 transparent and
  708,523 opaque pixels, no partial alpha. Nontransparent bounds `x=25…974`,
  `y=26…973`; all corners transparent. Sampled label/spindle white is opaque.
  Preserve alpha; global removal of white would destroy the label. Inspect hard
  edges/white fringes against the mat rather than trusting the image viewer's background.
- **Player:** 1,708,320 transparent, 2,283,658 opaque and 8,022 partial-alpha pixels;
  bounds `x=143…1854`, `y=278…1658`, corners transparent. A dark fallback is needed
  outside the silhouette: enlarging the square canvas alone cannot guarantee coverage.

### Visual estimates, not fitted geometry

| Source  | Estimated spindle | Other estimates                                                                                      |
| ------- | ----------------- | ---------------------------------------------------------------------------------------------------- |
| Player  | `(818, 982)`      | Outer platter radius 640–645; mat/inner rim 575–580 source pixels. Spindle is left of canvas centre. |
| Photo 1 | `(1500, 1160)`    | Slight noncircular/off-axis appearance; verify edge, concentric bands and label.                     |
| Photo 2 | `(499, 501)`      | Verify actual spindle and outer edge separately from canvas centre.                                  |

Both labels were estimated near one third of their disc radius. Centring on the
spindle fixes canvas alignment, not perspective. Player circularity, cut boundary
and small centre discrepancies also need calibration before claiming stable rotation.

## 4. Preparation brief for technical planning

### Phase 1A — preferred Photo 1 first

1. Measure outer edge, several groove/label boundaries and actual spindle at source
   resolution. Distinguish simple offset, affine ellipse, projective perspective
   and local lens/edge irregularity. Record fitted geometry and residual error.
2. Compare the least complex adequate affine/projective rectification; camera-plane
   or 3D-derived correction is allowed when justified. A single image cannot
   uniquely recover camera pose or missing surface texture. Do not claim otherwise.
3. Remove exterior/tabletop/stand. Prefer a clean near-full silhouette using
   restrained source-based repair if needed. If repair is conspicuous, compare a
   conservative trim and document lost grooves and label-to-visible-disc changes.
   The old roughly 90% aperture is a **fallback proposal**, not the selected default.
   Preserve photographic character; do not invent unrelated label/groove detail.
4. Produce a named transparent high-quality derivative, source-scale before/after
   previews and a reproducible recipe: source path, revision, measured points,
   correction parameters, crop, repaired areas, interpolation/resampling and export
   settings. Preserve sufficient resolution; combine geometric operations before a
   final resample where practical rather than repeatedly degrading the source.
5. Inspect a full revolution against a fixed reference: stable circular edge/spindle,
   no stand remnants, white fringe, stretched lettering, repeated repair texture or
   orbital wobble. Do not conceal a defect with motion, darkness or excessive crop.

A prepared rectified raster is the proposed simpler study input; exact technique
remains open. If runtime projective correction is chosen, correction is inside the
record layer, then common platter-plane rotation, then shared scene placement.
Rotating an uncorrected ellipse and applying a fixed screen-space stretch afterward
does not rectify the rotating object. No additional shared scene tilt is selected.

### Phase 1B — neutral moving rim

Prepare a separate neutral-lit moving-rim derivative while keeping the original
player. Remove blue/red colour **and inspect luminance**: desaturation alone may
leave conspicuous travelling hotspots. Local colour/tone repair and nearby
same-radius source texture are candidate methods; avoid repeated clones or softened
dots. Preserve dot spacing, edge sharpness, metallic detail and tonal continuity.

Document source, measured boundary, repair regions, parameters/export recipe and
before/after evidence. Inspect every sector through a full turn. Exclude stationary
chassis, lamp housings, controls, parked arm and platter-well/shadow boundary. Their
indicator lights remain stationary. Recreating coloured spill is not required;
any later fixed spill layer is separately reviewed. This cleanup does not separate
all photographic reflections or physically relight the metal.

### Fitting and quality safeguards

Mount prepared Photo 1 and original-quality Photo 2 on the same mat/spindle with
uniform placement scaling after correction. Match apparent full-disc size if
Photo 1's edge is recovered. Document a deeper trim and its scale consequences;
compare a common fractional aperture only if useful. Preserve real label
proportions and the player's mat/rim ratio; do not resize labels or thicken the rim
independently. Cover the mat logo; inspect a revealed spindle for duplication.

## 5. Static composition and tuning proposals

**Proposed back-to-front construction:** dark fallback → full fixed player → aligned
neutral-rim/mat cutout → mounted record in the same rotating group → only necessary
fixed original-source foreground hardware patches → restrained fixed text backing
→ existing sleeves and held veil. Keep the player base outside the rotating group.
The record can have a documented photographic orientation offset while sharing
exactly the rim's scroll displacement.

The rotating cutout must cover the stationary original platter inside its boundary
at every angle. Broad translucent blending can expose doubled dots, fixed mat logo
or coloured rim leakage. Fit at the real moving edge and inspect a full turn;
calibrate perspective/masks instead of hiding wobble in blur. Do not distort the
stationary player to compensate for a mismatched moving layer. Foreground arm,
lamp or spindle-cap patches are only needed if genuinely overlapping visible parts.

Use one source-to-viewport placement for base, rim, record and patches, preserving
orientation and uniform proportions. Retaining the full 2000px source is proposed
for other aspect ratios; avoid independent `cover` fits, tiling, mirroring or
stretching. A large cropped phone scene is proposed, not a complete-player overview.
Keep material geometry stable during toolbar movement; refit on true orientation
change with angle-preserving continuity.

### Numeric examples — all provisional

| Topic                     | Planning starting point                                                | Qualification                                                                                                 |
| ------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Spindle placement         | 100–108% viewport width; 45–55% stable viewport height                 | Near/beyond right edge, mainly left disc surface visible. Not an approved crop.                               |
| Portrait illustration     | At 375 × 667: pivot `(390, 333.5)`, outer radius 384px; left edge 6px  | Approximate mat radius 344px and rim width 40px. Analytical example, never rendered in the source plan.       |
| Label exposure            | Approximately 100px intrusion, or 110px with illustrative 90% aperture | Sleeve occlusion changes visibility; not a guaranteed “restrained glimpse”.                                   |
| Photo 2 sampling          | Approximately 1.5–1.6× source enlargement at 2× in that example        | Review actual fidelity; dimensions alone do not disqualify it.                                                |
| Current exposed gutters   | About 18px each side portrait; 95.5px landscape                        | Historical layout observations. 14–15px cover-to-divider clearance is opaque stock, not a vinyl window.       |
| Later visibility fallback | Redistribute portrait total 36px to about 28px left / 8px right        | Owner agreement required before changing centered collection; preserve square sleeve size and review shadows. |
| Scroll gain               | 20° per historical 184px slot; explore 15–25°                          | About 0.109°/px; artistic starting point, not a threshold or locked test value.                               |

Put useful dotted rim detail in the exposed left gutter behind lower sleeves;
spaces near tabs may actually be the preceding opaque sleeve. Photo 2's right
gutter near spindle height can be blank white label. Avoid a vignette that hides
the only cues. Begin with current collection geometry and minimal/common tonal
treatment; use localized fixed text backing if needed for contrast.

Perfect concentric rings do not reveal rotation; asymmetric wear/printing/reflection
and rim dots do. Dot rows may alias or appear reversed on a fast flick, so also
judge slow short reversals. Both photos' baked-in lighting rotates. A fixed wash
cannot relight them, and initial orientation cannot keep a highlight in one gutter
through the journey. Do not add a synthetic moving highlight. Review bright/dark
phases and whether Photo 2 feels like rotating spotlights versus Photo 1's subtler cues.

**Superseded exploration:** sizing a disc to cover the farthest viewport corner,
a 145%-width pivot, earlier 180/245px label intrusions, and 20° portrait / 11–15°
landscape gain estimates belonged to the old disc-only framing. They are historical,
not selected defaults. Choose composition before calibrating gain; orientation-specific
values may help equalize visible surface speed. Both photos share each orientation's
gain; toolbar movement must not continually recalibrate it.

## 6. Runtime preparation notes for subsequent planning

### Proposed local implementation map

Re-read actual files before editing; historical line numbers are intentionally not
treated as anchors. The direct-file study is dependency-free ordinary HTML/CSS/JS.

- `tools/record-pickup-study/index.html`: expand `.listening-room` into minimal
  decorative layers, add the labelled Photo 1/2 chooser and states, adjust lab asset
  wording. Keep album template, foreground hierarchy and held controls.
- `tools/record-pickup-study/study.css`: replace current photo/blur, separate
  registered placement from rotation and source calibration, check stacking against
  veil/background, add static reduced-motion and chooser styling. Keep existing
  slot geometry/veil opacity initially. Decoration takes no pointer input and is
  hidden from accessibility output; decorative images use empty alternative text.
- `tools/record-pickup-study/study.js`: existing `box = document.scrollingElement`,
  `reduced`, `active`, `phase`, `viewport()`, `browse()` / `scheduleBrowse()`,
  `pickup()`, `completeReturn()` / `locate()`, `resetSamples()` and `recover()` are
  likely integration points. Verify current definitions rather than assuming them.
  Use a small local angle/anchor/suspension owner with explicit update/freeze/rebase.
  No persistence is needed for decorative state or photo selection.
- Future asset notes: `tools/record-pickup-study/assets/README.md`; record exact
  originals/derivatives, recipes and source-specific preparation. Keep old café
  photo/credits and all prior captures as history while retiring active café use.
- Future current-review updates: pickup README, new evidence README, material-study
  README and top-level README. These are subsequent implementation outputs,
  not edits in this specification session. Shared material runtime edits are not
  anticipated; any necessary change must justify and verify inherited behavior.

### Scroll mapping and ownership

Proposed mapping: `angle = anchorAngle + (clampedScrollY - anchorScrollY) * gain`.
Clamp to the actual document range; use native scroll position, not wheel/touch
delta. For the proposed right-side spindle, positive document travel is clockwise.
Use the latest position at the next eligible render; no added smoothing, inertia,
spring, deadband or idle loop. Touchdown does not override still-forward momentum.

Use existing frame scheduling where practical. If integrated into `browse()`, write
rotation **before** its `nearest === lifted` early return so movement between slots
is visible. Observe document scroll passively; held/inside scroll is distinct.
Recheck eligibility when a queued frame runs, so pre-pickup or pre-suspension work
cannot move a frozen background. Preserve existing route-settling order.

| Boundary                                          | Required continuity / planning reminder                                                                                                      |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Pickup commits                                    | Apply latest eligible browse position, then freeze both moving surfaces.                                                                     |
| Pickup → holds → unwrap/fold/read → gather/return | Remain frozen, including inner/held scroll.                                                                                                  |
| `completeReturn()` after `locate()`/recovery      | Anchor frozen angle to final document position; next browse continues there.                                                                 |
| Wrapping controls                                 | Preserve angle and page position.                                                                                                            |
| Reduced motion at load                            | Still, complete composition.                                                                                                                 |
| Reduced motion enabled/disabled                   | Cancel pending work and freeze; on disable rebase without replay.                                                                            |
| Hidden/pagehide/blur                              | Cancel pending decorative work, retain displayed angle.                                                                                      |
| Visibility/focus/pageshow resumes                 | Rebase after foreground recovery. Existing blur handling needs a matching focus resume path.                                                 |
| Toolbar/visual viewport change                    | Keep angular continuity and stable material crop.                                                                                            |
| True resize/orientation                           | Refit all layers together, preserve angle, then rebase after layout/scroll changes.                                                          |
| Pinch zoom/pan                                    | Respect native behavior; suspend coupling while zoomed and rebase afterward. Use actual visual viewport scale with small rounding tolerance. |
| Restored scroll at load                           | Initialize from actual restored position; page/load ordering must not animate catch-up.                                                      |
| Missing decoration                                | Dark fallback; local failure must not interrupt pickup controller.                                                                           |

### Comparison controller

Show ≥44 × 44 controls labelled **Photo 1 — red label** and **Photo 2 — white label**
in a compact browsing-only position that avoids tabs/actions. Hide during handling.
Keep stable control space for selected/loading/error feedback. Initially share gain,
spindle, mounted size and minimal tonal treatment, documenting each source's measured
pivot, crop, initial orientation and later treatment differences.

Load/decode before replacing the record; retain current image/base meanwhile.
Only the latest request owns the swap. A/B/A and delayed/failed requests must not
install stale images. Swap at the **current** common angle, not the request-time
angle; preserve a suspended state if holding or reduced-motion. Player/rim remain
mounted and unreset, and scroll, lift and wrapping state stay unchanged. Make the
ready swap direct, not a long crossfade; provide retry/other choice on failure.

## 7. Sequential phases, dependencies and completion evidence

Carry these delivery phases into the plan and tasks. Their numbering describes
delivery sequence, not Spec Kit's internal research/design stages. Task completion
and linked study evidence identify remaining work; unavailable owner/device checks
stay pending. Reuse completed outputs rather than regenerating them without a reason.

### Phase 0 — Specify and plan

Outputs: specification, quality checklist, research, implementation plan and
phase-scoped tasks. Exit: planning maps preparation techniques, state/failure
checks and constitution requirements to tasks. No image/runtime work in this phase.

### Phase 1 — Calibrate and prepare

Depends on completed Phase 0 and explicit implementation authorization. Prepare
Photo 1 first, then the neutral rim. Outputs: high-quality assets, measurements,
recipes, fitted parameters and source-scale before/after previews. Exit: full-turn
evidence shows a clean centred disc and neutral sharp rim; fidelity issues are explicit.

### Phase 2 — Static scene and live A/B

Depends on Phase 1 assets. Review the current live baseline first. Outputs:
registered fixed player/moving rim/records, chooser/fallback, phone crops and
manual-angle evidence. Exit: covered mat, no stand/glow/ghost edges, readable heading,
useful lower-gutter exposure and in-place usable choice in both orientations.

### Phase 3 — Scroll and continuity

Depends on the aligned Phase 2 scene. Outputs: native scroll coupling, shared
displacement, freeze/rebase, lifecycle/zoom/reduced-motion integration and current-pose
async swaps. Exit: input-driven reversals/stops, fixed chassis, registered layers,
interrupted holding/return and switching checks pass.

### Phase 4 — Verify and review

Depends on Phase 3. Outputs: fresh regressions/gates, matching A/B captures,
normal-speed owner review and physical-phone results when available. Separate
technical verification, seven-quality visual feedback, final image choice and phone
outcomes. Missing review remains pending rather than implying completed acceptance.

### Phase 5 — Feedback-led tuning

Depends on Phase 4 visual feedback. Outputs: attributable source/crop/gain/fidelity
revisions and optional observed-cost investigation/derivative comparison. Exit:
affected checks repeated, accepted tuning recorded, remaining device gates explicit.
No mandatory optimization campaign.

**Phase 0 planning instruction:** create a dependency-ordered plan/tasks, not parallel
work streams. Carry measurements and candidate preparation methods into technical
research/design as proposals. Separate source calibration/preparation from scene
assembly and motion so each session has a verifiable restart point. No image or
runtime change follows automatically from `/speckit.plan` or `/speckit.tasks`.

## 8. Verification and owner review to carry into planning

### Open and tooling

Open `tools/record-pickup-study/index.html` directly, keeping sibling material-study
files available, or use `/tools/record-pickup-study/` on the owner's existing server.
If a server is needed, ask the owner to run `vp dev` visibly. Do not start/stop their
server. Separate browser inspection is supplementary, not access to the owner's
tab. No Penpot connection, private MCP data, uploads or archive synchronization is
part of this workflow. No browser/server availability was established in this session.

Use nvm and the existing standalone `vp`; select the current `.nvmrc` pin in every
new shell before project commands. At specification time it is **24.22.3**:

```bash
export NVM_DIR="$HOME/.nvm"
. "$NVM_DIR/nvm.sh"
nvm use "$(cat .nvmrc)" || exit 1
node --version
test "$(node --version)" = "v$(cat .nvmrc)" || exit 1
```

If a clean dependency install is needed, use `vp pm ci` and the existing npm lockfile.
No install is required just to read or specify this feature.

### Meaningful automated/supplementary checks

The existing `tools/record-pickup-study/verify-pickup.mjs` uses an existing Chromium
binary, Node built-ins and a separate temporary profile against local HTML. It
supports `CHROME_BIN` and `STUDY_OUTPUT`. Its historical default writes
`evidence/s03-proportions`; **override output** to preserve that evidence.
Suggested provisional destination: `/tmp/opencode/record-pickup-macro-vinyl-review`;
final candidate: `tools/record-pickup-study/evidence/s03-macro-vinyl/`. Check for
existing outputs and use a fresh revision directory. Distinguish Photo 1/Photo 2
captures and label the report's actual revision/source truthfully.

After Node selection and locating an existing browser, a later invocation may use:

```bash
STUDY_OUTPUT=/tmp/opencode/record-pickup-macro-vinyl-review \
  node tools/record-pickup-study/verify-pickup.mjs
```

Preserve the inherited full pickup/reading/return regression once, then add both-photo
visual/choice checks and targeted changed-behavior cases. Use input-driven scrolling
for coupling checks; deterministic positioning may arrange fixtures. Assert visible
behavior rather than restating the angle formula or pinning an artistic 20° gain.
No separate unit suite is needed for reversible crop/tonal choices.

| Coverage                                                               | Feature 003 trace                   | Evidence expected                                                                           |
| ---------------------------------------------------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------- |
| Local/static scene, Photo 1 cleanup, rim, source fidelity              | FR-001–006; US1.1–3; SC-001         | Source recipes/previews, full-turn edges, both orientations and meaningful exposed material |
| Choice, preserved state, delayed/failing/latest selection              | FR-007–009; US1.4–5; SC-002         | In-place A/B at scrolled positions, A/B/A races, fallback/retry, reduced-motion choice      |
| Input travel, reverse/same-position, flick/stop/bounds, fixed hardware | FR-010–011 plus FR-003; US2; SC-003 | Shared record/rim motion, no autonomous movement or chassis rotation                        |
| Freeze and final-position return including geometry lab                | FR-012–013; US3.1–2; SC-004         | Inner/held scroll leaves angle unchanged; relocation causes no catch-up                     |
| Reduced motion, hidden/focus, restoration, rotation, zoom              | FR-014–016; US3.3–4; SC-004         | Queued work cannot break suspension; matched resume after layout recovery                   |
| Decoration failure and inherited handling/reading                      | FR-017–018; US3.5; SC-004–005       | One usable jacket, square covers, touch arbitration, long text, recovery                    |
| Owner/device evidence and sequential delivery                          | QR-001–004; SC-005–007              | Actual environment/outcomes, explicit pending gates, decisions and task completion          |

After runtime implementation, run README gates on the pinned toolchain:
`vp fmt --check`, `vp check`, `vp test run`, `vp build`, plus `git diff --check` and
changed documentation links. Shared material edits, if justified, also need relevant
`tools/record-material-study/verify-panel-travel.mjs` regressions with fresh
`STUDY_OUTPUT`. Do not report the historical **123 browser checks**, **329 tests /
14 files**, or zero baseline warnings as newly run macro evidence.

### Visual/phone evidence

Use matching **375 × 667 / 667 × 375 at 2×** views for both photos: introduction,
mid/lower collection, final sleeve/footer, held cover, inside reading, static reduced
motion and several rim/chassis boundary angles including repaired sectors. Identify
source/derivative revision, crop, source orientation and shared scroll position.
Inspect sharpness/upscaling, groove/dot aliasing, moving reflections, source fringes,
white flashes, mat/logo holes, clipping, text contrast and console warnings/errors.
Include source-scale Photo 1 geometry/edge before/after and neutral-rim comparisons.

A normal-speed recording is useful when tooling permits; otherwise describe an
actual live motion review. Stills cannot prove reversal feel or shimmer. Reduced-height
375 × 540 / 667 × 280 proxies and unusual tall/wide spot checks may supplement
framing review; they are neither measured phone viewports nor an expanded device gate.

Required phone: **iPhone SE 2nd generation A2275, iOS 27.2.1, bundled Safari 27.2
release line**. Record installed OS/build and identifiable Safari/WebKit version,
actual layout/visual viewports, density, display/page zoom and visible controls.
Check touch, ≥44 × 44 labelled targets, long text, orientations, controls, pinch,
reduced motion, real background/resume and console findings. Chromium does not
replace that evidence. No formal benchmark, Lighthouse/trace or calibrated timing gate.

### Normal-speed owner sequence

1. Start at the introduction with **Photo 1 — red label**, then switch to Photo 2.
   Judge recognizable vinyl, label prominence, heading readability and photographic quality.
2. Make two or three short down/up movements. Judge hand-coupled reversal, fixed
   chassis, shared rim/record motion, neutral dots and Photo 1 edge stability.
3. Scroll several sleeves, flick and let native momentum settle; there is no independent spin.
4. Pause near dates 11–14; verify movement remains visible in the actual outer gutters.
5. Pick up, unwrap if applicable, open, scroll both insides and tap outside to return.
   The background freezes through handling and continues without catch-up afterward.
6. Repeat landscape, visible Safari controls, orientation and actual background/resume.
7. Enable reduced motion and compare usable still compositions.
8. Repeat identical positions and bright/dark phases for both photos, switching in
   place. Record the seven QR-003 judgments, final choice or requested adjustments.
   Discuss observed loading/scroll costs after the photographic result is reviewed.

Later evidence READMEs should separate fresh automated results, owner feedback,
final-photo decision, actual phone checks and still-pending gates. Record source
variants/calibration, methods, outcomes/counts/console findings and new evidence
paths. Preserve prior evidence and update current-review links only when that revision exists.
