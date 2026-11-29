# Direct held-record taps — tap-r1

Implemented 2026-11-29 under the owner's narrow standalone-study authorization.
Input revision **`tap-r1`** sits over accepted handling **`staged-r1`** and background
**`scroll-r2-v3-accepted`**. Live owner review remains pending.

## Delivered behavior

- A collection contact only picks up. A fresh held-wrapped record contact unwraps;
  another fresh contact opens the revealed closed jacket, left first. Click is the
  sole activation event; pointer release never calls either command. The contact's
  record/pose is captured at its start and consumed once, including synthetic clicks.
- Fresh input settles pickup decoration or interrupts paper removal immediately.
  There is no gesture duration, animation lockout or double-tap window.
- Movement over 8 CSS pixels, moved release, native drag, cancellation, extra
  pointers (including a second finger outside the jacket), scrolling, wheel input,
  selection and control/wrapper starts discard object activation. Return invalidates
  pending contacts and remains authoritative through final placement.
- Dedicated **Unwrap gift** and **Open sleeve** buttons are removed. Empty action
  rows disappear in stable wrapped/closed states. Existing skips, Close, panel,
  overview, outside return and geometry-lab actions remain.
- Exact new non-button guidance: **Wrapped · Tap record to unwrap**;
  **Sleeve closed · Tap cover to open**;
  **Unwrapping · Tap record to open now**;
  **Closing · Tap cover to reopen**. Pickup shows the applicable object guidance
  along the bottom; **Tap outside to put back** remains at the top independently
  of veil opacity. Stable held status remains **DD December · in your hands**.

Trace: feature 002 FR-005/007/014/015, US1.3–4 and interaction contract §1;
feature 003 FR-018 and its Direct record tap follow-ups.

## Implementation boundary

Runtime: pickup `index.html`, `study.css`, `study.js`; shared material `study.js`.
The shared change is exactly an exported existing `unwrap` command and an optional
opening-button binding. It adds no motion logic and preserves standalone material
controls. Pickup uses those existing `unwrap`/`fold` command owners. Shared material
regression below is fresh.

Browser drivers: new `verify-record-tap.mjs`; updated `verify-pickup.mjs`,
`verify-staged-handling.mjs`, `verify-turntable-motion.mjs` route scenarios through
the new object input. The staged unwrap scenario now explicitly restores wrapping
instead of depending on an obsolete unwrap button to re-unwrap a previously revealed
sample. No production/progress implementation is included.

## Actual evidence

Reports live in each directory's `browser-checks.json`. All runs use pinned Node
24.22.3 and existing Chromium through CDP. Direct-file runs need no server;
`*-server*` uses the owner's already-running local Vite server. No server was started,
restarted or stopped. Captures record viewport/scale/density and are stills, not
normal-speed motion recordings. Target input layouts are 375 × 667 / 667 × 375 at 2×,
scale 1. Staged/inherited checks also include reduced-height proxies (540 / 280),
which are not actual Safari controls.

| Run                 | Result                                                                    | Captures |
| ------------------- | ------------------------------------------------------------------------- | -------- |
| `red-baseline`      | Expected failure: first fresh held touch stays wrapped; 1 pass, 1 failure | 0        |
| `input-direct-zoom` | 56/56 passed                                                              | 6        |
| `input-server-zoom` | 56/56 passed on existing server                                           | 6        |
| `staged-direct-v2`  | 123/123 passed                                                            | 8        |
| `inherited-direct`  | 123/123 passed                                                            | 12       |
| `motion-server-v2`  | 86/86 passed                                                              | 5        |
| `material-direct`   | 149/149 passed                                                            | 4        |

Input coverage includes real touch and mouse, separate contacts during pickup/paper,
duplicate clicks, cancellation/selection/scroll/pinch/drag, both orientations, minimum
target sizes, visible guidance, preserved skip/close/panel actions, stale completion,
return precedence and reduced motion. Inherited coverage includes native reading
scroll, long text, optional swipes, retained offsets, lifecycle/rotation, geometry
recovery, missing/throwing/cancelled/lost animation and ten-second no-input holds.
Staged/background coverage retains identity, gaps, relative neighbors, unveiled
extraction/reverse sequence, compact layout, final-holder position, freeze/rebase,
overlapping suspensions and failures.

All completed browser reports record **0 warnings, 0 errors, 0 exceptions**.
Portrait/landscape closed captures were inspected: the concise guidance is readable,
no unwrap/open action row remains, and the full-size jacket is retained. Landscape
continues native vertical scrolling for the full object/reading controls.

### Retained development runs

`input-first`, `input-direct`, `input-direct-v2` each passed 39 input checks before
an early-motion test setup missed extraction: outstanding reset/layout work settled
pickup before the wait. The test now arranges a stable holder and samples immediate
activation synchronously; a separate real-touch extraction check pauses only the
test's decorative route. `input-direct-v3` and `input-server` passed 54/54 before
that extra real-touch case was added. `staged-direct` exposed the stale wrapped-state
precondition described above (110 passes, one failure). `motion-server` passed 79
checks before a CDP command failure; fresh rerun passed 86/86. Reports/captures are
retained and are not counted as final passes.

`input-direct-final` and `input-server-final` passed 55/55 before final code review
removed an unnecessary scale-1 restriction: multi-contact/viewport cancellation
already rejects active pinch, while a fresh stationary contact after zoom must stay
usable. The final `*-zoom` runs add that explicit regression.

## Gates and remaining review

The first gate attempt found formatting drift in newly generated JSON reports;
it also had two 5-second app-test timeouts (327/329 passed) while multiple Chromium
runs were active. Build passed. Final checks after report formatting, without
concurrent browser load (exact sanitized outputs in `repository-gates-final.json`;
`repository-gates.json` retains the preceding passing checkpoint):

- `vp fmt --check`: passed repository-wide.
- `vp check`: passed, 0 errors and 1 pre-existing `no-floating-promises` warning in
  protected `tools/record-pickup-study/marker-fonts.js:91`.
- `vp test run`: all 329 tests / 14 files passed, default timeouts unchanged.
- `vp build`: passed.
- `node --check`: both changed runtime scripts and all four affected browser drivers passed.
- `git diff --check`: passed. Main retained; index content unchanged and no
  protected asset/separator/font/checklist changes introduced.

Six final browser reports contain **593 passed checks and 41 captures** in total;
these are complementary scenario groups, not 593 distinct product requirements.

No physical-phone acceptance, Safari behavior, actual Safari viewport/control or
background/resume result is claimed. Complete integrated/seven-quality review,
feature 002 and S02 phone gates remain pending; 003 T035–T040 remain unchecked.
Owner review is next. No staging or commit performed.

To rerun, select `.nvmrc` via nvm in that shell, set `CHROME_BIN` to the existing
Chromium, choose a **new** `STUDY_OUTPUT`, and run:

```sh
STUDY_GROUP=tap node tools/record-pickup-study/verify-pickup.mjs
```

Other affected groups are `staged`, `inherited`, and `motion`. Set `STUDY_URL` only
for an already-running server. Material regression uses
`node tools/record-material-study/verify-panel-travel.mjs` with its own fresh output.
