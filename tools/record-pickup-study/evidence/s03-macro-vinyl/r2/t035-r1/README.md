# T035 integrated browser verification — t035-r1

2026-11-29 · **T035 complete — browser and final repository gates passed** · supplementary Chromium.

Final canonical `all` runs: **561/561 direct-file + 561/561 existing-server**, zero
console warnings/errors/exceptions, **87 unique PNG files per mode (174 final-run
files)**. Both include integrated V2–V6 and the full inherited pickup regressions.
The coordinator's [final post-repair repository gates](repository-gates-final.json)
pass: formatting, strict check (0 errors, one existing marker-font warning),
329 tests in 14 files, build, 12 syntax checks and whitespace. T036–T040 remain pending.
[Document/preservation validation](document-preservation.json) passes across 17
Markdown documents, 663 local link paths and 371 anchors, preserving historical
assets/evidence and all task states except the completed 003 T035 checkbox.
The separate 48-capture/74-assertion pre-repair paired matrix is reused only for
unchanged composition/settled pairing. No browser/background run remains active.

Pre-repair runtime: `828ef2ad2088af3640b6b0d1e452957d51cb8e8d` (`828ef2a`), main.
Initial checkout was clean. At the pre-repair checkpoint, coordinator documentation
and the first three verification-driver edits were uncommitted; runtime/design files
were unchanged. Earlier `f5487b1` evidence retains its historical attribution.

Post-repair reports explicitly identify **`828ef2a` plus uncommitted owned-held-scroll
repair and bounded contact/regression driver edits**. The narrow runtime change is
in pickup `study.js`; shared material and accepted visual designs remain unchanged.
Pre-repair reports and the paired capture matrix retain their original attribution.

Environment: Linux, pinned Node **24.22.3**, existing Chrome for Testing
**159.0.8154.6**. Target layouts and measured visual viewports are **375 × 667**
and **667 × 375** CSS pixels, DPR **2**, ordinary page scale **1**. Reduced-height
proxies in inherited/staged checks are supplementary, not measured Safari controls.
The owner-run server returned HTTP 200 at `http://localhost:5173/tools/record-pickup-study/`.
No server was started, stopped or restarted. Browser execution is serial.

## Preserved checkpoints

| Directory                    | Command group / harness                                              | Outcome                                                             | PNGs |
| ---------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------- | ---: |
| `checkpoint-all-original`    | `all`, original checked-in driver                                    | 160/161; outside-return assertion failed                            |   60 |
| `focused-close-original`     | `close`, original checked-in driver                                  | **83/83 passed**, independent unpaused coverage                     |   10 |
| `checkpoint-contact-trace`   | `all`, temporary passive event trace                                 | 126/127; off-viewport interrupted-reading tap                       |   53 |
| `checkpoint-adapter-timeout` | `all`, broad temporary geometry adapter                              | Shell terminated at 120 s; no final browser report                  |   63 |
| `checkpoint-adapter-staged`  | `all`, broad temporary geometry adapter, 900 s shell limit           | 261 assertions passed, then extraction-phase evaluation timeout     |   68 |
| `checkpoint-staged-original` | `staged`, original checked-in driver                                 | 39 assertions passed, then same extraction-phase evaluation timeout |    2 |
| `checkpoint-staged-trace`    | `staged`, temporary passive stage/event trace                        | 39 assertions passed, then same extraction-phase evaluation timeout |    2 |
| `matrix-direct`              | `matrix`, temporary capture-only adapter                             | **74/74 passed**                                                    |   48 |
| `focused-skip-reviewed`      | `skip`, canonical driver plus reviewed verification-only correction  | **115/115 passed**                                                  |   16 |
| `focused-close-reviewed`     | `close`, canonical driver plus reviewed verification-only correction | **87/87 passed**                                                    |   10 |

