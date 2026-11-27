# Phase 0 Research — Physical Record Opening

**Date**: 2026-11-24 · **Status**: Baseline research complete; rendering approach reopened for evaluation.

**Follow-up:** [The realism investigation](design/realism-research.md) responds to
the owner's later feedback on the R2 canvas. It revisits R5–R6's rationale for
CSS-only rendering and proposes evaluating a WebGL2 object with HTML reading.
The decisions below describe the original planning baseline; no new runtime
dependency or rendering replacement has been approved or implemented.

**Study/workflow continuation (2026-11-27):** See the [geometry-first study brief](design/3d-study-brief.md)
for the unavailable mesh-renderer prerequisite and the owner's HTML/CSS direction.
The [live-study handoff](../../tools/record-material-study/README.md#current-handoff)
is now the default review entry point through R3.C6, with same-jacket reading,
continuous unwrap, interruptible folds and integrated handling. Supplementary
Chromium evidence is retained; panel travel, pickup/return, Safari/device acceptance
and owner physical-feel review remain pending. Routine Penpot synchronization is
retired; use concise repository decisions/evidence and optional historical archives.

Authority: [clarified feature](spec.md), inherited calendar behavior, and constitution
2.0.0. D1–D3 are approved behavior. The implementation choices below are planning
decisions; material values and physical-feel acceptance require the specified live owner
review. No production-runtime or physical-device verification is claimed.

## Research scope and findings

Three parallel research agents examined the existing source and synthetic test seams:
progress migration/authorization; navigation/readable acknowledgements; and Safari motion/
rendering. Additional planning review checked the pinned toolchain, inherited performance
protocol, unchanged edition model and the then-current Penpot handoff workflow. No authored edition values
or listening destinations were needed.

| Initial technical unknown / dependency         | Resolution                                                                                    |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Two-milestone schema and migration             | R1: version-2 envelope and independent version-1 read-through                                 |
| Permission rules after rollback/content loss   | R2: explicit orthogonal cover/pickup/unwrap/open capabilities                                 |
| Milestone acknowledgement and stale work       | R3: candidate-bound committed presentation, separate from motion                              |
| Date fragments and restored poses              | R4: retain date-only routes and distinguish explicit pickup from route restoration            |
| Safari-compatible continuous scene             | R5–R6: source-owned jacket/scene plus cancellable basic WAAPI and CSS                         |
| Two-panel allocation with current content      | R7: identity left, full trivia/notes right                                                    |
| React/Vite+/testing best practices             | R8: existing toolchain, deterministic observable behavior, no added dependency                |
| Artwork, external links and static integration | R9: permission-gated deferred local artwork and unchanged external listening/build snapshot   |
| Design and performance validation              | R10: limited live review, inherited calibrated measurements extended to both panel directions |

## R1 — Progress envelope and compatibility

**Decision:** Add `music-advent:progress:v2:<editionId>` with `schemaVersion: 2`,
`editionId`, `unwrappedDates`, and `openedDates`. Normalize two in-memory date sets with
opened contained in unwrapped. Read the existing v1 key independently; valid v1 opened
dates supply both sets. Restore by union without eager writes. At a new successful
milestone, update memory first, merge recoverable stored history, then write canonical
sorted v2 arrays once. Leave the legacy key intact.

**Rationale:** `src/domain/progress.ts` currently validates/merges/serializes one set;
`src/browser/progress-store.ts` already handles silent best-effort restore and merge-before-
write. A single new envelope preserves the relationship between milestones without
requiring transactions across two writes. Versioned keys stop older v1 writers from
erasing unwrapped-only state. Validate each v2 array independently so malformed unwrapped
data cannot destroy recoverable opened data, or vice versa. Do not filter known dates by
current date or content presence.

**Alternatives considered:** An optional field in v1 is smaller but old serialization
drops it. A companion unwrapped key splits writes/recovery. An enum per date is possible
but fits existing set operations less directly. Atomic multi-tab synchronization is not
required; merge-before-write remains best-effort. Backward reading is required, while
new v2 history is not dual-written for older application builds.

## R2 — Separate progress, status and capability

**Decision:** Derive explicit cover, pickup, unwrap and open permissions using current
content, device-local date, and normalized progress. For a known date, let `S` mean
supplied content, `R` released by current local date, `U` unwrapped (including opened),
and `O` opened. Retained cover permission is `S && U`; pickup is `S && (R || U)`;
first unwrap is `S && R && !U`; sleeve opening is `S && U && (R || O)`.
An explicit eligible unwrap candidate may present first artwork before its successful
closed presentation commits U. Route/pickup intent never grants that permission.

**Rationale:** `deriveDoor()` currently couples authored artwork and access to opened
status. In this feature a first sleeve opening can be locked while an already disclosed
cover and pickup remain permitted. “Locked” must no longer mean every action is forbidden.
Only O contributes to opened counts. Future never-unwrapped supplied/empty entries are
indistinguishable; other unavailable states suppress artwork and pickup without erasing
either milestone.

**Alternatives considered:** Overloading the existing door-state enum produces ambiguous
locked/unwrapped combinations. Inferring opening permission from unwrapping would violate
rollback requirements. Lazy image loading alone does not prevent disclosure.

## R3 — Presentation success and cancellation

**Decision:** Extend the existing candidate → authorized presentation → acknowledgement
architecture to separate unwrapping and opening. Bind a candidate to edition snapshot,
date, operation, generation and expected semantic stage. Recheck authorization before
disclosure, after preparation and immediately before committed acknowledgement. Successful
unwrapping needs a usable closed jacket with cover/fallback. Successful opening needs
readable left content and all right content successfully prepared/rendered and reachable.
Neither success waits for optional artwork or animation completion.

Invalidate candidates synchronously on exit/navigation, replacement, cancellation, unmount
or loss of permission. Same-date reentry has a new generation. Use a separate motion
revision for geometry and panel travel. Hidden work cannot acknowledge; visible resume
refreshes permission before continuing. Once a milestone is earned, later failure does
not remove it. Repeated acknowledgement is idempotent, including React Strict Mode replay.

**Rationale:** `useCalendarSession.ts` already has `ReadableCandidate`, `authorize`,
`acknowledge`, `fail`, `generation`, `active` and discovery-reference checks.
`ReadableDiscovery.tsx` already checks a committed view. Its current `complete()` requires
all fields visible together, which is inappropriate for an intentionally inactive right
panel. A new readiness check must separate complete panel content, selected-left readability
and the working switching route. An in-memory data flag cannot establish successful rendering.
Keep both panels inside `DiscoveryBoundary` and an injectable renderer seam for failure tests.

**Alternatives considered:** Animation-end callbacks can disappear on cancellation or
backgrounding. Saving at pickup/action dispatch accepts failed renders. Requiring a right
visit contradicts D2. Mounting right only after a switch could introduce a fallible step
after opened progress was already saved.

## R4 — Navigation and physical pose

**Decision:** Keep `#calendar` and `#day/YYYY-MM-DD`. Inspection does not navigate.
Explicit pickup enters the date route and held-wrapped/held-closed without revealing.
Unwrap/open/panel changes/close add no history. Put back retains the current push-to-calendar
convention. Same-route navigation is idempotent. History traversal invalidates prior work
and resolves current permission afresh.

Cold/reloaded/history date links with retained O open current content directly on the
left, with no new milestone. Other known supplied dates present a safe date inspection:
wrapped or cover-permitted as appropriate, followed by explicit pickup and actions.
Unwrapped-only rollback keeps cover/pickup but disables first opening. Known unavailable
retry still replaces the date fragment and reloads the document. Unknown dates have return
only. Do not encode pose, panel or reveal intent in URLs or history state.

**Rationale:** `navigation.ts` already uses push for `toDay`/`toCalendar`, replace plus
reload for `retryDay`, and deduplicates hash/history notifications. Distinguishing the live
pickup command from route restoration preserves both held-closed revisits and inherited
direct access for opened links. Back after Put back may revisit the date under the safe
restore rules; it cannot revive an abandoned operation.

**Alternatives considered:** Per-pose history adds complexity without a user requirement.
Blind `history.back()` can leave the application on a cold date link. Always restoring
opened links held-closed would unnecessarily weaken inherited direct readable access.

## R5 — One visible scene with shared jacket construction

**Decision:** Keep stable collection slots and source footprints. On pickup, capture the
actual visible sleeve geometry before scroll locking, suppress that slot's jacket and
place one active jacket in a persistent scene at the matching pose in the same paint.
Separate travel/scale, tilt and cover-hinge transform layers. Preserve orientation,
transform origin and perspective as well as bounds; a rectangle alone cannot reproduce
a tilted sleeve. Reuse `RecordCover` proportions/fallback behavior within one construction
for all types. Paper flaps enclose that jacket until deliberate unwrapping.

Use a right/back panel and hinged front leaf with distinct outer-artwork and left-inner
faces. Hide outward artwork while open. Reading height follows content, not a square.
Keep utility controls outside transformed paper/artwork and scale. Both panels remain
content-bearing parts of the same open jacket; changing the centered panel does not turn
another leaf. Re-measure the current slot on return and hand rendering back atomically.
If geometry is unusable, settle/fade coherently and locate the dated divider.

**Rationale:** Current `CalendarDoor` expansion moves neighboring slots; current framed
`CalendarModal` discovery plus simple keyframes does not model extraction/hinge/return.
The existing visible-row `useRecordMotion` hook is useful for passive, frame-coalesced
collection motion, but not as the new semantic controller. Freeze it during active handling.
Give one scene/scroll owner responsibility for restoration to avoid cleanup races.

**Alternatives considered:** A separate flight clone and modal risks duplicate jackets.
Canvas/WebGL introduces text, bundle and maintenance costs without a current need.
Rigid square inside panels sacrifice long-text reading. Rendering 24 elaborate 3D scenes
simultaneously adds unnecessary layer cost; use the detailed scene only for the active object.

## R6 — Motion and Safari capability floor

**Decision:** Use CSS for materials/resting poses and basic native Web Animations API
(WAAPI) handles for cancellable extraction, paper removal, fold, panel travel and return.
No runtime animation library. Motion follows semantic destinations and cannot lock out
exit or required reading. Cancel obsolete handles and handle rejected completion promises;
unsupported/failed motion settles immediately. Reduced motion uses instant placement or
restrained fades while preserving explicit steps. Preference changes, rotation and visible
resume rebase/settle the current state; reading retains its selected panel.

Use batched measurements, transforms/opacity, bounded layers and temporary `will-change`.
Keep scrolling/clipping containers outside the 3D hinge chain. Avoid animating blur,
large shadows or layout dimensions. Use supported viewport fallbacks and guarded visual-
viewport measurements; preserve existing JavaScript/CSS Safari capability targets.

**Rationale:** Basic WAAPI is documented in
[WebKit Safari 13.1](https://webkit.org/blog/10266/web-animations-in-safari-13-1/), before
the supported floor. [Safari 15.4 viewport units](https://webkit.org/blog/12445/new-webkit-features-in-safari-15-4/)
inform available capabilities, but real Safari 15.8 behavior remains a release check.
Existing body-scroll-lock concepts are reusable; `overscroll-behavior` alone cannot be
the old-Safari scroll boundary. Geometry must distinguish layout and visual viewports.

**Alternatives considered:** CSS transitions alone make multi-stage cancellation/retargeting
harder; use them for simple lift/fade only. Requiring newer view-transition or scroll-driven
animation APIs would exceed the support floor. Exact easing/durations remain proposed
visual values for live review, never authorization or success thresholds.

**Prototype risk:** The brief two-panel cue and realistic fold must coexist with immediately
usable left text and controls. Prefer decorative surface motion around a usable reading
plane; input can settle/supersede it immediately. Mounted-but-scaled-unreadable or obscured
text cannot earn progress. The limited live review must reject any composition that requires
waiting for decoration, loses physical identity or cannot keep both-panel discovery evident.

## R7 — Content allocation without a schema change

**Decision:** Left contains the full title, creator and authored selection-type label;
right contains every supplied trivia item and the complete note under distinguishable
headings. Date/context and utility actions remain reachable from either panel. Both panels
are prepared within one successful open presentation; each uses ordinary vertical scrolling.
Opening selects left, explicit switching selects right/left, and close/reopen resets left.
Keep separate visit-local reading offsets while switching; clamp them after viewport changes.

**Rationale:** Every valid discovery already has nonblank title/creator/type and trivia
and/or note, so both panels always contain substantive discovery content, including note-only
and trivia-only cases. `MusicalDiscovery` remains song, album, live-performance or other
with a custom label. No new content fields or per-panel visited progress are necessary.

**Alternatives considered:** Splitting arbitrary prose at a character threshold harms
author order and reading. Assigning trivia left and note right leaves one panel empty for
valid note-only/trivia-only discoveries. Type-specific constructions contradict D3.

## R8 — Existing React/toolchain and behavioral verification

**Decision:** Retain strict TypeScript 6.0.3, React 19.3.1, Vite+ 1.6.0, Tailwind 3.4.19,
PostCSS/Autoprefixer and the npm lockfile, selecting Node 24.22.3 in every shell. Extend
pure domain rules, browser adapters and session/presentation boundaries in place. A small
explicit handling reducer is justified by the required states and interruptions; no state
framework is needed. Reuse `TouchAction`, `StatusMessage`, `ScheduleMessage`, cover handling
and Help where their contracts fit.

**Rationale:** Existing Vite+ tests, Testing Library and jsdom already support synthetic
clock/storage/navigation and renderer failure seams. Extend observable-behavior coverage
in progress, calendar, reveal, lifecycle, persistence, maintenance and record-box suites.
Keep animation tests separate from geometry/material claims. Source-owned controls and
shared tokens preserve ≥44 × 44 actions and labelled states without a new UI toolkit.

**Alternatives considered:** New routing, animation, state or test frameworks introduce
maintenance and bundle cost without filling a gap. Testing exact DOM hierarchy/keyframes
would freeze implementation rather than preserve the user contract.

## R9 — Artwork, listening and static deployment boundaries

**Decision:** Continue the validated build-pinned JSON snapshot, local artwork manifest,
same-date full-document retry, relative static base and ordinary external Listen link.
Gate artwork before resolving/mounting image URLs: never for wrapped browsing/inspection/
pickup or unavailable content; permit only active eligible unwrap intent or retained U/O
with supplied content. After permission, load visible covers lazily and defer offscreen
images; reserve square cover space with contain/border/fallback for non-square or failed art.

**Rationale:** Current artwork failure/proportion support can be reused. Returning to a
fully unwrapped collection introduces more permitted image requests than iteration one,
so measure this case separately. Image success is independent of either progress boundary.
No music service should be contacted by pickup, unwrap, open or panel switching.

**Alternatives considered:** Preloading wrapped artwork breaches FR-010. Service artwork,
embedded playback, new authored texture fields or runtime content APIs add unsupported
scope and failure dependencies. A service worker is not part of this feature.

## R10 — Design review and measurable acceptance

**Decision (workflow updated 2026-11-27):** Use a limited synthetic live scene before
broad integration, informed by the live study and repository decisions/evidence.
Penpot synchronization is not required. Record owner review
of all five SC-006 qualities and each supported type. Preserve all constitution budgets
and four viewport checks, plus intended-phone and oldest-Safari production evidence.
Extend the inherited calibrated physical SC-005 protocol to feature SC-004: Open sleeve
is the opening start; each panel direction has its own 20-attempt batch; decoration and
artwork completion are excluded. Keep three first-visit calendar samples and the conditional
30-second first-use journey.

**Rationale:** The [original timing protocol](../001-music-advent-calendar/quickstart.md#sc-005-calendar-and-reveal-protocol)
already fixes device/network/capture/reset and frozen synthetic fixture. Reuse those
conditions rather than inventing easier thresholds. New action endpoints reflect D1/D2.
Unknown intended-phone generation is addressed by the approved dual-size/orientation
scope; actual device details are evidence to collect, not an unresolved planning choice.

**Alternatives considered:** Screenshots or unit tests cannot approve physical feel.
Desktop emulation cannot certify Safari touch behavior. Previously recorded bundle/test
results describe iteration one, not acceptance of this redesign. Performance exceptions
would require governance approval; none is requested.

## Research exit

All initial technical clarification markers are resolved by R1–R10. Phase 1 can define
the entities, contracts and validation guide. Live owner review, phone identification,
physical Safari outcomes, measurements and publication approvals remain explicit later
gates with no assumed passing result.
