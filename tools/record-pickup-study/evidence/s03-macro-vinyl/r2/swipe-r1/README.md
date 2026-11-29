# Swipe-only pickup navigation — swipe-r1

2026-11-29 · supplementary Chromium checks · new owner review pending.

Combines removal of pickup **See both halves**, **View left inside** and
**View right inside** over quiet-r1. No overview-r1 browser run or evidence
directory was created. Earlier quiet-r1 reports/captures remain historical.

Revision: HEAD `f5487b1` plus uncommitted swipe-r1 runtime/drivers/documents over
quiet-r1 and prior accepted-document edits. New owner design approval is pending.
Node 24.22.3, existing Chromium 159.0.8154.6; 375 × 667 / 667 × 375 CSS
layouts at DPR 2. No server lifecycle or physical-phone action is involved.

## Preserved blocker checkpoints

- `focused-direct`: opening touch, fresh leftward swipe, and consumed travel contact
  passed; reverse swipe plus stale-completion assertion failed (5/6 passed).
- `focused-direct-v2`: split the reverse swipe from stale-callback replay; failure
  occurs before replay (5/6 passed).
- `focused-direct-v3`: explicitly verifies collapsed selection and scale 1 first;
  reverse swipe still fails (6/7 passed).
- `focused-direct-diagnostic`: same 6/7 result with allowlisted input-event trace.
  The fresh rightward contact actually targets `.right-copy`, from approximately
  `(141.45, 177.5)` to `(221.45, 177.5)` in portrait, after fold/travel has settled.
  Pose remains `right`. Console warnings/errors/exceptions are zero in all four.

Browser runs were paused and the provisional blocker reported to the runtime owner.
The diagnosis was then corrected as documented below. No runtime change was made by
the verification agent, and no recognizer guard was relaxed. These checks do not
infer owner or Safari acceptance.

### Focused input-trace correction

`reverse-contact-trace` records 6/7 passing checks with zero console findings.
The richer trace changes the provisional runtime attribution: the fresh reverse
contact starts at `(141.45, 177.5)`, then receives a move at `(267.5, 191.5)` — the
previous settling contact's endpoint — between its own `(168.12, 177.5)` and
`(181.45, 177.5)` moves. Every contact used default touch ID 0. The resulting
backward excursion exceeds the recognizer's intentional 12 px reversal rejection.
All scroll offsets, collapsed selection and scale 1 remain unchanged.

The verification agent explicitly corrected its earlier runtime-blocker attribution.
Unique IDs and delivery acknowledgement removed the coordinate jump but did not
alone clear delayed contacts. `contact-boundary-direct` and the non-pausing
`reverse-candidate-trace` identify the exact rejected guard: the new touchstart has
two active contacts `[5, 7]`, while `settlingTouch` is false and target/panel,
selection, zoom and default-prevention conditions are valid. The multi-touch
rejection is correct. `contact-active-check` shows ID 5 ending with no contacts,
then reappearing during ID 6's subsequent moves.

### Final harness and rejected approaches

The final harness uses real raw-CDP touch dispatch with unique contact IDs and
delivered start/end/cancel acknowledgements, verifies the final requested move
before ending, and requires zero active contacts after end/cancel. Multi-touch
acknowledgement allows the documented one-event-per-changed-contact delivery.
A nonpreventing, non-passive test observer for `touchmove` keeps this Chromium
build's delivery on the main thread. It **never calls preventDefault**, changes
touch-action or rewrites an event. This is an instrumented supplementary browser
check; it does not establish compositor timing or physical Safari behavior.

Both-direction swipe reachability and all native rejection assertions are retained.
The final fixture verifies actual vertical scroll, selection, multi-touch, edges,
cancellation, short/outward/diagonal movements and zero-contact boundaries.
No fixed sleep was added; the existing bounded frame waits fail if expected events
or state never arrive.

Additional preserved checkpoints:

- `contact-final-move` / `contact-final-flush`: final raw move was not delivered
  using the original passive observer, including an exact-endpoint retry.
- `contact-pointer-actions`: Chromium's alternate synthetic-pointer backend failed
  the initial pickup. Its browser flag was removed.
- `contact-queued-gesture`: queued CDP touch gestures passed the narrow 9-check
  opening/reverse case, but `focused-direct-final` revealed no delivered move/native
  scroll. That injection approach was discarded.