All completed browser reports have **0 console warnings, 0 console errors and
0 runtime exceptions**. The terminated shell has no final console outcome; it is
not counted as a clean browser run. No orphaned driver/browser remained after its
termination. Check counts are assertions, not unique requirements. An evaluation
timeout after passing assertions is a failed run, not partial acceptance.

The diagnostic event-trace report inherited the original helper's `checked-in driver`
revision suffix; its `t035Events` field and this table explicitly identify the added
temporary observer. Runtime attribution remains `828ef2a`. No historical report is
rewritten to imply it ran against this revision.

The `focused-skip-reviewed` report also retains the helper's `checked-in driver`
suffix because its process started before the attribution label was strengthened.
It ran the canonical driver **plus the uncommitted, independently reviewed
controlled-travel verification correction**, including click-boundary checks;
its `controlledContacts` record establishes that version. The subsequent reviewed
`close` invocation labels those verification-only artifacts explicitly.

### First interrupted-return failure — cause undetermined

Exact assertion: `close 667x375: outside return interrupts panel travel`.
The observed final state was held/right, one jacket per slot, no return state.
The original report does not record enough contact-boundary evidence to assign a
retrospective cause. The original unpaused focused `close` group then passed 83/83.
This failure is preserved separately from the independently diagnosed reading-target
error below. The final integrated direct-file run passes both the reviewed controlled
active-travel contacts and independent unpaused inherited/outside journeys. That
establishes current coverage without claiming the first failure's historical cause
has been reconstructed.

### Interrupted-reading driver error

Exact assertion: `skip 375x667: fresh swipe and reading contact settle and reject stale travel`.
The intended left-reading tap during active travel was dispatched at approximately
**x = −109 CSS px**, outside the viewport. Its pointer/touch target was neither
reading nor jacket. The following swipe became the first valid settling contact and
was correctly consumed without switching. Passive event metadata establishes the
driver targeting error; no runtime swipe guard was relaxed.

The broad temporary adapter explored pausing travel and targeting visible pixels.
It is diagnostic only: implicit global pausing is not the canonical correction.
The authorized bounded three-file correction instead adds an explicit
`controlledTravelContact` helper to `verify-pickup.mjs` and opt-in callsites only in
`verify-skip-controls.mjs` and `verify-outside-return.mjs`. It requires actual active
travel, records trusted contact delivery while travel remains paused, uses fresh
visible hit-testing, and preserves original postconditions and runtime recovery
timers. Independent review required the outside **click**, as well as pointerdown,
to prove expected travel, paused animation and a current hit-test before the runtime
handler acts. That correction is applied; exact requested-target containment is
recorded too. Only the affected three reading-contact callsites and one outside
contact opt in. The generic unpaused tap helper remains unchanged. Fresh focused
`skip` passes **115/115**, including eight recorded controlled contacts across both
target orientations. Each reading pointerdown and outside click proves trusted
delivery to the requested, currently hit-tested target while the expected travel
animation remains paused. The subsequent `close` run passes **87/87**, with two
outside-contact records satisfying the same click-boundary assertions. Integrated
rerun remains blocked. The original unpaused 83/83 report remains separate evidence.

### Staged pickup blocker — held-scroller reset event

The [original `staged` report](checkpoint-staged-original/browser-checks.json) and
[passive-trace report](checkpoint-staged-trace/browser-checks.json) both stop after
`staged 667x375 14 clipped: pickup starts unveiled with a reachable outside target`.
The next wait expects `extracting`, but the scene reaches `held` immediately.

The previous landscape reading case records `.held-scroll` at **5 CSS px**, followed
by a box sample already reading zero and a **held-scroll event at 0 px during
`positioning-pickup`**. The trace does not identify the exact reset assignment's
instant; the pickup source's owned reset corroborates the event attribution. The
runtime-owned reset event is delivered during positioning, and the runtime's
held-scroll handler settles an active pickup. The sampled stage trace
contains box → held with no extraction/centering frames. This is an observed
runtime-path interruption, not merely missed phase polling, and reproduces without
the temporary tap adapter. No fixture reset, event suppression, runtime edit or
expanded assertion was used to hide it. The owner subsequently selected **Repair
and verify (Recommended)**, authorizing a narrow owned-scroll/reset repair and its
regressions, then remaining T035 verification. At this pre-repair checkpoint,
integrated T035 remains blocked; runtime work belongs to the coordinator's runtime
agent. Accepted designs and phone/production scope remain unchanged.

