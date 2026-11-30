# Feature Specification: Physical Record Opening

**Edition-length amendment — 2026-11-30:** The inherited calendar now has 25 dated
doors through December 25; see the [calendar specification](../001-music-advent-calendar/spec.md).
This supersedes earlier 24-door references without changing historical acceptance evidence.

**Final acceptance amendment — 2026-11-30:** existing acceptance is closed by recorded
evidence and owner waivers. Constitution 4.0.0 permanently waives remaining phone evidence
for US/FR/QR/SC, contracts, S02/S03 and release acceptance. Functional behavior remains
required; missing measurements/outcomes remain unknown, not technical passes. T051's
administrative closure remains technically incomplete. [Final closure](../acceptance-closure.md)
supersedes earlier phone blockers; do not request phone evidence in future iterations.

**Feature Branch**: `main` (existing trunk)

**Feature Directory**: `specs/002-physical-record-opening`

**Short Name**: `physical-record-opening`

**Created**: 2026-11-24

**Status**: Implementation in progress — canonical specification for this feature; owner decisions D1–D3 are resolved. Scoped T021 review is complete; the owner's 2026-11-29 “proceed” authorizes T022–T027 including T021-F1–F4, stopping at the US1 MVP checkpoint without a new commit or push. Completion and release remain subject to the applicable verification gates.

**Input**: Create a standalone physical-record opening redesign from the existing interaction draft. Preserve holding the closed record before opening, realistic materials, and continuous movement out of and back into its slot. Resolve proposed choices with the owner rather than assuming approval. Inherit the original calendar behavior and identify intentional changes. Owner clarifications add Christmas-wrapped gifts, separately remembered unwrapping, a book-like two-panel inside with left-first reading, and one shared jacket experience across all music types.

### Purpose and source authority

Make discovering music feel like taking a Christmas-wrapped record from a box, unwrapping the gift, holding its closed jacket, and unfolding that same object to read its inside. Previously unwrapped records show their covers in the box and are picked up unwrapped. The visitor controls each step and can return the object to its dated slot.

