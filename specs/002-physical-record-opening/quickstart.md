# Physical Record Opening — Validation Guide

## Status and prerequisites

**Current T021 amendment — 2026-11-29:** the [scoped owner decision](implementation-evidence.md#t021-scoped-owner-review-and-deferred-revisions--2026-11-29)
completes the limited review using owner-reported VS Code integrated-browser emulation
at both target sizes at 2×, accepting the simpler unwrap and deferring T021-F1–F4.
The explicit owner override supersedes the earlier full pre-integration evidence
package and pending T021 wording below. Phone verification moves to production/
pre-release; unrecorded measurements/recordings are not claimed as passes.
The owner's subsequent “proceed” authorizes T022–T027 including T021-F1–F4,
stopping at the US1 MVP checkpoint without a new commit or push. Task completion
awaits actual verification. Separate S02, production/
release obligations and feature 003's closure retain their scope.

**Subsequent bounded correction approval:** the owner says yes to content moving
with the brief fold/spread, full-size reading immediately available through a fresh
reading gesture, and immediate swipe/outside-return interruption. Verify these at
normal speed in both target orientations, including return before actual usable
presentation and failed/incomplete right content. Check that progress follows actual
committed usable presentation, never an animation timer. [Decision](spec.md#session-2026-11-29--approved-content-bearing-fold-correction).
T022–T027/F1–F4 are now complete by [implementation verification](implementation-evidence.md#content-bearing-correction-automated-verification--2026-11-29),
with the authorized stop at US1. The prior 574-test,
212-production-check and 100-preview-check results are not a rerun of this correction.

This is the validation procedure for the planned redesign, not evidence that the feature
is implemented or accepted. Use [plan.md](plan.md), the [data model](data-model.md),
[interaction contract](contracts/record-interaction.md), [navigation contract](contracts/navigation.md),
and [progress contract](contracts/record-progress.md) for expected behavior.

**Current input direction, 2026-11-29:** the owner removes pickup's left/right/overview
buttons and selects swipes alone for panel switching, superseding labelled alternatives.
The independent material lab retains its historical buttons/optional swipe. Standalone
`swipe-r1` has passing affected/inherited/material browser, repository and document
checks. [Delivery and scope](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#swipe-only-delivery-and-verification--2026-11-29).
The owner subsequently clarified **“Accept all three designs”**, accepting the current
quiet/swipe UI, collection presentation and full standalone inherited journey, with
no adjustment requested. [Three-area acceptance](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#three-area-owner-design-acceptance--2026-11-29).
No new environment/device/check outcome or execution authorization is supplied.
Real-scene T020/T021, S02 physical Safari, feature 003 T035–T040 and production/release
gates remain pending; this standalone design acceptance does not establish their verification.
This guide states current procedures, not production implementation or phone acceptance.
The owner's later task-by-task instruction authorizes feature 003 T035 and its
narrow pickup scroll-ownership repair. [Current integrated verification](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#t035-task-by-task-execution--2026-11-29)
supersedes the earlier execution stop for that task only; this feature's real-scene
and production/phone gates retain their own status.
T035 is now [complete](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#t035-completion--2026-11-29);
feature 003's [current T037 review record and Photo 1-only scope](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#photo-1-only-review-and-retirement--2026-11-29)
are complete. T036 preserves the actual [owner-reported full V7 pass](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r1/phone.md).
**2026-11-29 OWNER WAIVER:** remaining feature 003 T036 / QR-001 / SC-005 phone
evidence is durably waived; its acceptance is COMPLETE and phases 4/5 are closed.
Unknown facts remain unrecorded, with no further feature 003 phone follow-up.
[Current closure](../003-macro-vinyl-background/tasks.md#owner-waiver-and-current-continuation--2026-11-29)
retains no tuning/evidence reuse; feature 002 real-scene T020/T021, separate S02
Safari and production/release acceptance remain separate, with no checkbox changes.

- Work on `main`. Select the exact Node version from `.nvmrc` in every new shell.
- Use the existing npm lockfile, nvm, standalone `vp`, and installed project toolchain.
- Use synthetic fixtures in `tests/fixtures/editions.ts` and browser doubles in
  `tests/fixtures/browser.ts`. Boundary/failure scenarios use injected clocks, controlled
  promises and storage adapters. Actual content and listening destinations stay in their
  existing local source; validation records need only scenario/date/status.
- Browser acceptance uses the complete production build on iPhone SE (2nd generation,
  A2275), iOS 27.2.1 and bundled Safari. Record installed OS/build and identifiable
  Safari/WebKit version plus actual layout/visual viewports, density and zoom. See
  [current acceptance scope](../acceptance-scope.md); no oldest-Safari gate remains.
- The owner starts development/preview servers in a visible terminal when needed.
- Visual exploration uses the [live-study handoff](../../tools/record-material-study/README.md#current-handoff)
  and concise repository decisions/evidence. Routine Penpot connection, uploads,
  boards, audits and exports are retired; the [archive](../../design/archive/README.md)
  is optional historical reference. Physical feel still requires the live limited
  demonstration below; R3.C6's existing result is owner-accepted, while the complete
  integrated journey remains pending. Later study work is scoped in [S01–S03](design/study-follow-ups.md).

## 1. Setup and automated commands

From the repository root, run this preamble in every shell used for project commands:

```bash
export NVM_DIR="$HOME/.nvm"
. "$NVM_DIR/nvm.sh"
nvm use "$(cat .nvmrc)" || exit 1
node --version
test "$(node --version)" = "v$(cat .nvmrc)" || exit 1
```

For a clean dependency installation:

```bash
vp pm ci
```

For runtime implementation validation, run all four gates:

```bash
vp fmt --check
vp check
vp test run
vp build
```

Expected: formatting/type-aware lint/strict types pass, deterministic tests pass without
skipped failures, edition/artwork validation succeeds, and the complete static artifact
is generated in `dist/`. The `npm run check`, `npm run test`, and `npm run build`
aliases invoke the same project tools. New redesign scenarios below must be implemented
before these commands constitute coverage of feature 002; baseline passing tests alone
do not prove its acceptance.

The owner can start development with `vp dev`. For local production rehearsal after a
successful build, the owner runs:

```bash
vp preview --host 127.0.0.1 --port 4173 --strictPort
```

Open `http://127.0.0.1:4173/`. Use an existing reachable static test deployment for the
physical phone. Rehearse at a root URL and a subdirectory ending in `/`; verify fragment
reloads, JSON/artwork URLs, retries and whole-artifact replacement. Follow the existing
deployment procedure rather than introducing hosting changes.

For this documentation-only planning checkpoint, scoped non-mutating formatting, local
link validation and specification/constitution review are sufficient: no runtime behavior
is changed. Record those results separately from future runtime checks.

## 2. Deterministic behavior scenarios

Implement these in the existing `tests/unit/` and `tests/integration/` suites and run
them with `vp test run`. Assertions concern visible content/actions, image request
permission, navigation, retained milestones and callback counts. Animation-end events,
CSS classes and arbitrary sleeps cannot establish success. The controlled renderer seam
must support missing/incomplete/throwing right-panel content, not only a fetch failure.

| Scenario                  | Preparation and actions                                                                                                                                                                | Required outcome                                                                                                                                                    | Acceptance                                        |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| Intent and milestones     | Eligible supplied wrapped date; inspect, pick up, advance fake time 10 seconds; unwrap, hold another 10 seconds; put back and restore                                                  | No details/artwork/progress before unwrap; held states do not advance; only unwrapped retained after usable closed presentation                                     | US1.1–3, 6; FR-002–005, 010–012; SC-002           |
| Complete inside           | Open unwrapped jacket; leave right unvisited; return, pick up, open, switch both ways                                                                                                  | Left readable and all right content/action ready creates one opening; right visit is optional; reopening starts left; no repeated event                             | US1.4–5; FR-007–008, 011; SC-002                  |
| Failed readiness          | Delay, omit or throw either panel; return before success; resolve old work afterward                                                                                                   | Loading/error recovery and return remain usable; no new opened event; successful unwrapping survives; stale work ignored                                            | Edge cases: failure/cancellation; FR-011, 013–014 |
| Date/cover permissions    | Future supplied/empty wrapped dates; unwrapped-only and opened dates after rollback; change date between action and commit                                                             | Future wrapped states indistinguishable; unwrapped-only keeps cover/pickup but first open locked; opened supplied retains full reading; no unauthorized new reveal  | US2.2–5; FR-003, 010, 013                         |
| Midnight and seasons      | Controlled November 30, December 1/10/23/24/25, later year, time-zone change; visible timer and resume events                                                                          | Update within 60 seconds; recheck each revealing action; unlimited arbitrary-order catch-up and no annual reset                                                     | US2.5; calendar US2, US3; SC-005                  |
| Progress compatibility    | Legacy history, both new arrays, mixed invalid entries, wrong edition/version/date, duplicate dates, missing arrays                                                                    | Salvage valid applicable dates; opened implies unwrapped; unwrapped never implies opened; no expiry or content-dependent filtering                                  | US3.1–2; FR-011–012; progress contract            |
| Storage failure           | Throw on getter/read/write independently; complete unwrap/open and revisit in same document, then reload                                                                               | Milestones work for this visit without notices; restoration only when retained; no rollback of successful in-memory milestones                                      | FR-011–013; SC-005                                |
| Content maintenance       | Load synthetic A, edited B, null, restored B on same edition/date, including rollback                                                                                                  | Current snapshot used, both milestones preserved, null has no art/pickup; retry reloads same date; no other record substituted                                      | US2.3–4, US3.2; FR-012–013                        |
| Navigation                | Calendar pickup, Back/Forward, cold known wrapped/unwrapped/opened links, reload, invalid/unknown date                                                                                 | Date address never grants new permission; retained opened link is readable; cold unwrapped remains closed; invalid date has return only                             | FR-014; navigation contract; SC-005               |
| Interruption races        | Repeat unwrap/open/panel actions; outside return during pending work or movement; hidden/resume, rotate, changed motion preference                                                     | One usable scene, no late milestone or reopen, reading panel preserved on rotation/resume, exit immediate and correct selected date restored                        | US3.5–6; FR-009, 014–015                          |
| Content/type completeness | Song, album, live performance, custom-labelled other; note-only, trivia-only, both; long/unbroken text                                                                                 | Same handling/construction; full identity on left and all accompanying text on right; correct type and separate trivia/note labels                                  | US3.3, 8; FR-008, 016                             |
| Artwork/listening         | Absent, delayed, rejected and non-square art; failing listening callback                                                                                                               | No wrapped artwork request; allowed art keeps proportions/fallback; text and controls independent; listening contact only on explicit tap                           | US1.3, US3.4, 7; FR-010                           |
| Panel input arbitration   | Horizontal swipes both ways without panel/overview buttons; vertical/diagonal/short/cancelled gestures; boundary gestures; controls, selection, pinch, browser edges; rapid input/exit | Same destination commands; native reading scroll and browser gestures preserved; no spurious switch, late callback or progress event; reduced motion retains access | US3.9; FR-007–009/014–017; SC-003/005             |

Keep inherited publication, edition loading, schedule wording, persistence, lifecycle,
maintenance and build-content regression checks. Update old pickup-immediately-reveals
and opened-only-artwork assertions to the explicitly superseding 002 contract.

## 3. Limited live owner design review

**T021 disposition:** the scoped decision above completes this pre-integration gate.
The route below remains the desired choreography and later verification reference;
T021-F1–F4 track the owner's deferred corrections. Its previously mandatory complete
pre-integration recording/measurement package is superseded for T021 only. Physical
phone review belongs to production/pre-release, not another blocking T021 review.

Before broad integration, provide a limited scene using synthetic records and the planned
real controls/state transitions. Use the existing toolchain and owner-run server. Record
the reviewed revision, actual viewport, normal-speed recording, owner decision and any
requested revision. This is the QR-005/SC-006 gate; static images and passing tests alone
cannot satisfy it.

At each target size, start with a scrolled collection and demonstrate:

1. Browse by native page scrolling: a nearby sleeve lifts modestly automatically and
   the prior lift settles, with fixed dividers/relative neighbors and no full-cover-height
   action row. Scrolling never picks up a record; no inspection tap is required.
2. Tap an eligible sleeve once to pick up only. Position its dated holder and extraction
   path fully in the usable viewport, visibly extract the same wrapped object with the
   collection unveiled, then center it as the cream veil appears. Leave a recognizable
   gap and preserve relative neighboring-slot positions through page movement.
3. Hold wrapped for at least 10 seconds, make a separate fresh record tap to unwrap,
   then hold closed for at least 10 seconds with a studyable cover. Both states persist
   indefinitely without input. Pickup/unwrap contacts and their synthesized clicks
   cannot carry through into another command; fresh input remains usable during decoration.
4. Make another fresh tap on the closed cover to open book-like: cover faces away,
   both content-bearing insides briefly appear, left is readable; swipe left to right
   inside, then swipe right back left, preserving the same connected-jacket travel
   without panel/overview buttons.
5. Tap outside to return: gather closed first if open, position the current selected
   holder using current geometry, approach as the veil fades, then visibly insert.
   Resume browsing at the final selected-holder position, not an obsolete pickup offset.
   Return stays reachable throughout; a repeated outside tap can settle it immediately.
   Return from each stable and moving state, then pick up again and freshly tap the
   unwrapped closed cover to open left.
6. Repeat an already unwrapped record and every supported type, including a custom label.

Owner review must explicitly cover all five qualities: cardboard/lighting, visible paper
removal to closed rest, studyable cover, one object with discoverable two-panel handling,
and coherent return. Confirm that text/actions never wait for decoration. A technique
that only passes with hidden text, shrunken controls or duplicate jackets must be revised.

## 4. Production touch, continuity and failure checks

Run on standard **375 × 667 and 667 × 375 CSS layouts at 2×**, with Safari controls
visible and during orientation changes. Before release verify the physical **A2275 /
iOS 27.2.1 / bundled Safari**, recording actual layout/visual viewports, density/zoom,
installed versions, outcomes and console warnings. Old 320px/oldest-Safari checks are retired.

Use a synthetic edition with controlled date and progress. Do not overwrite the owner's
edition to create failure cases; use an isolated validation directory.

- Complete the journey in section 3 by touch. Record zero duplicates, teleports,
  wrong-slot returns or rewrapping. Check positioned unveiled extraction before
  centering/veil, gather-first reverse return and stable relative neighboring slots.
  Remeasure the current holder/path after owned page movement and viewport changes;
  return resumes at the final selected-holder position without restoring an obsolete
  pickup offset. Repeat outside return during motion to settle immediately, and rotate
  mid-return to exercise fresh geometry and the coherent selected-divider fallback.
- On both panels read long title/creator, long paragraphs and unbroken text. Scroll to
  every passage. Confirm no ordinary horizontal scrolling within a panel and remaining
  control/object/return targets ≥44 × 44 CSS pixels even while scaled/moving.
- Exercise swipe-only switching both ways, ambiguous/vertical reading scrolls, cancelled/short
  and boundary gestures, control taps, selection, pinch and Safari edge navigation.
  Switches retain panel scroll offsets; fresh open resets left. Rapid opposite input,
  outside return and rotation settle on the latest usable destination without stale switching.
- Return an unwrapped-but-unopened jacket, reload, close/reopen the tab and browser;
  cover remains, opened marking does not. Then open only onto the left, return without
  visiting right, and repeat restoration: both milestones now remain.
- Move the clock backward. Unwrapped-only supplied cover can be picked up but opening
  is disabled with date/midnight label. Legacy/new opened supplied content stays readable.
- Exercise reduced motion, mid-journey preference change, background/resume, repeated
  actions and browser Back/Forward during every motion. Swipe access to the other panel
  remains usable without the spread preview. Rotation/resume while reading keeps its panel.
- Test missing/delayed/failed/non-square artwork and missing content; distinguish load
  failure, invalid date, known unavailable date and future locked feedback/retry rules.
- Confirm explicit **Listen** from either panel and return from the external service;
  service unavailability does not strand the calendar.
- Exercise inherited unrestricted catch-up, next-midnight/schedule Help wording,
  post-December-24 use, content replacement/retry and edition separation.

Chromium simulation and jsdom results are supplementary to the required physical Safari
journey. Record unavailable device/tooling evidence as blocked, not passed.

## 5. Motion-independent usability

During opening, fresh reading contact settles left immediately without also switching;
a subsequent fresh swipe switches. Wheel reading also settles opening. During panel
travel, reading touch settles it and a fresh swipe can switch; outside return stays
immediate and gathering cannot reopen. No panel/overview, dedicated close-and-hold or
animation-only skip control is present. Preserve native gesture protections and offsets.
Confirm reading and actions do not require
decorative motion to finish, including reduced motion and failed animation setup.
The ordinary touch journey must allow discovery of both panels and Listen without
assistance. Record observable outcomes, not animation duration as proof of readiness.

### SC-004 physical timing protocol

**Retired 2026-11-27.** This heading preserves incoming historical links. SC-004 now
defines functional motion-independent usability above. No size/Lighthouse/long-task
campaign, calibrated action batch or timed first-use gate is required. Older protocols,
fixtures and evidence remain historical; do not rerun them as release obligations.

## 6. Evidence record

During implementation create `implementation-evidence.md` in this feature directory with
scenario/requirement IDs, build/fixture revision, command outcomes,
safe environment metadata, relevant recordings, owner review decision, real-device
results and remaining blockers. Preserve inherited publication approvals and outstanding
release gates from feature 001; this plan supplies no production-content approval.

Acceptance needs applicable deterministic, visual, full owner-review and device gates.
Report planning validation separately; never present this guide or inherited iteration-one
results as proof that the physical-record redesign passes.