## Post-repair verification

The owner-authorized repair distinguishes current owned held-scroll offsets from
fresh reading travel, preserving passive native input and immediate return priority.
Independent source/regression review completed before browser execution resumed.

| Directory                                    | Group                                                      | Outcome                                                                | PNGs |
| -------------------------------------------- | ---------------------------------------------------------- | ---------------------------------------------------------------------- | ---: |
| `postrepair-staged-owned-direct`             | `staged-owned`                                             | **27/27 passed**                                                       |    0 |
| `checkpoint-postrepair-staged-fixture`       | `staged`                                                   | 132 assertions passed, then synthetic fixture evaluation `SyntaxError` |    8 |
| `postrepair-staged-direct`                   | `staged`                                                   | **144/144 passed**                                                     |    8 |
| `checkpoint-postrepair-all-scroll-contact`   | `all`, direct-file                                         | 190/191; inherited synthetic scroll-contact rejection failed           |   61 |
| `checkpoint-postrepair-tap-range`            | `tap`, direct-file                                         | 12/13; portrait scroll-range precondition failed                       |    1 |
| `checkpoint-postrepair-tap-range-diagnostic` | `tap`, direct-file with allowlisted setup observations     | 12/13; zero portrait scroll range confirmed                            |    1 |
| `postrepair-tap-direct`                      | `tap`, direct-file with reviewed three-way scroll fixtures | **68/68 passed**                                                       |    6 |
| `checkpoint-postrepair-all-global-binding`   | `all`, direct-file                                         | 504 assertions passed, then inherited callback replay `TypeError`      |   83 |
| `postrepair-all-direct`                      | `all`, direct-file                                         | **561/561 passed**                                                     |   87 |

[Focused ownership report](postrepair-staged-owned-direct/browser-checks.json) records
zero console findings. The original 5 px landscape residue is generated by the
existing swipe helper's `scrollIntoView` and real swipe, not claimed user vertical
scroll. The next final-holder journey records 22 positioning, 31 extraction and
21 centering samples, followed by held, with unveiled contained extraction and
frozen background. That unpaused path is distinct from controlled native-input
probes: wheel/touch arrive during paused extraction and cancel it within the
recorded event handling. Synthetic repeated same-offset events, later delivery,
coherent single-contact vertical touch and indistinguishable notifications after
repick are labelled synthetic; they do not claim browser queue coalescing or proven
old-generation events. Failure observations are retained through `finally`.

The first combined `staged` post-repair run passed the original full staging
sequence and the added residue/native-input checks, then encountered a driver
evaluation `SyntaxError`: the synthetic touch fixture's top-level `const target`
collided with the original staged fixture's earlier global declaration. The runtime
was still correctly extracting, with zero console findings. The fixture is now an
IIFE, retaining the same single-contact events and assertions. The checkpoint is
preserved. The corrected [combined staged report](postrepair-staged-direct/browser-checks.json)
passes **144/144**, including the original whole-path, interruption and reduced-motion
coverage plus ownership regressions. Its eight captures cover extraction and compact
browsing at both target orientations and both explicitly labelled reduced-height
proxies. The landscape final-holder extraction still was inspected: the same jacket
is visibly outside its holder with the collection unveiled. Assertions establish the
multi-frame path and phase ordering; that still alone does not establish motion feel.

Integrated direct/server runs remain in progress/pending. Original failed runs
remain above; staged success alone does not complete T035.