- The [original calendar specification](../001-music-advent-calendar/spec.md), including its clarifications, governs inherited behavior. Its approved [record-box addendum](../001-music-advent-calendar/record-box-ui.md#experience-and-acceptance) is the presentation baseline.
- The [historical interaction draft](../001-music-advent-calendar/record-object-spec.md) is source material from which this canonical specification was developed. Future requirements edits and owner clarifications belong here. The source draft is not a parallel authority, and its proposals remain unapproved unless explicitly resolved here.
- The [historical draft plan](../001-music-advent-calendar/record-object-plan.md) is supporting context for later planning only. Its architecture, sequencing, navigation-state mapping, and implementation suggestions are not approved by creating this specification. This feature's canonical implementation plan and task breakdown are [plan.md](plan.md) and [tasks.md](tasks.md). Their existence does not grant implementation approval or satisfy the live design-review and release gates.
- [Current constitution](../../.specify/memory/constitution.md) and [current acceptance scope](../acceptance-scope.md) govern quality, verification and touch-first acceptance. The owner retired formal performance gates and selected the exact device on 2026-11-27; constitution 3.1.0 adds only the scoped feature 003 closure exception.

Recorded owner clarifications resolve D1–D3 below. This specification supersedes only the presentation behavior and explicitly approved semantic changes identified here; inherited calendar behavior remains authoritative elsewhere. Planning, live design review, and delivery verification must satisfy the stated requirements before implementation acceptance or release.

### Implementation baseline — iteration 1

**Baseline commit:** `1158f9f` — `feat(ui): add first record-box interaction iteration`.

The codebase already contains overlapping sleeves, scroll animation, first-tap inspection,
deliberate pickup, opened artwork, Help, and a framed discovery modal. That work implements
the [001 record-box addendum](../001-music-advent-calendar/record-box-ui.md), not this feature.
It is a working first iteration that informed the redesign; its visual treatment and
opening interaction have not been accepted as satisfying this feature's physical-object
experience. Its existing tests and recorded browser checks establish baseline evidence,
not acceptance of the new requirements.

This feature replaces the opening presentation with continuous extraction, a held-wrapped
gift when applicable, deliberate unwrapping to a held-closed jacket, hinged sleeve opening,
and return to the original slot. Existing presentation
components may be substantially refactored or replaced. Existing implementation details
and tests of the old presentation do not override this specification. Preserve inherited
calendar behavior and its regression coverage except where an explicit owner-approved
semantic change, such as D1, requires the contract and tests to change together.

Treat `001` as the calendar foundation plus iteration-one history, and `002` as the
canonical working redesign. The historical `record-object-*` drafts retain their old
paths for traceability; they do not make the redesign part of the implemented `001` scope.
Committing this draft is a documentation checkpoint; approval applies only to recorded
owner clarifications and does not grant permission to begin implementation.

### Confirmed choices

- **2026-11-30 owner-requested source icons:** replace the generic Listen button with
  icon-only YouTube / Spotify links. Each discovery may supply either platform or both
  through `sources`; all supplied icons remain available from both reading panels.
  This explicitly supersedes the generic visible-text Listen presentation with recognizable
  platform symbols and accessible names, retaining ≥44 × 44 touch targets. Direct HTTPS
  navigation in the same browsing context supports native-app handoff with web fallback;
  native-app opening is device-controlled, not guaranteed. The owner's follow-up removes
  legacy `listeningUrl` support and assigns a supplied two-platform placeholder pair to
  all nonempty entries. [Authoring contract](../../docs/listening-sources.md).
  Acceptance covers source validation, both/one-platform rendering, opening readiness,
  explicit navigation, long-text/touch layout in both target orientations and normal
  repository checks. Physical-phone evidence remains waived.

- Browsing automatically lifts a nearby record modestly as the visitor scrolls, without a click-selected/focused sleeve state. One deliberate tap on an eligible sleeve picks it up directly; no dedicated pickup button or prerequisite inspection tap.
- The dated record collection is the viewport-filling browsing experience, using page-level vertical scrolling rather than an embedded scrollable section. Jackets nearly fill their dated dividers; sizing must not depend on a particular cover's printed title. Date-only labels sit on deliberately designed divider tabs; required availability feedback remains distinct from the date label. The 2026-11-28 music-direction review retires literal drawn box floor/sides/lip: floating dated sleeves may establish the collection, with a softly blurred music-space photograph as a proposed backdrop.
- Tapping the surrounding outside area invokes **Put back**, without a dedicated return button. Keep an ample reachable target throughout holding and motion, independently of veil opacity; the later quiet-UI direction removes the visible return hint. Jacket/control taps, scrolling, selection and gestures do not count as outside taps.
- Records not yet unwrapped use Christmas wrapping paper that conceals their actual cover and discovery. Pickup preserves their **held-wrapped** state.
- **Unwrap gift** is invoked by a fresh tap/click on the held wrapped record itself, without a dedicated button. It ends at the unwrapped, **held-closed** jacket without opening the sleeve. A separate fresh tap/click on that closed cover invokes **Open sleeve**, also without a dedicated button. Keep an ample ≥44 × 44 object target and actual permission/loading/error feedback; the later quiet-UI direction removes routine action/state captions.
- Previously unwrapped records display their supplied cover in the box and arrive **held-closed** on pickup. Previously opened records remain unwrapped; the visitor separately taps the held cover to invoke **Open sleeve**.
- The object uses believable cardboard construction, thickness, lighting, and materials, close to a real record jacket.
- Browsing, pickup, opening, and return preserve one visible object's spatial identity and the collection as context.
- **Staged handling, 2026-11-29:** position the page for visible extraction, draw the same jacket out with the collection unveiled, then center it as the cream veil appears. Return gathers closed first if open, positions the current selected holder, approaches as the veil fades, then visibly inserts. Page movement may move the collection together; relative neighboring-slot positions stay stable. S03.4 `staged-r1` now implements this direction with affected checks and owner acceptance as reviewed; broader integrated/phone gates and production authorization remain separate.
- Current supplied covers appear for unwrapped records during browsing and inspection, with a generic cover fallback when artwork is absent or fails.
- Successful unwrapping is remembered separately from opened progress. The complete inside counts as successfully displayed when the left inside panel is readable and all right-panel content is ready and reachable by swipe. Visiting the right panel is optional. Returning an unwrapped closed jacket without this successful sleeve opening preserves the revealed cover without marking it opened.
- **Open sleeve** flips the front cover away like a book, hiding its outward-facing artwork and briefly revealing content on both inside panels. The view then centers on the left inside panel; a leftward swipe animates the move to the right panel and a rightward swipe returns left. Here, panel focus means which inside panel is centered for reading.
- Songs, albums, live performances, and all other supported selections share the same wrapped jacket, unwrapping, and two-panel inside experience. The authored type is clearly labelled inside; the jacket is a gift metaphor, not a claim of a vinyl release.
- Locked or unavailable records stay lower and respond more subtly to touch.
- R3.C6's existing material, same-jacket reading, unwrap/fold and integrated handling are accepted as the design baseline by owner direction on 2026-11-27. Current paper exit and opening pull-back/pacing stay as-is. This scoped acceptance does not complete the later integrated live owner gate.
- The later 2026-11-29 owner direction makes horizontal swipe the sole user-facing panel switch, removing left/right/overview buttons from pickup. Historical material-lab labelled taps remain in its independent demonstration; see the [study follow-ups](design/study-follow-ups.md).

### Inherited behavior and intentional changes

Identifiers qualified as **calendar** refer to the original specification; unqualified identifiers belong to this feature.

| Area                             | Inherited contract                                                                                                                                                                                    | Redesign scope or explicit decision                                                                                                                                                                                                                                                                                                                                                                                                                       |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Edition, dates, and availability | Calendar FR-001–FR-007 and FR-011: 24 dates, local-midnight releases, unrestricted catch-up, retained opened access after clock rollback, post-season access, distinct unavailable states.            | Apply to first unwrapping and first sleeve opening. Remembered unwrapping retains the disclosed cover after rollback but does not authorize a first sleeve opening before release; retained opened progress keeps full access.                                                                                                                                                                                                                            |
| Discovery and listening          | Calendar FR-008–FR-009: full current title, creator, type, trivia/notes, explicit listening destination, no autoplay.                                                                                 | Present the complete discovery across the jacket's left and right inside panels, with explicit animated panel switching. Holding closed intentionally separates pickup from reading.                                                                                                                                                                                                                                                                      |
| Progress                         | Calendar FR-010/FR-012: a successfully displayed discovery establishes opened progress; saving/restoring is silent and best-effort. Failed reveals cannot create openings.                            | **D1 approved:** remember successful unwrapping separately; preserve successful complete readable sleeve opening as the opened-progress boundary. Both milestones use silent best-effort saving/restoration. Pickup saves no new progress.                                                                                                                                                                                                                |
| First reveal and artwork         | The approved addendum withholds unopened artwork during inspection; pickup currently leads directly to a readable discovery. Authored covers are permitted for successfully opened, supplied records. | **Owner-approved change:** wrapping conceals the first cover through pickup. Deliberate unwrapping permits actual artwork while the jacket stays closed; unwrapped records subsequently show their covers in the box. Explicit sleeve opening reveals the inside.                                                                                                                                                                                         |
| Collection and discovery shape   | The addendum establishes overlapping sleeves, inspection, a discovery over the collection, Help, and return to the selected date.                                                                     | Replace expanding inspection space and a framed discovery panel with a modest in-slot lift, a free-standing jacket silhouette, a physical fold, and continuous return. Keep date context and Help.                                                                                                                                                                                                                                                        |
| Return and revisit               | Calendar User Story 3 and the addendum preserve opened access, current deployed content, browser navigation, and return position.                                                                     | Distinct **Unwrap gift**, **Open sleeve**, and outside-tap **Put back**; return owns gathering, with no separate close-and-hold action. Returning does not rewrap a jacket. Restored unwrapped progress shows the cover without an opened marking; existing opened progress also restores unwrapped. Intermediate navigation poses are left to planning.                                                                                                  |
| Composition and types            | Calendar FR-008/FR-013 cover all existing selection types and complete readable text.                                                                                                                 | **D2 approved:** book-like front-cover flip, brief two-panel view, then left-panel reading with animated access to the right. Opened progress begins when the left is readable and all right-panel content is ready and reachable; visiting the right is optional. **D3 approved:** the same wrapped jacket and two-panel handling for every type, clearly labelled inside, without a vinyl-release claim. No authored content-model revision is implied. |
| Quality and responsiveness       | Calendar QR-001–QR-005 and SC-001–SC-007, as amended on 2026-11-27; constitution 3.0.0.                                                                                                               | Use the confirmed A2275/iOS 27.2.1 bundled-Safari target. Formal benchmarks and timed first-use/action gates are retired; decorative motion must still leave reading and actions usable.                                                                                                                                                                                                                                                                  |

Scope is collection → inspection → held wrapped (if not yet unwrapped) → deliberate unwrapping → held closed → open onto left inside → optional right/left inside viewing → return, including observable failure and interruption behavior. Previously unwrapped records skip the wrapped and unwrapping stages. Content authoring, release dates, edition identity, publication rules, and listening services remain inherited. Accounts, embedded playback, installation, offline operation, and new hosting capabilities are outside this feature. This task authorizes specification and its checklist only.

## Clarifications

### Session 2026-11-30 — T050 phone measurement exception and completion

After confirming successful production `?mode=test` review on the intended A2275
phone with iOS 27.2.1 and bundled Safari, in both orientations with visible controls
and all remaining T050
touch/reading/return/motion checks, the owner explicitly waives **only T050's numeric
layout/visual-viewport, density and zoom records**. The existing T050 recording
exception also remains effective. T050 is complete by owner-reported phone review
and these scoped evidence exceptions; no numeric measurements are claimed.
The [dated scope amendment](../acceptance-scope.md#feature-002-t050-phone-review-and-measurement-waiver--2026-11-30)
preserves QR-002's separate release requirements and every T051 installed-version,
viewport/density/zoom and background/resume obligation. T051 was unopened at this
closure; its [subsequent administrative closure](implementation-evidence.md#t051-administrative-closure--owner-direction-2026-11-30)
checks the task by explicit owner direction while retaining incomplete technical
verification and release-blocking evidence gaps, with no new requirement waiver.

### Session 2026-11-30 — T050 production recording exception

The owner explicitly waives **T050's normal-speed production recording requirement**
and accepts the documented live visual review instead. This is a narrow exception
to US1's independent-test recording and SC-001's recording evidence form, not to
their continuity outcomes. The latest owner correction is visual validation only,
**no recording**; the prior capture claim is superseded, not counted as a pass.
The [dated acceptance-scope amendment](../acceptance-scope.md#feature-002-t050-production-recording-waiver--2026-11-30)
applies only to T050. Earlier gates, T051, phone measurements/visible controls and
all other production/release requirements retain their scope.

### Session 2026-11-29 — approved content-bearing fold correction

- **Owner decision:** yes to content moving with the brief fold/spread, with full-size reading immediately available through a fresh reading gesture and swipe/outside return interrupting immediately. This approves the bounded correction of T021-F2 within the authorized T026–T027/F1–F3 work; it is not acceptance of delivered visuals or a new verification result.
- **Readiness:** progress follows actual committed usable presentation, never an animation timer or completion event. The small/moving spread alone does not establish opened progress: the left must actually be readable and all right content successfully prepared/rendered and reachable. Fresh reading input must make full-size reading available immediately; swipe and outside return must not wait for the fold. Preserve candidate currency and cancellation/failure handling.
- **Input and natural settling:** preserve the existing first-reading-contact rule: it settles immediately to full-size left reading and is consumed; a subsequent fresh swipe switches panels. Natural settling can also produce actual usable presentation, after which an independent readiness probe can establish O without another gesture. Completion alone is not success; return before that boundary produces no new O. The brief fold may temporarily move/reduce content while retaining immediate settling access under FR-008, QR-003 and SC-004.
- **Scope:** keep the accepted simpler unwrap, T021's scoped completion and production/pre-release phone review, T022–T025 completion and F4 completion. T026/T027 and F1–F3 were open at approval; subsequent [implementation verification](implementation-evidence.md#content-bearing-correction-automated-verification--2026-11-29) completes them without claiming owner observation of corrected runtime. Stop at the US1 MVP checkpoint without a commit or push; separate S02 and production/release obligations remain, and feature 003 stays closed.

### Session 2026-11-24

- Q: When should picking up a record reveal its real cover, and when should the calendar remember it as opened? (D1) → A: Records not yet unwrapped are Christmas-wrapped gifts in the box and remain wrapped on pickup. A separate animated unwrapping action reveals the closed jacket; opening its sleeve requires another action. Remember successful unwrapping separately so its cover stays visible on later visits. Save opened progress only when the complete inside is successfully displayed (follow-up option A). Previously opened records remain unwrapped.
- Q: When the sleeve opens on the upright phone screen, should the view focus on the readable inside or keep more of both halves of the jacket visible? (D2) → A: The front cover flips away like a book and its outward-facing artwork becomes invisible. The opening animation briefly shows that both inside halves contain content, then centers the left inside panel. A suggested action animates the move to the right inside panel. Save opened progress once the left panel is readable and all right-panel content is ready and reachable; visiting the right panel is optional (follow-up option A).
- Q: Should songs, albums, live performances, and other selections all use the same wrapped record-jacket experience, or should their physical presentation differ by type? (D3) → A: Use one shared wrapped record-jacket and two-panel reading experience for every supported selection type (option A), with its supplied artwork or fallback and authored type clearly labelled inside. The jacket does not imply an actual vinyl release.

### Session 2026-11-27

- **R3.C6 acceptance:** The owner directs that the demonstrated behavior and outstanding normal-speed judgment questions be treated as good. Accept same-jacket reading, complete unwrap, interruptible opening/closing and perceptible/natural integrated lean as the study baseline. This is explicit owner acceptance, not a new observed test or completion of T020/T021.
- **Paper/pacing:** Keep the current segmented paper and straight-down lower-boundary exit; do not restore the odd independent roll. A cheap exit fade is an optional future suggestion, not scheduled work. “Pull-back” means briefly making the jacket smaller to show both insides before centering/enlarging the left; retain the current opening sequence and pacing.
- **Later sessions:** Implement animated labelled panel travel; add optional swipe left to view right and swipe right to return; prepare a separate pickup/return study. Scope and acceptance examples are in [study-follow-ups.md](design/study-follow-ups.md). No visual iteration or production integration starts in this documentation session.
- **Acceptance scope:** The intended phone is iPhone SE (2nd generation, model A2275), iOS 27.2.1 with its bundled Safari (27.2 release line). Use standard 375 × 667 and 667 × 375 CSS layouts at 2×, plus actual visible-controls viewports. Retire the first-generation-SE matrix and Safari 15.8+ floor. Record actual installed versions during device checks.
- **Performance:** Retire formal performance budgets, Lighthouse/trace campaigns, calibrated action batches and timed first-use acceptance under constitution 3.0.0. Preserve motion-independent usable reading/actions, behavioral verification and the full live owner/device/publication gates.

### Session 2026-11-28 — S03 owner review

- The owner reviewed the current uncommitted S03.1 at `/tools/record-pickup-study/` in the VS Code integrated browser. Preserve the light veil hiding the box after pickup. Replace dedicated pickup/return buttons with direct sleeve tap and outside-veil tap. Lift automatically while scrolling; remove the prerequisite click/focused inspection UI.
- Put date-only labels on the actual divider tabs, enlarge jackets to nearly the divider size, and specify the final box as a viewport-filling experience rather than an embedded scrollable section. These supersede the earlier two-step browse/pickup presentation in FR-001/002/004 and US1/US2; eligibility, deliberate unwrap/open and milestone rules remain authoritative.
- This is requested refinement and scoped positive feedback, not S03 design approval. Only standalone study changes are authorized. S03 and S02 physical Safari verification remain pending; T020/T021 and production integration are not completed by this review.

### Session 2026-11-28 — music-direction revision

- The owner rejected the overly papery/craft-like scene, plain left-aligned date labels,
  illustrated box backdrop and soft-looking synthetic covers. Return toward the music-first
  typography/palette of the first draft at `/`; replace “Winter Study” in the current study
  with ten actual album covers found online. This selects study references, not production content.
- Retire the requirement to draw a literal crate floor, sides or front lip. Explore floating
  dated sleeves and a blurred record café or similar music-space photograph. The specific
  photograph, typography and restyled surfaces remain proposals for owner review.
- Keep the accepted physical construction and unwrap/fold/panel choreography, direct pickup,
  automatic browsing lift, outside-veil return and interruption rules. Only the standalone
  study is authorized; product milestone/availability rules and acceptance gates still apply.

### Session 2026-11-29 — staged pickup and reverse return

- The owner observes that pickup feels like centering alone. Agreed pickup first
  accurately positions the page for the dated holder and extraction path, visibly
  extracts the same jacket with the collection unveiled, then centers it as the
  white/cream veil appears.
- The owner confirms reverse return (“about the sequencing question : yes, exactly”):
  gather closed first if either panel is open, position the current selected holder,
  fade the veil while approaching, then visibly insert. “Jacket” is the existing
  foreground wrapped/unwrapped object; “holder” is its dated slot/divider.
- This supersedes S03's unconditional unchanged-scroll expectation. Preserve date
  identity, source gap and relative neighboring-slot positions while the collection
  may move together. Use current geometry and resume at the final selected-holder
  position. Retain coherent lost-geometry recovery, reduced motion, reachable outside
  return throughout, interruption and repeated-return precedence.
- Exact viewport placement, geometry, timing/easing and short-landscape/document-end
  fitting remain design details. This records agreed behavior, not implementation
  authorization or an accepted result. S03 integrated review, T020/T021 and intended
  phone acceptance remain pending. Feature 003's background design review is closed;
  its freeze/rebase contract includes all handling-owned page motion.
  [Attributed decision and reconciliation](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#specification-and-contract-reconciliation--2026-11-29).

**Subsequent implementation and acceptance:** the separately authorized S03.4
`staged-r1` delivers this sequence and compact browsing with affected evidence. The
owner's “that's perfect. You can validate” accepts that implemented handling result
as reviewed. Preserve it; no separate numeric, per-scenario or phone outcome is
inferred. T020/T021 and broader integrated/device gates remain pending.
[Latest attribution and next scope](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#staged-handling-owner-acceptance-and-fresh-session-handoff--2026-11-29).

### Session 2026-11-29 — direct record taps for unwrap and open

- The owner requests unwrapping by a simple click/tap on the record, “Not a dedicated
  button. Make the ui as pure as possible”, then adds “same for \"open sleeve\"”.
  The held wrapped object invokes **Unwrap gift**; the unwrapped closed cover invokes
  **Open sleeve**. These names identify semantic commands, not required button labels.
- Preserve distinct deliberate pickup, unwrap and open intents: one contact invokes
  at most one command, including any synthesized click after touch. A fresh subsequent
  tap may use the current usable state immediately without waiting for decoration.
  Scrolling, dragging, selection, pinch and cancelled contacts do not unwrap/open.
- The original direction retained minimal non-button guidance and ≥44 × 44 object
  targets under QR-001 and constitution III. The later quiet-UI request removes routine
  instructions while retaining target sizes and actual permission/loading/error feedback. Retain
  current permission/progress boundaries, accepted paper/fold choreography, left-first
  reading and immediate outside-return precedence.
- The owner subsequently authorized narrow subagent implementation/affected checks in
  the standalone study. Input `tap-r1` now delivers this revision with supplementary
  evidence; owner design review was next at delivery, superseded by the combined UI
  acceptance below. Production, phone and broader gates remain
  separate. [Delivery and attribution](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#direct-record-tap-delivery--2026-11-29).

### Session 2026-11-29 — outside return replaces close-and-hold

The owner requests removing **Close sleeve**, then confirms outside-tap gather/return
with no separate close-and-keep-holding action. Remove the dedicated control without
adding a reading-surface close gesture. From either panel or during opening/panel
travel, outside return immediately commits return intent and gathers the same jacket
closed before holder positioning/approach/insertion. Subsequent pickup retains the
unwrapped closed cover; a fresh cover tap opens left again. Earned milestones persist.

This supersedes earlier references to a visitor Close sleeve command, close-while-held
scenario or close/reopen loop in this specification and dependent planning documents;
internal gathering/fold cancellation remains required. The standalone material lab
may retain its independent close demonstration. The owner authorized a narrow pickup
study subagent revision with affected checks. It is now delivered as `close-r1`.
Owner review was next at delivery, superseded by the combined UI acceptance below.
Production and broader owner/phone gates remain separate.
[Delivery and attribution](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#close-sleeve-removal-delivery--2026-11-29).

**Subsequent simplified UI acceptance — 2026-11-29:** "the simplified ui is good enough"
accepts delivered S03.4 `tap-r1` / `close-r1` / `skip-r1` as reviewed, with no further
UI adjustment requested. [Attribution, remaining controls and next scope](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#simplified-ui-owner-acceptance--2026-11-29).
No new environment, measurements or verification results were supplied. T020/T021,
broader integrated review, S02 physical Safari and intended-phone acceptance remain pending.

**Subsequent quiet-UI direction — 2026-11-29:** the owner requests removal of transient
pickup top/bottom banners and redundant held-view open/current-side/action/gesture
explanations, including the backdrop-return hint. [Attributed intake and narrow scope](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#quiet-ui-intake-and-authorization--2026-11-29).
Routine hint/current-side-label obligations are withdrawn; retain actual discovery
content, labelled essential controls, actual permission/loading/error feedback and
≥44 × 44 targets. Outside return stays reachable independently of veil opacity.
No replacement instructions/gestures or change to immediate input, gathering, staging,
permissions or progress is requested. `quiet-r1` implementation/affected checks are
authorized and delivered with passing affected browser checks; repository/document
gates and renewed scoped owner review were pending at that delivery checkpoint.
The later three-area acceptance below supplies the current standalone design status;
earlier checks retain their attribution and real-scene/phone gates remain pending.

**Subsequent swipe-only direction — 2026-11-29:** the owner instructs 'remove the
"view left inside" and "view right inside" buttons. Swiping is enough. use subagents',
following removal of See both halves. This explicitly supersedes mandatory labelled
panel alternatives and optional-swipe presentation for the pickup experience. `swipe-r1`
combines those removals and has passing affected/inherited/material browser checks;
repository/document gates pass; renewed scoped owner review was pending at delivery.
[Attributed direction](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#swipe-only-panel-direction--2026-11-29).
That request approved direction; the later three-area acceptance below accepts the
current standalone design. Physical Safari remains pending. Keep internal
spread/fold construction, actual content, disabled sample Listen and study controls;
independent material-lab buttons remain. Native vertical scroll, selection, pinch and
Safari-edge protection, forgiving untimed swipes, offsets, immediate settling/latest
intent and outside return remain mandatory. Remaining controls retain clear labels/states
and ≥44 × 44 targets; constitution is unchanged.

### Session 2026-11-29 — three-area standalone design acceptance

After being asked for the next observation across the current quiet/swipe UI,
collection presentation and full standalone inherited journey, the owner first said
“you can validate all 3 already”, then explicitly clarified **“Accept all three designs”**.
All three current standalone design areas are accepted, with no adjustment requested.
This supersedes their pending owner design review, including `quiet-r1` / `swipe-r1`.
[Attributed acceptance and scope](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#three-area-owner-design-acceptance--2026-11-29).

No new environment, device measurements or check outcomes were supplied. The acceptance
does not claim formal integrated-task quality/per-scenario verification or complete the
real-scene T020/T021 demonstration/review, S02 physical Safari, feature 003 T035–T040,
production or release gates. It grants no further execution, implementation, phone,
integration or Git authorization. Historical delivery checkpoints retain their attribution.

**Later continuation:** feature 003's [formal T037 review and Photo 1-only scope](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#photo-1-only-review-and-retirement--2026-11-29)
map the accepted standalone qualities and explicitly retire Photo 2's live option.
T036 preserves the actual [owner-reported full V7 pass](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r1/phone.md).
**2026-11-29 OWNER WAIVER:** remaining feature 003 T036 / QR-001 / SC-005 phone
evidence is durably waived; feature 003 acceptance is COMPLETE and phases 4/5 are closed.
Unknown facts stay unrecorded, with no further feature 003 phone follow-up.
[Current closure](../003-macro-vinyl-background/tasks.md#owner-waiver-and-current-continuation--2026-11-29)
retains no tuning and evidence reuse. Feature 002's real-component T020/T021, separate
S02 Safari and production/release gates retain their scope; this changes none of
this feature's requirements or task checkboxes.

### Session 2026-11-29 — scoped T021 review and deferred revisions

The owner reports all asked real-component review questions passing in VS Code
integrated-browser device emulation at 375 × 667 / 667 × 375 CSS pixels at 2×,
subject to deferred opening/closing/return and state-explanation revisions, and
explicitly accepts the simpler changed unwrap. Keep that unwrap rather than the
earlier exact pacing. **T021 is complete by scoped owner review and explicit override
of the earlier full pre-integration QR-005/SC-006 evidence package.** The owner
declines phone review until production and instructs that it not impede progress.
Physical-phone verification moves to production/pre-release; it no longer blocks
the pre-integration review. Unrecorded engine/version, actual viewports/zoom and
recordings remain unrecorded, without claiming agent visual or physical-device proof.

[T021-F1–F4](implementation-evidence.md#t021-scoped-owner-review-and-deferred-revisions--2026-11-29)
track continuous current-slot return, book-like opening/two-panel cue, visible
zoom-out/gather before return and removal of unnecessary state explanations in later
authorized T014–T020/T026–T027 work. Desired choreography remains required; the
reported faulty opening/fold/return is not approved. A later animation port is only
a possible approach. The owner's subsequent “proceed” authorizes T022–T027 including
T021-F1–F4, stopping at the US1 MVP checkpoint without a new commit or push.
Task completion awaits actual verification. Separate
S02 and production/release obligations and feature 003's closure retain their scope.
[Current acceptance amendment](../acceptance-scope.md#feature-002-t021-scoped-review-override--2026-11-29).

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Hold, Open, and Return One Physical Record (Priority: P1)

**T050 evidence amendment, 2026-11-30:** for production T050 only, the explicit
recording exception above substitutes documented owner live visual review for the
independent test's normal-speed recording. All stated behavior remains required.

As the visitor, I want to lift a wrapped record from its slot, unwrap my gift, study its closed cover, and open its sleeve when I choose, so that the discovery feels like handling one physical gift.

**Why this priority**: Deliberate unwrapping, the held-closed pause, and continuous physical identity are the purpose of the redesign.

**Independent Test**: With a supplied eligible wrapped discovery in a scrolled collection, use touch to inspect, pick up, hold wrapped, unwrap, hold closed, open onto the left inside panel, view right, return left, and tap outside to gather and put back. Also unwrap and return without opening, reload with working storage, and confirm the cover remains visible without an opened marking. Then open successfully onto the left with all right-panel content ready and reachable, return without visiting the right, and verify retained opened progress. Repeat with unavailable right-panel content and confirm no new opened progress. Repeat pickup with an already unwrapped record. Review a normal-speed recording for object/slot, wrapping, and two-panel continuity and verify the distinct milestones.

**Acceptance Scenarios**:

1. **Given** a scrolled viewport-filling collection and an eligible wrapped record, **When** the visitor browses by ordinary vertical scrolling, **Then** the nearby Christmas-wrapped sleeve lifts modestly automatically with its divider fixed, without a click-selected outline, full-cover-height row expansion, navigation, actual artwork/details, or changed progress. A scroll gesture never picks up a record.
2. **Given** a visible eligible record, whether automatically lifted or not, **When** the visitor taps its sleeve once, **Then** the page first positions its dated holder and extraction path fully in the usable viewport, the same object visibly leaves that holder while the collection remains unveiled, and only then centers front-facing and closed as the white/cream veil appears. It stays wrapped if it was wrapped in the box or shows its cover if already unwrapped. No prerequisite inspection tap or dedicated pickup button is required. Its source is a recognizable gap rather than a second copy; relative neighboring-slot positions stay stable through page movement. Pickup changes neither wrapping nor progress. Current eligibility and content presence are checked before any newly permitted reveal.
3. **Given** a held-wrapped gift, **When** the visitor takes no further action, **Then** it stays wrapped with fresh object activation and outside return available, without routine instructional captions or revealing/requesting its actual artwork. **When** the visitor makes a fresh tap/click on that gift with current eligibility and content, **Then** **Unwrap gift** visibly removes the Christmas wrapping from that same jacket, revealing its cover or artwork fallback and settling held closed. No dedicated unwrap button is required or displayed. Successful presentation of this usable unwrapped closed state establishes remembered unwrapping, independently of artwork loading or decorative motion completion; it does not mark the record opened. It stays closed until a separate cover tap opens it or an outside tap returns it. Neither the pickup contact nor the unwrap contact may carry through into the next action, automatically open the sleeve, play music, or contact a listening service.
4. **Given** an unwrapped held eligible record, **When** the visitor makes a fresh tap/click on its closed cover to invoke **Open sleeve**, without a dedicated opening button, **Then** the front cover turns left around its spine like a book so its outward-facing artwork is no longer visible. The motion briefly makes content on both left and right inside panels apparent, then centers the left panel for readable text with horizontal panel swipe, **Listen**, and outside-tap **Put back** available. A leftward swipe animates the view to the right panel of that same open jacket; a rightward swipe returns left. No left/right/overview buttons appear in pickup. Required text/actions do not wait for decorative motion to finish, and visiting the right panel is not automatic. Opened progress is established once the left panel is successfully readable and all right-panel content is ready and reachable by swipe, even if the visitor returns without viewing the right. Incomplete or failed right-panel content cannot establish opened progress.
5. **Given** either inside panel is being viewed, **When** the visitor taps outside, **Then** the same jacket gathers closed and returns under scenario 6, with no separate Close sleeve control or close-while-held action. Subsequent pickup shows its unwrapped closed cover; a fresh cover tap opens left again. Once opened progress has been established, panel changes and return/pickup/open create no duplicate successful-opening event.
6. **Given** a held-wrapped gift, unwrapped closed jacket, or open jacket, **When** the visitor selects **Put back**, **Then** an open jacket gathers closed first, the page accurately positions the current selected dated holder for visible reinsertion, the veil fades while the same jacket moves toward it, and the jacket then visibly slides in. Browsing resumes at that final selected-holder position without restoring an obsolete pickup offset, jumping to the top or rearranging neighboring records. A gift returned before unwrapping stays wrapped; a successfully unwrapped jacket stays unwrapped and shows its cover in the box. Returning creates no progress event. Interruption and reduced-motion settling remain available without waiting for these decorative stages.

---

### User Story 2 - Inspect Without Losing the Surprise (Priority: P1)

As the visitor, I want to distinguish wrapped and unwrapped records alongside available, opened, locked, and unavailable states while browsing, so that touching the box does not unexpectedly reveal or record a discovery.

**Why this priority**: Physical realism must preserve deliberate reveal and daily anticipation.

**Independent Test**: Prepare wrapped-eligible, unwrapped-but-unopened, opened-supplied, future-populated, future-empty, released-empty, and opened-empty dates. Inspect each with controlled dates/progress and compare labels, wrapping/covers, actions, and both progress milestones without needing a successful pickup. Include restored unwrapped-but-unopened progress after rollback: its cover remains available but first sleeve opening stays locked until release.

**Acceptance Scenarios**:

1. **Given** an automatically lifted record, **When** browsing moves to another sleeve, **Then** the prior sleeve settles and only the nearby sleeve lifts, without unwrapping, revealing discovery details, or changing progress. Tapping any eligible visible sleeve directly requests pickup; no click-selected inspection state is needed.
2. **Given** a never-unwrapped future record, populated or empty, **When** it is tapped, **Then** it stays lower with restrained feedback, Christmas wrapping, an opening-date/midnight label, and no pickup. The response does not disclose whether content is supplied.
3. **Given** a released or opened known date with unavailable content, **When** it is inspected, **Then** unavailable feedback, **Try again**, and return to browsing are available, with no pickup. A never-unwrapped record keeps its wrapping; an already unwrapped record uses a generic cover fallback. Retained opened markings remain; another discovery is never substituted.
4. **Given** a record without retained opened progress, **When** its date moves backward or content becomes unavailable before pickup, unwrapping, or sleeve opening, **Then** newly revealing actions use the current state and provide locked/unavailable feedback without an invalid reveal or progress event. Remembered unwrapping survives rollback: while content is supplied, its cover remains visible in the box and may be picked up, but **Open sleeve** is disabled with the opening-date/midnight label until release. Content loss retains both milestones and uses unavailable feedback without artwork or pickup.
5. **Given** a visible calendar crosses midnight or resumes, **When** availability refreshes, **Then** inherited date behavior applies, including the 60-second visible-update limit and rechecking before a new reveal; earlier supplied discoveries remain eligible and never-unwrapped future records remain locked.

---

### User Story 3 - Revisit and Read Through Interruptions (Priority: P2)

As the visitor, I want to handle opened records and read their notes comfortably on my phone, so that long content, imperfect artwork, and interrupted movement do not disrupt my collection.

**Why this priority**: The tactile experience must remain useful for repeated listening and small-screen reading.

**Independent Test**: Start with retained opened progress, current supplied content, long text, and missing/non-square artwork. Revisit, listen, return, rotate or background during motion, and repeat with reduced motion. Also restore unwrapped-but-unopened progress and verify cover access without an opened marking or a repeated unwrapping step. Cover every supported selection type, including a custom label, using the same physical handling and verifying the authored type inside.

**Acceptance Scenarios**:

1. **Given** a supplied record with retained opened progress, including records opened before this redesign and after rollback, **When** it is browsed, inspected, picked up, and opened, **Then** it is already unwrapped, shows its current authored cover or artwork fallback, and its current discovery remains readable without another first reveal or duplicate progress event. Pickup ends held closed with **Open sleeve**, without requiring unwrapping again.
2. **Given** previously unwrapped or opened content is edited, deleted, or restored in a later loaded deployment, **When** the visitor returns, **Then** its dated identity and each earned milestone remain, with current content when present or unavailable/retry feedback when absent. An unwrapped-but-unopened record does not gain an opened marking from a content change.
3. **Given** long titles, credits, paragraphs, or unbroken text at every target viewport, **When** the sleeve is open, **Then** each inside panel's complete text is readable by ordinary vertical scrolling, with a deliberate horizontal swipe to view the other panel. Reading within a panel does not require horizontal scrolling or precision dragging. The selected panel and essential actions remain usable with Safari controls visible and after rotation; swipe access remains available after the initial opening animation.
4. **Given** missing, delayed, failed, or non-square artwork, **When** a permitted cover or discovery is shown, **Then** the jacket keeps its shape and readable content/actions remain usable; supplied artwork keeps its proportions and meaningful edges through a complementary border or generic fallback as needed.
5. **Given** pickup, unwrapping, folding, a left/right panel transition, or return is in progress, **When** the visitor repeats actions, invokes outside return, uses Back/Forward, rotates, or backgrounds/resumes, **Then** there is one usable scene, at most one visible active record, correct authorization, no duplicate unwrapping/opening event, and a return to the selected date. Rotation/resume preserves the selected inside panel when continuing to read. If spatial return is impossible, a coherent short settle/fade locates the divider.
6. **Given** reduced motion, **When** the same journey is completed, **Then** every state, explicit action, both inside panels, content item, and return destination remains available through instant placement or restrained fades rather than required spatial movement. The inside opens on the left with swipe access to the right; reaching the second panel never depends on seeing a moving two-panel preview.
7. **Given** readable content, **When** **Listen** is selected, **Then** only that explicit choice follows the existing external destination; service failure leaves the discovery readable and return usable.
8. **Given** a song, album, live performance, or another supported selection including a custom type label, **When** the visitor picks it up, unwraps it if needed, opens the sleeve, and views either inside panel, **Then** it uses the same jacket, wrapping, labelled actions, and two-panel transitions as every other type. Its supplied artwork or fallback, authored type, and complete discovery content remain available, without presenting the jacket as evidence of a vinyl release.
9. **Given** either readable inside panel, **When** the visitor deliberately swipes horizontally within the reading region toward the other panel, **Then** its panel command runs (leftward to right inside, rightward to left inside), without left/right/overview buttons. Vertical/ambiguous gestures remain scrolling; cancelled, short or outward-at-boundary gestures do not switch. Controls, text selection, pinch and Safari edge navigation remain usable. Swipes require no precision drag or timed flick and create no progress.

### Edge Cases

- **Return before or after unwrapping**: Pickup followed by return without unwrapping leaves the gift wrapped and saves no new progress. After successful unwrapping, returning the closed jacket leaves its cover visible in the box; successful restoration after reload or tab/browser closure preserves that unwrapped-but-unopened state without an opened marking. Returning cannot itself create progress.
- **Failure, cancellation, stale work**: Failed eligibility/content checks cannot unwrap a gift or create progress. Unwrapping succeeds when its eligible unwrapped closed jacket is successfully presented with usable actions and cover or artwork fallback; sleeve opening succeeds when the left inside panel is readable and all right-panel content is ready and reachable. Missing, failed, or incomplete right-panel content prevents new opened progress and requires applicable loading/error feedback and recovery while preserving return actions. Cancellation or failure before each respective boundary cannot save that milestone. Repeated actions cannot create duplicate events; decorative animation completion or the brief two-panel preview is not a success boundary. Failure after a successful boundary does not erase earned progress, so failed sleeve opening leaves successful unwrapping intact.
- **Rollback while holding**: Before unwrapping, loss of eligibility prevents disclosure and returns the gift safely, still wrapped, with locked feedback. After successful unwrapping but before opened progress, retain the revealed cover and held-closed/return actions while disabling **Open sleeve** with the opening-date/midnight label until release. Previously opened supplied discoveries remain fully accessible and unwrapped.
- **Cold links and reload**: A date address alone cannot unwrap a gift or authorize previously undisclosed artwork/details; fresh deliberate intent remains necessary without retained permission. Restored unwrapped progress permits its current cover without another unwrap action but grants neither opened progress nor first sleeve opening before release. Opened links retain existing access guarantees and restore unwrapped. Their restored physical pose is a planning detail, not approval of the old plan's held-pose suggestion.
- **Unknown date or missing calendar**: Unknown dates offer brief unavailable feedback and **Back to calendar**, without retry; a missing calendar offers **Try again**. Known released/opened unavailable dates offer retry and return. None substitute another record or save progress.
- **Unavailable or invalid saved progress**: Each milestone uses silent best-effort saving/restoration. Failed saving leaves successful unwrapping or opening usable for the current visit; reload may lose the unsaved milestone. Invalid, unknown-date, or other-edition entries cannot grant access. Recoverable valid milestones remain, including after rollback. Valid opened progress, including older saved history without a separate unwrapped milestone, always restores unwrapped; unwrapped progress alone never implies opened.
- **Rotation, Safari controls, or lost slot geometry**: Position and remeasure the current selected holder and visible extraction/insertion path using the usable viewport and document range, not an obsolete departure rectangle. Short landscape/visible-controls fitting and document-end placement remain design details, with no approved numeric target or successful fallback claim. If continuity cannot be maintained, settle coherently and locate the selected divider. Preserve relative slot layout and the resulting selected-date browsing position.
- **Rapid switching and exit**: Changing inspection, repeatedly choosing left/right inside panels, returning during pickup/unwrapping/folding/panel movement, or repeated Back/Forward leaves a usable scene and normal browsing/reading. Outside-tap **Put back** works from either panel or during a panel transition, gathering before return. Recovery never requires decorative movement to finish.
- **Two inside panels**: Both panels contain discovery content and remain part of the same open jacket. Reaching right-panel content cannot depend on the initial brief spread view. Panel switching uses deliberate forgiving horizontal swipes, preserves access to full text, and does not turn another leaf or reopen the jacket. Returning after only the left panel retains opened progress if all right-panel content was ready and reachable at the successful opening. No per-panel visited or reading-completion milestone is required.
- **Long text and cover text**: Reading takes precedence over literal square inner-panel dimensions. Christmas wrapping conceals actual artwork, including any title/artist printed on it, until deliberate unwrapping. Unwrapping reveals the cover only; separately displayed discovery details wait for **Open sleeve**.
- **Midnight, catch-up, and year boundaries**: Earlier discoveries do not expire while held/read. December 25 and later years retain catch-up/revisit behavior. Handling never advances or restarts the schedule.
- **Mid-journey motion preference or artwork changes**: The current object remains identifiable and usable. Loading does not resize or duplicate it. Each date's wrapping and generic cover fallback remain stable across visits. Reduced motion preserves the explicit unwrapping step through instant removal or a restrained fade.
- **Selection types**: Songs, albums, live performances, other supported selections, and custom type labels use the same wrapped jacket and two-panel experience. Authored type labels remain readable; missing artwork uses the shared fallback, not a type-specific physical design. The jacket never implies that the selection was released on vinyl.
- **Swipe arbitration**: Reading scroll, ambiguous/diagonal motion, text selection, multi-touch and browser-edge gestures must not be mistaken for panel intent. Swipes never cycle beyond the two panels. A cancelled gesture cannot cause a late switch; ordinary reading input and outside return supersede travel through the same latest-intent rules.

## Requirements _(mandatory)_

**2026-11-29 animation-only UI clarification (FR-007/008/014/015):** the owner requests
removal of pickup-study interruption buttons, including See cover now and Read
left/right now. Do not expose dedicated skip controls or add replacement special
gestures. Ordinary fresh object/panel intent, existing reading-touch settling and
outside return MUST remain immediately usable during decoration, with no animation
input lockout. Internal settling/cancellation/reduced-motion and progress boundaries
are unchanged. The independent material lab keeps its demonstration controls.
[Authorization, delivered revision and evidence](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#animation-skip-removal--2026-11-29).
The subsequent combined simplified UI acceptance above includes delivered `skip-r1`;
it adds no requirement or verification result.

### Functional Requirements

- **FR-001 — Collection and slots**: Retain all 24 chronological dated dividers, visible availability labels, edition/year and schedule context, and Help. The collection MUST form the viewport-filling browsing experience with ordinary page-level vertical scrolling, not an embedded scrollable section. Sleeves MUST share a coherent plane and scale with overlap and recognizable source-slot relationships. Literal illustrated box floor/sides/front lip are retired by the 2026-11-28 music-direction review; floating dated sleeves and a subdued photographic music-space background are permitted design directions. Jackets MUST nearly fill their dated dividers independently of cover typography; date-only labels MUST sit on deliberately designed divider tabs without duplicating record-state text there. Availability feedback MUST remain clear elsewhere. Neighboring slots MUST retain their relative positions during inspection, pickup and return; deliberate page positioning may move the collection together, without independent slot rearrangement.
- **FR-002 — Browse and inspect**: Ordinary vertical touch scrolling MUST remain available and MUST NOT trigger pickup. In normal motion, a nearby sleeve MUST lift modestly automatically with browsing; moving onward settles the prior sleeve. No click-selected/focused inspection UI or prerequisite inspection tap is required. Browsing MUST NOT navigate, unwrap, request/disclose authored artwork for wrapped records, expose discovery details, or change progress. Previously unwrapped records MUST show their current supplied cover or artwork fallback. Browsing and return MUST NOT insert a full-cover-height action row.
- **FR-003 — Availability**: Pickup MUST be available only for currently eligible supplied records or valid remembered unwrapped/opened supplied records. Never-unwrapped locked records and all unavailable records MUST stay lower with restrained touch feedback and the applicable opening-date or unavailable/retry message. Never-unwrapped records MUST retain their Christmas wrapping; unwrapped unavailable records MUST use a generic cover fallback. Never-unwrapped future populated/empty records MUST disclose no difference in content presence. After rollback, remembered unwrapped-but-unopened supplied records MUST retain cover viewing and pickup, but **Open sleeve** MUST stay disabled with the opening-date/midnight label until release. Opened supplied records MUST retain full access; unavailable records MUST retain each earned milestone and any opened label.
- **FR-004 — Pickup continuity**: One deliberate tap on an eligible sleeve MUST invoke pickup directly, without a dedicated pickup button or prior inspection tap, whether that sleeve is automatically lifted or not. In normal motion, pickup MUST first position the page accurately so the selected dated holder and extraction path are fully visible, then visibly draw the same wrapped gift or unwrapped jacket out with the collection unveiled, and only then center it to a frontal held pose while introducing the white/cream veil. Use actual current on-screen slot/proportions with coherent scale, depth and shadows. Pickup MUST preserve wrapping state and MUST NOT create progress. The source gap, divider and selected-date context MUST remain identifiable, with no second visible object or unrelated panel replacing it. Exact placement and extraction geometry remain design details; FR-014/015 preserve immediate interruption and reduced-motion settling.
- **FR-005 — Holding and unwrapping**: Pickup MUST end in a stable **held-wrapped** state for a wrapped record, or **held-closed** for an unwrapped record. A fresh tap/click on the held wrapped record MUST invoke **Unwrap gift**, without routine action/state captions or a dedicated unwrap button; actual permission/loading/error feedback remains required. This action MUST recheck current eligibility/content and visibly remove the wrapping from that same jacket, revealing its cover or artwork fallback and ending held closed. Successfully presenting that usable unwrapped closed state MUST establish only the unwrapped milestone under FR-011. Opening the sleeve MUST require a separate fresh tap/click under FR-007. Each contact MUST invoke at most one pickup/unwrap/open command, including synthesized click events; non-tap gestures, selection and cancelled contacts MUST NOT reveal. Outside return remains reachable throughout. Both held states MUST last until further input, without automatic unwrapping, sleeve opening, playback, or listening-service contact; availability changes follow FR-003/FR-013.
- **FR-006 — Materials**: Christmas wrapping MUST visibly enclose and conceal the jacket until deliberate unwrapping. The revealed jacket MUST have a square frontal cover, visible thickness, coherent spine/edges/inner surface, matte cardboard/paper appearance, and consistent lighting/contact and cast shadows through lift, hold, unwrap, fold, and return. Artwork MUST follow the surface without distortion. Utility controls MUST sit outside wrapping/artwork; the held silhouette MUST be the wrapped gift or jacket rather than a surrounding title bar or rounded card. Exact material values remain design-review details.
- **FR-007 — Physical opening and panel focus**: **Open sleeve** MUST be invoked by a fresh tap/click on the unwrapped held-closed cover, distinct from pickup and unwrapping, without routine action/state captions or a dedicated opening button; actual permission/loading/error feedback remains required. The object target MUST be at least 44 × 44 CSS pixels; required actions MUST remain usable without waiting for decorative motion. The front cover MUST turn left around its spine like a book, making its outward-facing artwork invisible and revealing the same jacket's two inside panels. Normal-motion opening MUST briefly show that both panels contain content, then center the left inside panel for reading. A deliberate leftward swipe MUST animate the view to the right inside panel without closing, reopening, or turning another leaf; a rightward swipe MUST return left. Pickup MUST NOT expose View left inside, View right inside or See both halves buttons. Both panels MUST remain spatially connected parts of the same jacket, not separate appended articles or unrelated cards. Newly revealing content MUST recheck current eligibility and presence. Every composition MUST satisfy reading and touch requirements.
- **FR-008 — Read and listen**: The left and right inside panels MUST both contain discovery content and together provide the full current title, creator, selection type, at least one nonempty trivia item or note, and all additional supplied text. Trivia/notes MUST be distinguishable. Each panel MUST support complete readable text with ordinary vertical scrolling rather than shrink text to fit a square. Horizontal swipe access to the other panel, **Listen**, and outside-tap **Put back** MUST remain available from either panel; access MUST NOT require precision dragging or viewing the opening preview. Decorative movement MUST NOT delay reading or actions, including selecting the other panel or exiting before a transition finishes. Listening MUST be explicitly chosen, external, without autoplay, and independent of reading availability. Panel content allocation is a later design detail using existing authored content; no additional authoring fields are required.
- **FR-009 — Gather and return**: There MUST be no dedicated **Close sleeve** control or separate close-while-held action. **Put back** is invoked by tapping the surrounding outside area, with an ample ≥44 × 44 reachable target, without a routine outside-tap hint or dedicated button. Its light veil is introduced only with centering; the return target MUST remain reachable throughout positioning, unveiled extraction, unwrap, fold, panel travel, veil fade and insertion. Jacket/control taps, text interaction, scrolling and non-tap gestures MUST NOT accidentally close or return. **Put back** MUST work from held-wrapped, held-closed and either inside-panel state, including during opening/panel travel: gather open leaves closed first, accurately position the current selected dated holder, fade the veil while moving toward it, then visibly slide the same jacket in. Repeated return may settle immediately; stale pickup/open/panel work MUST NOT override return. Resume browsing at the final selected-holder position, without snapping to an obsolete pre-pickup offset. Returning MUST preserve wrapping state: gifts returned before unwrapping remain wrapped, and successfully unwrapped jackets remain unwrapped with their cover visible in the box. Subsequent pickup MUST present that closed cover, with a fresh **Open sleeve** tap starting left again. Remeasure after page/viewport changes; if spatial return is impossible, use a short coherent settle/fade and restore the selected divider without jumping to the start.
- **FR-010 — Wrapping and covers**: Never-unwrapped records MUST use Christmas wrapping stable for the edition/date and independent of title, artist, type, content presence, and listening service. Their actual artwork MUST NOT be requested or disclosed during browsing, inspection, or pickup. Explicit eligible **Unwrap gift** permits first artwork disclosure while leaving the jacket closed. Previously unwrapped supplied records MUST show their current cover in the box, on inspection, and on pickup; missing/delayed/failed artwork MUST use a generic cover fallback without rewrapping. Unavailable content MUST NOT disclose artwork. Missing/delayed/failed/non-square art MUST preserve jacket shape, meaningful artwork edges/proportions, reading, and actions.
- **FR-011 — Saved progress**: The calendar MUST remember unwrapped and opened as separate edition/date milestones. Explicit eligible unwrapping MUST establish unwrapped progress only when the closed jacket with its cover or artwork fallback and usable actions is successfully presented. After explicit eligible **Open sleeve**, opened progress MUST be established only once the left inside panel is successfully readable and all right-panel content is ready and reachable by swipe. Visiting the right panel, scrolling through every passage, or completing a reading sequence MUST NOT be required. Missing, failed, or incomplete content on either panel MUST prevent new opened progress. Neither milestone MUST wait for artwork loading or decorative motion completion, and the brief spread preview alone MUST NOT establish opened progress. Browsing, inspection, pickup, return alone, and repeated actions MUST NOT establish new progress. Eligibility/content failures and abandoned work before the respective boundary MUST NOT create its milestone. Both milestones MUST use silent best-effort saving/restoration and remain usable for the current visit if saving fails, extending calendar FR-010/FR-012 without changing D1's separation of unwrapped and opened.
- **FR-012 — Revisit**: Each earned milestone MUST preserve edition/date identity through reload and tab/browser closure when restoration succeeds, rollback, and content edits/deletion/restoration. Restored unwrapped-but-unopened records MUST show current supplied covers or artwork fallback in the box and start held closed on pickup, without an opened marking or repeat unwrapping. Previously opened records, including valid progress from before this redesign, MUST also restore unwrapped and retain full current supplied discovery access. Current content or unavailable feedback MUST appear without another first reveal. Physical closing/reopening MUST NOT create a new progress event. Opened progress MUST imply unwrapped; unwrapped progress alone MUST NOT imply opened.
- **FR-013 — Date and failure handling**: Newly revealing actions and visible resume MUST use current eligibility; a visible calendar MUST reflect date changes within 60 seconds. Loss of eligibility before successful unwrapping MUST prevent disclosure. Remembered unwrapping MUST preserve already disclosed cover access after rollback but MUST NOT bypass eligibility for a first readable sleeve opening. Content loss MUST prevent new disclosure while retaining earned milestones. Loading, unavailable, disabled, successful, and failed interactions MUST provide clear experience-focused feedback and applicable retry/return; saving failures stay silent. Another record MUST never substitute for missing content.
- **FR-014 — Navigation and interruption**: Back/Forward, valid date links, reload, repeated taps, rotation, and background/resume MUST preserve reveal permission and one usable scene. Rotation/resume while reading MUST preserve the selected inside panel; interrupted or repeated panel actions MUST settle on one usable panel with the other still reachable. A date address alone MUST NOT authorize unwrapping or previously undisclosed artwork/content. Exit during movement, including page positioning, extraction or insertion, MUST be honored without awaiting completion; stale work MUST NOT unwrap/reopen/save an abandoned record or restore obsolete page coordinates. Return MUST restore the selected date's current collection context whenever that date exists. Deliberate page positioning establishes the final browsing position; retaining the original numeric scroll offset is not required.
- **FR-015 — Motion**: Normal motion MUST distinguish modest in-box lift, page positioning followed by visible unveiled extraction and then centering/veil, Christmas-paper unwrapping, book-like spine fold with a brief two-panel view, left/right panel movement, and reverse return. Return gathers closed first if open, positions the holder, approaches as the veil fades, then visibly inserts. Use departure, travel, deceleration and settle rather than identical slides/fades or persistent wobble. Unwrapping MUST visibly remove paper from the same jacket and settle it unwrapped and closed, without opening the sleeve or replacing it with an unrelated object. Opening MUST settle on the left inside panel; movement to the right MUST require its own action. Reduced motion MUST preserve explicit unwrapping, left-first reading, swipe access to both panels and all other states/actions through instant positioning/placement/removal or restrained fades, without requiring animated extraction/insertion or a moving spread preview. Progress and usable controls MUST NOT depend on decorative movement completing.
- **FR-016 — Type coverage**: Every existing discovery type, including custom type labels, MUST use the same generic record-jacket construction, Christmas-wrapping flow, explicit unwrapping/opening actions, and left/right inside-panel experience. Each selection MUST retain its authored identity, clearly readable type label inside, complete discovery content, and supplied artwork or shared fallback. Type-specific physical designs MUST NOT be introduced by this feature. The jacket MUST NOT imply an actual vinyl release, and the existing content authoring model MUST remain sufficient.
- **FR-017 — Panel swipe**: The feature MUST support a deliberate leftward swipe in the inside reading region to view right and a rightward swipe to return left through the existing panel commands. Under the owner's 2026-11-29 supersession, swipes are the sole user-facing panel switch in pickup; left/right/overview buttons MUST NOT appear. Vertical or ambiguous movement MUST preserve native scrolling; controls, text selection, multi-touch and browser-edge navigation MUST NOT be intercepted as panel intent. Short/cancelled gestures and outward gestures at a panel boundary MUST NOT switch or wrap. No precision drag, minimum flick speed or forced animation wait is required. Preserve visit-local panel offsets, immediate settling/latest intent and outside-return precedence. Reduced motion and interruption MUST retain the same destinations, without new progress or an extra leaf turn.

### Experience and Quality Requirements

- **QR-001 — Touch/readability**: Actions MUST have clear labels/states and at least 44 × 44 CSS-pixel targets, without hover, physical keyboard, timed double taps, individual-record dragging, or precision gestures. Long text and controls MUST remain readable/reachable without ordinary horizontal scrolling at 375 × 667 portrait and 667 × 375 landscape CSS layouts at 2×, with rotation and visible Safari controls. Verify actual layout/visual viewports and zoom on the phone.
- **QR-002 — Acceptance environment**: Required support is iPhone SE (2nd generation, A2275), iOS 27.2.1 and its bundled Safari (27.2 release line), per [current acceptance scope](../acceptance-scope.md). Before release, verify the physical phone, recording actual viewports/density/zoom, installed iOS and Safari/WebKit versions, outcomes and console warnings, including actual background/resume. The former Safari 15.8+ floor and first-generation-SE matrix are retired. Desktop/emulated results are supplementary. Keyboard, assistive-technology, formal accessibility-conformance, other-device/browser and installation checks are outside required acceptance scope.
- **QR-003 — Governance and usable response**: Constitution 3.0.0 applies to collection scrolling, wrapping/artwork, pickup/unwrapping/folding/panel movement/return and reading. Formal performance budgets and benchmark/timing gates are retired by owner decision. Decorative movement MUST NOT block reading, actions or interruption; SC-004 defines this functional outcome.
- **QR-004 — Verification**: Later planning MUST map scenarios/edge cases to deterministic behavior checks for dates, progress, failures, content changes, navigation, and interruptions, plus recorded visual/touch evidence for materials and continuity. Motion duration/completion MUST NOT prove successful opening. Inherited calendar acceptance remains applicable.
- **QR-005 — Owner design review**: Before broad integration, the owner MUST review a live limited demonstration of lift, wrapped hold, unwrapping, held cover, book-like fold, brief two-panel view, left-first reading, animated right/left panel switching, and return at target screen sizes. Approval concerns construction, Christmas-paper removal, cover study, movement, discovering the second inside panel, and readable composition. Still images or functional tests alone cannot approve physical feel. The draft plan's prototype implementation is not prescribed here. The 2026-11-29 scoped T021 decision above satisfies this pre-integration gate with deferred revisions and evidence; production/pre-release verification remains required.

### Open Decisions — Owner Clarification Required

All formerly open decisions in this section are resolved. The owner approved D1's gift-wrapping flow and separate remembered milestones, D2's two-panel choreography and opened-progress boundary, and D3's shared jacket experience across types. The selected behavior is integrated into the requirements and acceptance criteria; no decision here blocks planning.

#### D1 — Cover disclosure and saved opened progress

**Context**: The calendar saves an opening after a successfully displayed discovery. Actual artwork can disclose the title/artist before reading, so the owner has introduced Christmas wrapping and a distinct unwrapping action.

**Approved flow**: Never-unwrapped records are wrapped in the box and remain wrapped on pickup. **Unwrap gift** removes the paper with an animation and reveals the unwrapped closed jacket. **Open sleeve** is a separate action. Previously unwrapped records show their covers in the box and on pickup; previously opened records remain unwrapped. Pickup alone changes neither wrapping nor progress. This supersedes the earlier pickup-based cover proposals.

**Decision — resolved, option A**: Remember successful unwrapping separately so the cover stays visible on later visits. Save opened progress only when the complete inside is successfully displayed. An unwrapped-but-unopened record has no opened marking. Both milestones use silent best-effort persistence; valid existing opened progress implies unwrapped.

**Boundaries and retention**: Successful unwrapping presents the eligible unwrapped closed jacket with its cover or artwork fallback and usable actions. Successful sleeve opening presents the complete readable discovery as clarified by D2: the left panel is readable and all right-panel content is ready and reachable, without requiring a right-panel visit. Decorative animation completion and artwork loading establish neither boundary. Returning or a later failure does not erase an earned milestone. After rollback, retained unwrapping preserves cover viewing/pickup but does not grant a first sleeve opening before release; retained opened progress preserves full access. Content loss keeps milestones but shows unavailable feedback without artwork or pickup.

D1 resolves wrapping/artwork, the separate progress milestones, and their return, failure, reload, rollback, and repeat-action behavior across FR-002–FR-015, all three user stories, progress entities, and related edge cases.

#### D2 — Portrait sleeve composition

**Approved choreography**: The front cover turns away like a book, hiding its outward-facing artwork. The opening motion briefly reveals content on both inside halves, then centers the left inside panel for reading. Under the later 2026-11-29 input direction, leftward/rightward swipes move to the right/left panel through the same commands. The jacket stays open and spatially continuous while the view moves. This replaces the earlier single-panel/spread alternatives.

**Reading guarantees**: Both panels contain discovery content, each supports full readable text, and swipe access to the other remains usable after the initial animation. **Listen** and outside-tap **Put back** remain reachable from either panel. Left-first opening and both-panel access also apply with reduced motion and after orientation changes; decorative movement cannot block reading or actions.

**Decision — resolved, follow-up option A**: Save opened progress once the left inside panel is successfully readable and all right-panel content is ready and reachable by the current panel input (swipe under the later 2026-11-29 direction). Visiting the right panel is optional; opened means successfully opening a complete discovery, not completing a reading sequence. Returning after only the left retains opened progress. Missing, failed, or incomplete right-panel content prevents new opened progress. The brief spread preview and decorative motion completion establish no milestone.

D2 resolves FR-007–FR-009/FR-011/FR-014–FR-015, the two-panel user scenarios, entities, success criteria, and visual approval. Panel content allocation remains a design detail using existing authored content.

#### D3 — Jacket interpretation across music types

**Context**: The calendar supports songs, albums, live performances, and other labelled selections, including custom labels. The physical object represents a musical gift rather than a release format.

**Decision — resolved, option A**: Every supported selection uses the same generic record jacket, Christmas wrapping until unwrapped, supplied artwork or shared fallback, and two-panel inside with the same labelled actions and transitions. The authored selection type remains clearly labelled inside. No type-specific physical designs or claims of an actual vinyl release are introduced.

D3 resolves FR-016, User Story 3 scenario 8, and SC-003/SC-006 type coverage. The existing authoring model, content fields, and supported types remain inherited.

### Key Entities _(include if feature involves data)_

- **Edition and Dated Slot**: Inherited stable calendar identity and one of 24 dated entries. The slot remains identifiable while the jacket is held, even when content is unavailable or changes.
- **Record Jacket**: The shared visual object for every selection type's slot, including Christmas wrapping until unwrapped, front cover, spine, thickness, and left/right inside panels containing the discovery. Inspected, held-wrapped, held-closed (unwrapped), readable-left, readable-right, and returning poses are distinct from saved progress. The front artwork faces away while open. Artwork and authored type vary with the discovery; construction and handling are shared and imply no vinyl-release format.
- **Inside Panel Focus**: The left or right inside panel currently centered for reading; this is a viewing state, not a new discovery or a separate jacket. Opening selects left; swipes move between panels; outside return gathers the jacket. The two panels use existing authored discovery content, without new authoring fields. Per-panel visits are not progress milestones and are not required to establish opened progress.
- **Musical Discovery**: Inherited current title, creator, type, optional artwork, full trivia/notes, and listening destination. This specification requires no new authoring fields.
- **Opened Progress**: Inherited edition/date milestone established after explicit eligible sleeve opening when the left inside panel is successfully readable and all right-panel content is ready and reachable, with silent best-effort saving/retention. Visiting the right panel or reading every passage is not required. Retained opened progress always implies unwrapped, independently of content availability and the current pose, and preserves full supplied discovery access after rollback.
- **Wrapping State and Unwrapped Progress**: Wrapped or unwrapped for the edition/date, backed by a separately remembered successful-unwrapping milestone. Explicit eligible unwrapping establishes it when the closed jacket is successfully presented with its cover or artwork fallback and usable actions. Silent best-effort restoration preserves unwrapped-but-unopened across visits without marking it opened; rollback retains cover access but not permission for first sleeve opening before release. Existing opened progress also restores unwrapped. Pickup/return preserve state; content changes do not erase it. These milestones require no new authored content fields.

## Success Criteria _(mandatory)_

### Measurable Outcomes

**T050 evidence amendment, 2026-11-30:** SC-001's production recording evidence is
replaced only for T050 by documented owner live visual review under the explicit
exception above. Its continuity criteria and phone-dependent requirements remain.

- **SC-001 — Physical continuity**: In every normal-motion recording of inspect → pickup → hold wrapped → unwrap → hold closed → open onto left inside → view right → view left → outside-tap gather/return at both target orientations, exactly one jacket visibly belongs to the chosen date. The outward-facing cover becomes invisible during opening, both inside panels briefly appear, and the view settles left before an explicit right-panel action. Previously unwrapped records skip wrapping/unwrapping without changing identity. There are zero visible duplicates, teleports, full-cover-height inspection expansions, wrong-slot returns, or spontaneous rewrapping on return. An impossible spatial return uses the specified fallback and restores the selected divider.
- **SC-002 — Intent**: Every held-wrapped and held-closed check preserves its state for at least 10 seconds without input; actual holding has no time limit. Unwrapping and sleeve opening each require separate explicit actions, and left-first reading never automatically advances to the right. Wrapped browsing/inspection/pickup produce zero actual-artwork requests, discovery disclosures, or progress events. Successful unwrapping ends closed and earns only unwrapped progress. Opened progress begins only when the left inside panel is readable and all right-panel content is ready and reachable; closing without a right-panel visit retains that milestone, while incomplete/failed content on either panel cannot create it. All return, reload/tab/browser restoration, failure, rollback, and repeated-action checks preserve the applicable milestones and reveal permissions, with zero premature opened markings or duplicate events. Existing valid opened progress always restores unwrapped.
- **SC-003 — Small-screen completion**: All critical touch journeys succeed at 375 × 667 and 667 × 375 CSS layouts at 2× and the phone's actual visible-controls viewports, including long text, swipe-only switching both ways, artwork failures, rotation and reduced motion. Every supported selection type, including a custom label, completes the shared handling journey with its authored type readable inside and no missing content. The other panel remains reachable without the opening animation; **Listen** and outside-tap **Put back** work from either panel. There are zero clipped/unreachable essential controls, inaccessible passages or ordinary horizontal-scrolling requirements within a panel. Remaining control/object/return targets meet 44 × 44 CSS pixels. The physical A2275/iOS 27.2.1 bundled-Safari checks pass before release.
- **SC-004 — Motion-independent usability**: Available content and actions remain usable without waiting for decorative motion. During opening or either panel transition, the visitor can settle immediately to readable content, select the other panel, or tap outside to gather and return; interruptions leave the correct usable destination. The intended visitor can reach both panels' complete discovery and Listen by touch without assistance. No numeric loading, action-response, timed first-use or benchmark batch is required; the previous timing gate was retired on 2026-11-27.
- **SC-005 — Resilience**: Every defined interruption, navigation, reduced-motion, and inherited calendar-regression check reaches a correct usable state: zero unauthorized future disclosures, duplicate milestone events, wrong-record substitutions, or stranded reading/return actions. Retained progress and unavailable behavior agree with the original calendar and D1's separate unwrapped/opened milestones, including silent failed saves and recovery of valid older opened history.
- **SC-006 — Physical-feel approval**: Before broad integration, owner review of normal-speed interaction records approval for all five qualities: believable cardboard construction/lighting, Christmas wrapping visibly removed from the same jacket to a closed resting state, a studyable closed cover, one recognizable object opening book-like into two discoverable inside panels with left-first focus and animated switching, and coherent return. Review must cover the shared treatment for songs, albums, live performances, and other supported types, including a custom label, without implying a vinyl release. This is owner design review, not a visitor survey or approval of a rendering technique. The 2026-11-29 scoped T021 decision above supersedes the full pre-integration package: simpler unwrap accepted, T021-F1–F4 deferred, phone review moved to production/pre-release, and missing evidence unrecorded. This does not approve the faulty choreography.

## Assumptions

- **Audience**: One visitor on confirmed iPhone SE (2nd generation, A2275), iOS 27.2.1 and bundled Safari. The standard 375 × 667 / 667 × 375 layouts at 2× and actual browser-controls viewports define coverage; see [acceptance scope](../acceptance-scope.md).
- **Authority**: Original calendar behavior and constitution 3.0.0 apply except for explicitly approved intentional changes. Historical evidence is retained. Draft-plan suggestions are not approved technical decisions.
- **Resolved choices**: D1's gift-wrapping flow and separate remembered unwrapped/opened milestones, D2's two-panel choreography and opened-progress boundary, and D3's shared jacket experience are owner-approved and integrated into dependent scenarios, requirements, and success criteria. No unresolved D1–D3 choice is delegated to implementation.
- **Content**: Existing edition/date identities, supported types, content fields, and maintenance rules suffice. Sample content, intentional empty-date schedules, and listening destinations still depend on original publication approvals; this redesign grants none.
- **Dependencies**: Connectivity supports loading the calendar and following listening links. Artwork/service failures cannot block supplied text. The existing frontend-only, statically hosted boundary remains governed by AGENTS.md and the constitution.
- **Design details**: Texture/lighting values, movement durations, allocation of existing discovery content between inside panels, and intermediate navigation poses can be evaluated during later planning/design review. Both inside panels must contain content and support complete reading with swipe switching. The draft's timing ranges, prototype setup, and technical choices are not acceptance commitments.
- **Verification ownership**: Behavior checks, the complete live owner review and real-device release checks remain later delivery gates. R3.C6's existing design is owner-accepted; no new runtime/device result follows from that instruction. Formal performance acceptance is retired. The [future study briefs](design/study-follow-ups.md) do not authorize production integration.
