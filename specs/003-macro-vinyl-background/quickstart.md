# Quickstart: validate the photographic turntable study

**Current disposition — 2026-11-29:** feature 003 is complete by explicit **OWNER WAIVER**
of the remaining T036/SC-005/QR-001 phone-record requirement. Phase 4 acceptance is
closed by waiver; phase 5 is complete. No further feature-003 phone follow-up is required.
[Waiver](spec.md#owner-waiver-and-feature-completion--2026-11-29) and
[phase-exit review](phase-exit-review.md). Feature 002/T020/T021, S02, production
integration and release gates remain unchanged.
**T035 is complete:** integrated direct-file/server checks each pass
561/561 and final repository gates pass with one existing warning. [Completion and
actual outcomes](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#t035-completion--2026-11-29).
**T036/V7 is checked as OWNER-REPORTED EXECUTION PASS:** the owner confirms full V7
on the intended iPhone SE, with details unrecorded. [Phone report and evidence gaps](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r1/phone.md).
Installed versions, measured viewports/density/zoom, console findings and tested
revision remain unrecorded; the waiver supplies no new technical verification.
T037/V8 review reconciliation is complete independently after T035
in the [formal owner-review record](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r1/owner-review.md).
The owner now confirms the earlier live motion observations covered Photo 1 only,
and selects **“Yes, Photo 1 only”**, explicitly retiring Photo 2's live option and
authorizing the narrow runtime/document change with affected checks. See the
[dated supersession and seven-quality mapping](spec.md#photo-1-only-scope-and-review-clarification--2026-11-29).
T037 joins existing acceptance, that clarification and passing changed-runtime
verification. No new general approval is needed. [T038–T040 are complete](tasks.md#t038t040-continuation--2026-11-29):
no tuning needed, evidence reused and phase exits reconciled. The acceptance and
delivery checkpoints below retain their historical attribution; earlier pending
feature-003 phone/task statements are superseded by the current disposition.

**Historical accepted-baseline checkpoint:** T001–T034 complete; background design review closed by the owner
on 2026-11-29. The live S03.4 revision uses accepted `staged-r1` handling plus
owner-accepted `tap-r1` / `close-r1` / `skip-r1` simplified UI, preparation R2 / accepted V3,
unfiltered Photo 1, native-scroll coupling and freeze/rebase integration. See
[scoped UI acceptance](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#simplified-ui-owner-acceptance--2026-11-29)
for actual outcomes and attributed closure. Formal integrated verification, the full
seven-quality review and intended-phone acceptance remained pending. T035–T040 were
unchecked at that checkpoint; later authorization enabled T035.
Subsequent `quiet-r1` explanatory-text cleanup and affected checks are narrowly
authorized and delivered with passing affected browser checks. Repository/document
gates were pending at that historical delivery checkpoint; the recorded `swipe-r1`
results below supersede that gate status. Owner acceptance was pending at delivery;
the later three-area acceptance supersedes that review status. [Quiet delivery checkpoint](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#quiet-ui-delivery--2026-11-29).
Latest `swipe-r1` removes pickup's left/right/overview buttons and uses swipes alone.
Affected/inherited/material browser, repository and document checks pass as recorded at
delivery. The owner subsequently accepted the current quiet/swipe UI, collection
presentation and full standalone inherited-journey designs, with no adjustment requested.
[Three-area design acceptance](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#three-area-owner-design-acceptance--2026-11-29).
No new environment, device or check outcome accompanied that acceptance; it alone
authorized no checks or other execution. T035 execution was separately authorized.

Use the [UI contract](contracts/turntable-study.md), [asset contract](contracts/prepared-assets.md)
and [data model](data-model.md) for detailed state/registration rules. This guide
defines observable runs and evidence, not implementation code.

## Prerequisites and setup

1. Stay on `main`; read the plan, research, generated tasks when available,
   constitution and current acceptance scope. Confirm implementation authorization
   before asset/runtime work. Preserve originals and prior evidence.
2. Use the existing npm lockfile and standalone global `vp`. In every new shell,
   from the repository root:

   ```bash
   export NVM_DIR="$HOME/.nvm"
   . "$NVM_DIR/nvm.sh"
   nvm use "$(cat .nvmrc)" || exit 1
   node --version
   test "$(node --version)" = "v$(cat .nvmrc)" || exit 1
   ```

   Current pin: **24.22.3**. If dependencies need a clean install, use `vp pm ci`.
   Retain the owner's Node manager and global defaults.

3. Preparation uses isolated Python 3.12.3 / Pillow 13.0.0, provisioned with the owner's
   existing uv. Follow the [asset setup and reproduction](../../tools/record-pickup-study/assets/README.md#feature-003-preparation-setup)
   with `requirements-preparation.txt`, explicit R2 recipe and fresh output. Verify
   original integrity; retain prior R1/diagnostic evidence.
4. For supplementary browser checks, supply an existing Chromium binary through
   `CHROME_BIN`; the asset setup identifies the existing cached Chrome for Testing
   159.0.8154.6 used for current evidence. An unavailable browser blocks that check.
   Do not start a hidden dev server.
5. Historical V7 phone prerequisite (remaining record owner-waived for feature 003):
   iPhone SE 2nd generation A2275, selected iOS 27.2.1 and bundled
   Safari 27.2 release line. Record actual installed OS/build and identifiable
   Safari/WebKit version, not an inferred UA version.

## Open the study and inspect the baseline

Open `tools/record-pickup-study/index.html` directly, keeping sibling material-study
files and relative assets in place. Alternatively open `/tools/record-pickup-study/`
on the owner's existing visible server. If a server is needed, ask the owner to run
`vp dev` in their terminal. Inspect the live baseline before visual implementation.
The agent has no implicit access to the owner's browser tab/console.

After implementation, repeat Photo 1 initial load, retry and absent-chooser checks in direct-file and
existing static-server modes. Both must load local resources without module/fetch
origin failures. The study remains a separate review surface; `vp build` verifies
the application but does not prove this standalone study is deployed in `dist/`.

## Automated and supplementary commands

After implementing a coherent runtime revision, run repository gates once:

```bash
vp fmt --check
vp check
vp test run
vp build
git diff --check
```

For classic scripts changed by this feature, also run:

```bash
node --check tools/record-pickup-study/turntable.js
node --check tools/record-pickup-study/study.js
```

Production TypeScript configuration does not type-check study classic scripts.

Use a fresh output directory for the pickup driver; its default points at historical
proportions evidence and must not be overwritten. After exporting `CHROME_BIN` to
an existing executable:

```bash
test -x "$CHROME_BIN" || exit 1
STUDY_OUTPUT="$(mktemp -d /tmp/opencode/turntable-checks.XXXXXX)" \
  STUDY_GROUP=static \
  node tools/record-pickup-study/verify-pickup.mjs
```

`STUDY_GROUP=staged` runs S03.4's affected path/phase/compact-layout, interruption,
input, reduced-motion and recovery scenarios, including both target sizes and clearly
labelled 375 × 540 / 667 × 280 reduced-height proxies. `all` includes this group.
The T035 repair adds `staged-owned` for the reading-residue → next-pickup regression,
owned held-scroll notification handling, causal native-input settlement and return/
replacement precedence; `staged` and `all` include it. Its controlled-animation and
synthetic-notification probes are distinguished from unpaused path checks. [Actual
repair and verification chronology](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/t035-r1/README.md).
`STUDY_GROUP=static` runs V2/V3 sole-source, manual-turn, readiness/failure and held-control
scenarios. `scroll` runs V4, including native wheel/touch input and separately labelled
synthetic fractional/elastic samples. `continuity` runs V3/V5/V6 held, lifecycle,
preference, viewport, readiness and fresh-page entry/failure scenarios; `lifecycle`
isolates V6 and entry checks; `entry` isolates fresh-page restoration, missing-scale
and decorative-failure journeys. `motion` combines scroll and continuity; `inherited`
runs pickup/reading/return regressions; `all` combines every group. Each run needs
a fresh `STUDY_OUTPUT`. To check the owner's
already-running server, also set `STUDY_URL` to its study URL; omitted means direct
file. **Inspect full turn** pauses coupling and **Resume scroll coupling** rebases
at the manual pose. Full V7 now has an [owner-reported execution pass](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r1/phone.md);
detailed phone evidence remains unsupplied. T035 integrated verification retains its recorded pass; the Photo 1-only
revision has separate affected checks. Background design questions are closed
by the owner's overall decision. If shared material
runtime changes are justified, use a fresh `STUDY_OUTPUT` for
`tools/record-material-study/verify-panel-travel.mjs` too. Repeat passing checks only
after a subsequent change, failure or unresolved concern.

Expected: successful exits, no skipped failing checks, report naming the actual
revision/source and current console outcomes. Store reviewed evidence under a
fresh revision within `tools/record-pickup-study/evidence/s03-macro-vinyl/` and link
it from the tasks. Historical check/test counts are not fresh results or targets.
Set `STUDY_REVISION` to the actual tested HEAD plus a concise description of any
uncommitted runtime/driver changes; do not use a scene label as a substitute for
checkout attribution. T035's pre-repair matrix and post-repair handling reports
remain separately attributed even when unchanged visual evidence is reused.

## Validation scenarios

### V1 — Source integrity and full-detail preparation

Trace: FR-004–006, SC-001; delivery phase 1.

- Reproduce derivatives from the recipe into a fresh directory. Verify all originals
  remain unchanged and outputs name their source/revision.
- Inspect Photo 1 source-scale edge, spindle, grooves and label before/after. Confirm
  exterior/stand removal, documented correction residuals, retained wear and no
  stretched lettering/repeated repair. Compare crop tradeoffs explicitly if used.
- Inspect rim colour **and luminance**, every repaired sector, dot spacing and
  metallic detail. Preserve Photo 2's exterior alpha and opaque white label in its
  archived assets; retirement requires neither new preparation nor live Photo 2 review.
- Record dimensions, export/resampling, tool versions and evidence paths. Missing
  tools, unmeasured geometry or unsatisfactory repair blocks this exit.

Expected: reproducible original-detail assets ready for registered composition;
source integrity alone does not prove fidelity.

### V2 — Static composition, full turn and sole-source continuity

Trace: FR-001–009, SC-001–002; delivery phase 2.

At **375 × 667** and **667 × 375**, density **2×**, ordinary zoom:

1. Start Photo 1 as the sole current record source at introduction and lower-collection
   positions. Confirm no Photo 2 option or A/B chooser remains. Check heading/date/action
   contrast, square sleeves and useful exposed vinyl/rim cues without changing collection alignment.
2. Verify ready/retried Photo 1 appears in place. Confirm scroll, lifted sleeve,
   fixture/wrapping state, common angle, rim and player stay unchanged.
3. Use **Inspect full turn** and labelled steps across a full Photo 1 revolution.
   Inspect repaired sectors at source scale too. Look for
   wobble, stand/fringe remnants, ghost dots, coloured leaks, mat/logo holes, double
   spindle and moving fixed hardware.
4. Check Photo 1's real label and recorded alignment/crop/orientation. The
   finite player blends into a dark base; no blur conceals defects. The owner
   withdrew the 2026-11-29 blur trial and approved the existing reflections; preserve
   that scoped acceptance and the unfiltered source-scale evidence. Stills do not
   establish new motion judgments; physical-phone verification was pending at that checkpoint.
5. Exit inspection and pick up. The inspection lab and its hit targets disappear;
   inherited actions/outside return remain reachable.

Expected: stable registered Photo 1 scene with no live comparison option. Manual-angle
steps establish geometry, not native-scroll feel. Capture source/pose/view evidence.
Earlier matching A/B captures retain their historical attribution.

### V3 — Delayed, failed and overlapping requests

Trace: FR-007–009/017, SC-002/004; delivery phases 2–3.

Use controlled readiness in the driver to release successes/failures in a known
order without arbitrary network sleeps. A missing local-image fixture can exercise
failure; restore/reload a clean fixture afterward.

- Initial Photo 1 delayed/fails: dark fallback, clear status, applicable retry and all
  foreground actions remain usable.
- Exercise Photo 1 retries with controlled older/newer requests. Only the latest
  request may commit; release an obsolete success/error after a newer request to
  confirm it cannot replace current image/status. Retry creates a new owner.
- Initial loading/error and pre-ready retries keep the assembly hidden over the dark
  fallback. Once Photo 1 is ready, repeated photo retry is a no-op: the complete scene
  stays visible and no reload begins. Neither path introduces another photo.
- Resolve while scrolled, held, reduced-motion and zoomed: current pose survives;
  no request-time angle, resume, fixture reset or pickup occurs.
- Fail each required shared layer, then all decoration: dark scene and complete
  pickup/unwrap/read/return remain usable; raw coloured rim never leaks.
- Retry recovered sources: a complete scene returns without page reposition.

Expected: zero stale image/status replacements or stranded actions. **Background inspection**
retains clear loading/ready/error feedback via `data-state` and shared readiness via
`data-shared`, with **Retry Photo 1** / **Retry background** as applicable. Current
checks must not depend on removed `data-requested` / `data-displayed` selectors.

### V4 — Native browsing, reversals and boundaries

Trace: FR-003/010–011, SC-003; delivery phase 3.

For Photo 1 in both orientations, use actual touch/scroll input. Scripted positioning
can arrange fixtures but does not prove hand coupling.

- Short forward/back movement within the same lifted sleeve updates both moving
  layers; next eligible display update follows reversed document travel.
- Returning to the same position within a segment restores common displacement.
  Do not lock an artistic gain in the assertion.
- Flick, follow native momentum and stop: no separate coast/snap/idle motion.
  Touch without reversed travel does not reverse the record.
- Top/bottom overscroll and rebound add no rotation beyond clamped travel. Real
  elastic bounce remains a physical Safari check when desktop cannot reproduce it.
- Repeat behind lower sleeves and bright/dark poses. Fixed chassis/arm/control
  reference points stay still; cues remain visible at normal speed.

Expected: direct shared displacement. Stills alone cannot pass reversal feel or
dot/reflection aliasing judgment.

### V5 — Freeze, inherited handling and current-slot recovery

Trace: FR-012–013/018, SC-004; delivery phase 3.

**Coverage checkpoint, 2026-11-29:** earlier R2 reports exercise the historical direct
route. The dedicated request authorized S03.4 `staged-r1` implementation/checks, then
owner review. Fresh `staged`, adapted `inherited` and affected `motion` reports are in
[R2](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#staged-handling-implementation--2026-11-29).
These supplementary Chromium results do not establish owner/physical-Safari acceptance.
The owner subsequently accepted the implemented handling result: [scoped design
validation](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#staged-handling-owner-acceptance-and-fresh-session-handoff--2026-11-29).
That feedback supplies no new per-scenario or phone outcome; preserve report attribution.

**Direct record-tap checkpoint:** input `tap-r1` removes dedicated unwrap/open
buttons in favor of fresh taps/clicks on the wrapped record and then the revealed
closed cover. [Delivery and affected evidence](tasks.md#direct-record-tap-delivery--2026-11-29).
The then-pending tap/close review statements below are historical delivery checkpoints,
superseded by [combined simplified UI acceptance](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#simplified-ui-owner-acceptance--2026-11-29).
The authorized implementation exercised the following input checks in the new `tap`
group, with staged/inherited/background and fresh shared-material regressions:

- Collection pickup consumes its initiating contact without unwrapping; a new object
  tap unwraps only, and another new cover tap opens left. Synthesized clicks cannot
  advance two stages from one contact. Wrapped/closed holds persist without input.
- Mouse click and touch tap reach the same semantic commands. Fresh input remains
  usable during decorative pickup/paper motion; no timed gesture or animation wait.
- Scroll, drag, selection, pinch, control input and cancelled contacts neither reveal
  nor return. Repeated/stale input cannot duplicate a command or override return.
- Concise non-button guidance accurately reflects wrapped, closed, disabled/preparing
  states; object targets remain ≥44 × 44 in both target orientations and reduced motion.
  Preserve accepted same-jacket animation, outside return and background freeze/rebase.

Final direct/server input reports each pass 56/56 with zero console findings; exact
coverage and supplementary limits are in [tap-r1 evidence](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/tap-r1/README.md).
At that checkpoint, actual phone input remained pending and owner design review
was next; the current completion disposition supersedes those follow-ups.

1. Browse lower, arrange a pending browse frame, then pick up. Latest eligible pose
   applies before freeze; old queued work cannot move it.
2. Wrapped hold → explicit unwrap → closed hold → open left → swipe left to right
   inside → swipe right back left. Scroll long text in both panels/held container.
   Background remains fixed throughout.
3. Return from both panels and during interrupted motion; repeat outside return to
   settle. One jacket returns to its current slot without stale work or duplication.
4. Use **Lab · scroll source out of view** and **Lab · lose next return geometry**.
   After selected-divider recovery, frozen angle survives; subsequent browse follows
   only new travel.
5. Repeat already-unwrapped and all wrapping-mode/reset actions. Preserve browse
   position, photo and angle. Reset while held first finishes inherited current-slot
   return; no jump to collection start is introduced.

Expected: inherited one-jacket/veil/reading behavior, complete text, retained per-panel
offsets and zero held rotation/catch-up. Touch arbitration remains intact.

**Authorized close-control follow-up:** the owner confirms removing Close sleeve
with no separate close-and-hold action or new reading gesture. Affected checks must
verify its absence, ordinary reading/touch/scroll/selection, outside gather/return
from both panels and during opening/panel travel, repeated-return priority, reduced
motion and fresh pickup of the retained unwrapped cover with left-first opening.
Keep shared material-lab close coverage separate from the pickup journey. `close-r1`
now records passing direct/server input checks (83/83 each), inherited/staged/motion
checks and a fresh material regression. [Exact evidence and limits](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/close-r1/README.md).
Owner review and phone acceptance were pending at that checkpoint; that delivery
alone did not complete T035–T040.

**Affected staging coverage and historical device obligations:**

**Historical pre-swipe quiet-UI coverage:** affected browser checks pass in
[quiet-r1 evidence](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/quiet-r1/README.md);
repository/document gates were pending at that checkpoint. Current swipe-only verification
below records passing gates; its delivery-time pending owner review is superseded by
the later three-area design acceptance.
For an authorized rerun, after the Node/`CHROME_BIN` preamble, use fresh output:

```bash
STUDY_OUTPUT="$(mktemp -d /tmp/opencode/quiet-ui-checks.XXXXXX)" \
  STUDY_GROUP=quiet node tools/record-pickup-study/verify-pickup.mjs
```

`quiet` combines focused presentation and skip/outside/input coverage;
`quiet-presentation` isolates presentation. `inherited` and `staged` are the other
affected groups. Set `STUDY_URL` only for an already-running owner server and optional
`STUDY_REVISION` for exact revision attribution. The following control inventory describes
quiet-r1 before the latest removals; do not substitute its assertions for swipe-r1 checks.
Verify no transient pickup top/bottom
banners or redundant held pose/current-side/action/gesture captions. Preserve actual
album/artist/credit/note text, labelled panel/overview/disabled Listen and study controls,
actual permission/loading/error feedback and ≥44 × 44 targets. Exercise fresh unwrap/open
and outside return during unveiled extraction, held/reading and return phases without
replacement instructions, gestures or animation lockout. Preserve the recorded `quiet-r1` evidence;
earlier caption assertions describe their historical delivery, not the revised direction.

**Historical skip-control revision:** run `STUDY_GROUP=skip` with fresh `STUDY_OUTPUT`
only against its corresponding pre-swipe revision/driver.
This includes new animation-only control absence/ordinary interruption checks plus
the updated direct-input and outside-return groups. In both target orientations,
unwrap/open/panel travel must show no See cover now or Read left/right now. Fresh
cover input interrupts paper; panel commands immediately select readable content
during opening; reading touch/repeated panel input settles travel. Outside return,
repeat settlement, selection/swipe arbitration and reduced motion remain usable.
Do not substitute removed buttons in inherited checks. Shared standalone material
regression still exercises its own skips. [Current evidence](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/skip-r1/README.md).

**Current swipe-only verification:** [396 browser checks pass](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/swipe-r1/README.md),
with repository/document gates passed. Owner review was pending at delivery; the later
three-area acceptance supersedes that status. For authorized checks, use actual touch swipes left/right,
not removed buttons or direct command calls as evidence of user navigation. Check
both target orientations, retained long content/offsets, native vertical/ambiguous
scrolling, selection, pinch/edge protection, short/cancelled/outward contacts and
reduced motion. No left/right/overview buttons or replacement hints should appear;
disabled Listen and other study controls remain. During opening, a fresh reading
contact settles left without also switching; the next fresh swipe switches. Wheel
reading settles too. Reading touch during panel travel settles; outside return and
repeat settling remain immediate, with no gathering reopen. The narrow shared option
has a fresh passing independent material regression. For an authorized rerun after the
Node/`CHROME_BIN` preamble, preserve historical output directories:

```bash
STUDY_OUTPUT="$(mktemp -d /tmp/opencode/swipe-ui-checks.XXXXXX)" \
  STUDY_GROUP=swipe node tools/record-pickup-study/verify-pickup.mjs
```

`swipe-diagnostic` is the short contact check. Use `inherited` for the adapted public
journey and the material driver with fresh output for its independent regression.
Set `STUDY_URL` only for an already-running server. The instrumented CDP harness checks
delivered contact boundaries; its observer never prevents native defaults and does
not establish compositor timing or physical Safari behavior.

- Pick up high/low/partly clipped and first/last holders in both orientations, including
  short visible-controls viewports. Observe accurate page positioning, then visible
  same-jacket extraction with no veil, then centering as the veil appears. Record
  current usable geometry and any fit limitation rather than assume a fixed target.
- Following the [fit implementation](design/holder-path-fit.md), distinguish already-fitting, repositionable, document-range-limited,
  oversized and lost/changed geometry. Record the usable area, holder/full swept
  path, available range and chosen/final offsets. Check whole-path containment and
  visible release/occlusion, not merely endpoint or divider intersection. Verify
  any approved outer reserves survive final control/layout restoration without
  clamping away from the selected holder. The compact-collection direction is now
  owner-approved: affected checks cover its pre-pickup layout, stable relative
  slots through handling, readable dates, ≥44 × 44 targets and retained held-reading
  size. Browser results and scoped owner handling acceptance are recorded in R2;
  full V7 now has an owner-reported execution pass with detailed phone geometry
  unsupplied, and recovery is not a normal full-path visibility pass.
- From wrapped/closed hold and either inside panel, return: gather closed first if
  open, position the current selected holder, approach while the veil fades, then
  visibly slide in. Check stable relative neighbors/source gap and retained wrapping.
  Resume at the final selected-holder position, without snapping to the departure offset.
- Interrupt positioning, extraction, centering, gathering, approach and insertion;
  repeat outside return to settle. Keep the ≥44 × 44 outside target reachable even
  without visible veil. Jacket/control taps, scrolling, selection, pan/pinch and
  cancelled contacts must not return or trigger another pickup. Old positioning/open/
  panel completions must not restart travel or reopen the departing jacket.
  Invalidate the underlying owned scroll as well as its completion callback, and
  check that the return contact cannot pick up another jacket after restoration.
- Repeat reduced motion, viewport/orientation changes and lost/invalid geometry.
  Use current measurements or understandable short settle/fade to the selected divider;
  do not claim that this solves short-view/document-end fitting without new evidence.
- Verify freeze begins before any owned page movement and spans every stage plus
  final control/layout restoration. Only later eligible browsing may turn the record;
  owned travel must never be caught up. Test queued work and overlapping suspensions.

The new `staged` group exercises these affected boundaries using actual rendered
rectangles, sampled frames and controlled invalidation, with results/limits in R2.
V7 has an owner-reported execution pass with evidence gaps; V8/T037 is complete.
The remaining feature-003 phone-record requirement is owner-waived; phase 4
acceptance is closed and phase 5 is complete. Separate release gates are unchanged.

### V6 — Preferences, lifecycle, restoration and viewport

Trace: FR-014–016, SC-004; delivery phases 3–4.

- Reduced motion at entry: complete static Photo 1 scene/controls. Enable mid-scroll/hold:
  freeze displayed pose. Disable: future travel only.
- Queue work then blur/hide/pagehide; restore focus/visibility/pageshow in varied
  order while also held/reduced/zoomed. A single event cannot clear other reasons;
  stale frames and elapsed time produce no turn.
- Reload at restored lower position; navigate away/back for bfcache where available.
  Entry settles without replay from zero.
- Show/hide Safari controls: record actual viewports and confirm stable spindle fit.
  Rotate browsing/holding/returning: registered refit preserves angle and rebases at
  final position without catch-up.
- Native pinch zoom/pan/return to ordinary zoom remains usable; coupling pauses,
  actions/text remain reachable and resumed travel has no jump.
- Change layout/range while suspended and finish an image request: final-position
  and ownership guarantees still hold.

Expected: one usable scene and continuous pose. Synthetic desktop lifecycle/zoom is
supplementary; the original separate phone-record obligation is preserved below
as historical procedure, with the remaining feature-003 record owner-waived.

### V7 — Intended-phone usability and console record

Trace: QR-001–002, SC-005; delivery phase 4.

**Reported execution, 2026-11-29:** the owner confirms full V7 on the intended
iPhone SE, including both orientations, reading/touch, zoom, reduced motion,
rotation and actual background/resume, selecting **“Full V7; details unrecorded”**.
T036 is checked as **OWNER-REPORTED EXECUTION PASS**. The [phone record](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r1/phone.md)
lists unsupplied installed OS/build/browser versions, measured layout/visual viewports
and density/zoom, console findings and tested revision; these remain unrecorded.

**Current disposition — 2026-11-29:** the explicit **OWNER WAIVER** closes the
remaining T036/SC-005/QR-001 record requirement and feature-003 phase 4 acceptance.
The prior owner-reported full V7 pass stands; this adds no technical verification.
No further feature-003 phone follow-up is required. [Canonical phone record](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r1/phone.md)
and [phase-exit review](phase-exit-review.md).

**Historical V7 procedure:** retained to identify original coverage and evidence
expectations, not as an outstanding feature-003 checklist.

On **A2275 / iOS 27.2.1 / bundled Safari**, repeat critical V2–V6 journeys in both
orientations, visible controls, long/unbroken text, ordinary/pinch zoom, reduced
motion and real app background/resume. Verify ≥44 × 44 labelled control/return
targets, no ordinary horizontal overflow, hidden passages or clipped essential
actions. Inspect console through available owner tooling; unavailable console
access is recorded, not assumed clean.

Record actual OS/build, identifiable browser/engine version, layout/visual viewport,
density, display/page zoom, visible controls, scenario and outcome. Desktop target
dimensions at 2× are supplementary. Reduced-height proxies are not measured phone
viewports. Unavailable physical checks remain pending.

### V8 — Owner decision and phase completion

Trace: QR-003–004, SC-006–007; delivery phases 4–5.

**Current disposition, 2026-11-29:** the owner closed background design review with
the current result accepted and no further tuning requested. Carry the
[attributed closure](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#background-design-review-closure--2026-11-29)
into the eventual integrated record; do not repeat background-only questions absent
a new concern or present this overall decision as individual test results. Carry
accepted staged handling and the [accepted `tap-r1` / `close-r1` / `skip-r1` simplified UI](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#simplified-ui-owner-acceptance--2026-11-29)
forward too. The owner subsequently selected **“Accept all three designs”** after explicit
clarification between acceptance and running checks: current quiet/swipe UI, collection
presentation and the full standalone inherited journey are accepted, with no adjustment
requested. [Attributed three-area acceptance](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#three-area-owner-design-acceptance--2026-11-29).
This supersedes the quiet/swipe delivery-time pending review, without new environment,
device/check outcomes or itemized seven-quality judgments. At that acceptance
checkpoint, T035–T040 remained pending; the owner's later task-by-task instruction
authorized T035 integrated verification, now complete. T037/V8 is independent of
T036/V7 after T035. T036 now has the owner-reported full V7 execution pass above,
with missing phone data unrecorded and the remaining record requirement now owner-waived.
T037 reconciliation is complete in the [formal owner-review record](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r1/owner-review.md).
The later [Photo 1-only clarification](spec.md#photo-1-only-scope-and-review-clarification--2026-11-29)
confirms earlier normal-speed observations of short reversals, lower-sleeve rotation
and pickup/return for Photo 1 only. It supplies no new run or phone/environment result.
The owner's **“Yes, Photo 1 only”** explicitly retires Photo 2 under former FR-007,
supersedes both-candidate review and authorizes the narrow runtime/specification
change with affected checks. Preserve originals, prepared assets and earlier A/B/
Photo 2 selection evidence. Background, staging, UI, collection and the full standalone
journey remain accepted, with no new general approval needed.

Complete T037's record by joining:

1. Existing affirmative acceptance mapped across the seven qualities: **recognizable vinyl, photographic
   fidelity, neutral/clean edges, reversal feel, lower-gutter visibility, rotating
   reflections and pickup/return continuity**, using the [formal seven-quality matrix](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r1/owner-review.md#seven-quality-matrix)
   and its original attributed decisions/tradeoffs. Overall acceptance is not an
   invented itemized observation.
2. Attributable normal-speed Photo 1 **live review**, supplied by the owner's clarified
   earlier motion-observation scope, alongside that affirmative acceptance and explicit
   sole-source choice. Retain the original emulation attribution rather than inventing
   a new live run or phone test; no new general reapproval is needed.
3. Affected verification of the changed Photo 1-only runtime: absent live comparison
   controls, readiness/loading/retry/fallback and continuous motion/handling under V2–V6,
   with actual checked revision, results and retained historical evidence identified.
   These checks are an additional delivery condition, not a replacement for live
   owner review and affirmative acceptance.

These records are now joined and T037 is complete. T036 is checked as an
owner-reported full V7 execution pass, with evidence gaps in the [phone record](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r1/phone.md).
The [T038–T040 reconciliation](tasks.md#t038t040-continuation--2026-11-29) preserves
those evidence gaps after the no-tuning decision and applicable evidence reuse.
Feature 003 is complete: phase 4 acceptance is closed by owner waiver, and phase 5
is complete. No further feature-003 phone follow-up is required. Feature 002
T020/T021, S02 physical Safari and production-integration authorization remain separate.
Any new owner concern can reopen only its affected scope; no repeat A/B or general
approval session is required for this reconciliation.

Standard tasks link exact variants/recipes/evidence, actual automated/phone outcomes
and pending gates. The plan defines phase dependencies; study evidence distinguishes
proposed/accepted settings. Tune from observed feedback, then repeat affected checks.
No custom per-session continuation report is required. These outcomes do not pass
feature 002's demonstration/release gates or authorize production integration.

## Planning-session validation

For this documentation-only command, after the Node preamble:

```bash
vp fmt --check specs/003-macro-vinyl-background/plan.md \
  specs/003-macro-vinyl-background/research.md \
  specs/003-macro-vinyl-background/data-model.md \
  specs/003-macro-vinyl-background/contracts \
  specs/003-macro-vinyl-background/quickstart.md
git diff --check
```

Also validate relative links/anchors, resolved template markers, requirement/phase
coverage and constitution consistency. Application tests/build and V1–V8 execution
are not evidence produced by planning. Record actual document-check results in the
plan's validation section.