The first post-repair integrated direct-file run stops at
`tap 375x667: scroll contact cannot unwrap`: 190/191 passed, zero console findings.
The existing input fixture dispatches an unchanged-offset held-scroll event between
synthetic pointerdown and click. The repaired ownership guard classifies that event
as owned bookkeeping, leaving the contact eligible; the record unwraps. The inherited
checkpoint assertion is preserved in its report. Independent source/contract review
classified the old equal-offset assumption as obsolete under owned-reset handling,
not evidence of a new runtime defect. The failed report and 61 captures remain in
[the integrated checkpoint](checkpoint-postrepair-all-scroll-contact/browser-checks.json).

The subsequently authorized and independently reviewed input-driver correction
splits that ambiguity: (1) synthetic pointer contact with a programmatic offset
change and browser-delivered scroll must not unwrap, (2) trusted CDP vertical touch
with actual held-scroll displacement must not unwrap/return, and (3) an unchanged
owned notification during a fresh stationary contact must preserve exactly one
unwrap, rejecting duplicate clicks. Existing geometry-lab expansion supplies scroll
range in both orientations without CSS changes; setup/range and event delivery are
asserted. Observations distinguish native input from programmatic scroll. No runtime
guard or no-scroll-reveal contract was relaxed. Fresh `tap` execution precedes the
next integrated runs, all with explicit five-driver correction attribution.

The first corrected `tap` run correctly stopped at its new portrait range
precondition (12/13). An observation-only rerun confirms expanded lab open,
held/wrapped, top zero, and `scrollHeight = clientHeight = 667`: there is no genuine
held scroll range at this ordinary portrait pose. Both checkpoints have zero console
findings and remain preserved. The coordinator approved using the existing
**375 × 540 reduced-height proxy** for only the two portrait displacement probes;
667 × 375 remains unchanged. Each probe restores 375 × 667 in `finally`, including
setup failures. Standard portrait tap/held/reading checks still run at 375 × 667.
No assertion is skipped, no CSS/runtime geometry is changed, and the proxy is not
physical Safari-controls evidence. The corrected
[focused input report](postrepair-tap-direct/browser-checks.json) passes **68/68**,
with six captures and zero console findings. Actual available range is 72 px at
375 × 540 and 202 px at 667 × 375; native vertical contacts record 45 px held-scroll
displacement in both fixtures. Programmatic changed-offset cancellation and fresh
owned-notification single unwrap also pass. Integrated execution resumes only after
this focused success.

The next integrated run passes 504 assertions, then fails evaluating `staleFinish()`
after the inherited return-endpoint check. The tap fixture had introduced global
lexical `const route`; inherited checks later assigned `window.route` but bare
`route` still resolved to the earlier cancelled animation, yielding a non-callable
saved finish handler. That original tap evaluation is now wrapped in an IIFE;
its paused frame, user-input assertion, and the inherited obsolete-callback replay
remain intact. The failed report and 83 captures are preserved with zero console
findings. This is a driver evaluation-scope correction, not a runtime repair.

After independent review of that one-evaluation scope correction and a bounded
binding audit, the [final direct-file integrated report](postrepair-all-direct/browser-checks.json)
passes **561/561**, with 87 unique capture files and zero console findings. It
includes all V2–V6/static/swipe/skip/close/tap/staged/owned-scroll/continuity/entry
groups and the complete inherited pickup regression section; no group or failed
assertion is omitted. The existing-server integrated run follows serially.

The subsequent [final existing-server report](postrepair-all-server/browser-checks.json)
also passes **561/561**, with 87 unique captures and zero console findings. Both
reports name the repaired runtime and five verification-driver edits. Their copied
JSON values and PNG bytes match the original fresh outputs. Final output paths:
`/tmp/opencode/t035-postrepair-all-direct-w1zved5g` and
`/tmp/opencode/t035-postrepair-all-server-wo2cxy66`.

