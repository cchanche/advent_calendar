# Feature Specification: Physical Record Opening

**Feature Branch**: `main` (existing trunk)

**Feature Directory**: `specs/002-physical-record-opening`

**Short Name**: `physical-record-opening`

**Created**: 2026-11-24

**Status**: Draft — canonical specification for this feature; owner decisions D1–D3 remain unresolved. Not ready for planning or implementation approval.

**Input**: Create a standalone physical-record opening redesign from the existing interaction draft. Preserve holding the closed record before opening, realistic materials, and continuous movement out of and back into its slot. Keep proposals unresolved, especially the action that saves opened progress. Inherit the original calendar behavior and identify intentional changes.

### Purpose and source authority

Make discovering music feel like taking a record from a box, holding its closed jacket, and unfolding that same object to read its inside. The visitor controls each step and can return the object to its dated slot.

- The [original calendar specification](../001-music-advent-calendar/spec.md), including its clarifications, governs inherited behavior. Its approved [record-box addendum](../001-music-advent-calendar/record-box-ui.md#experience-and-acceptance) is the presentation baseline.
- The [historical interaction draft](../001-music-advent-calendar/record-object-spec.md) is source material from which this canonical specification was developed. Future requirements edits and owner clarifications belong here. The source draft is not a parallel authority, and its proposals remain unapproved unless explicitly resolved here.
- The [historical draft plan](../001-music-advent-calendar/record-object-plan.md) is supporting context for later planning only. Its architecture, sequencing, navigation-state mapping, and implementation suggestions are not approved by creating this specification. After clarification, this feature's canonical plan and tasks belong in `002/plan.md` and `002/tasks.md`; neither exists yet.
- [Constitution 2.0.0](../../.specify/memory/constitution.md) governs quality, verification, touch-first acceptance, and performance. No exception is requested.

Creating this draft does not approve its open decisions or supersede the original feature. Approval of this feature will supersede only the presentation behavior and explicitly approved semantic changes identified below. Other draft-derived requirements are proposed acceptance requirements, not a claim of prior owner approval.

### Implementation baseline — iteration 1

**Baseline commit:** `1158f9f` — `feat(ui): add first record-box interaction iteration`.

The codebase already contains overlapping sleeves, scroll animation, first-tap inspection,
deliberate pickup, opened artwork, Help, and a framed discovery modal. That work implements
the [001 record-box addendum](../001-music-advent-calendar/record-box-ui.md), not this feature.
It is a working first iteration that informed the redesign; its visual treatment and
opening interaction have not been accepted as satisfying this feature's physical-object
experience. Its existing tests and recorded browser checks establish baseline evidence,
not acceptance of the new requirements.

This feature replaces the opening presentation with continuous extraction, a held-closed
jacket, hinged sleeve opening, and return to the original slot. Existing presentation
components may be substantially refactored or replaced. Existing implementation details
and tests of the old presentation do not override this specification. Preserve inherited
calendar behavior and its regression coverage except where an explicit owner-approved
semantic change, such as D1, requires the contract and tests to change together.

Treat `001` as the calendar foundation plus iteration-one history, and `002` as the
canonical working redesign. The historical `record-object-*` drafts retain their old
paths for traceability; they do not make the redesign part of the implemented `001` scope.
Committing this draft is a documentation checkpoint, not approval of D1–D3 or permission
to begin implementation.

### Confirmed choices

- First tap lifts a record slightly within the collection; a separate deliberate action picks it up.
- Pickup ends in a stable **held-closed** state. The visitor decides when to open its sleeve.
- The object uses believable cardboard construction, thickness, lighting, and materials, close to a real record jacket.
- Browsing, pickup, opening, and return preserve one visible object's spatial identity and the collection as context.
- Previously opened, currently supplied covers can appear during browsing and inspection.
- Locked or unavailable records stay lower and respond more subtly to touch.

### Inherited behavior and intentional changes

Identifiers qualified as **calendar** refer to the original specification; unqualified identifiers belong to this feature.

| Area                             | Inherited contract                                                                                                                                                                                    | Redesign scope or explicit decision                                                                                                                                                                                                                                  |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Edition, dates, and availability | Calendar FR-001–FR-007 and FR-011: 24 dates, local-midnight releases, unrestricted catch-up, retained opened access after clock rollback, post-season access, distinct unavailable states.            | Apply at every interaction stage; physical handling grants no implicit eligibility.                                                                                                                                                                                  |
| Discovery and listening          | Calendar FR-008–FR-009: full current title, creator, type, trivia/notes, explicit listening destination, no autoplay.                                                                                 | Present the complete discovery on the jacket's inner surface. Holding closed intentionally separates pickup from reading.                                                                                                                                            |
| Progress                         | Calendar FR-010/FR-012: a successfully displayed discovery establishes opened progress; saving/restoring is silent and best-effort. Failed reveals cannot create openings.                            | **D1 unresolved:** successful pickup versus complete readable sleeve opening. Saving on pickup would change the original meaning of a successful opening; it is not inherited automatically.                                                                         |
| First reveal and artwork         | The approved addendum withholds unopened artwork during inspection; pickup currently leads directly to a readable discovery. Authored covers are permitted for successfully opened, supplied records. | Replace immediate pickup-to-readable presentation with held-closed then explicit opening. **D1 unresolved:** authored artwork before readable opening would change the existing disclosure boundary.                                                                 |
| Collection and discovery shape   | The addendum establishes overlapping sleeves, inspection, a discovery over the collection, Help, and return to the selected date.                                                                     | Replace expanding inspection space and a framed discovery panel with a modest in-slot lift, a free-standing jacket silhouette, a physical fold, and continuous return. Keep date context and Help.                                                                   |
| Return and revisit               | Calendar User Story 3 and the addendum preserve opened access, current deployed content, browser navigation, and return position.                                                                     | Add distinct **Close sleeve** and **Put back**. Repeating physical handling is presentation, not another first reveal or progress event. Intermediate navigation poses are left to planning under these guarantees.                                                  |
| Composition and types            | Calendar FR-008/FR-013 cover all existing selection types and complete readable text.                                                                                                                 | **D2 unresolved:** portrait fold/reframing. **D3 unresolved:** a generic jacket interpretation shared across all types. No content-model revision is implied.                                                                                                        |
| Quality and timing               | Calendar QR-001–QR-005 and SC-001–SC-007; constitution 2.0.0.                                                                                                                                         | Retain all applicable outcomes. Measure reveal response from **Open sleeve**, the new explicit reading action; deliberate time spent holding is not loading time. The first-discovery 30-second target still covers the whole journey under its original conditions. |

Scope is collection → inspection → held closed → readable inside → return, including observable failure and interruption behavior. Content authoring, release dates, edition identity, publication rules, and listening services remain inherited. Accounts, embedded playback, installation, offline operation, and new hosting capabilities are outside this feature. This task authorizes specification and its checklist only.

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Hold, Open, and Return One Physical Record (Priority: P1)

As the visitor, I want to lift a record from its slot, study its closed cover, and open its sleeve when I choose, so that the discovery feels like handling one physical gift.

**Why this priority**: The held-closed pause and continuous physical identity are the purpose of the redesign.

**Independent Test**: With a supplied eligible discovery in a scrolled collection, use touch to inspect, pick up, hold, open, read, close, and put back. Review a normal-speed recording for object/slot continuity. First-cover and progress expectations remain conditional on D1.

**Acceptance Scenarios**:

1. **Given** a scrolled collection and an eligible unopened record, **When** the visitor scrolls and taps its dated sleeve, **Then** the sleeve rises modestly with its divider fixed, without full-cover-height row expansion, navigation, unopened artwork/details, or changed progress.
2. **Given** an inspected eligible record, **When** the visitor selects **Pick up record**, **Then** the same visible jacket leaves its actual slot, travels toward the visitor, and settles front-facing and closed; its source is a recognizable gap rather than a second copy. Current eligibility and content presence are checked before any newly permitted reveal.
3. **Given** a held-closed jacket, **When** the visitor takes no further action, **Then** it stays closed with reachable **Open sleeve** and **Put back**, without automatic opening, playback, or listening-service contact. Artwork and progress outcomes await D1.
4. **Given** a held eligible record, **When** the visitor selects **Open sleeve**, **Then** its cover pivots around a coherent spine to reveal an inner surface containing the complete current discovery and **Listen**, **Close sleeve**, and **Put back**. Required text/actions do not wait for decorative movement to finish. Exact portrait composition awaits D2.
5. **Given** an open jacket, **When** the visitor selects **Close sleeve**, **Then** it folds to the held frontal cover without returning to the box; reopening shows the same current discovery without another successful-opening event.
6. **Given** a closed or open held jacket, **When** the visitor selects **Put back**, **Then** an open jacket gathers closed and the same visible object returns to its current dated slot, restoring browsing there without jumping to the top or rearranging neighboring records.

---

### User Story 2 - Inspect Without Losing the Surprise (Priority: P1)

As the visitor, I want to distinguish available, opened, locked, and unavailable records while browsing, so that touching the box does not unexpectedly reveal or record a discovery.

**Why this priority**: Physical realism must preserve deliberate reveal and daily anticipation.

**Independent Test**: Prepare unopened-eligible, opened-supplied, future-populated, future-empty, released-empty, and opened-empty dates. Inspect each with controlled dates/progress and compare labels, covers, actions, and progress without needing a successful pickup.

**Acceptance Scenarios**:

1. **Given** an inspected record, **When** another sleeve is tapped, **Then** the first settles and only the new sleeve is inspected. Tapping the selected sleeve or its **Put back** settles it without revealing unopened content or changing progress.
2. **Given** an unopened future record, populated or empty, **When** it is tapped, **Then** it stays lower with restrained feedback, generic artwork, an opening-date/midnight label, and no pickup. The response does not disclose whether content is supplied.
3. **Given** a released or opened known date with unavailable content, **When** it is inspected, **Then** generic artwork, unavailable feedback, **Try again**, and return to browsing are available, with no pickup. Retained opened markings remain; another discovery is never substituted.
4. **Given** an unopened available record, **When** its date moves backward or content becomes unavailable before pickup/opening, **Then** newly revealing actions use the current state and provide locked/unavailable feedback without an invalid opening. Any permission before D1's chosen successful-opening boundary is temporary and is revoked if eligibility is lost.
5. **Given** a visible calendar crosses midnight or resumes, **When** availability refreshes, **Then** inherited date behavior applies, including the 60-second visible-update limit and rechecking before a new reveal; earlier supplied discoveries remain eligible and future unopened records remain locked.

---

### User Story 3 - Revisit and Read Through Interruptions (Priority: P2)

As the visitor, I want to handle opened records and read their notes comfortably on my phone, so that long content, imperfect artwork, and interrupted movement do not disrupt my collection.

**Why this priority**: The tactile experience must remain useful for repeated listening and small-screen reading.

**Independent Test**: Start with retained opened progress, current supplied content, long text, and missing/non-square artwork. Revisit, listen, return, rotate or background during motion, and repeat with reduced motion. This journey can be evaluated independently of D1's first-opening choice.

**Acceptance Scenarios**:

1. **Given** a supplied record with retained opened progress, including after rollback, **When** it is browsed, inspected, picked up, and opened, **Then** its current authored cover may be visible and its current discovery remains readable without another first reveal or duplicate progress event. Physical handling uses the same labelled actions.
2. **Given** opened content is edited, deleted, or restored in a later loaded deployment, **When** the visitor returns, **Then** its dated identity and opened marking remain, with current content when present or unavailable/retry feedback when absent.
3. **Given** long titles, credits, paragraphs, or unbroken text at every target viewport, **When** the sleeve is open, **Then** all text remains readable by ordinary vertical scrolling, ordinary content needs no horizontal scrolling, and essential actions remain reachable with Safari controls visible and after rotation.
4. **Given** missing, delayed, failed, or non-square artwork, **When** a permitted cover or discovery is shown, **Then** the jacket keeps its shape and readable content/actions remain usable; supplied artwork keeps its proportions and meaningful edges through a complementary border or generic fallback as needed.
5. **Given** pickup, folding, or return is in progress, **When** the visitor repeats actions, closes, returns, uses Back/Forward, rotates, or backgrounds/resumes, **Then** there is one usable scene, at most one visible active record, correct authorization, no duplicate opening, and a return to the selected date. If spatial return is impossible, a coherent short settle/fade locates the divider.
6. **Given** reduced motion, **When** the same journey is completed, **Then** every state, explicit action, content item, and return destination remains available through instant placement or restrained fades rather than required spatial movement.
7. **Given** readable content, **When** **Listen** is selected, **Then** only that explicit choice follows the existing external destination; service failure leaves the discovery readable and return usable.

### Edge Cases

- **Closed return after pickup**: Its saved-progress and next-visit cover outcomes await D1. Returning cannot itself create an opening.
- **Failure, cancellation, stale work**: Work that never successfully reaches D1's approved boundary cannot save progress. Repeated actions cannot create duplicate openings. Failure after a successful boundary does not erase retained progress.
- **Rollback while holding**: Before the chosen successful-opening boundary, loss of eligibility revokes temporary permission and returns the jacket safely with generic artwork and locked feedback. A retained successful opening remains accessible.
- **Cold links and reload**: A date address alone cannot authorize unopened artwork/details; fresh deliberate intent remains necessary. Opened links retain existing access guarantees. Their restored physical pose is a planning detail, not approval of the old plan's held-pose suggestion.
- **Unknown date or missing calendar**: Unknown dates offer brief unavailable feedback and **Back to calendar**, without retry; a missing calendar offers **Try again**. Known released/opened unavailable dates offer retry and return. None substitute another record or save progress.
- **Unavailable or invalid saved progress**: Failed saving leaves a successful opening usable for the current visit, silently; reload may lose it. Invalid, unknown-date, or other-edition entries cannot grant access. Recoverable valid progress remains, including after rollback.
- **Rotation, Safari controls, or lost slot geometry**: Return targets the current visible slot relationship, not an obsolete off-screen location. If continuity cannot be maintained, settle coherently and locate the selected divider.
- **Rapid switching and exit**: Changing inspection, returning during pickup/folding, or repeated Back/Forward leaves a usable scene and normal browsing/reading. Recovery never requires decorative movement to finish.
- **Long text and cover text**: Reading takes precedence over literal square inner-panel dimensions. Real artwork can reveal the title/artist; D1 addresses that disclosure as well as separately displayed details.
- **Midnight, catch-up, and year boundaries**: Earlier discoveries do not expire while held/read. December 25 and later years retain catch-up/revisit behavior. Handling never advances or restarts the schedule.
- **Mid-journey motion preference or artwork changes**: The current object remains identifiable and usable. Loading does not resize or duplicate it. Each date's generic cover remains stable across visits.
- **Selection types**: Existing types and custom type labels remain readable. D3 cannot imply that every selection was released on vinyl.

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001 — Collection and slots**: Retain all 24 chronological dated dividers, visible availability labels, edition/year and schedule context, and Help. Sleeves MUST share a coherent plane and scale with overlap and recognizable box floor/sides/front lip. Neighboring slots MUST stay fixed during inspection/pickup.
- **FR-002 — Browse and inspect**: Ordinary vertical touch scrolling MUST remain available. In normal motion, visible sleeves MUST respond subtly while browsing and settle afterward. First tap MUST inspect only one sleeve without navigation, authored-artwork requests/disclosure for unopened records, discovery details, or progress changes. Switching or putting back MUST settle the prior selection without inserting a full-cover-height action row.
- **FR-003 — Availability**: Pickup MUST be available only for currently eligible supplied unopened records or valid opened-supplied records. Locked/unavailable records MUST stay lower with restrained touch feedback, generic covers, and the applicable opening-date or unavailable/retry message. Future populated/empty records MUST disclose no difference in content presence. Opened-unavailable records MUST retain their opened label.
- **FR-004 — Pickup continuity**: Deliberate **Pick up record** MUST move the jacket from its actual on-screen slot/proportions to a frontal held pose with coherent scale, depth, and shadows. The source gap, divider, and collection position MUST remain identifiable, with no second visible jacket or unrelated panel replacing it.
- **FR-005 — Held closed**: Pickup MUST end in a stable closed state lasting until further input, with labelled **Open sleeve** and **Put back**. It MUST NOT automatically unfold, play music, or contact a listening service. Artwork permission and progress timing await D1; the physical state alone determines neither.
- **FR-006 — Materials**: The jacket MUST have a square frontal cover, visible thickness, coherent spine/edges/inner surface, matte cardboard/paper appearance, and consistent lighting/contact and cast shadows through lift, hold, fold, and return. Artwork MUST follow the surface without distortion. Utility controls MUST sit outside artwork; the held silhouette MUST be the jacket rather than a surrounding title bar or rounded card. Exact material values remain design-review details.
- **FR-007 — Physical opening**: **Open sleeve** MUST unfold around the spine to reveal the same jacket's inner surface, not append a separate article below a stationary cover. Newly revealing content MUST recheck current eligibility and presence. D2 governs unresolved portrait composition; every arrangement MUST satisfy reading and touch requirements.
- **FR-008 — Read and listen**: The inside MUST provide full current title, creator, selection type, at least one nonempty trivia item or note, all additional supplied text, and **Listen**, **Close sleeve**, and **Put back**. Trivia/notes MUST be distinguishable. Text MUST wrap and scroll vertically in full rather than shrink to fit a square. Decorative movement MUST NOT delay reading or actions. Listening MUST be explicitly chosen, external, without autoplay, and independent of reading availability.
- **FR-009 — Close and return**: **Close sleeve** MUST return to held closed. **Put back** MUST work from closed/readable states, gather open leaves, and return continuously to the current dated slot and browsing position. After viewport changes use the current position; if spatial return is impossible, use a short coherent settle/fade and restore the selected divider without jumping to the start.
- **FR-010 — Covers**: Unopened browsing/inspection covers MUST be stable for the edition/date and independent of title, artist, type, content presence, and listening service. Opened-supplied records MAY show current artwork; unavailable records MUST use generic covers. Missing/delayed/failed/non-square art MUST preserve jacket shape, meaningful artwork edges/proportions, reading, and actions. First held-cover permission awaits D1.
- **FR-011 — Successful opening**: Exactly one success boundary MUST be approved under D1. Browsing, inspection, return alone, and decorative motion completion MUST NOT establish opened progress. Eligibility/content failures, abandoned work before that boundary, and repeated actions MUST NOT create invalid or duplicate openings. After a valid boundary, calendar FR-010/FR-012 govern silent best-effort saving, current-visit access, restoration, and retention.
- **FR-012 — Revisit**: Retained opened progress MUST preserve edition/date identity through reload and tab/browser closure when restoration succeeds, rollback, and content edits/deletion/restoration. Current supplied content or unavailable feedback MUST appear without another first reveal. Physical closing/reopening MUST NOT create a new progress event.
- **FR-013 — Date and failure handling**: Newly revealing actions and visible resume MUST use current eligibility; a visible calendar MUST reflect date changes within 60 seconds. Loss of eligibility before success MUST revoke temporary reveal permission. Loading, unavailable, disabled, successful, and failed interactions MUST provide clear experience-focused feedback and applicable retry/return; saving failures stay silent. Another record MUST never substitute for missing content.
- **FR-014 — Navigation and interruption**: Back/Forward, valid date links, reload, repeated taps, rotation, and background/resume MUST preserve reveal permission and one usable scene. An unopened address alone MUST NOT authorize artwork/content. Exit during movement MUST be honored without awaiting completion; stale work MUST NOT reopen/save an abandoned record. Return MUST restore the selected collection position whenever that date exists.
- **FR-015 — Motion**: Normal motion MUST distinguish modest in-box lift, extraction toward the visitor, spine fold, and reverse return, with departure, travel, deceleration, and settle rather than identical slides/fades or persistent wobble. Reduced motion MUST preserve all states/actions through instant placement or restrained fades. Progress and usable controls MUST NOT depend on decorative movement completing.
- **FR-016 — Type coverage**: Every existing discovery type MUST retain its authored identity and complete content. Shared versus type-specific jacket treatment awaits D3; presentation alone MUST NOT imply an actual vinyl release.

### Experience and Quality Requirements

- **QR-001 — Touch/readability**: Actions MUST have clear labels/states and at least 44 × 44 CSS-pixel targets, without hover, physical keyboard, timed double taps, individual-record dragging, or precision gestures. Long text and controls MUST remain readable/reachable without ordinary horizontal scrolling at 320 × 568, 375 × 667, 568 × 320, and 667 × 375 CSS pixels, including 375 × 667 at 2× density, rotation, and visible Safari controls.
- **QR-002 — Acceptance environment**: Required support is iPhone SE in Safari, floor Safari 15.8+. Before release, verify the intended phone and oldest-supported Safari, recording phone generation, actual viewport, iOS and Safari/WebKit versions, outcomes, and console warnings. Desktop/emulated results are supplementary. Keyboard, assistive-technology, formal accessibility-conformance, other-device/browser, and installation checks are outside required acceptance scope.
- **QR-003 — Governance/performance**: All four constitution 2.0.0 principles apply. The affected experience includes collection scrolling, artwork, pickup/folding/return, and reading. Later planning/release evidence MUST cover the unchanged constitutional performance budgets and before/after impact. No exception is implied. User-visible timing is defined in SC-004.
- **QR-004 — Verification**: Later planning MUST map scenarios/edge cases to deterministic behavior checks for dates, progress, failures, content changes, navigation, and interruptions, plus recorded visual/touch evidence for materials and continuity. Motion duration/completion MUST NOT prove successful opening. Inherited calendar acceptance remains applicable.
- **QR-005 — Owner design review**: Before broad integration, the owner MUST review a live limited demonstration of lift, held cover, fold, and return at target screen sizes. Approval concerns construction, cover study, movement, and readable composition. Still images or functional tests alone cannot approve physical feel. The draft plan's prototype implementation is not prescribed here.

### Open Decisions — Owner Clarification Required

These proposals remain deliberately unresolved. Alternatives are for clarification, not selected defaults. Their dependent acceptance remains conditional, blocking planning readiness.

#### D1 — Cover disclosure and saved opened progress

**Context**: The calendar saves an opening after a successfully displayed discovery; the approved addendum allows artwork for successfully opened, supplied records. A new held-closed state separates pickup from reading. Actual artwork may itself disclose the title/artist.

**Decision**: [NEEDS CLARIFICATION: Does successful pickup of a closed jacket or successful complete readable sleeve opening establish and save opened progress, and when may the first actual cover be requested and shown?]

| Option                         | Behavior                                                                                                               | Consequences                                                                                                                                                                     |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A — Draft proposal, unapproved | Pickup permits actual artwork; complete readable sleeve opening marks and saves opened.                                | Closed return saves nothing. Cover permission is visit-local; reload requires fresh pickup intent. Changes artwork timing while retaining readable-content success for progress. |
| B — Pickup counts as opened    | Successful eligible pickup marks/saves opened and permits artwork; sleeve stays closed until requested.                | Closed return retains progress. Changes calendar FR-010 and successful-opening meaning; owner must define successful pickup independent of animation and unavailable content.    |
| C — Defer both                 | Held unopened records keep generic covers; complete readable sleeve opening permits actual artwork and saves progress. | Retains artwork/readable-success coupling, but first held covers cannot yet show actual art.                                                                                     |
| Custom                         | Owner defines another explicit disclosure/success boundary.                                                            | Specify closed return, failure, reload, rollback, repeat actions, and inherited rules changed.                                                                                   |

D1 affects FR-005/FR-010/FR-011/FR-013, User Story 1 scenarios 2–4, User Story 2 scenario 4, and related edge cases. Option A is not assumed approved anywhere in this specification.

#### D2 — Portrait sleeve composition

**Context**: The draft proposes a leftward gatefold reframed onto an almost full-width inner panel, with a hint of hinge/front leaf; landscape may show more of the spread.

**Decision**: [NEEDS CLARIFICATION: Approve the leftward, reframed portrait opening, or choose another fold/composition preserving the held object, physical hinge relationship, reading width, and reachable actions?]

| Option                         | Behavior                                                                      | Consequences                                                                                  |
| ------------------------------ | ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| A — Draft proposal, unapproved | Leftward fold, nearly full-width inner panel, remaining hinge/front-leaf cue. | Most of the cover can leave the portrait view; landscape may show more spread.                |
| B — More visible spread        | Keep more of both surfaces visible while prioritizing reading.                | Requires owner review to demonstrate complete readable text/actions at the smallest viewport. |
| Custom                         | Owner specifies another physical composition.                                 | Retain the same object, explicit opening, and all touch/readability guarantees.               |

D2 affects FR-007/FR-008, User Story 1 scenario 4, and visual approval. A physical fold is required; its direction/framing are not yet approved.

#### D3 — Jacket interpretation across music types

**Context**: The calendar supports songs, albums, live performances, and other labelled selections. The draft proposes one generic record jacket for all, using supplied artwork without implying a vinyl release.

**Decision**: [NEEDS CLARIFICATION: Should every supported discovery type use the same generic record jacket without implying a vinyl release, or should type-specific physical treatments be specified?]

| Option                         | Behavior                                                               | Consequences                                                                                                     |
| ------------------------------ | ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| A — Draft proposal, unapproved | All selections use the generic jacket with their authored type inside. | One handling experience; the object is a metaphor, not a release-format claim.                                   |
| B — Type-specific treatments   | Some types receive distinct treatments.                                | Owner must identify types/appearances before planning; all retain holding/opening, continuity, and full reading. |
| Custom                         | Owner defines another treatment across existing types.                 | Preserve every supported type and clarify additional presentation scope.                                         |

D3 affects FR-016 and SC-003/SC-006 type coverage. The existing authoring model and types remain inherited regardless of the answer.

### Key Entities _(include if feature involves data)_

- **Edition and Dated Slot**: Inherited stable calendar identity and one of 24 dated entries. The slot remains identifiable while the jacket is held, even when content is unavailable or changes.
- **Record Jacket**: The visual object for the slot, including cover, spine, thickness, and inner discovery. Inspected, held-closed, readable, and returning poses do not automatically imply saved progress. Treatment across types awaits D3.
- **Musical Discovery**: Inherited current title, creator, type, optional artwork, full trivia/notes, and listening destination. This specification requires no new authoring fields.
- **Opened Progress**: Inherited edition/date history with silent best-effort saving/retention. Its first success boundary awaits D1; it is separate from content availability and the current pose.
- **Temporary Cover Permission, conditional on D1**: If pre-success artwork is approved, permission lasts only for the current deliberate visit, not from a date address alone; reload or loss of eligibility revokes it. It is not assumed under every D1 option.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001 — Physical continuity**: In every normal-motion recording of inspect → pickup → hold → open → close → return at all four target viewports, exactly one jacket visibly belongs to the chosen date. There are zero visible duplicates, teleports, full-cover-height inspection expansions, or wrong-slot returns. An impossible spatial return uses the specified fallback and restores the selected divider.
- **SC-002 — Intent**: Every held-state check keeps the sleeve closed for at least 10 seconds without input and opens only on explicit action; actual holding has no time limit. Browsing/inspection produce zero unopened-artwork requests, discovery disclosures, or saved openings. After D1 is resolved, all disclosure/progress checks match its boundary, including closed return, reload, failures, rollback, and zero duplicate openings.
- **SC-003 — Small-screen completion**: All critical touch journeys succeed at the four viewports, including 375 × 667 at 2× density, long text, artwork failures, rotation, and visible controls. There are zero clipped/unreachable essential controls, hidden supplied passages, or ordinary horizontal-scrolling requirements. All targets meet 44 × 44 CSS pixels. Intended-phone and oldest-supported-browser checks also pass before release.
- **SC-004 — Responsiveness**: Under the original first-use conditions (December 1–24 of the edition year, today supplied and unopened), the intended visitor can reach the complete discovery and listening action within 30 seconds of seeing the calendar by touch without assistance. In repeatable representative mobile measurements, calendar content appears within 2.5 seconds in the median of three first visits, and at least 19 of 20 **Open sleeve** attempts show full title, creator, and accompanying text within 1 second when content is available. Record measurement conditions. Deliberate holding and external service loading are excluded from sleeve-open response time; decorative movement adds no required reading/action wait.
- **SC-005 — Resilience**: Every defined interruption, navigation, reduced-motion, and inherited calendar-regression check reaches a correct usable state: zero unauthorized future disclosures, duplicate openings, wrong-record substitutions, or stranded reading/return actions. Retained progress and unavailable behavior agree with the original calendar and eventual D1 choice.
- **SC-006 — Physical-feel approval**: Before broad integration, owner review of normal-speed interaction records approval for all four qualities: believable cardboard construction/lighting, a studyable closed cover, one recognizable object folding to its inside, and coherent return. D2/D3 must be confirmed for the reviewed composition/types. This is owner design review, not a visitor survey or approval of a rendering technique.

## Assumptions

- **Audience**: The existing sole visitor, iPhone SE/Safari scope, and Safari 15.8+ floor remain. Generation is unknown, so both viewport sizes/orientations remain required until confirmed.
- **Authority**: Original calendar behavior and constitution 2.0.0 apply except for explicitly approved intentional changes. The source specification and drafts remain intact. Draft-plan suggestions are not approved technical decisions.
- **Open choices**: D1–D3 are genuine owner decisions, not defaults or choices delegated to implementation. Clarification must update dependent scenarios and revalidate the quality checklist before planning.
- **Content**: Existing edition/date identities, supported types, content fields, and maintenance rules suffice. Sample content, intentional empty-date schedules, and listening destinations still depend on original publication approvals; this redesign grants none.
- **Dependencies**: Connectivity supports loading the calendar and following listening links. Artwork/service failures cannot block supplied text. The existing frontend-only, statically hosted boundary remains governed by AGENTS.md and the constitution.
- **Design details**: Texture/lighting values, movement durations, and intermediate navigation poses can be evaluated during later planning/design review. The draft's timing ranges, prototype setup, and technical choices are not acceptance commitments.
- **Verification ownership**: Behavior checks, live owner review, performance evidence, and real-device release checks are later delivery gates. This documentation-only task validates specification content, references, and its quality checklist; it supplies no runtime acceptance evidence.
