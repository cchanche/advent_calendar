# Historical Penpot exploration record

**Retired from the routine workflow on 2026-11-27.** The owner reviews the
[live study](../../../tools/record-material-study/README.md#current-handoff)
directly; that README is the current design handoff. The records below preserve
earlier decisions, board references, results and then-current next steps, not
instructions to resume canvas synchronization. Connection, uploads, board creation,
audits and exports are no longer routine requirements. In particular, historical
"export pending" notes are not outstanding workflow tasks.

The [owner-supplied native archive](../../../design/archive/README.md) preserves an
editable historical reference. Its exact revision and board coverage are unverified;
the past board inventory below does not certify its contents. Earlier collection,
return and fallback/error explorations remain useful beyond the study's scope.
The approved specification, constitution, live owner-review gate and device
acceptance requirements remain authoritative.

## Status and source

- Prepared: 2026-11-24. Continued: 2026-11-26. **Proposal only; R3.C6 now
  exposes the unwrap tilt and keeps fold handling visible at near-cover size, with updated
  Chromium evidence and a Penpot sequence board. Physical realism, owner approval
  and intended-iPhone Safari acceptance remain pending.**
- Follow-up: the owner found R2 too flat and requested investigation of true 3D
  objects and shading. [The realism investigation](realism-research.md) recommends
  a limited WebGL2 object + HTML reading study and records the rendering options,
  material/geometry recipe, Safari constraints and implications for the existing
  CSS-only implementation plan. That investigation was read-only canvas research.
  The subsequent [geometry-first study brief](3d-study-brief.md) records the tool
  prerequisite, completed preparation boards and the owner's later HTML/CSS direction.
  No mesh-rendered study or application integration has been created or approved.
- The owner requested realistic sleeves/wrapping using public photographic
  references and selected **optional swipe plus subtle labelled tap controls**.
  R2 adds 18 boards to the right of R1 on the same page. The earlier exploration
  is retained and marked as earlier work. See the R2 section below for current
  visual decisions, references and checks.
- Active feature: [Physical Record Opening](../spec.md), as selected by
  `.specify/feature.json`. The working-copy specification, including approved
  D1–D3, is authoritative; its existing edits were preserved.
- Governance: [constitution 2.0.0](../../../.specify/memory/constitution.md) and
  [project instructions](../../../AGENTS.md).
- UI contracts: [record interaction](../contracts/record-interaction.md) and
  [navigation/interruption](../contracts/navigation.md). Milestone boundaries
  follow [record progress](../contracts/record-progress.md).
- Former integration: [retired Penpot workflow / import guidance](../../../tools/penpot/README.md).
- Existing visual reference: [calendar styles](../../../src/styles/calendar.css).
- Local workspace: <http://localhost:9001>.
- Connected file: `e6a56f4d-f331-80c7-8008-febdf45ae84a`.
- Focused page: **Page 1**, `e6a56f4d-f331-80c7-8008-febdf45b00a5`.
- [Local file/page link](http://localhost:9001/#/workspace?file-id=e6a56f4d-f331-80c7-8008-febdf45ae84a&page-id=e6a56f4d-f331-80c7-8008-febdf45b00a5).
  This is a file/page-ID deep link without authentication parameters; the MCP API
  supplies these IDs, not a canonical browser URL. The browser link was not tested.
- Initial connection failure was resolved when the owner connected the file.
  The focused page was empty, with no local assets. Both connected libraries also
  exposed no components, colors or typography assets. The continuation created
  33 top-level boards, including annotations and foundations, in undoable batches.

### Former connection reference

The historical work used a connected browser page and project MCP entry. That
routine integration and its command have been removed. Optional archive inspection
uses the [native import guidance](../../../design/archive/README.md); private local
connection data and the separately managed stack remain owner-managed.

## Compact state inventory and traceability

The original compact planning inventory is preserved below. Required behavior
comes from the sources above. The completed static-board mapping follows this
inventory; drawings and annotations document intent, not acceptance-test passes.

| Planned board/state                 | Required behavior                                                                                                                                                       | Requirement IDs                |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| Collection / inspection             | 24 dated dividers; one modest lift; fixed neighbors; wrapped artwork remains undisclosed; explicit pickup                                                               | FR-001–FR-003, FR-010          |
| Extraction / held wrapped           | One jacket travels from its actual slot; identifiable source gap; indefinite hold; Unwrap gift and Put back outside the paper                                           | FR-004–FR-006                  |
| Paper removal / held closed         | Explicit unwrap reveals the same closed jacket; cover or fallback and usable actions establish only unwrapped progress                                                  | FR-005, FR-006, FR-010, FR-011 |
| Fold / brief spread / inside left   | Explicit Open sleeve; front turns left and outward artwork disappears; brief connected spread settles left                                                              | FR-007, FR-015                 |
| Inside left / inside right          | Full title, creator and type on left; all trivia/notes on right; persistent labelled panel switch, Listen, Close sleeve and Put back                                    | FR-008, FR-016                 |
| Close / return / restored divider   | Close ends held closed; reopen starts left; Put back preserves wrapping/progress and restores the current dated slot                                                    | FR-009, FR-014                 |
| Future / unwrapped-only rollback    | Never-unwrapped future slots conceal content presence; remembered cover remains available after rollback, with first opening disabled and date/midnight shown           | FR-003, FR-012, FR-013         |
| Loading / unavailable / failure     | Applicable loading, disabled and retry/return feedback; unavailable content suppresses artwork/pickup; incomplete either-panel content cannot establish opened progress | FR-011, FR-013                 |
| Artwork fallback / revisit          | Reserved square fallback; no artwork wait for usable actions; separate retained milestones; opened implies unwrapped                                                    | FR-010–FR-012                  |
| Interruption / reduced motion       | Exit immediately; cancel stale work; retain selected readable panel on rotation/resume; reduced motion preserves explicit actions and left-first reading                | FR-014, FR-015                 |
| Small-screen and long-text variants | Four required viewports; at least 44 × 44 CSS-pixel targets; full wrapping and vertical reading; reachable controls with Safari chrome                                  | QR-001, QR-002, SC-003         |

### Progress and disclosure annotations

- Pickup, inspection, return alone and date addresses grant no new milestone.
- **Unwrapped:** explicit eligible unwrap plus successful usable closed-jacket
  presentation with cover or fallback. Unwrapping does not open the sleeve.
- **Opened:** explicit eligible first opening plus readable left content and all
  right content ready and reachable through its labelled action. Right-panel
  visitation and reading every passage are optional.
- Neither milestone depends on artwork loading, decorative completion or a spread
  preview. Incomplete/failed content on either panel prevents new opened progress.
- Save/restore is silent best effort. Failure preserves current-visit successes;
  later failures do not erase earned milestones.
- Explicit pickup of an opened record ends held closed. A restored opened date
  route can provide direct current readable access without a new milestone.

## Physical interaction storyboard plan

Each row needs before/during/after evidence. Transient motion illustrations must
also identify the immediately usable destination; they are not mandatory waits.

| Trigger                | Before → during → after                                                   | Interruption, completion and fallback                                                                                                                   |
| ---------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tap dated sleeve       | Resting slot → modest lift → inspected in the same slot                   | Another selection or Put back settles the previous one; no route/progress change                                                                        |
| Pick up record         | Inspected → extraction toward visitor → frontal wrapped/closed hold       | Recheck permission; preserve the source gap and neighbors; Put back remains usable                                                                      |
| Unwrap gift            | Held wrapped → paper visibly removes from same jacket → held closed       | Recheck eligibility/content; abandon before usable closed presentation earns nothing; artwork failure uses fallback; no automatic opening               |
| Open sleeve            | Held closed → spine fold and brief two-panel cue → readable left          | Close/Put back can supersede motion; either-panel failure prevents new opened progress; retained unwrapped state survives                               |
| View right/left inside | Current panel → view moves across connected open jacket → requested panel | Never turn another leaf or close/reopen; repeated input settles one panel; rotation/resume retains selected readable panel                              |
| Close sleeve           | Either panel → reverse fold → same held cover                             | Works during opening/panel travel; subsequent explicit opening starts left; earned progress remains                                                     |
| Put back               | Any held/open state → gather leaves and reverse travel → dated slot       | Revoke pending work immediately; remeasure current geometry; impossible spatial return uses short coherent settle/fade and selected-divider restoration |

Reduced motion uses instant placement/removal or restrained fades, preserving
stable states, both panels and explicit actions without a moving spread cue.
Decorative failure settles the authorized semantic state. Backgrounding suspends
decoration and milestone acknowledgement; resume refreshes permission before
pending work continues. Listening remains an explicit external action.

## Proposed visual direction

These are review candidates, not approved changes to product behavior.

- Continue the current warm paper/ink palette and restrained record-box treatment:
  paper `#EEE9DD`, surface `#FAF6E9`, text `#292A23`, muted `#5D5D4E`, accent
  `#A93724`, pressed accent `#7D281C`, border `#9C9786` and unavailable `#795A32`.
- Reuse the source font stack: Avenir Next, Avenir, Helvetica Neue, Arial,
  sans-serif. Reconcile with installed Penpot fonts before selecting a canvas font.
- Reuse existing control metrics: 44px minimum height, 10px/16px padding, 3px
  radius, 600 weight and 1.5 line height. Existing inspection spacing is 8px.
  Audit every interactive width as well as height against the 44px minimum.
- Use matte warm cardboard, a visible hinge/edge, coherent shadows and simple
  Christmas paper independent of discovery content. Exact texture, lighting,
  easing and durations need live owner review.
- Keep utility controls outside the moving jacket. Explore a labelled action
  area adjacent to the reading region; test short landscape before choosing
  sticky placement. Do not shrink text or scale touch controls to fit a square.
- Use only geometric synthetic artwork, a synthetic title such as “Winter Study,”
  a creator such as “Example Ensemble,” and clearly synthetic notes. Include
  long/unbroken text and song, album, live-performance and custom type examples.
  All types share the same jacket construction and imply no actual vinyl release.
- Inspect and reuse existing Penpot components, color styles, typography and
  tokens before adding assets. The initial inspection found no reusable assets;
  the continuation added source-derived proposal assets described below.

## Viewport and implementation notes

- Plan portrait boards at **320 × 568** and **375 × 667**, and landscape checks at
  **568 × 320** and **667 × 375** CSS pixels. A 2× export of the 375 × 667 board
  can support inspection; it is not a device check.
- Show long content on both panels, visible Safari controls and a usable action
  area in short landscape. Browser chrome dimensions must be measured rather
  than assumed from the canvas. Ordinary vertical scrolling is allowed.
- Preserve reading-panel selection and usable scroll position across rotation
  and resume. Put back locates the current divider even after layout changes.
- Retain Safari **15.8+** as the implementation floor. Proposed layouts must not
  require newer dynamic-viewport units or animation APIs without a compatible
  fallback. Use the project's existing viewport/motion conventions when later
  implementing; the design does not prescribe a new rendering library.
- Full text and actions must be usable without waiting for decorative movement.
  Refer to SC-004 for response-time measurements and the constitution for the
  unchanged performance budgets; drawings cannot establish either.

## Decisions, validation and next review

**Confirmed in the specification:** D1 separate wrapping/opening milestones, D2
left-first two-panel choreography and complete-content opened boundary, and D3
shared jacket construction across selection types. These are not open questions.

**Open:** intended iPhone SE generation and actual Safari viewport; owner selection
of the proposed material/control composition after a limited live demonstration.
The file/page target is now identified. No unresolved behavior decision is inferred.

**Initial evidence:** reviewed the integration instructions, constitution, active
design requirements, UI contracts and source presentation tokens. The first
read-only canvas request failed because no browser instance was connected.
The owner then connected the file; continuation evidence is recorded below.

**Completed continuation:** inspected the empty target and libraries; created
held-wrapped → unwrap → held-closed in a small first batch, then extended to
opening/panel/return states and failure/viewport variants. Actual references and
remaining implementation work follow.

**Approval still required:** QR-005 / SC-006 require the owner's live limited
review of physical feel before broad integration. Static boards cannot satisfy
that gate. Release checks must record phone generation, actual CSS viewport,
iOS/Safari/WebKit versions, console warnings and critical-journey outcomes on the
intended phone and oldest supported Safari.

This handoff changes documentation only. Document formatting, relative links and
consistency with authoritative requirements are the relevant checks; application
tests/builds do not establish anything further for this preparation artifact.

## Connected canvas continuation

### Actual board references and requirement coverage

All references below are on **Page 1** in the file linked above. Numbers are the
visible board-name prefixes. Additional nearby annotation boards carry the
requirement IDs and trigger/interruption/completion/fallback notes.

| Boards                                            | Primary board IDs                                                                                                        | Coverage and limits                                                                                                              |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| 00 / 00a — Proposal overview / foundations        | `9d09c3c9-5244-80b4-8008-febef7c3ecfe` / `9d09c3c9-5244-80b4-8008-febef807a557`                                          | Required/proposed distinction; palette, type, control components and spacing                                                     |
| 01 / 02 / 03 — Wrapped / unwrapping / closed      | `9d09c3c9-5244-80b4-8008-febf23dd2f0e` / `9d09c3c9-5244-80b4-8008-febf24546de8` / `9d09c3c9-5244-80b4-8008-febf24c4b3b5` | FR-004–FR-006, FR-010–FR-011, FR-015; same-object paper removal and separate actions                                             |
| 04 / 05 / 06 — Spread cue / left / right          | `9d09c3c9-5244-80b4-8008-febf7ea5ce6f` / `9d09c3c9-5244-80b4-8008-febf7f69ef9c` / `9d09c3c9-5244-80b4-8008-febf801275f7` | FR-007–FR-009, FR-011, FR-014–FR-016; complete-content boundary and labelled panel access                                        |
| 07 / 08 / 09 — Inspection / extraction / returned | `9d09c3c9-5244-80b4-8008-febfae7203f0` / `9d09c3c9-5244-80b4-8008-febfb025dace` / `9d09c3c9-5244-80b4-8008-febfb231381f` | FR-001–FR-004, FR-009–FR-010, FR-014–FR-015; collection crop shows 06–08, not all 24 slots                                       |
| 10 / 11 — 320 × 568 left-panel scroll positions   | `9d09c3c9-5244-80b4-8008-febfda8b8307` / `9d09c3c9-5244-80b4-8008-febfdba7035c`                                          | FR-008, QR-001; long title and complete long credit across vertical scroll positions                                             |
| 12 / 13 — 568 × 320 / 667 × 375 landscape         | `9d09c3c9-5244-80b4-8008-febfdcd717f2` / `9d09c3c9-5244-80b4-8008-febfdd97a20b`                                          | FR-008, FR-014, QR-001–QR-002; one-row action area and vertical reading                                                          |
| 14 / 15 — Future locked / either-panel failure    | `9d09c3c9-5244-80b4-8008-fec0286d0a38` / `9d09c3c9-5244-80b4-8008-fec048d4f096`                                          | FR-003, FR-011, FR-013; lower locked in-box response, no first opened milestone on incomplete content                            |
| 16 / 17 — Shared fallback / U-only rollback       | `9d09c3c9-5244-80b4-8008-fec0498d3027` / `9d09c3c9-5244-80b4-8008-fec04a68dd98`                                          | FR-003, FR-010–FR-013; cover permission separate from artwork readiness and first-opening permission                             |
| 18 — State inventory and interruption rules       | `9d09c3c9-5244-80b4-8008-fec04b547075`                                                                                   | FR-008–FR-015; loading, empty/failure, listening failure, route restoration, reduced motion and lifecycle behavior are annotated |
| 19 / 20 — Motion contact sheet / review scope     | `9d09c3c9-5244-80b4-8008-fec0a4c85a1d` / `9d09c3c9-5244-80b4-8008-fec0a774a42a`                                          | FR-006–FR-009, FR-014–FR-015; hinge and return poses; QR-005/SC-006 live review remains required                                 |
| 21 / 22 — Long right-panel scroll positions       | `9d09c3c9-5244-80b4-8008-fec0ed91d3d8` / `9d09c3c9-5244-80b4-8008-fec0ee9b77a9`                                          | FR-008, QR-001; long trivia/note, separate headings and uninterrupted synthetic string                                           |
| 23 — Shared construction across types             | `9d09c3c9-5244-80b4-8008-fec0efd2cd77`                                                                                   | FR-016; song, album, live-performance and custom type labels inside the same jacket                                              |
| 24 — Panel movement contact sheet                 | `9d09c3c9-5244-80b4-8008-fec154ec4f5c`                                                                                   | FR-007–FR-009, FR-014–FR-015; left → view travel → right, with interruption and reduced-motion notes                             |

### Reusable assets and proposed implementation details

- Added **12 source-derived color styles**, **6 typography styles**, **3 reusable
  flex-layout control components** (primary, secondary, disabled), and **22 tokens**
  in `calendar-proposal`. Colors are token-linked; component horizontal padding
  and corner radius also use source-derived tokens. Larger composition boards
  deliberately use explicit geometry to describe physical poses.
- Source fonts were unavailable in the connected environment. The initial remote
  font rendered as a serif fallback in an export; **bundled Source Sans Pro** fixed
  the canvas rendering. It is a documented design proxy, not an application-font
  recommendation. Remeasure with the existing Avenir/Helvetica stack in Safari.
- Proposal controls are **48px high**, exceeding the 44px minimum. Their labels
  use 15px type; reading body text uses 16px. The portrait reading area has a
  persistent action area; short landscape uses one horizontal row of actions.
- Keep reading content vertically scrollable and retain complete text in the
  implementation. Boards 10–11 and 21–22 show multiple scroll positions; they do
  not prescribe hiding authored text. Implement long-string wrapping without
  ordinary horizontal scrolling.
- Safari bars are explicitly schematic reservations, not measured chrome or an
  assertion about the browser's actual visual viewport. Target boards retain exact
  requested CSS sizes. All 375 × 667 screen boards have a **2× PNG export preset**;
  that does not establish device-density acceptance.
- Christmas wrapping, geometric artwork, author/title/note content and dates are
  synthetic. Paper removal and hinge illustrations are editable local vectors;
  no discovery media or external listening service was requested.
- Static control components express labels and target geometry. They are not a
  wired prototype or a working scrolling/animation implementation. Exact easing,
  duration, physical fidelity and action-area behavior remain design proposals.

### Recorded checks and remaining work

- Inspected PNG exports of wrapped, unwrapping, closed, right reading, collection,
  small portrait, both landscape sizes, long-note reading, and motion states.
  Corrected font fallback, small-screen scroll-cue spacing, and the future state's
  date/construction after inspection.
- Geometry audit before the final annotation-only addition: **70 marked touch
  regions**, minimum **72px width / 48px height**, zero undersized regions and zero
  target-frame containment violations. Targets include native-scroll sleeve hit
  areas and labelled controls; the later annotation adds no interactive targets.
- Penpot file validation returned **zero errors** at that checkpoint. These checks
  validate design-document geometry, not Safari rendering or actual touch behavior.
- Requirement coverage is **visual/annotated intent**. No acceptance criteria were
  changed or marked passed. Real iPhone/Safari tests, console checks, animation
  interruption/timing, live owner physical-feel approval and performance evidence
  remain outstanding.
- Next owner review: material/wrapping direction, closed-cover study, the two-panel
  reading composition and the portrait/landscape action area. After explicit
  implementation authorization, use the approved specification and contracts to
  build the limited live demonstration required by QR-005, then validate SC-006.

## R2 — Real materials and quieter interaction

### Owner direction and scope

The owner requested more realistic record sleeves and wrapping paper, with
inspiration from actual photographic resources and album artwork. When asked
about navigation, the owner explicitly selected **“Swipe plus subtle taps”**:
optional swipe hints alongside discreet labelled controls with ≥44 × 44px touch
areas. This records the selected design direction; it is not a waiver of FR-007,
FR-008, QR-001 or the existing live-review/device gates.

R2 is located to the right of R1, beginning at page coordinates **3500, 0**.
It uses the same connected file and **Page 1** linked above. The initial synthetic
artwork and filled-control proposal remains available as historical comparison.
Existing failure/permission requirements and D1–D3 remain authoritative.

### What changed

- **Wrapping:** actual photographed kraft-paper fibres, restrained Christmas
  botanical ink, natural twine, a paper date tag, soft fold lighting and lifted
  paper during unwrapping. The paper conceals the same jacket until explicit
  unwrapping. Its decoration remains independent of discovery content.
- **Sleeve:** an actual album-cover reference printed across a square matte face,
  narrow cardboard laminations, subtle spine wear and restrained contact shadows.
  This replaces the geometric sample artwork and thick extruded treatment in R1.
- **Inside:** warm paper grain and a compressed central hinge. Full text remains
  live text on top of the material rather than part of a raster artwork asset.
  Album title/creator identify the public reference; accompanying editorial copy
  remains clearly synthetic, not copied liner notes.
- **Controls:** reusable unfilled text-action components replace the large filled
  blocks. “Unwrap gift” and “Open sleeve” retain separate explicit labelled
  actions. Listen, Close sleeve and Put back are quiet text links. Panel controls
  retain the full “View right inside” / “View left inside” labels.
- **Hints:** a small “Swipe left/right, or tap below” line, directional arrow and
  two-position indicator make the second inside discoverable. Small/landscape
  long-content frames also indicate vertical scroll position.
- **Collection:** photographed material treatment carries back into overlapping
  sleeve strips, dated dividers and the box. The collection study remains a crop
  of dates 06–08, not a replacement for the 24-date requirement.

### Public photographic sources

| Source                                                                                                                         | Credit / source licence information                                                                                                                                       | R2 use                                                                                                                                         |
| ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| [Holiday Paper Gift Wrapping](https://commons.wikimedia.org/wiki/File:Holiday_Paper_Gift_Wrapping_%28Unsplash%29.jpg)          | Nathan Lemon, 2016; Commons identifies the pre-June-2017 Unsplash photograph as CC0 1.0                                                                                   | Reference-board photograph; inspiration for kraft wrapping, twine and Christmas botanical details                                              |
| [Brown paper bag texture](https://commons.wikimedia.org/wiki/File:Brown_paper_bag_texture.jpg)                                 | Matt Edward; CC BY 2.0 according to the Commons source page                                                                                                               | Photographic material in wrapping, lightened interior stock and crate; cropped/scaled, tinted, overlaid and combined with new vector ink/folds |
| [The Freewheelin’ Bob Dylan album cover](https://commons.wikimedia.org/wiki/File:Bob_Dylan_-_The_Freewheelin%27_Bob_Dylan.jpg) | Columbia Records / graphic artist(s), 1963, as credited on Commons; source page identifies US public-domain status through non-renewal and notes jurisdiction differences | Actual album artwork used as a public visual reference on the proposal sleeve and reference board                                              |

The material attribution is also visible on **R2.00**. [CC BY 2.0 licence](https://creativecommons.org/licenses/by/2.0/)
applies to the photographed kraft texture and its adapted use. These are design
reference assets, not newly selected production calendar content. The public image
bytes were imported into the local Penpot file; no listening-service request was
made. No private authored music selections or messages were retrieved.

### R2 board references and traceability

| Boards                                            | IDs                                                                                                                      | Requirements / intent                                                                                        |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| R2.00 — Public references                         | `9d09c3c9-5244-80b4-8008-fecdc3cf0821`                                                                                   | Reference attribution, material direction and owner-selected interaction approach                            |
| R2.01 / .02 / .03 — Wrapped / unwrapping / closed | `9d09c3c9-5244-80b4-8008-fecdd67bb6ff` / `9d09c3c9-5244-80b4-8008-fecddba30eaf` / `9d09c3c9-5244-80b4-8008-fecddea0877e` | FR-005–FR-006, FR-010–FR-011, FR-015; physical material before/during/after and distinct unwrap/open actions |
| R2.04 / .05 — Left / right reading                | `9d09c3c9-5244-80b4-8008-fece942a2ec4` / `9d09c3c9-5244-80b4-8008-fece97868128`                                          | FR-007–FR-009, FR-014–FR-015, QR-001; quiet labelled access plus optional swipe                              |
| R2.06 / .09 — 320 × 568 scroll positions          | `9d09c3c9-5244-80b4-8008-fece9ae80c9c` / `9d09c3c9-5244-80b4-8008-feced51debe7`                                          | FR-008, QR-001; long content continues vertically, actions remain reachable                                  |
| R2.07 / .08 — 568 × 320 / 667 × 375 landscape     | `9d09c3c9-5244-80b4-8008-fececf2d3d54` / `9d09c3c9-5244-80b4-8008-feced2445202`                                          | FR-008, FR-014, QR-001–QR-002; unfilled utility row and normal vertical reading                              |
| R2.10 — Swipe/tap before, during, after           | `9d09c3c9-5244-80b4-8008-fecf6e462363`                                                                                   | FR-007–FR-009, FR-014–FR-015; one open jacket, view travel, interruption and fallback notes                  |
| R2.11 — Physical opening material study           | `9d09c3c9-5244-80b4-8008-fecf7223c171`                                                                                   | FR-006–FR-009, FR-014–FR-015; printed sleeve, matte connected interior and reverse-return intent             |
| R2.12 — Quiet controls                            | `9d09c3c9-5244-80b4-8008-fecf84464498`                                                                                   | QR-001; reusable unfilled controls, 44px height, labelled pressed/disabled/preparing intent                  |
| R2.13 — In-box material continuity                | `9d09c3c9-5244-80b4-8008-fecff8722c86`                                                                                   | FR-001–FR-004, FR-010; safe wrapped strips, earned cover, native browsing and explicit pickup                |

Four nearby annotation boards complete R2's 18 top-level boards. All 375 × 667
screen boards retain 2× PNG export presets. The source color/typography tokens are
reused, with **three additional reusable quiet-action components** for panel,
utility and explicit-intent actions. Source Sans Pro remains the canvas font
proxy described in the earlier handoff.

### Optional swipe behavior and implementation notes

- **Trigger:** a clear horizontal swipe inside the reading region may perform the
  same action as its labelled tap control. Swipe left moves from left to right;
  swipe right returns. Opening still starts left, never automatically advances,
  and panel navigation earns no new milestone.
- **During:** move the view across one already-open connected jacket. Do not turn
  another leaf or create a new article. Full destination content and required
  controls must remain usable without waiting for decorative completion.
- **Interruption:** vertical or ambiguous movement remains ordinary reading
  scroll. Cancelled gestures settle the current panel; a committed switch settles
  its requested destination. Repeated taps, Close sleeve and Put back supersede
  travel immediately. Rotation/resume keeps the selected readable panel.
- **Fallback:** labelled panel taps remain available at all times. Reduced motion
  uses instant placement or restrained fade. Do not capture Safari's native edge
  navigation or require precision gestures, a minimum swipe speed, or a mandatory
  animation wait. Exact gesture thresholds remain an implementation/live-review
  detail, not a new acceptance criterion.
- Implement the quieter appearance with generous real button/link hit boxes,
  rather than making only the ink clickable. Keep those boxes outside transformed
  jacket surfaces. Use Safari 15.8-compatible layout/gesture handling and preserve
  the existing static frontend scope.
- R2 adds photographic assets to the design file only. A future implementation
  should size/compress local textures, gate authored artwork by permission, and
  measure rendering/bundle impact against the unchanged constitutional budgets.
  Never treat a remotely hosted reference as permission to fetch future artwork
  during browsing or pickup.

### R2 validation and open review

- Inspected PNG exports for the actual cover, wrapped and partly unwrapped paper,
  both inside panels, 320 × 568 reading, short landscape, the collection and the
  reference board. Export inspection caught and corrected image/gradient fill
  binding and quiet-label placement issues.
- Geometry audit: **37 marked touch regions**, minimum **88px wide / 44px high**;
  **zero undersized targets**, **zero target-frame containment failures**, and
  **zero measured action-label overflows**. Penpot file validation: **zero errors**.
- Static annotations record gesture behavior; no swipe, scrolling, motion or
  browser interaction has been implemented or certified by these boards.
- Owner choice recorded: optional swipe plus subtle taps. Open review remains
  the material realism, exact interaction feel and intended iPhone SE generation.
  QR-005/SC-006 live review and real intended-iPhone / oldest-supported-Safari
  validation are still required. The source spec and UI contracts were preserved.

## R3 — Tooling prerequisite and CSS comparison

The following R3.C0 account preserves the initial study. The later
[R3.C2 continuation](#r3c2--reading-on-the-jacket-and-browser-captures) supersedes its
separate-reading, retained-tab and no-browser-capture limitations.

### Connection, existing design and owner decisions

On 2026-11-24 the local Penpot MCP confirmed **New File 1**, file/page IDs recorded
above, **Page 1**, and Penpot **2.18.7** before any editing. R1/R2 and existing assets
were inspected. The R2 closed-cover board has two raster-filled shapes with zero
in-plane rotation and one fixed-shadow-bearing layer. R2.11's PNG export confirmed
the flat cover/inside-strip treatment. This inspection supplies no mesh or lighting
evidence. The earlier boards and assets were preserved.

Tool inspection found no Blender, `bpy`, mesh renderer or glTF utilities in the
checked environment. A portable official Blender 4.5 LTS download was offered;
the owner selected **Record the prerequisite**, pausing before modelling/rendering.
Three preparation-only boards were then created in undoable batches and all three
PNG exports visually inspected. They use the existing color tokens and Source Sans
Pro typography proxy. They contain instructions, not a material/pose render.

After the server restart, the 2026-11-26 connection check reported **no connected
Penpot browser instance**. After the owner reconnected, MCP confirmed the same
**New File 1 / Page 1**, Penpot 2.18.7, and all three original preparation-board IDs.
Persistence after restart is verified. The boards were updated in place, and a
CSS review guide was added. No completed board was recreated. Native `.penpot`
checkpoint export remains pending.

The owner subsequently said Blender cannot be installed on this machine and
suggested pure HTML/CSS. The next artifact is therefore a **CSS 3D comparison**,
which fits the existing technical baseline. This does not establish that CSS can
meet the requested physical feel; genuinely curved meshes and computed self-shadowing
remain outside its capabilities. The WebGL research remains available for comparison.

### Actual preparation-board references

All are to the right of R2 on the recorded Page 1, starting at **5500, 0**.
The `R3.P` prefix means preparation, not completed R3 rendered evidence.

| Board                                                        | ID                                     | Contents / trace                                                                                                      |
| ------------------------------------------------------------ | -------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| R3.P0 — Tooling history and CSS direction — PROPOSAL         | `9d09c3c9-5244-80b4-8008-fed62b3b8822` | Tool blocker history, owner's CSS direction, R2 findings, D1–D3, T001 and T021 boundary                               |
| R3.P1 — Geometry lighting and capture brief — PROPOSED       | `9d09c3c9-5244-80b4-8008-fed64574382c` | Construction, curved wrapping, light rig; wrapped/partial/closed/hinged capture matrix; FR-004–FR-008, FR-010, FR-015 |
| R3.P2 — Reading device and performance gates — NOT VALIDATED | `9d09c3c9-5244-80b4-8008-fed661aba18a` | HTML reading, optional swipe + labelled taps, interruption/progress boundaries; QR-001–QR-005, SC-004/006             |

**Canvas synchronized on reconnect:** P0–P2 now distinguish the original mesh
brief from the HTML/CSS comparison, retain the tooling finding as history and
identify authored CSS lighting/segmented-paper limits. Actual CSS browser captures
remain pending; they must be labelled as browser appearance, not mesh renders.

Added **R3.C0 — CSS material lab review guide — CAPTURES PENDING**, ID
`5c38b31e-8473-80b8-8009-01529d03fe37`, at **5500, 2690** (1440 × 970).
It provides the source path, four-pose/plain-stock review sequence, viewport capture
request and Spec Kit references. This is a review guide, not a screenshot storyboard.
The canvas was centered on this board for owner review.

### R3.C — Standalone HTML/CSS study

Open [`tools/record-material-study/index.html`](../../../tools/record-material-study/index.html)
directly in a browser with its adjacent stylesheet. [Usage notes](../../../tools/record-material-study/README.md)
explain the lab controls. This is outside the application entry graph and contains
no JavaScript, authored calendar data, external font, texture download or listening URL.

- **Wrapped:** layered enclosure, folded ends, generic printed kraft, tag and band.
- **Partly unwrapped:** articulated paper segments bend out from the same closed
  cover; the pose is inspectable rather than an implemented continuous unwrap.
- **Closed:** thin front/back faces, edge strips and spine; frontal by default,
  with a separate construction-angle toggle.
- **Hinged open:** front leaf rotates left; distinct inward skin and back inner
  face remain attached to the spine. An open spread is a construction reference.
- **Geometry before texture:** plain stock selected initially. Printed synthetic
  art can be enabled; a key-direction toggle compares authored gradient/shadow cues.
- **Readable HTML:** long title/credit and right-panel notes use ordinary document
  scrolling and immediate labelled panel selection. Motion is removed for reduced
  motion. Controls specify minimum 44px dimensions.

### Evidence limits and next steps

No genuine mesh, physically computed lighting or validated interaction has been
produced. CSS 3D surfaces establish perspective/hinge structure; segmented paper
and fixed/authored shadows remain approximations. The separate HTML reading area
does not resolve the same-object reading composition. Lab tabs retain their panel
on reopen; the feature's left-first reset remains required. Optional swipe, real
Listen/Put back, current-slot return, permission/progress and interruption logic
remain future implementation work. The lab is not T020 or a QR-005 pass.

The CSS study has not been visually inspected in a browser: no local browser
capture tool was available. Source validation and document checks are the applicable
automated checks; painted geometry, text, touch targets, console warnings and Safari
behavior remain pending. No app behavior or production dependency changed, so an
application test/build cannot establish the study's visual correctness.

Recorded checks on 2026-11-26, using the pinned Node 24.22.3 and Vite+:

- Targeted `vp fmt --check`: passed for all nine authored/updated files.
- HTML/CSS source smoke check using existing jsdom/PostCSS: passed; four mutually
  exclusive pose controls, 14 valid label targets, unique IDs, valid local anchors,
  CSS parse, plain-stock default and reduced-motion rule present. No scripts,
  embedded media or remote resource references. This is not a painted-browser test.
- Relative file links: 75 checked, none missing. `git diff --check`: passed.
- On reconnect, all three preparation boards were present with their original IDs.
  Inspected updated PNG exports of P0–P2 and new C0: readable, no visible clipping.
  Four-board descendant containment audit: zero violations. Penpot file validation:
  zero errors before and after edits. These are canvas-document checks, not browser
  rendering or touch validation. Native checkpoint export remains pending.

Next review: compare plain stock and material poses at all four iPhone SE viewports,
including 375 × 667 at 2×, visible Safari controls, long text and rotation. Obtain
actual Safari screenshots/outcomes, add them to the connected Penpot file, and decide
whether CSS can supply enough physical realism. Keep the [brief](3d-study-brief.md)
and [SC-004 protocol](../quickstart.md) alongside that review. Live owner approval,
oldest-Safari/intended-device checks and all constitutional performance budgets
remain outstanding. T001 must reconcile any later selected approach; no task or
acceptance criterion was marked complete by this exploration.

## R3.C2 — Reading on the jacket and browser captures

**Updated 2026-11-26 on session continuation.** The owner's follow-up asked to read
directly on the rendered jacket and found the technical comparison labels and
material treatment unclear. The preceding session authored this revision and
captured it; continuation recovered the completed work and brought this handoff up
to date. The standalone [study](../../../tools/record-material-study/README.md)
and [browser evidence](../../../tools/record-material-study/evidence/README.md)
are the current review references.

### Revised design

- Left title/artist/type and right trivia/note are live HTML on the respective
  inside faces. Selecting a panel presents it frontally at normal reading size;
  the other remains attached beyond the view's edge. Each face scrolls vertically.
- **Open sleeve** / **Read inside** always selects left. **View right inside**,
  **View left inside**, **Close sleeve**, and the disabled sample **Listen** sit
  outside the object. **See both halves** is an optional small construction overview.
- Printed synthetic artwork is the default. Comparison labels now explain their
  effect: **Hide artwork and wrapping pattern** and **Tilt the closed jacket to
  see its edges**. Tilt is suppressed for full-size reading.
- Fixed upper-left CSS shading, layered cardboard edges, hinge cues, a local
  procedural grain tile and articulated wrapping replace the earlier abstract
  inner ink marks and separate reading block. This remains authored CSS lighting.
- Settled reading removes cancelling 180-degree face rotations while preserving
  the same leaf/content, enabling native hit testing and scrolling in Chromium.

Trace: FR-006–FR-009/FR-016 and QR-001 for proposed material/reading composition;
FR-015 and QR-005 remain incomplete because the required continuous motion and
live full-journey review are not implemented by the pose lab.

### Existing capture boards

The previous session's successful tool results record these boards on the existing
file/page. Seven 375px-wide, 2× Chromium scene crops were uploaded and the two boards
were exported. These are actual browser appearance evidence, not mesh renders.

| Board                                                      | ID                                     | Review focus                                              |
| ---------------------------------------------------------- | -------------------------------------- | --------------------------------------------------------- |
| R3.C2a - Revised material poses - ACTUAL CHROMIUM CAPTURES | `5c38b31e-8473-80b8-8009-0157f7876241` | Wrapped, partial unwrap and frontal closed material poses |
| R3.C2b - Read ON the jacket - ACTUAL CHROMIUM CAPTURES     | `5c38b31e-8473-80b8-8009-0157f872cbd8` | Left/right reading, scrolled right and two-panel overview |

After the owner refocused the suspended Penpot tab, fresh MCP verification confirmed
the recorded file/page and both original board IDs. C2a contains three image fills;
C2b contains four. Both PNG exports were visually inspected: headings, captions and
capture columns are readable, and the seven images are present. The screenshot
crops intentionally show portions of surrounding study controls; they are not
complete phone-viewport captures.

Both boards passed descendant bounds and painted-text containment checks with no
violations. Text ink slightly exceeds some auto-height selection boxes, but remains
inside the boards without visible heading/caption clipping; no layout change was
needed. Penpot file validation returned zero errors. The viewport was centered on
**R3.C2b** for owner review. Native `.penpot` checkpoint export remains pending.

### Browser results and remaining review

The recovered Chromium `159.0.8154.6` run postdates the current study source. Evidence
and seven scene crops are now retained alongside the study rather than only in
temporary storage. Six poses across all four specified CSS viewports reported no
page/text horizontal overflow or visible targets below 44 × 44. At 375 × 667 / 2×,
both inside faces scrolled through emulated touch; labelled selection and left-first
reopening passed. One portrait-to-landscape example retained the right panel and
scroll offset. Reduced motion removed transitions; no warnings/errors were recorded.

Metric limits are documented with the evidence: CSS visibility includes offscreen
faces, DOM scrolling does not prove painted readability, and the small overview is
not a full-size reading view. Settled screenshots disable transitions. Other-size
touch operation, visible Safari controls and physical-iPhone behavior remain pending.
The left, scrolled-right and partial-unwrap captures were re-inspected on continuation;
reading sits on the jacket, while wrapping still has a rigid/faceted appearance for
the owner to judge.

Opening and panel selection currently settle immediately. The required book-like
fold, brief content-bearing spread cue, animated panel travel, continuous unwrap,
pickup/return, optional swipe, production listening, eligibility and saved progress
remain future work. This study establishes neither T020/T021 completion nor QR-005,
Safari 15.8+, intended-iPhone, or performance-budget acceptance.

Next: owner reviews the revised live study and materials in Safari and saves a
native Penpot checkpoint; use that feedback for the separately scoped limited live
demonstration. The live capture-board audit is complete.

## R3.C3 — Complete unwrapping from one tap

**2026-11-26 · proposed design continuation.** The owner questioned why lifted
paper remained halfway and whether complete unwrapping was actually demonstrated.
This was not approval of the materials or a request to change the approved flow.
FR-005/FR-015 already require complete paper removal ending held closed; the C2
pose selector failed to demonstrate that. No specification change was necessary.

### Revised live study

- **Unwrap gift** plays the existing paper segments through lifting and complete
  downward removal in approximately 1.6 seconds, automatically settling on the
  same closed cover. Band/tag leave with the paper. No extra finish tap is needed.
- **See cover now** skips the remainder. **Open sleeve** is immediately available
  and can cancel decorative motion; it still requires a separate deliberate tap.
- The primary controls now describe the current action. **Inspect lifted paper
  (paused)** and **Inspect cover (still)** are explicitly optional comparisons.
  **Replay unwrapping** and **Reset study** make repeated review easy and are lab-only.
- Reduced motion removes paper immediately. Reset, pose changes, rotation/resize,
  motion preference and lifecycle signals cancel motion; stale completion is guarded.
- Added `tools/record-material-study/study.js`, a local classic script so direct-file
  opening still works. Synthetic content, inside-face reading and disabled listening
  remain part of the study. No dependency or production entry-graph change.

Trace: proposed demonstration of FR-005/FR-006/FR-015; limited interruption checks
related to FR-014, touch checks related to QR-001. Product milestones/permissions,
pickup/return and the complete motion journey are still outside this artifact.

### Penpot continuation

Connected file `e6a56f4d-f331-80c7-8008-febdf45ae84a`, page
`e6a56f4d-f331-80c7-8008-febdf45b00a5` were inspected before edits. C2a/C2b retain
their original IDs and seven images; their footnotes now point to the completed
unwrap demonstration rather than suggesting that the paused pose is an endpoint.

| Board                                                       | ID                                     | Content                                                                                                        |
| ----------------------------------------------------------- | -------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| R3.C3 — One tap, paper fully off — ACTUAL CHROMIUM CAPTURES | `5c38b31e-8473-80b8-8009-016edc3af706` | Wrapped → actual 480ms lift → actual 960ms removal → held cover, with explicit continuation/cancellation notes |

The four 375 × 667 / 2× viewport screenshots were uploaded, the new board PNG was
exported and visually inspected, and all three boards passed descendant and
painted-text bounds checks. Penpot file validation returned zero errors. The
canvas is centered on R3.C3. Native `.penpot` checkpoint export remains pending.

### Actual evidence and remaining review

[R3.C3 evidence](../../../tools/record-material-study/evidence/r3-c3/README.md) records
the final Chromium run and six screenshots. All four target-size touch journeys
completed one-tap unwrapping, left-first opening/reopening, panel selection and
touch scrolling on both faces. No sampled horizontal overflow, undersized targets
or warnings/errors. Skip/open/reset/replay/repeated intent, reduced motion, a resize
interruption, a synthetic pagehide, stale completion and ten-second closed hold were
checked; exact methods and limits are in the evidence.

Pinned Vite+ format/check and build passed; all 329 tests in 14 files passed.
The older study capture report needed formatting only; its JSON values were preserved.

The first curve removed paper too early; segment-level easing made lift and travel
more distinct. The final captures show full removal, but the paper remains visibly
segmented/rigid with a frame-like outline, and departs through the clipped lower scene.
Review the live timing and material feel; frozen animation frames do not approve them.

Still pending: intended-iPhone/Safari 15.8+ and visible controls, actual lifecycle
interruption, performance budgets, book-like opening/spread cue/panel travel,
pickup/return and optional swipe. This is neither T020/T021 completion nor QR-005
approval. Open `tools/record-material-study/index.html` or the existing dev server's
`/tools/record-material-study/`, tap **Unwrap gift**, then **Replay unwrapping** to
judge whether the gesture now feels complete and the held-cover pause is clear.

## R3.C4 — Animated sleeve opening and closing

**2026-11-26 · proposal responding to owner review.** The owner asked for opening
to animate to “sleeve opened” and closing back to “unwrapped.” This matches the
approved FR-007/FR-009/FR-015 and D2; no specification change was required.

- Open turns the existing front leaf around its left spine, briefly shows content
  on both inside faces, and settles at full-size left reading in 900ms.
- Close folds the same sleeve to its unwrapped cover in 780ms from either inside
  or the optional overview. Reopening always starts left. A mid-fold reversal
  starts from computed current transforms, with a shorter 420ms settle.
- “Read left now,” either labelled panel action, and “See cover now” provide
  immediate destinations. Actions remain available throughout; reduced motion and
  unavailable/failed animation support use immediate placement.
- Reset/pose changes cancel; resize, motion preference and lifecycle signals
  settle the latest destination. Old completions cannot overwrite newer intent.
- Status explicitly distinguishes opening, sleeve opened, closing and unwrapped.
  Reserved control/caption space anchors the jacket as labels change. The live
  inside HTML hands back from hinged to equivalent flat reading geometry.

### Canvas and evidence

Expected file/page verified before editing. C2a/C2b/C3 and their eleven images
remain; C2b/C3 footnotes now point to C4. New board:

| Board                                                             | ID                                     | Contents                                                                                          |
| ----------------------------------------------------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------- |
| R3.C4 — Open and close the same sleeve — ACTUAL CHROMIUM CAPTURES | `5c38b31e-8473-80b8-8009-0172a77a21f6` | Six viewport captures: unwrapped → hinge turn → both insides → left reading → closing → unwrapped |

Six local synthetic PNGs are embedded through MCP media-data upload. Canvas
centered on C4. Final board PNG visually inspected; C2a/C2b/C3/C4 passed descendant
and painted-text containment checks, with zero file validation errors. Native
`.penpot` checkpoint export remains pending.

[C4 evidence](../../../tools/record-material-study/evidence/r3-c4/README.md) records
actual browser/check results and visual review. The first capture exposed a CSS
specificity error that hid the moving front leaf; it was corrected before the
passing run and final presentation. The reserved caption height also prevents a
two-line transition label moving the object at 320px width.

All 81 supplementary browser checks passed with no recorded warnings. Pinned Vite+
format/check, 329 tests in 14 files, and build passed. Production JavaScript remained
76,617 bytes gzipped by the same before/after measurement method; the study is outside
the production entry graph. No performance acceptance or runtime trace is claimed.

### Remaining review

Review normal-speed opening/closing, the pull-back to the brief two-inside cue,
and whether the return feels like the same sleeve. Full-size reading is reachable
immediately through the controls; the moving reduced spread itself is not a
readable destination. Panel travel, pickup/return and optional swipe remain future
work. Paper rigidity and lower-boundary removal remain as recorded in C3.

Intended-iPhone/Safari 15.8+, visible Safari controls, real background/resume,
physical-feel approval and performance compliance remain unverified. No production
integration, product progress/permission behavior, T020/T021 or QR-005 completion.

## R3.C5 — Restrained handling within the actions

**2026-11-26 · proposal responding to free-form owner review.** The owner likes the
depth provided by the tilt comparison but finds a separate tilt exercise unnatural.
The review asks for modest tilt within the animations, avoiding exaggerated movement
to play with cover reflections. This is consistent with FR-006/FR-015; the stable
held cover and flat reading remain consistent with FR-005/FR-007/FR-008. No approved
behavior needed changing. Positive feedback is not approval of the entire design.

### Revised live study

- Dedicated tilt input/control and its large comparison pose removed.
- Unwrap carries the whole jacket/paper rig through one 4° pitch / −7° yaw / −0.8°
  roll arc, returning frontal. Open/close adds a 3° / −5° / −0.6° handling arc around
  the existing hinge motion, settling flat for reading or frontal for the cover.
- No added duration, separate interaction, reflection animation, opposite-direction
  rock or idle movement. Fixed upper-left CSS shading remains an authored cue.
- Opening during removal starts from the current tilt. Reversal settles directly
  from sampled transforms rather than replaying another arc. Existing skip, reset,
  reduced-motion and failure/interruption cleanup includes the jacket motion.
- Reading, optional comparisons and replay remain easy to reach. Motion values are
  proposed look-development choices for normal-speed review.

### Canvas and actual evidence

Expected file/page verified. C4 gained a continuation note; C2a/C2b/C3/C4 and their
seventeen prior images remain. New board:

| Board                                                      | ID                                     | Contents                                                                                                       |
| ---------------------------------------------------------- | -------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| R3.C5 — Depth within the action — ACTUAL CHROMIUM CAPTURES | `5c38b31e-8473-80b8-8009-017839bd5229` | Six 375 × 667 / 2× captures: unwrap handling → frontal cover → opening → both insides → flat reading → closing |

Final board PNG visually inspected. All five capture boards passed descendant and
painted-text containment checks; file validation returned zero errors. Canvas
centered on C5. Native `.penpot` checkpoint export remains pending.

[C5 evidence](../../../tools/record-material-study/evidence/r3-c5/README.md) records
104 passing supplementary Chromium checks with zero recorded warnings/errors,
actual paused-frame captures, and the final repository checks. Both faces remain
touch-scrollable at all four sizes. Tilt cancellation, unwrap-to-open continuity,
reversal, reduced motion and partially started animation failure were checked.
One initial exact-string matrix comparison was corrected to numerical tolerance
after inspecting negligible browser decomposition rounding; the final run passed.

### Next review

Open `/tools/record-material-study/` (or its local `index.html`) and try **Unwrap gift →
Open sleeve → Close sleeve**, repeating with **Replay unwrapping**. Does the degree
of handling retain the appealing depth without drawing attention to tilt itself?

These are still captures, not normal-speed motion evidence or overall approval.
Opening pull-back/pacing, paper rigidity/clipping, panel travel, pickup/return and
optional swipe remain separate review topics. Intended-iPhone/Safari 15.8+, visible
browser controls, actual mobile lifecycle and performance compliance remain pending.
Production integration requires an explicit request; T020/T021 and QR-005 remain open.

## R3.C6 — Expose the cover and keep handling visible

**2026-11-26 · corrective look-development pass.** The owner's live review found
the C5 unwrap tilt hidden behind falling paper that seemed to move differently,
and found no perceptible tilt during opening/closing. C5's passing transform checks
did not establish the desired perceptual effect.

- Paper now clears by 66% of the 1600ms unwrap and shares the jacket orientation
  without an independent exit roll. The exposed cover has the remaining 544ms to
  settle from the stronger 8° pitch / −16° yaw / −2° roll lean.
- Opening establishes that lean at 94% scale with the hinge only 24° open, before
  pulling back. Closing passes through the equivalent near-cover pose on approach.
  A 6° / −12° / −1.5° lean stays present through the spread cue.
- Full-size handling is displaced slightly down for the raised corner's clearance.
  Cover and reading still settle frontal/flat. Timings, explicit actions, skipping,
  reduced motion and interruption cleanup retain the previous destinations.
- Material-motion tuning stays within FR-006/015 and FR-005/007/008. This is a
  proposed correction, not owner approval or a specification change.

[C6 evidence](../../../tools/record-material-study/evidence/r3-c6/README.md) records
the actual checks, captures and Penpot continuation. The live study is the review
surface; no video was made. Earlier C5 captures/results remain historical.

Board **R3.C6 — Let the handling show — ACTUAL CHROMIUM CAPTURES**:
`5c38b31e-8473-80b8-8009-017acfb90023`. Six actual 375 × 667 / 2× captures; C5 now
points to C6. All earlier capture boards/images remain. The final browser run
passed 116 supplementary checks with zero recorded warnings, including exposed
cover/scene containment at peak handling across all four sizes. An initial raised
corner clipping at 375px was corrected with the near-cover downward displacement.
Final C6 board export visually inspected; all six capture boards passed descendant
and painted-text containment checks, with zero file-validation errors. Canvas
centered on C6.

Review **Unwrap gift → Open sleeve → Close sleeve** at
`/tools/record-material-study/`, checking whether the depth is now perceptible yet
feels like handling rather than a dedicated tilt exercise. Safari/intended-iPhone,
visible browser controls, normal-speed physical-feel approval and performance
remain pending. Paper rigidity, panel travel, pickup/return and optional swipe
remain separate topics. Native Penpot export remains pending.