Reviewed post-repair stills include portrait extraction, portrait full held cover,
landscape long-text endpoint, landscape Photo 2 lower composition and the earlier
landscape final-holder extraction. Both photo choices and target orientations are
represented in current captures. The changed residue transition is shown unveiled;
the full held square, readable contained endpoint and quiet study controls remain.
These are visual still checks, not a normal-speed motion/compositor or physical-phone
proof.

## Paired visual matrix

[Matrix report](matrix-direct/browser-checks.json) records **48 captures / 24 matching photo pairs**:

These **48 captures / 74 assertions** are pre-repair `828ef2a` evidence, reused for
unchanged composition and settled-state pairing after independent review. Repaired
handling/input and direct-file/server integration are established separately by
fresh post-repair reports. This matrix resets inside offsets and starts each
photo/orientation from fresh entry; **it does not cover the accumulated-residue
transition**. New post-repair extraction captures and unpaused path assertions
cover that affected transition. No visual definitions, assets or accepted designs
changed in the repair, so a duplicate full paired matrix is not required unless a
new pose/offset/geometry or photo-dependent discrepancy appears.

- Both Photo 1 and Photo 2, both target orientations, DPR 2, scale 1.
- Introduction, middle (fixture date 09), lower (12), final (14).
- Wrapped held, unwrapped closed held, inside left and inside right.
- Reduced-motion browsing, closed held, inside left and inside right.

For each pair the driver asserts matching actual document scroll, common angle,
registered fit, fixture wrapping/poses, selected/lifted date, held stage, panel and
held scroll offsets, layout/visual viewports, density, zoom and reduced-motion state.
These values are saved as each capture's `matchingState`, rather than inferred from
filenames. Normal capture metadata also records scene/handling/input revisions and
the unfiltered background. Captures use fresh page entry for each photo/orientation;
panel switching uses actual touch swipes.

Inspected representative portrait-middle, landscape-final, landscape-right-inside
and portrait-reduced-left stills. The paired photographs, quiet reading presentation,
retained disabled Listen and geometry lab are visible. Stills do not establish
normal-speed choreography, reflection/reversal feel or physical Safari behavior.

## Commands and provenance

Every shell first selected and verified `.nvmrc`:

```bash
export NVM_DIR="$HOME/.nvm"
. "$NVM_DIR/nvm.sh"
nvm use "$(cat .nvmrc)" || exit 1
test "$(node --version)" = "v$(cat .nvmrc)" || exit 1
export CHROME_BIN="$HOME/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome"
test -x "$CHROME_BIN" || exit 1
```

Original canonical invocations used fresh output and exact revision attribution:

```bash
STUDY_REVISION="828ef2ad2088af3640b6b0d1e452957d51cb8e8d / T035-r1; unchanged swipe-r1 runtime; checked-in driver" \
  STUDY_GROUP=all STUDY_OUTPUT="$(mktemp -d /tmp/opencode/t035-all-direct.XXXXXX)" \
  node tools/record-pickup-study/verify-pickup.mjs
```

The focused original checks substitute `STUDY_GROUP=close` or `staged`; `STUDY_URL`
is omitted for direct-file. Server checks must set
`STUDY_URL=http://localhost:5173/tools/record-pickup-study/` and use another fresh
output directory. The paired matrix module and adapter builder are archived under
`support/`. The builder uses the attributed `828ef2a` harness and current local study
URL without modifying either; its matrix-only path does not invoke the imported
scenario groups. After the Node/browser preamble, reproduce with:

```bash
SUPPORT="$(mktemp -d /tmp/opencode/t035-matrix-support.XXXXXX)"
python3 tools/record-pickup-study/evidence/s03-macro-vinyl/r2/t035-r1/support/prepare-matrix.py "$SUPPORT"
STUDY_REVISION="828ef2ad2088af3640b6b0d1e452957d51cb8e8d / T035-r1; unchanged swipe-r1 runtime; archived capture-only adapter" \
  STUDY_GROUP=matrix STUDY_OUTPUT="$(mktemp -d /tmp/opencode/t035-matrix-direct.XXXXXX)" \
  node "$SUPPORT/matrix-driver.mjs"
```

