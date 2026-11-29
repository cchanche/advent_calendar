# Feature Specification: Scroll-coupled photographic turntable background

**Feature Branch**: `main` (existing trunk)

**Feature Directory**: `specs/003-macro-vinyl-background`

**Short Name**: `macro-vinyl-background`

**Created**: 2026-11-28

**Status — 2026-11-29**: Feature 003 complete by explicit **OWNER WAIVER** of the
remaining T036/SC-005/QR-001 phone-record requirement. Phase 4 acceptance is closed
by waiver; phase 5 is complete. No further feature-003 phone follow-up is required.
See [current disposition](#owner-waiver-and-feature-completion--2026-11-29).
Current background design review is closed. Preserve preparation R2 / unfiltered `scroll-r2-v3-accepted`, selected
Photo 1 and the accepted settings/tradeoffs below. The current quiet/swipe UI,
collection presentation and full standalone inherited-journey designs are owner-accepted.
T035 integrated verification and repository gates pass for their recorded revision.
The owner now authorizes [Photo 1-only scope](#photo-1-only-scope-and-review-clarification--2026-11-29),
retiring the live Photo 2 comparison. Existing acceptance covers the seven visual
qualities; **T037 is complete** with [joined live-review and affected verification](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r1/owner-review.md).
**T036 is checked as OWNER-REPORTED EXECUTION PASS:** the owner confirms full V7 on
the intended iPhone SE, with details unrecorded. [Phone report and evidence gaps](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r1/phone.md).
Installed versions, measured viewports/density/zoom, console findings and tested
revision remain unrecorded; the remaining record requirement is waived, not technically
verified. **T038–T040 are complete:** no tuning needed, applicable evidence
reused and phase exits reconciled in [tasks.md](tasks.md#t038t040-continuation--2026-11-29)
and the [requirement/phase-exit matrix](phase-exit-review.md).
[Completion and current outcomes](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#t035-completion--2026-11-29).
The explicitly authorized pickup-interruption repair preserves the accepted design.
The [earlier phone-unavailable disposition](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#commit-request-phone-unavailable-and-fresh-session-handoff--2026-11-29)
is historical; the later owner report above supersedes its execution status.
Current requirements follow the dated supersessions below. Earlier delivery/acceptance
checkpoints retain their historical results; their pending feature-003 phone/task
statements are superseded by the current waiver and completion disposition.
The dedicated implementation request authorized narrow
staged-handling implementation/checks, then a stop for owner review. S03.4 `staged-r1`
implements that sequence with supplementary browser evidence and is now owner-accepted
as reviewed. Exact values remain study settings, not separately approved thresholds.
The later narrow quiet-UI cleanup and affected checks were separately authorized;
the subsequent phone-record waiver preserves the owner-reported execution pass.
The separately delivered `tap-r1` / `close-r1` / `skip-r1` simplified UI is now
owner-accepted as reviewed: "the simplified ui is good enough". No further UI adjustment
is requested. [Scoped acceptance and next review](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#simplified-ui-owner-acceptance--2026-11-29).
No new environment or verification result is supplied; this completes none of T035–T040.
The owner's subsequent explanatory-text cleanup is implemented as `quiet-r1`, with
passing affected browser checks. Repository/document gates were pending at that historical
delivery checkpoint; the recorded `swipe-r1` results below supersede that gate status.
Owner acceptance was pending at delivery and is superseded by the later three-area acceptance below.
[Quiet delivery checkpoint](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#quiet-ui-delivery--2026-11-29).
The latest narrow `swipe-r1` request combines removal of pickup's overview and left/right
buttons, using swipes alone for panel switching. Implementation is complete; affected
browser/material, repository and document checks pass; the later owner decision accepts
the current quiet/swipe UI, collection presentation and full standalone inherited journey,
with no adjustment requested. [Three-area design acceptance](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#three-area-owner-design-acceptance--2026-11-29).
Quiet-r1 evidence predates these removals. [Latest delivery](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#swipe-only-delivery-and-verification--2026-11-29).
See [tasks.md](tasks.md).

**Original input (historical; Photo 2 scope superseded below)**: Create a standalone-study feature from the 2026-11-28 macro-vinyl plan:
an oversized photographic record on a stationary player, with its dotted platter
rim and mounted record rotating together from native scrolling. Prefer prepared
Photo 1, remove its stand/exterior and correct measured geometry as needed, remove
blue/red illumination from the moving rim, preserve original quality, and retain
Photo 2 for live comparison. Inherit feature 002 behavior, remain on main, and
deliver through sequential resumable phases tracked in the plan and tasks.

### Purpose, authority and scope

The sleeves should feel as though they float above one large record on a turntable.
Small back-and-forth browsing movements turn that record and its dotted metallic
rim under the visitor's hand while the player body stays still. This is a silent,
decorative browsing surface, independent of the album being held or read.

- **Review surface:** only [the pickup study](../../tools/record-pickup-study/README.md)
  at `/tools/record-pickup-study/` and its direct local-file version. The ten reference
  albums, dates and notes remain study fixtures.
- **Inherited authority:** [feature 002](../002-physical-record-opening/spec.md),
  its [interaction contract](../002-physical-record-opening/contracts/record-interaction.md)
  and [S03 brief](../002-physical-record-opening/design/study-follow-ups.md) govern
  opening, reading, pickup and return, including the 2026-11-29 staged-handling
  clarification reconciled in both features. This feature supersedes the proposed
  record-shop backdrop for this study only. It does not replace feature 002 or
  expand this study into the full calendar, saved progress or date authorization.
- **Governance:** [constitution 3.1.0](../../.specify/memory/constitution.md) and
  [current acceptance scope](../acceptance-scope.md) apply. Unqualified requirement
  IDs below belong to feature 003; inherited IDs are prefixed `002`.
- **Planning inputs:** [research.md](research.md) preserves the source inventory,
  preparation brief, proposed techniques and tuning, dependencies and verification
  considerations for subsequent planning. Future sessions need only repository
  documents and the supplied local originals, not the external personal plan.
- **Excluded:** production integration, new calendar or content-authoring behavior,
  playback, scratch audio, haptics, arm travel, backend, service worker, offline
  caching, installation and hosting/deployment changes. Production integration
  needs explicit authorization; 002's live limited-demonstration and release gates
  remain separate.

### Selected outcomes and review boundaries

The owner selected photographic macro vinyl, native-scroll coupling with immediate
reversal, a fixed player with a rotating dotted rim/record, required rim-light
removal, preferred Photo 1 preparation, retained Photo 2 comparison, original
quality first, and sequential multi-session delivery on 2026-11-28.

At initial specification, Photo 1 was preferred and source/framing/gain/preparation
choices awaited review. The owner's subsequent decisions select Photo 1 and close
the current background review. The later explicit retirement makes Photo 1 the
sole current source; preserve Photo 2's originals, prepared assets and historical
selection/comparison evidence without a live comparison option.
Accepted settings are design choices, not numeric acceptance thresholds. An exposed record
edge is permitted; the entire player need not fit on the phone. Full-source
responsive framing is a proposal rather than a requirement to expose every part
of the photograph. Formal performance budgets and timed acceptance remain retired.

## User Scenarios & Testing _(mandatory)_

### User Story 1 - View the accepted prepared photograph (Priority: P1)

As the owner, I want the accepted Photo 1 mounted convincingly on the supplied
turntable, so its photographic quality and believable appearance support browsing.

**Why this priority**: A clean, faithful composition is the foundation of the
selected direction; motion cannot conceal preparation defects.

**Independent Test**: Inspect the Photo 1 composition in portrait and landscape
at the introduction and lower sleeves, including a full-turn inspection independent
of scroll coupling. Confirm there is no live photo chooser, then exercise delayed/
failed loading and overlapping retries. Compare source-scale preparation evidence
with the originals; preserve earlier A/B evidence as historical.

**Acceptance Scenarios**:

1. **Given** the supplied originals, **When** Photo 1 is prepared for review,
   **Then** its stand, tabletop and exterior are absent, its measured shape is
   corrected where needed, and a full turn has a stable circular edge and spindle
   without visible repair patterns, fringes, stretched lettering or orbital wobble.
   Its label, grooves and worn photographic character remain recognizable, with
   originals and a reproducible preparation record available.
2. **Given** the supplied player, **When** its moving rim is reviewed through a
   full turn, **Then** the baked-in red/blue patches and conspicuous residual bright
   hotspots are absent, the metallic texture and dot spacing remain intact, and no
   original coloured rim leaks through. Surrounding hardware stays stationary.
3. **Given** a freshly opened study, **When** the owner views it in either target
   orientation, **Then** prepared Photo 1 is the sole live record source, it fits
   the mat and spindle, no photo chooser is shown, and the heading, dated sleeves
   and essential actions remain readable. Exposed areas form a coherent player
   scene with a dark fallback beyond its silhouette.
4. **Given** Photo 1 loading or retrying at a scrolled position, **When** a complete
   composition becomes ready, **Then** it appears at the current rotational
   displacement without changing browse position, rim/player pose, sleeve lift or
   fixture state. Source registration and documented preparation/orientation remain
   consistent with the accepted Photo 1 composition.
5. **Given** delayed, failed or overlapping photo requests, **When** the owner
   retries, **Then** labelled feedback identifies Photo 1 loading or failure,
   the hidden assembly leaves a useful dark fallback, and an older result never
   replaces the latest request's image or status. Loading and retry do not
   pick up a sleeve or block browsing. Once Photo 1 is ready, repeated photo retry
   is a no-op that preserves the complete scene.

---

### User Story 2 - Feel the record follow browsing (Priority: P1)

As the visitor, I want small changes of scroll direction to turn the record and
dotted rim together immediately, so browsing feels directly connected to the
photographic surface beneath the sleeves.

**Why this priority**: Direct, reversible movement distinguishes this experience
from a static background or an independently spinning decoration.

**Independent Test**: With an aligned composition, use ordinary scrolling for short
forward/backward movements, a longer flick and stop, and top/bottom boundaries.
Repeat with Photo 1 behind lower sleeves and from bright and dark photographic
poses using the accepted motion settings.

**Acceptance Scenarios**:

1. **Given** normal browsing at fixed viewport geometry, **When** the document
   moves, **Then** the record and dotted rim turn by the same displacement about
   the same spindle, while the chassis, parked arm and controls remain fixed.
   Movement is perceptible in exposed areas behind the lower collection too.
2. **Given** ongoing browsing, **When** actual document travel reverses,
   **Then** rotation reverses on the next eligible displayed update without added
   easing, deadband or lag. Returning to the same position within an uninterrupted
   browsing segment restores the same rotational displacement.
3. **Given** a flick followed by native momentum, **When** the document continues
   and then stops, **Then** the record/rim follow that movement and hold their last
   pose when it stops, without a separate coast, snap, spring or idle spin.
4. **Given** either document boundary, **When** elastic overscroll occurs,
   **Then** travel beyond the usable page range adds no rotation or rebound spin.
   Ordinary vertical scrolling and deliberate sleeve pickup remain distinct.

---

### User Story 3 - Read and return without a background jump (Priority: P2)

As the visitor, I want a calm background while handling and reading a jacket,
with continuous browsing afterward, so the new decoration preserves the accepted
physical-record experience through interruptions and motion preferences.

**Why this priority**: The photographic direction must support the existing
touch-first journey, including long reading and recovery.

**Independent Test**: Pick up from a scrolled position, hold wrapped, unwrap, hold
closed, open, read both panels, and return. Repeat with an already-unwrapped
sample, lost/offscreen return geometry, changed wrapping mode, reduced motion,
orientation changes, zoom, focus loss and actual phone background/resume.

**Acceptance Scenarios**:

1. **Given** browsing in motion, **When** pickup commits, **Then** the background
   takes the latest eligible browsing pose before any handling-owned page positioning
   and freezes throughout positioning, extraction, centering/veil, holds,
   unwrapping, folding, reading, gathering and return. Neither inside-panel nor
   held-container scrolling turns it, and the full-turn inspection controls are hidden.
2. **Given** a held jacket, **When** return completes normally or uses the
   selected-divider recovery path, **Then** the frozen pose survives all deliberate
   page positioning and reinsertion, and the next
   browsing movement continues from the final page position without a catch-up
   spin. Wrapping-mode changes preserve browsing position and background pose.
3. **Given** reduced motion at entry or enabled mid-journey, **When** the visitor
   browses and handles records, **Then** the background is a complete static
   composition with all actions usable. Enabling reduced motion freezes the
   current pose; disabling it follows only subsequent browsing without a reset.
4. **Given** hidden/unfocused, restored, zoomed or reoriented browsing,
   **When** normal interaction resumes, **Then** there is one usable scene with
   preserved angular continuity, no elapsed-time or catch-up spin, and no stale
   movement. Native zoom remains usable; toolbar changes do not visibly move the
   spindle under the sleeves. Restored page positions appear settled on entry.
5. **Given** long text, interrupted handling or missing decorative assets,
   **When** the visitor completes the inherited jacket journey,
   **Then** same-jacket identity, swipe-only panel access, remaining labelled controls,
   outside-tap arbitration and current-slot recovery remain usable. Missing
   background material leaves a dark scene rather than interrupting these actions.
6. **Given** an eligible tapped jacket in normal motion, **When** pickup proceeds,
   **Then** the page first positions its dated holder and extraction path fully in
   the usable viewport, the same jacket visibly leaves that holder while the
   collection remains unveiled, and only then centers as the cream veil appears.
   Wrapping state, source gap and relative neighboring-slot positions are preserved.
7. **Given** a held jacket in normal motion, **When** outside return is requested,
   **Then** open leaves gather closed first, the page positions the current selected
   holder for visible reinsertion, the veil fades while the jacket approaches it,
   and the same jacket then visibly slides in. Return intent supersedes stale
   pickup/open/panel work; a repeated outside tap may settle immediately. Reduced
   motion and lost-geometry recovery preserve the destination and usable actions
   without requiring the animated stages to finish.

### Edge Cases

- **Photo 1 geometry:** spindle centring alone may leave an elliptical photographed
  record. Measure before choosing correction; any deeper crop must expose its
  changed label/groove proportions in the preparation record.
- **Retired Photo 2 assets:** preserve the original/prepared transparency and opaque
  white label alongside historical evidence; no current live review is required.
- **Visible edges and lighting:** inspect every sector, including repaired sectors,
  for stand remnants, ghost rims/dots, seams, mat/logo leaks and duplicate spindle
  appearance. Ordinary photographed reflections still rotate and require live judgment.
- **Narrow gutters and dot aliasing:** motion visible at the introduction can disappear
  behind lower sleeves; fast dot patterns can seem stationary or reversed. Review
  slow reversals and normal-speed movement, not stills alone.
- **Overlapping events:** a pending Photo 1 load/retry may finish while scrolling,
  holding, zoomed or reduced-motion. It must use the current common pose and latest request,
  without resuming suspended rotation or resetting the platter.
- **Momentum versus touch:** touching the screen does not reverse the background
  until actual document displacement reverses. Elastic movement beyond the page
  boundary is not additional browsing travel.
- **Changed geometry:** relocation to a selected divider, orientation, browser
  controls and restored page position must not replay earlier scroll distance.
- **Staged handling at viewport/document limits:** a partly visible holder is not
  sufficient if the extraction/insertion path is clipped. Use current usable viewport,
  holder and document-range geometry. Delivered `staged-r1` compact browsing, positioning
  and document-end fit handling are owner-accepted as reviewed, with supplementary
  outcomes in [staged evidence](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#actual-staged-verification).
  Exact values remain study settings; full V7 has an [owner-reported execution pass](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r1/phone.md),
  with detailed phone/visible-controls evidence unsupplied. Lost/infeasible-geometry recovery remains available and is not a
  normal full-path visibility pass.
- **All decoration unavailable:** the dark fallback and existing foreground journey
  remain usable; Photo 1 or shared-layer failure offers the applicable retry.
- **Interrupted delivery:** partial preparation or pending owner/device checks
  remain incomplete in tasks and evidence, never recorded as passed gates.

## Requirements _(mandatory)_

### Owner visual acceptance — 2026-11-28

The owner explicitly accepts the best existing rim attempt and requests that work
continue, with further visual edits only if it bothers them in later use. The selected
candidate is the **V3 row-donor result** shown in the supplied full-turn comparison,
with V3's measured projection. Its remaining tonal differences, shortened/doubled
boundary dots and polar-resampling tradeoff are accepted for this revision under
FR-003/005/006 and SC-001. This decision supersedes the T009 fidelity stop for these
documented defects; it does not claim they were technically eliminated. Preserve
the original sources, exact reproducible recipe and earlier rejected evidence.
Other registration/readiness checks still apply. Implementation continues through
the previously authorized T020 static-comparison milestone; later motion, physical
phone review and production integration keep their existing scope and gates.

### Background design review closure — 2026-11-29

**Direct owner feedback:** “about the background, i think we covered everything.
update the spec and study accordingly”. This closes the current background design
review with the existing result accepted and no further background adjustment
requested. Preserve Photo 1 as the final source, Photo 2 as an available comparison,
the 25%-larger registered assembly, 0.18°/CSS px clockwise-downward gain, unblurred
reflections and the selected V3 rim's documented defects/resampling tradeoffs.

The remaining background prompts—reversal feel, Photo 1 crop/fidelity,
lower-sleeve rotation visibility and comparison-control prominence—are closed by
this overall decision. No separate source-scale inspection, item-by-item judgment
or new scenario result was supplied. Photo 1's documented trim remains part of the
accepted presentation; preserve its measured evidence and the rejected blur history.
Reopen background design only for a new owner concern.

Attribution remains the owner-reported VS Code integrated-browser iPhone SE
emulation, 375 × 667, DPR 2, scale 100%. At that checkpoint, this scoped design closure left inherited
pickup/unwrap/reading/outside-return review, QR-003/SC-006's complete integrated
seven-quality review and physical Safari acceptance pending. T035–T040 remained
unchecked; functional requirements and verification obligations continue to apply.
The requested update authorizes documentation and study status copy only.
[Attributed closure and follow-ups](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#background-design-review-closure--2026-11-29).

### Staged pickup and reverse return — 2026-11-29

The owner reports that pickup feels like moving the jacket to the middle alone and
requests a distinct visible extraction. Their “about the sequencing question : yes,
exactly” confirms reverse return. **Jacket** means the existing foreground wrapped
or unwrapped object; **holder** means its dated collection slot/divider.

- **Pickup:** automatically position the page accurately for the selected holder
  and extraction path; visibly extract the same jacket with the collection unveiled;
  then center it while introducing the white/cream veil.
- **Return:** gather closed first from either open panel; accurately position the
  current selected holder; fade the veil while moving toward it; then visibly insert.
- **Scroll reconciliation:** selected-date continuity replaces an unconditional
  unchanged-scroll-offset expectation. Handling may move the collection together to
  make those paths visible; relative slot positions and the source gap stay stable.
  Resume browsing at the final selected-holder position, without restoring an obsolete
  pre-pickup offset or jumping to the collection start. Current geometry and coherent
  selected-divider recovery remain required.
- **Interaction and background continuity:** outside return remains reachable even
  while the veil is visually transparent; the later quiet-UI direction removes its
  explanatory hint. Preserve gather-first,
  repeated-return/interruption precedence, no accidental return or stale reopening,
  reduced motion, and freeze before owned page movement through final-position rebase.

The original agreement authorized documentation only. The subsequent dedicated
implementation request authorized S03.4 `staged-r1` and affected checks. The owner
subsequently approved the delivered result: **“that's perfect. You can validate.”**
Preserve the implemented handling, compact fit and pacing as reviewed; their exact
values remain study settings rather than independently approved numeric requirements.
No new per-scenario/viewport or phone result was supplied. This scoped design acceptance
does not complete T037's broader review or feature 002's gates. Background review remains
closed. [Acceptance and next scope](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#staged-handling-owner-acceptance-and-fresh-session-handoff--2026-11-29).
Trace: FR-012/013/018; 002 FR-001/004/009/014/015, US1.2/6,
[interaction contract §§3/7](../002-physical-record-opening/contracts/record-interaction.md)
and [S03](../002-physical-record-opening/design/study-follow-ups.md#s03--separate-pickup-and-return-study).

The [holder/path-fit design record](design/holder-path-fit.md) preserves the proposal,
delivered settings and scoped acceptance. **Compact-layout direction approved, 2026-11-29:**
the owner answered “yes” to a proportionally smaller browsing collection—jackets,
holders and spacing—established before pickup when the full path cannot otherwise
fit, with readable dates, ≥44 × 44 targets and the accepted held-reading size. This
permits the associated constrained-fit size/spacing/gutter changes under FR-002/018;
relative slot positions remain stable during handling. That initial direction approval
alone supplied no numeric settings or implementation permission. The later narrow
implementation and result acceptance above supersede its proposed-only status.
[Original direction attribution](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#compact-collection-direction-approval--2026-11-29).

### Direct record taps for unwrap and open — 2026-11-29

The owner requests unwrapping by a simple click/tap on the record, with no dedicated
button and minimal UI, then adds the same direction for **Open sleeve**. A fresh tap
on the held wrapped record invokes unwrap; a separate fresh tap on its revealed closed
cover invokes open. Pickup and unwrapping cannot carry the same contact into the next
step, including synthesized clicks. Preserve distinct held pauses, current permissions,
accepted paper removal/fold/left-first reading, immediate actions during decoration
and return precedence. The original request retained concise non-button guidance;
the later quiet-UI direction below removes routine instructions while preserving
≥44 × 44 object targets and actual permission/loading/error feedback.

S03.4's existing controls were live at intake; the owner subsequently
[authorized narrow subagent implementation/checks](tasks.md#direct-record-tap-implementation-authorization--2026-11-29),
followed by a stop for review. Input `tap-r1` now implements the requested behavior
with [affected evidence](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#direct-record-tap-delivery--2026-11-29).
Owner review was pending at delivery; the subsequent combined UI acceptance below
supersedes that status. Phone acceptance was still pending at that checkpoint. Trace: FR-018; 002 FR-005/007/011/014/015, US1.3–4 and interaction
§§1/3/9. [Attributed feedback and follow-ups](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#direct-record-tap-intake--2026-11-29).

### Outside return replaces close-and-hold — 2026-11-29

The owner requests removing Close sleeve and confirms that outside tap gathers closed
and returns, with no separate close-and-keep-holding action or replacement reading
gesture. Inherit revised 002 FR-008/009 and US1.5: outside return works from either
panel and during opening/panel travel, preserving accepted gathering and return
precedence. Subsequent pickup is unwrapped held-closed, with fresh cover tap opening
left. The narrowly authorized revision is implemented as `close-r1`, with affected
checks; owner review was pending at delivery. [Delivery and attribution](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#close-sleeve-removal-delivery--2026-11-29).

**Subsequent simplified UI acceptance, 2026-11-29:** "the simplified ui is good enough"
accepts delivered S03.4 `tap-r1`, `close-r1` and `skip-r1` as reviewed, with no further
UI adjustment requested. [Attribution and next scope](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#simplified-ui-owner-acceptance--2026-11-29).
At that checkpoint, broader integrated seven-quality review, 002 T020/T021, S02 physical
Safari and intended-phone acceptance remained pending; no new environment, measurements
or verification is inferred from that acceptance.

**Subsequent quiet-UI direction, 2026-11-29:** remove transient pickup banners and
redundant held-view open/current-side/object-action/backdrop-return/gesture explanations,
without replacement instructions or gestures. Retain actual discovery content,
labelled panel/overview/Listen and study controls, actual permission/loading/error
feedback and ≥44 × 44 object/return targets. This supersedes routine hint obligations,
not immediate input or outside-return reachability. Narrowly authorized `quiet-r1`
is delivered with affected browser evidence. Repository/document gates were pending
at that historical delivery checkpoint; the latest `swipe-r1` results below supersede
that gate status. Owner acceptance was pending at delivery; the later three-area
acceptance below supersedes that review status.
[Attributed direction and scope](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#quiet-ui-intake-and-authorization--2026-11-29).

**Later overview-control direction:** remove only the pickup See both halves button.
Quiet-r1 retained it; its inventory/results above are historical for that revision.
Keep labelled left/right actions and disabled sample Listen, actual content, internal
spread/fold construction and independent material-lab overview. No new gesture or
further control removal. Narrow implementation/checks were authorized as `overview-r1`;
delivery and renewed scoped owner review were pending at that intermediate checkpoint,
superseded by the swipe-only delivery and later acceptance below.

**Latest swipe-only direction:** the owner subsequently removes View left/right inside
too, approving swipes alone for panel switching. This explicitly supersedes inherited
labelled alternatives/optional-swipe presentation for pickup; the preceding overview
inventory is historical. Preserve native reading scroll/selection/pinch/edge protections,
forgiving untimed swipes, per-panel offsets and immediate settling/return precedence.
Fresh reading input during opening settles left without switching on the same contact;
a subsequent fresh swipe switches. This preserves motion-independent reading after
button removal, not a new special gesture. `swipe-r1` has passing affected/inherited/
material browser, repository and document checks; owner review was pending at delivery
and is superseded by the later acceptance below. Independent material-lab controls remain;
constitution is unchanged.

### Three-area owner design acceptance — 2026-11-29

Asked for the next observation across the current quiet/swipe UI, collection presentation
and full inherited journey, the owner replied “you can validate all 3 already”. Explicitly
asked whether that meant design acceptance or running checks, the owner selected
**“Accept all three designs”**. This accepts all three current standalone study designs,
including the full inherited journey, with no adjustment requested. Background and staged
handling remain accepted and closed. [Attributed acceptance](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#three-area-owner-design-acceptance--2026-11-29).

No new environment, device measurements or check outcomes were supplied; this is not
an itemized seven-quality judgment. At that checkpoint, T035–T040, feature 002 T020/T021
and S02 physical Safari remained pending. This decision alone authorized no later
execution, tests, implementation, phone verification, integration or Git mutations.

### Photo 1-only scope and review clarification — 2026-11-29

Asked whether the earlier live review compared both photos at matching scroll
positions and normal speed, including short reversals, rotation behind lower
sleeves and pickup/return, the owner replied: **“only photo 1, but i thout i had
dropped use of photo 2 anyways so why dos it matter.”** This confirms those earlier
motion observations for Photo 1 only. It supplies no new live run, phone test,
environment or measurements; retain the earlier owner-reported emulation attribution.

The owner then explicitly selected **“Yes, Photo 1 only”**, authorizing retirement
of Photo 2, removal of the live comparison option, specification/review-scope
updates and the narrow implementation with affected checks. This supersedes the
original both-candidate requirements, scenarios and SC-006 review scope, including
FR-007's retention **until explicit retirement**: that retirement has now occurred.
Photo 1 is the sole current source. Preserve all three originals, all prepared assets,
recipes, earlier A/B/Photo 2 selection evidence and dated decisions as historical;
retirement does not delete or reinterpret them.

The [formal seven-quality matrix](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r1/owner-review.md#seven-quality-matrix)
maps the existing affirmative decisions to recognizable vinyl, photographic fidelity,
neutral/clean edges, reversal feel, lower-gutter visibility, rotating reflections and
pickup/return continuity. Its attributed decisions, disclosed preparation tradeoffs
and supplementary-evidence limits govern this reconciliation. Overall acceptance is
not a reconstructed itemized observation; the clarification adds the earlier Photo 1
live-motion review context, not new individual perceptual verdicts or cross-photo pairing.

No new general design approval is needed. Preserve accepted background, staging,
quiet/swipe UI, collection and full inherited journey. T037 completion depends on
joining this attribution with the formal owner-review record and affected verification
of the changed runtime; that joined evidence now completes T037 in the linked record.
The later [intended-phone report](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r1/phone.md)
records T036's owner-reported full V7 execution pass with required metadata still
unsupplied. The [T038–T040 reconciliation](tasks.md#t038t040-continuation--2026-11-29)
retains those evidence gaps; the later waiver below closes their feature-003 acceptance dependency.
Feature 002's integration/release gates remain separate.

### Intended-phone execution report — 2026-11-29

The owner reports completing full V7 on the intended iPhone SE and selects
**“Full V7; details unrecorded”** after clarification covering both orientations,
reading/touch, zoom, reduced motion, rotation and actual background/resume.
**T036 is checked as OWNER-REPORTED EXECUTION PASS.** The [phone record](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r1/phone.md)
retains the attribution and missing installed OS/build/browser versions, measured
layout/visual viewports and density/zoom, console findings and tested revision.
This report superseded earlier phone-unavailable execution summaries without supplying
those measurements or itself waiving evidence. The subsequent owner waiver below
closes the remaining feature-003 record requirement. T038 confirms no tuning needed.

### Owner waiver and feature completion — 2026-11-29

The owner explicitly requests skipping the remaining phone-record work and marking
the feature done without further evidence. **Feature 003 is complete by OWNER WAIVER
of the remaining T036/SC-005/QR-001 phone-record requirement.** This durably retires
that requirement for feature 003, with no expiry or deferred phone follow-up.
The [feature-003 standalone-study phone-record exception](../../.specify/memory/constitution.md#feature-003-standalone-study-phone-record-exception)
in constitution **3.1.0**, amended 2026-11-29, records this durable scoped retirement.
The prior owner-reported full V7 execution pass stands; missing versions, measured viewports/density/zoom,
console findings and tested revision remain unrecorded. This is an acceptance waiver,
not new technical verification or a fabricated pass for missing data.

Phase 4 acceptance is closed by waiver; phase 5 and T038–T040 are complete, with
T038's no-tuning decision preserved. No further phone follow-up is required for
feature 003. The [canonical phone record](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r1/phone.md)
and [phase-exit review](phase-exit-review.md) retain the attribution and disposition.
Earlier checklists and pending-status checkpoints are historical where superseded
by this decision. Feature 002/T020/T021, S02, production integration and release gates
remain separate and unchanged; this waiver does not authorize production shipment.

### Functional Requirements

**Owner reflection acceptance, 2026-11-29:** after a requested slight whole-background
blur trial, the owner explicitly requests removal of the blur and approves the
design's reflections. Restore the unfiltered `scroll-r2-v3-accepted` presentation;
the trial's display-blur permission is withdrawn. This accepts the existing rotating
photographic reflections as reviewed, without claiming physical relighting or
elimination of source lighting. Preserve accepted closer framing and speed. This
earlier decision was followed by Photo 1 selection and background review closure
above; integrated handling and physical-phone acceptance remain separate.
[Attributed decision and retained trial evidence](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#blur-withdrawal-and-reflection-acceptance--2026-11-29).

- **FR-001 — Study boundary**: The feature MUST remain within the standalone pickup
  study: Photo 1 background, study-only full-turn inspection and the explicitly agreed inherited
  handling clarification above. The background MUST remain silent, decorative,
  independent of album selection, and imply neither playback nor a vinyl release
  for the foreground discovery. Local-file and existing static-server use MUST work.
- **FR-002 — Composition**: Photo 1 MUST form an oversized photographic
  record mounted on the supplied player's mat, with coherent proportions, a shared
  spindle and a dark base beyond the finite player silhouette. Heading, foreground
  sleeves and actions MUST remain readable in both target orientations. Rotation
  cues MUST remain perceptible in exposed lower-collection areas. Start with the
  current sleeve geometry; any later gutter redistribution requires owner agreement.
- **FR-003 — Moving and stationary parts**: Only the mounted record and dotted
  platter rim MUST share the browsing rotation. The body, parked arm, surrounding
  controls and light housings MUST remain stationary during scroll. A viewport
  refit may reposition the composition together. A full turn MUST show no seams,
  duplicate dots/rims, uncovered mat logo, double spindle or apparent orbital wobble.
- **FR-004 — Photo 1 preparation**: Photo 1 MUST have its stand, tabletop
  and exterior removed before composition review. Its spindle, edge and groove/label
  geometry MUST be assessed and corrected as needed for a stable circular rotation.
  Preserve photographic wear, grooves and label character, avoiding stretched text,
  obvious repeated repair texture and white fringes. Record the assessment, any
  correction/repair or crop tradeoff, and source-scale before/after evidence.
- **FR-005 — Neutral moving rim**: The moving rim MUST have its baked-in blue/red
  illumination removed before live composition review. Preserve metallic texture, sharp
  dots, spacing and tonal continuity, without conspicuous travelling hotspots or
  repair patterns. Original coloured rim pixels MUST NOT leak at any angle.
  Stationary indicator hardware is outside this removal requirement.
- **FR-006 — Source quality and traceability**: All three owner-supplied originals
  MUST remain intact. Necessary prepared versions MUST preserve original-resolution
  detail for the first review and have named source relationships and reproducible
  preparation records. Do not substitute authored vinyl, inherited photo blur or
  aggressive resizing/compression. Photo 2's exterior transparency and opaque white
  label MUST be retained in the preserved assets, alongside all prepared assets and
  historical comparison evidence. Photo 2 has no current live-review obligation.
  Quality/performance tuning follows the working visual
  review and observed issues, without a new formal budget.
- **FR-007 — Sole live source**: Prepared **Photo 1 — red label** MUST be the only
  current record source. Photo 2 and the user-facing A/B chooser MUST be absent from
  the live study. The owner's explicit retirement supersedes the earlier retention
  obligation; originals, prepared assets and historical evidence MUST remain preserved.
- **FR-008 — In-place source continuity**: Photo 1 readiness/retry MUST preserve
  document position, common rotational displacement, rim/player pose, lift and
  collection/wrapping state. Retain its registered disc size, spindle, motion gain
  and accepted unfiltered treatment; document alignment, crop, orientation and
  preparation. A ready image commit MUST NOT reload the scene, reset the platter
  or trigger pickup.
- **FR-009 — Source readiness and failure**: The assembly MUST appear only when
  Photo 1 and required shared layers are ready, at the current common pose, without
  a prolonged transition. Initial loading/error and pre-ready retries MUST keep the
  assembly hidden over the dark fallback with stable, labelled feedback. Only the
  latest pre-ready request may commit image or status; generation guards MUST reject
  old completions. Repeated photo retry once ready MUST be a no-op preserving the
  complete scene. Failure MUST leave applicable photo/background retry and browsing
  usable. No alternative photo is required.
- **FR-010 — Direct scroll coupling**: Rotation MUST follow actual native document
  travel, including momentum, rather than an independent drag gesture. Record and
  rim MUST receive the same displacement. Reversal MUST follow the next eligible
  displayed update without added easing, filtering, deadband or velocity lag.
  The same position within an uninterrupted browsing segment MUST restore the
  same displacement. Exact gain and initial orientation are review settings.
- **FR-011 — Stops and boundaries**: A stationary document MUST leave the pose
  stationary. No autonomous spin, separate coast, spring or snap may follow it.
  Elastic overscroll beyond the usable document range MUST add no rotation or
  rebound. Background decoration MUST NOT intercept native scrolling or sleeve taps.
- **FR-012 — Held freeze**: Immediately before pickup commits, apply the latest
  eligible browsing pose, then freeze record and rim before any handling-owned page
  movement or layout mutation. Keep them frozen through pickup positioning,
  extraction, centering/veil, wrapped or closed hold, unwrap, fold, panel/held
  scrolling, gathering, return positioning, approach/veil fade and insertion.
  Owned page movement and delayed work MUST NOT turn a frozen background.
- **FR-013 — Continuous return**: On completed return, preserve the frozen angle
  and rebase only after handling-owned page positioning, current-slot insertion or
  selected-divider recovery and final layout/control restoration settle. Continue
  from that final document position; neither owned travel nor restoration of an old
  offset may cause a catch-up turn. Wrapping-mode controls MUST preserve current
  browse position and background pose; a held reset first completes return and
  preserves its resulting position. Other suspension reasons still apply.
- **FR-014 — Reduced motion**: Reduced motion at load MUST show a complete static
  composition. Enabling it MUST freeze the current pose without resetting it;
  disabling it MUST follow only subsequent browsing from that pose. All controls,
  reading and actions MUST remain available.
- **FR-015 — Lifecycle**: Hiding the page or losing focus MUST suspend decorative
  movement at the displayed pose. Visibility/focus/page restoration MUST continue
  from current document position without elapsed-time spin, stale movement or
  replay of hidden travel. Initial restored scroll MUST appear settled, not animate
  from an obsolete starting position.
- **FR-016 — Viewport and zoom**: Toolbar/visual-area changes MUST preserve angular
  continuity and avoid visible spindle drift. True orientation/size changes MUST
  refit the registered composition together, preserve its angle and continue from
  the resulting page position. Native pinch zoom and pan MUST remain usable;
  decorative coupling MUST pause while zoomed and resume without a jump.
- **FR-017 — Decorative fallback**: Unavailable or failed background material MUST
  retain a dark base and usable collection, pickup, reading and return. Decoration
  MUST NOT become a prerequisite for any foreground action or disclosure.
- **FR-018 — Inherited experience**: Preserve native page scrolling, square
  proportionate covers, near-divider sizing and date tabs, stable relative neighboring
  slots, automatic lift, direct sleeve-tap pickup and same-jacket identity/source gap.
  Normal pickup MUST position the page for a fully visible holder/extraction path,
  visibly extract with the collection unveiled, then center while adding the light
  veil. Return MUST gather closed first if open, position the current selected holder,
  approach while fading the veil, then visibly insert the same jacket. Page movement
  may move the collection together; no independent neighboring-slot rearrangement.
  Preserve wrapping state, outside-tap arbitration and its reachable target even
  without visible veil, repeated-return precedence, current-geometry return/recovery,
  and reduced-motion instant placement/restrained fades. Preserve accepted
  unwrap/fold/handling, left-first reading, swipe-only panel travel without left/right/overview buttons,
  per-panel offsets and interruption rules. Study controls MUST remain distinct
  from product milestones. Fresh taps/clicks on the held wrapped record and then its
  unwrapped closed cover MUST invoke unwrap and open respectively, without routine
  explanatory state/action captions or dedicated unwrap/open buttons. Preserve actual
  permission/loading/error feedback and labelled essential controls. Each contact
  MUST invoke at most one command; non-tap/cancelled contacts MUST NOT reveal, and
  late object input MUST NOT override return. There MUST be no dedicated Close sleeve
  control or separate close-while-held action; outside return owns gathering under
  the accepted reverse route. Dedicated animation-only interruption controls (See
  cover now, Read left/right now) MUST NOT appear in pickup. Ordinary fresh object
  intent, panel actions, existing reading-touch settling, cancellation and reduced
  motion MUST retain immediate usable destinations without animation lockout.
  Trace: 002 FR-001/002/004–010/014/015/017 and contract
  §§1, 3, 4, 7, 9; calendar permissions and persistence remain inherited authority.

### Experience, verification and delivery requirements

- **QR-001 — Touch and acceptance**: Target iPhone SE (2nd generation, A2275),
  iOS 27.2.1 and bundled Safari (27.2 release line): 375 × 667 and 667 × 375 CSS
  pixels at 2×, plus actual visible-controls viewports. Controls MUST have clear
  labels/states and ≥44 × 44 targets; essential actions MUST need neither hover,
  a keyboard nor precision gestures. Check long text, ordinary vertical reading,
  orientation, zoom and console warnings, with no ordinary horizontal overflow or
  clipped/unreachable controls. Record actual installed OS/browser versions,
  layout/visual viewports, density/zoom and real background/resume outcomes.
  **Current disposition:** the remaining feature-003 phone-record requirement is
  [owner-waived on 2026-11-29](#owner-waiver-and-feature-completion--2026-11-29);
  existing owner-reported outcomes stand and missing data remain unrecorded.
- **QR-002 — Evidence**: Subsequent delivery MUST map these scenarios to meaningful
  behavior checks and fresh visual/touch evidence. Inspect Photo 1 at introduction
  and lower-collection positions in both orientations, source-scale preparation and full-turn boundaries,
  and normal-speed reversals/handling. Stills establish composition, not motion
  feel; desktop emulation is supplementary to the intended phone. Record actual
  checks, failures and pending checks separately from historical results.
- **QR-003 — Review and completion**: The integrated record MUST retain attributable
  normal-speed Photo 1 live review and affirmative owner acceptance, supplied by the
  existing decisions and dated motion-observation clarification. Map that existing
  affirmative acceptance across recognizable vinyl, photographic fidelity,
  neutral/clean edges, reversal feel, lower-gutter visibility, rotating reflections
  and pickup/return continuity, distinguishing overall acceptance from itemized quotes.
  Record Photo 1 as the sole selected source. Affected automated checks are an
  additional delivery condition, not a replacement for live owner review or acceptance.
  No new general reapproval is required. Direction selection and automated checks
  MUST NOT imply visual or physical-phone approval,
  completion of 002 T020/T021, or production-integration authorization.
- **QR-004 — Resumable sequential delivery**: Delivery MUST proceed through
  specification/planning → source calibration/preparation → static composition
  and live composition review → scroll motion/continuity → integrated verification and
  owner/device review → feedback-led tuning. Each phase MUST declare prerequisites,
  durable outputs and exit evidence in the implementation plan and task breakdown.
  Tasks MUST track completion and reference the applicable asset recipes and
  verification evidence, keeping pending owner/device checks explicit. Work stays
  on `main`; parallel execution is not required. Planning/task generation and
  explicit implementation authorization precede asset/runtime work.

### Key Entities _(include if feature involves data)_

- **Source photograph**: The active Photo 1, retired Photo 2 or the shared
  player original; identified by local source, quality reference and preparation
  history. Original and prepared version are distinct.
- **Mounted scene**: Stationary player and dark surroundings with a record and dotted
  rim sharing spindle, placement and rotational displacement; foreground jackets
  remain the inherited objects.
- **Source readiness**: Photo 1's loading/ready/error status, load/retry generation
  and readiness/failure feedback, with its documented source registration.
- **Browsing pose**: The current record/rim orientation, related browsing position
  and whether movement is active or suspended; it is not playback or saved progress.
- **Verification evidence**: Dated records of prepared outputs, recipes, decisions,
  actual checks and owner/device outcomes, referenced by the applicable tasks.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001 — Prepared fidelity**: All three originals remain available unchanged.
  Photo 1 and the neutral rim each have a reproducible preparation record and
  before/after evidence. Across a full 360° review there are zero visible stand
  remnants, white exterior fringes, coloured rim patches, conspicuous repair
  hotspots, duplicate dots/spindles or orbital edge wobble; retained label/groove
  character is presented for owner judgment. Covers and actions remain readable
  with Photo 1 in both target orientations.
- **SC-002 — Sole-source readiness**: Photo 1 alone is shown at the introduction
  and lower collection in both orientations, with no live Photo 2/A/B option.
  Load/retry completion preserves browse position, common displacement, rim pose
  and fixture state. Delayed/failed/overlapping request checks produce zero stale
  image/status replacements, unintended pickups or stranded retry actions.
- **SC-003 — Hand coupling**: For Photo 1 in each target orientation, short
  forward/reverse travel, a flick-and-stop and boundary checks show shared record/rim
  displacement with zero scroll-driven chassis movement or autonomous spin. Every
  ordinary reversal follows the next eligible displayed update; return to the same
  browsing position restores displacement within the same segment. The owner can
  identify direction changes behind lower sleeves during normal-speed review.
- **SC-004 — Calm continuity**: Every held-state, reading-scroll, return/recovery,
  reduced-motion, visibility/focus, restored-scroll, orientation and zoom scenario
  preserves one usable scene with zero background catch-up turns or stale movement.
  The foreground journey succeeds through wrapped and unwrapped samples and both
  inside panels without waiting for decoration. Handling-owned positioning before
  pickup and reinsertion contributes no rotation; staged extraction/centering and
  gather/approach/insertion retain one jacket and the selected date. Normal-motion
  visibility, interrupted/reduced-motion settling and lost-geometry recovery require
  their own affected evidence; historical direct-route checks do not establish them.
- **SC-005 — Phone usability**: All critical study touch journeys complete in the
  two target orientations and actual visible-controls viewports on the intended
  phone, including long text and actual background/resume. There are zero clipped
  essential controls, inaccessible passages or ordinary horizontal-scroll
  requirements; every touch target is at least 44 × 44 CSS pixels. Record versions,
  viewports, density/zoom, console findings and outcomes. **Current disposition:**
  full V7 retains its owner-reported execution pass; the remaining feature-003
  record requirement is [owner-waived](#owner-waiver-and-feature-completion--2026-11-29),
  closing acceptance without further phone follow-up or invented measurements.
- **SC-006 — Explicit visual decision**: The integrated record retains attributable
  normal-speed Photo 1 live review and affirmative owner acceptance, supplied by the
  existing decisions and clarification of earlier motion observations. Existing
  affirmative acceptance is mapped across all seven QR-003 qualities without
  reconstructing itemized verdicts; Photo 1 is confirmed as the sole source.
  Photo 2/A/B review is retired; historical evidence remains. Join that live review
  and acceptance with affected verification of the changed Photo 1-only runtime
  before completing T037. Automated checks are an additional delivery condition,
  not a substitute for owner review. No new general approval or phone result is inferred. Observed
  quality/loading/scroll concerns inform any subsequent tuning, without a timed gate.
- **SC-007 — Resumability**: Every delivery phase has dependencies, outputs and exit
  evidence defined in the plan and corresponding tasks. Completed tasks reference
  their actual evidence; unfinished work and owner/device checks stay identifiable.
  Source variants, preparation recipes and decisions can be located entirely from
  repository documents and local assets. No phase is reported complete solely
  because an earlier phase or historical verification passed.

## Assumptions

- **Audience and boundaries:** One intended visitor uses the confirmed phone; the
  owner performs the study's Photo 1 review. Other devices, mandatory keyboard/assistive
  technology or formal accessibility-conformance campaigns are outside required
  acceptance, as are installation and formal performance testing.
- **Inherited baseline:** C6 material/reading/unwrap/fold/handling and C7 panel travel
  are owner-accepted; C7 phone approval is owner-attributed without detailed supplied
  measurements. C8 optional-swipe design is accepted, its phone verification pending.
  The current standalone quiet/swipe UI, collection and full inherited-journey designs
  are now accepted; T035/T037 are complete and T036 has the owner-reported full V7
  execution pass above. The remaining feature-003 phone record is owner-waived;
  the complete 002 demonstration remains pending. Neither design acceptance nor
  the waiver establishes new verification results.
- **Available inputs:** The owner-supplied `record_1.jpg`, `record_2.png` and
  `at-lp120xusb_04.webp` identify the original uploads. After authorized root cleanup,
  their exact bytes are preserved under the [canonical study asset paths](../../tools/record-pickup-study/assets/README.md#original-upload-cleanup--2026-11-29).
  Provenance/licence has not been supplied
  and must not be invented. Preparation and quality tradeoffs will be documented
  against those originals.
- **Open design tuning:** Measurement determines whether and how geometry needs
  correction. Exact masks, repair/rectification method, crop, photographic orientation,
  tonal framing and rotation gain are planning/review details, not unresolved product
  behavior. Begin with existing centered sleeve geometry and review Photo 1
  before proposing a layout change.
- **Lighting:** Removing coloured rim illumination does not physically relight a
  single photograph. Other baked-in reflections rotate with the material; the owner
  accepts the existing unblurred reflections. Preserve this decision and its evidence.
- **Dependencies and authorization:** Later planning and tasks must use the
  preparation brief and phase definitions in [research.md](research.md). This
  specification creates no image edits, runtime implementation or device evidence.
  Explicit authorization is required before starting those later implementation phases.
