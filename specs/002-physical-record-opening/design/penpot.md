# Penpot exploration handoff

## Status and source

- Prepared and continued: 2026-11-24. **Proposal only; R2 is the latest canvas exploration, with realism still unresolved.**
- Follow-up: the owner found R2 too flat and requested investigation of true 3D
  objects and shading. [The realism investigation](realism-research.md) recommends
  a limited WebGL2 object + HTML reading study and records the rendering options,
  material/geometry recipe, Safari constraints and implications for the existing
  CSS-only implementation plan. This was read-only canvas research; no R3 design
  or application implementation has been created or approved.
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
- Integration: [local Penpot workflow](../../../tools/penpot/README.md).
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

### Reconnection reference

Open the intended design file in the local Penpot browser, focus its intended page,
choose **File → MCP Server → Connect**, and keep the tab active. Then identify the
connected file/page and inspect existing elements before editing. If connection
still fails, follow the README's manual connection steps locally and use OpenCode
`/reload` and `/mcps`. Keep authenticated URLs in the private file described there;
never include them in this handoff or chat.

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