The original successful matrix used `/tmp/opencode/t035-matrix-driver.mjs` generated
by `/tmp/opencode/t035-prepare-matrix.py` and the same archived matrix scenario logic.

Post-repair canonical runs use this attribution and the same exact pinned-toolchain
preamble. Each invocation uses a new output directory and a 900-second shell limit:

```bash
export STUDY_REVISION="828ef2ad2088af3640b6b0d1e452957d51cb8e8d plus uncommitted owned-held-scroll runtime repair and five verification drivers: pickup/contact harness, skip, outside-return, staged-owned regressions, three-way record-tap scroll fixtures / T035-r1 postrepair; canonical driver"
STUDY_GROUP=all STUDY_OUTPUT="$(mktemp -d /tmp/opencode/t035-postrepair-all-direct.XXXXXX)" \
  node tools/record-pickup-study/verify-pickup.mjs
STUDY_URL=http://localhost:5173/tools/record-pickup-study/ \
  STUDY_GROUP=all STUDY_OUTPUT="$(mktemp -d /tmp/opencode/t035-postrepair-all-server.XXXXXX)" \
  node tools/record-pickup-study/verify-pickup.mjs
```

Focused post-repair runs substitute `staged-owned`, `staged` or `tap`, also serially
with fresh output. `all` retains static V2/V3, scroll V4, swipe, skip, outside return,
record taps, staged/owned-scroll, continuity V5/V6, full inherited pickup regressions,
fresh entry/restoration/decorative failure, resource-origin and console checks.
No failing assertion or group is skipped. Archived failed checkpoints document each
necessary harness correction before integrated continuation.

Original output directories, in table order:

```text
/tmp/opencode/t035-all-direct-3shmpbp0
/tmp/opencode/t035-close-direct-6vkyfkr5
/tmp/opencode/t035-all-direct-kuavprnh
/tmp/opencode/t035-all-direct-l0nbd7up
/tmp/opencode/t035-all-direct-nmj6v6et
/tmp/opencode/t035-staged-direct-kcmdsz54
/tmp/opencode/t035-staged-direct-qz19loy9
/tmp/opencode/t035-matrix-direct-qcii_0q_
/tmp/opencode/t035-skip-direct-y5akwby_
/tmp/opencode/t035-close-direct-ha9j3h37
```

## Scope and remaining work

No application tests/build or broad project gate was run by this browser worker.
Syntax checks for the five authorized driver files and their scoped whitespace
check pass. Coordinator owns application checks, task status and higher-level indexes.
The coordinator's [repository gate report](repository-gates.json) records completed
formatting, strict check, 329 tests in 14 files, build, 12 syntax checks and whitespace
gates before handing back the browser slot. Its existing marker-font warning remains
attributed in that report. These are coordinator outcomes, not additional
browser-worker runs, and precede the later click-boundary strengthening and runtime
repair. The coordinator's [fresh final gates](repository-gates-final.json) pass
after serial browser completion; the pre-repair report is not reattributed.
The shared material runtime is unchanged; reuse the explicitly historical
[149/149 material report](../swipe-r1/material-direct/browser-checks.json), not a new run.

Canonical helper review, focused checks and both final integrated `all` modes
(including full inherited regressions) are complete. **T035 is complete**, including
fresh final coordinator repository gates and task/evidence reconciliation.
Browser execution is finished, with no active background run. README ownership is
handed back to the coordinator for those final gate outcomes.
All accepted designs remain unchanged.
This evidence passes no physical-phone,
Safari-toolbar/elasticity/native-background-resume, compositor timing, production
integration or release gate. The touch harness's nonpreventing observer keeps this
Chromium build's input delivery on the main thread; controlled-animation assertions
are identified separately from the original unpaused focused run.
