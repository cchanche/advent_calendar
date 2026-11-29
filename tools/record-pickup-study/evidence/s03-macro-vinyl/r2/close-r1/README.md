# Outside-return-only reading — close-r1

2026-11-29 narrow authorized follow-up to `tap-r1`; stop for owner review.
Control revision **`close-r1`** retains input **`tap-r1`**, handling **`staged-r1`**
and background **`scroll-r2-v3-accepted`**.

## Delivered behavior and scope

- Pickup reading has no **Close sleeve** button, replacement close gesture or exposed
  close-and-keep-holding action. Stable reading hides the now-empty action row.
- **Tap outside to put back** remains the exit: immediately commit return, gather
  open leaves, position the current holder, approach while the veil fades, then insert
  the same jacket. Repeat outside return settles immediately. Stale object/panel input
  and completion callbacks cannot reopen it.
- Reading touches, native scrolling, selection and optional swipes remain reading.
  The retained unwrapped jacket arrives held-closed on its next pickup; fresh cover
  input opens left again. Tap-r1's unwrap/open contact arbitration is unchanged.
- **See cover now** remains during paper removal; **Read left/right now** remains
  during opening/panel travel. **View left inside**, **View right inside**,
  **See both halves**, disabled **Listen · sample only**, wrapping and geometry-lab
  controls remain. No changes to accepted staging or background configuration/assets.
- Removed obsolete **Closing · Tap cover to reopen** guidance and the closing-state
  See cover shortcut. Outside return still reports **DD December · gathering open
  leaves** before **DD December · returning to its divider**. Existing wrapped,
  closed, opening, reading, panel-travel and outside-return guidance remains.

Stable-state guidance remains **Wrapped · Tap record to unwrap**, **Sleeve closed ·
Tap cover to open**, **Sleeve opened · left inside** / **Sleeve opened · right inside**.
Paper guidance remains **Unwrapping · Tap record to open now**. There is no new hint
suggesting that reading touches close the jacket.

Runtime files: pickup `index.html`, `study.css`, `study.js` (revision metadata only),
and shared material `study.js`. The shared adjustment makes only the `[data-close]`
binding optional; standalone material Close sleeve and internal `gather`/`fold`
behavior are preserved and freshly regression-checked.

Drivers: new `verify-outside-return.mjs`, updated `verify-record-tap.mjs` and
`verify-pickup.mjs`. Inherited closing-interruption coverage now exercises the actual
outside-return gathering state, repeat settlement and stale completion/input instead
of invoking a removed standalone control. Material regressions retain standalone
close/reopen coverage.

Trace: confirmed 003 Close-sleeve follow-up / FR-018, feature 002 FR-008/009 and
US1.5, interaction contract's outside-return-only disposition.

## Actual verification

Pinned Node **24.22.3**, existing Chromium/CDP, local synthetic study data. Each run
uses a fresh directory. `*-server` uses the owner's already-running local Vite server;
no server lifecycle command was issued. Portrait 375 × 667 and landscape 667 × 375
at 2×, scale 1 are recorded; inherited/staged coverage also retains reduced-height
proxies, not actual Safari controls. Captures are stills, not motion recordings.

The `close` group runs new outside-return checks plus all updated tap-r1 checks.
It covers absent control/empty row, both panels, real reading/return touches,
selection/scroll, overview, immediate gathering, identity/wrapping, frozen background,
fresh pickup/open, opening/panel interruption, repeat return, stale callbacks and
reduced motion. Existing staged and motion groups cover ordered reverse movement,
geometry recovery, final-holder placement and frozen/rebased background continuity.

Reports are each run's `browser-checks.json`. New tests first failed on the baseline at **inside has no close control
or empty action row** (`red-baseline`: 1 expected failed check, no console findings).

| Final run          | Passed checks | Captures |
| ------------------ | ------------- | -------- |
| `input-direct-v2`  | 83/83         | 10       |
| `input-server`     | 83/83         | 10       |
| `staged-direct`    | 123/123       | 8        |
| `motion-server`    | 86/86         | 5        |
| `inherited-direct` | 123/123       | 12       |
| `material-direct`  | 149/149       | 4        |

Six passing reports contain **647 checks and 49 captures**, with **zero browser
warnings, errors or exceptions**. Browser: Chromium **159.0.8154.6**. Counts combine
complementary regression groups rather than distinct product requirements.

Both input runs include 25 new outside-return checks, updated direct-tap coverage
and existing fallback/console checks. Portrait-left and landscape-right captures
were inspected: outside guidance and panel controls remain readable, the Close
control and empty row are absent, full-size reading and vertical scrolling remain.

`input-direct` retains an intermediate driver failure after 14 passing checks: the
second viewport redeclared a top-level `const` in CDP evaluation. The local evaluation
is now function-scoped; no runtime change was needed. Captures from that attempt are
preserved. Final capture names distinguish return checks from inherited tap captures.

## Review boundary

### Repository gates and preservation

Pinned Node 24.22.3; gates ran after all browser drivers finished. Exact sanitized
results: `repository-gates.json` and `syntax-checks.json`.

- `vp fmt --check`: passed repository-wide, including final reports.
- `vp check`: passed, 0 errors and 1 existing `no-floating-promises` warning at
  protected `tools/record-pickup-study/marker-fonts.js:91`.
- `vp test run`: 329/329 tests across 14 files passed with default timeouts.
- `vp build`: passed.
- `node --check`: both changed runtime scripts and all three affected drivers passed.
- `git diff --check`: passed.
- Intake snapshot comparison: 780 prior evidence files and 75 protected
  asset/separator/font/checklist files match; Git index content matches. Main remains
  at `da30630`. Existing Markdown changes belong to the coordinator; this revision
  edited only its newly created evidence README.

There are 8 browser reports and 52 PNGs including the preserved red/intermediate runs;
only the six passing reports above count as final evidence.

This is implementation and supplementary Chromium evidence, not new owner design
acceptance or physical iPhone Safari verification. Broader integrated/seven-quality,
feature 002 and S02 phone gates remain pending; T035–T040 stay unchecked. All existing
evidence, originals, separate separator/font studies and reviewer checklists remain
protected. No staging, commit, production integration or later-task batch.

To rerun, select `.nvmrc` with nvm in the shell, configure the existing `CHROME_BIN`,
set a new `STUDY_OUTPUT`, then run:

```sh
STUDY_GROUP=close node tools/record-pickup-study/verify-pickup.mjs
```

Other affected groups: `inherited`, `staged`, `motion`. The independent material
driver is `tools/record-material-study/verify-panel-travel.mjs`. Use fresh output for
each group, and `STUDY_URL` only with an already-running server.
