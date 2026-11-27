# Physical Record Opening — Validation Guide

## Status and prerequisites

This is the validation procedure for the planned redesign, not evidence that the feature
is implemented or accepted. Use [plan.md](plan.md), the [data model](data-model.md),
[interaction contract](contracts/record-interaction.md), [navigation contract](contracts/navigation.md),
and [progress contract](contracts/record-progress.md) for expected behavior.

- Work on `main`. Select the exact Node version from `.nvmrc` in every new shell.
- Use the existing npm lockfile, nvm, standalone `vp`, and installed project toolchain.
- Use synthetic fixtures in `tests/fixtures/editions.ts` and browser doubles in
  `tests/fixtures/browser.ts`. Boundary/failure scenarios use injected clocks, controlled
  promises and storage adapters. Actual content and listening destinations stay in their
  existing local source; validation records need only scenario/date/status.
- Browser acceptance uses the complete production build. Have the intended iPhone SE and
  an oldest-supported Safari environment available for release verification. Record their
  actual generations, viewports, iOS and Safari/WebKit versions separately.
- The owner starts development/preview servers in a visible terminal when needed.
- Visual exploration uses the [live-study handoff](../../tools/record-material-study/README.md#current-handoff)
  and concise repository decisions/evidence. Routine Penpot connection, uploads,
  boards, audits and exports are retired; the [archive](../../design/archive/README.md)
  is optional historical reference. Physical feel still requires the live limited
  demonstration below; the standalone study does not complete that gate.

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

| Scenario                  | Preparation and actions                                                                                                               | Required outcome                                                                                                                                                   | Acceptance                                        |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------- |
| Intent and milestones     | Eligible supplied wrapped date; inspect, pick up, advance fake time 10 seconds; unwrap, hold another 10 seconds; put back and restore | No details/artwork/progress before unwrap; held states do not advance; only unwrapped retained after usable closed presentation                                    | US1.1–3, 6; FR-002–005, 010–012; SC-002           |
| Complete inside           | Open unwrapped jacket; leave right unvisited; close, reopen, switch both ways                                                         | Left readable and all right content/action ready creates one opening; right visit is optional; reopening starts left; no repeated event                            | US1.4–5; FR-007–008, 011; SC-002                  |
| Failed readiness          | Delay, omit or throw either panel; return before success; resolve old work afterward                                                  | Loading/error recovery and return remain usable; no new opened event; successful unwrapping survives; stale work ignored                                           | Edge cases: failure/cancellation; FR-011, 013–014 |
| Date/cover permissions    | Future supplied/empty wrapped dates; unwrapped-only and opened dates after rollback; change date between action and commit            | Future wrapped states indistinguishable; unwrapped-only keeps cover/pickup but first open locked; opened supplied retains full reading; no unauthorized new reveal | US2.2–5; FR-003, 010, 013                         |
| Midnight and seasons      | Controlled November 30, December 1/10/23/24/25, later year, time-zone change; visible timer and resume events                         | Update within 60 seconds; recheck each revealing action; unlimited arbitrary-order catch-up and no annual reset                                                    | US2.5; calendar US2, US3; SC-005                  |
| Progress compatibility    | Legacy history, both new arrays, mixed invalid entries, wrong edition/version/date, duplicate dates, missing arrays                   | Salvage valid applicable dates; opened implies unwrapped; unwrapped never implies opened; no expiry or content-dependent filtering                                 | US3.1–2; FR-011–012; progress contract            |
| Storage failure           | Throw on getter/read/write independently; complete unwrap/open and revisit in same document, then reload                              | Milestones work for this visit without notices; restoration only when retained; no rollback of successful in-memory milestones                                     | FR-011–013; SC-005                                |
| Content maintenance       | Load synthetic A, edited B, null, restored B on same edition/date, including rollback                                                 | Current snapshot used, both milestones preserved, null has no art/pickup; retry reloads same date; no other record substituted                                     | US2.3–4, US3.2; FR-012–013                        |
| Navigation                | Calendar pickup, Back/Forward, cold known wrapped/unwrapped/opened links, reload, invalid/unknown date                                | Date address never grants new permission; retained opened link is readable; cold unwrapped remains closed; invalid date has return only                            | FR-014; navigation contract; SC-005               |
| Interruption races        | Repeat unwrap/open/panel actions; close/return during pending work or movement; hidden/resume, rotate, changed motion preference      | One usable scene, no late milestone or reopen, reading panel preserved on rotation/resume, exit immediate and correct selected date restored                       | US3.5–6; FR-009, 014–015                          |
| Content/type completeness | Song, album, live performance, custom-labelled other; note-only, trivia-only, both; long/unbroken text                                | Same handling/construction; full identity on left and all accompanying text on right; correct type and separate trivia/note labels                                 | US3.3, 8; FR-008, 016                             |
| Artwork/listening         | Absent, delayed, rejected and non-square art; failing listening callback                                                              | No wrapped artwork request; allowed art keeps proportions/fallback; text and controls independent; listening contact only on explicit tap                          | US1.3, US3.4, 7; FR-010                           |

Keep inherited publication, edition loading, schedule wording, persistence, lifecycle,
maintenance and build-content regression checks. Update old pickup-immediately-reveals
and opened-only-artwork assertions to the explicitly superseding 002 contract.

## 3. Limited live owner design review

Before broad integration, provide a limited scene using synthetic records and the planned
real controls/state transitions. Use the existing toolchain and owner-run server. Record
the reviewed revision, actual viewport, normal-speed recording, owner decision and any
requested revision. This is the QR-005/SC-006 gate; static images and passing tests alone
cannot satisfy it.

At each target size, start with a scrolled collection and demonstrate:

1. Tap to lift modestly with fixed divider/neighbors and no full-cover-height action row.
2. Pick up the same wrapped object from its actual slot, leaving a recognizable gap.
3. Hold wrapped for at least 10 seconds, unwrap deliberately, then hold closed for at
   least 10 seconds with a studyable cover. Both states must persist indefinitely.
4. Open book-like: cover faces away, both content-bearing insides briefly appear,
   left is readable, right is reached only through **View right inside**, then return left.
5. Close to the same held cover; reopen left; put back from each stable and moving state.
6. Repeat an already unwrapped record and every supported type, including a custom label.

Owner review must explicitly cover all five qualities: cardboard/lighting, visible paper
removal to closed rest, studyable cover, one object with discoverable two-panel handling,
and coherent return. Confirm that text/actions never wait for decoration. A technique
that only passes with hidden text, shrunken controls or duplicate jackets must be revised.

## 4. Production touch, continuity and failure checks

Run on **320 × 568, 375 × 667, 568 × 320 and 667 × 375 CSS pixels**, including
**375 × 667 at 2× density**, with Safari controls visible and during orientation changes.
Before release repeat the critical journey on the intended phone and the oldest-supported
Safari (15.8+ floor); record actual viewport and versions, outcome and console warnings.

Use a synthetic edition with controlled date and progress. Do not overwrite the owner's
edition to create failure or performance cases; use an isolated validation directory.

- Complete the journey in section 3 by touch. Record zero duplicates, teleports,
  wrong-slot returns or rewrapping; return restores the selected divider and browsing
  position. Rotate mid-return to exercise fresh geometry and the coherent settle fallback.
- On both panels read long title/creator, long paragraphs and unbroken text. Scroll to
  every passage. Confirm no ordinary horizontal scrolling and every action ≥44 × 44
  CSS pixels even while its jacket is scaled/moving. Switching never needs a swipe.
- Return an unwrapped-but-unopened jacket, reload, close/reopen the tab and browser;
  cover remains, opened marking does not. Then open only onto the left, close without
  visiting right, and repeat restoration: both milestones now remain.
- Move the clock backward. Unwrapped-only supplied cover can be picked up but opening
  is disabled with date/midnight label. Legacy/new opened supplied content stays readable.
- Exercise reduced motion, mid-journey preference change, background/resume, repeated
  actions and browser Back/Forward during every motion. Right-panel discoverability is
  explicit even without the spread preview. Rotation/resume while reading keeps its panel.
- Test missing/delayed/failed/non-square artwork and missing content; distinguish load
  failure, invalid date, known unavailable date and future locked feedback/retry rules.
- Confirm explicit **Listen** from either panel and return from the external service;
  service unavailability does not strand the calendar.
- Exercise inherited unrestricted catch-up, next-midnight/schedule Help wording,
  post-December-24 use, content replacement/retry and edition separation.

Chromium simulation and jsdom results are supplementary to the required physical Safari
journey. Record unavailable device/tooling evidence as blocked, not passed.

## 5. Performance and timing

### Production budgets

Capture before/after builds with source revision, exact toolchain, fixture revision, and
test environment. Count unique eager application/vendor JavaScript requests including
module preloads and startup imports: **≤250 KiB gzip (256,000 bytes)**. Report CSS,
edition JSON, artwork bytes/request counts separately, including a collection with all
24 dates already unwrapped. Restored cover permission must not eagerly fetch offscreen
artwork unnecessarily.

Use the same mobile Lighthouse version/settings for three cold-cache production runs;
record medians **LCP ≤2.5 s, CLS ≤0.1, TBT ≤200 ms**. Inspect load, browsing,
pickup, unwrap, fold, both panel directions, return and resume traces for introduced
main-thread tasks **>50 ms** and record mitigation. If representative field measurements
exist, preserve p75 LCP ≤2.5 s, CLS ≤0.1, INP ≤200 ms. TBT is not INP.

### SC-004 physical timing protocol

Inherit the fixed environment, calibration, cold-reset, uncertainty, evidence and invalid-batch
rules from [calendar SC-005](../001-music-advent-calendar/quickstart.md#sc-005-calendar-and-reveal-protocol):
physical first-generation SE/A9, native CPU, 320 × 568 at 2×, visible Safari controls,
normal foreground/power/thermal conditions, calibrated 10 Mbit/s down and 1 Mbit/s up,
100 ms added RTT, zero configured packet loss, fixed December 24/noon/UTC test date,
one immutable production artifact, correlated Safari timeline/screen recording, and the
frozen [sc005-v1 fixture](../../tests/fixtures/performance/README.md). Keep fixture bytes
unchanged and use only an isolated fixture build. The following action sequence supersedes
the old **Reveal discovery** button protocol; do not reuse its old artwork-on-reveal rule.

1. **C01–C03**: Three independent cold/no-progress navigations. Measure navigation start
   to the first painted real, labelled, usable calendar with all 24 controls available
   through scrolling. Median must be ≤2,500 ms; an absent endpoint is a failed sample.
2. **O01–O20**, dates 01–20 respectively: Reset before every attempt, navigate, inspect,
   pick up, explicitly unwrap and reach held closed as untimed setup. Tap **Open sleeve**
   once. Measure originating activation timestamp (including input queue delay) to the
   first painted readable left panel with its full assigned text and all right content
   ready/reachable. At least 19/20 upper-bound intervals must be ≤1,000 ms. Artwork may
   already be requested after unwrapping; neither its completion nor motion is the endpoint.
3. **LR01–LR20** and **RL01–RL20**: Separate batches, each targeting dates 01–20 with
   a full reset before each sample and the same fixed environment. Set up a usable open
   jacket on the source panel (for RL, first choose right as untimed setup). Measure one
   labelled switch activation to destination-readable paint. Require ≥19/20 ≤1,000 ms
   independently in each direction. Below-fold text must be laid out and fully reachable
   by vertical scrolling; it need not all fit in the first frame. Verify all supplied text
   against the fixture after timing.

Retain every indexed result, including setup/product failures, missing endpoints and
slow samples. Do not average action timings, replace failures, count retries, drop
outliers or wait for animation-end events. Missing reliable capture/reset/calibration
blocks the applicable batch. A fix requires a new identified complete batch; preserve
earlier failure evidence. Deliberate holding/reading and external service time are excluded
from action response. No listening-service request is needed during measurement.

Separately record **≤30 seconds** for an unassisted first-use touch journey from seeing
the calendar to reaching both panels' complete discovery and finding Listen, only during
December 1–24 of the edition year with today's discovery supplied and unopened. Empty-day
and out-of-season runs use availability/catch-up checks instead of this timing target.

## 6. Evidence record

During implementation create `implementation-evidence.md` in this feature directory with
scenario/requirement IDs, build/fixture revision, command outcomes, all timing samples and
uncertainty, safe environment metadata, recordings/traces, owner review decision, real-device
results and remaining blockers. Preserve inherited publication approvals and outstanding
release gates from feature 001; this plan supplies no production-content approval.

Acceptance needs all deterministic, visual, owner-review, device and performance gates.
Report planning validation separately; never present this guide or inherited iteration-one
results as proof that the physical-record redesign passes.