- `contact-main-thread`: final observer/contact approach passes the narrow 9 checks.
- `focused-direct-v4`: the two-touch test exposed a driver acknowledgement expecting
  both changed IDs in one event; corrected to require each delivered ID and the full
  expected active set, retaining real multi-touch rejection.
- `focused-direct-v5`: 52 checks passed before the closing-contact assertion. The
  driver's generic scene tap scrolled the outer viewport, settling return before
  touch delivery and hitting a collection sleeve. The final check pauses closing
  and touches current jacket coordinates without scrolling; closing priority is
  still asserted.

## Final verification

All groups run serially, direct-file or the owner's already-running server. No
runtime correction was needed after the authorized pickup-only opening-settlement
opt-in was delivered. Shared material retains its default behavior and independent
panel/overview controls.

| Report              |  Passed | PNG files |
| ------------------- | ------: | --------: |
| `focused-direct-v6` |   62/62 |         6 |
| `focused-server`    |   62/62 |         6 |
| `material-direct`   | 149/149 |         4 |
| `inherited-direct`  | 123/123 |        12 |

**396 passing checks, 28 final-run PNG files, zero console warnings/errors/exceptions.**
Counts describe complementary assertions, not unique requirements. The inherited
group additionally covers reduced-height proxies, ten-second no-auto-advance holds,
rotation, lifecycle signals, fallback, wrapping, source placement and native swipe
with the public journey adapted away from removed labels. Prior quiet-r1 staged
evidence remains applicable to the unchanged path choreography; it was not rerun.

Focused coverage in both orientations includes:

- Absent left/right/overview controls and instructions; retained album metadata,
  real long-text fixtures, 311/340 CSS px squares, disabled Listen, geometry lab,
  ≥44 px remaining targets and a nonempty action row.
- Paused opening settles immediately on actual touch; that entire contact cannot
  switch, then a fresh actual left swipe reaches right. First touch during paused
  travel settles only; a fresh right swipe reaches left. Stale completions cannot
  undo the latest state.
- Native vertical scrolling on both faces, bidirectional retained offsets, contained
  final unbroken paragraph, rejected short/diagonal/outward/cancelled/selected/edge
  and multi-touch contacts.
- Outside return gathers with frozen background; real contact during closing cannot
  reopen; repeat return/stale work preserves the same unwrapped holder. Repick/open
  starts left and resets offsets. Reduced-motion swipes work both ways.
- Real wheel settles opening. A separately labelled synthetic Touch Events-only
  fallback test settles/consumes the contact, followed by fresh real swipe success.

Inspected final portrait left, portrait note endpoint and landscape action captures:
no panel or overview control remains; the actual jacket content, long wrapping
fixture and single disabled Listen row remain readable/reachable. Captures are
stills, not motion recordings. All listed runs have zero console findings.

The unchanged shared-material driver reports its own C8 revision name; this fresh
149-check run exercises the shared runtime from the swipe-r1 working tree with the
default opening-settlement option, not the new pickup opt-in.

For reproduction, select/verify `.nvmrc` in each shell, use existing `CHROME_BIN`,
fresh `STUDY_OUTPUT`, and `STUDY_GROUP=swipe node tools/record-pickup-study/verify-pickup.mjs`.
`swipe-diagnostic` is the short contact check; the preserved candidate logpoint mode
is revision-line-specific. Set `STUDY_URL` only for an already-running server.

Final browser-agent checks: eight affected driver syntax checks and `git diff --check`
pass on Node 24.22.3. Scoped formatting completed for owned drivers/READMEs and all
20 generated reports; local before/after checks confirm every parsed report value
unchanged and all 36 final/checkpoint PNG files byte-identical. All failed reports
remain. Repository app checks/build are handed back to the coordinator after browser
completion; no result for those gates, physical Safari or owner approval is inferred.

## Repository handoff — 2026-11-29

The subsequent [fresh repository report](repository-gates.json) passes on Node 24.22.3:
full formatting, strict check (0 errors, 1 existing `marker-fonts.js:91`
no-floating-promises warning), 329 tests in 14 files, build, 10 source/driver syntax
checks and whitespace. HEAD/index are unchanged, with zero staged files. Quiet-r1's
earlier formatting failure and lint/type non-execution remain a separate historical
checkpoint. [Final documentation verification](document-preservation.json) passed across
20 documents: shared ID/checkbox inventories, 287 anchors, protected history/assets,
formatting/whitespace; the known deployment-checkout prerequisite is unchanged. New
owner review remains pending. Instrumented touch checks retain the limitations above; no physical-phone,
integration or release gate is passed by these results.
