# Photo 1-only retirement — affected browser verification

**2026-11-29 · `photo1-r1` · affected browser verification complete.** The owner explicitly
authorized Photo 1 as the sole live source, retiring the Photo 2 comparison option
while preserving originals, preparation assets and historical evidence. This
directory records only fresh affected checks; prior T035 reports keep their actual
revision and outcomes.

## Attribution and execution

- Final base: **`df86fe9` plus uncommitted Photo 2 retirement, accepted-handling
  footer correction, reserved retry space CSS repair and Photo1-r1 verification
  drivers**. Each earlier checkpoint retains its own recorded pre-repair revision.
  Background and standalone handling design are owner-approved; physical Safari
  verification remains pending.
- Node **24.22.3**, selected with nvm and verified in every project-command shell.
- Supplementary headless **Chrome/159.0.8154.6** against direct local files and the owner's
  already-running `http://localhost:5173/tools/record-pickup-study/`. The agent
  did not start, stop or restart a server. Browser groups run serially.
- Target CSS layouts **375 × 667** and **667 × 375**, **2× density**. Reported
  visual/layout viewports and zoom are Chromium measurements, not phone evidence.
- Runtime source of truth: `turntableStudyConfig.record.id === 'photo-1'`,
  `data-state` (`loading`, `ready`, `error`), `data-shared`, actual Photo 1 image
  source. Retired chooser/requested/displayed state is no longer assumed.

## Affected coverage

Requirement trace: feature 003 **FR-007–009** (sole source, continuity/readiness),
**FR-010–017** (scroll, held/return, lifecycle/preferences/viewport and fallback),
**FR-018** (inherited journey), **QR-001–002**, **SC-002**, and inherited feature
002 handling/reading behavior. Prepared-image fidelity/quality decisions retain
their existing owner acceptance and source-preparation evidence.

| Group       | Fresh scope                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `static`    | Sole source and no comparison controls; complete registered layers; ready retry is a no-op with no new image request; both orientations/intro/lower controls ≥44px and within viewport; full turn/fine reverse; frozen pickup and restored controls; invalid calibration; shared/image loading, failure and retry; native-load fallback; stale success/error after destroy/recreate and overlapping pre-ready retries preserve latest image/status/angle. |
| `motion`    | Photo 1 native wheel/touch movement and reversal, clamping, fractional samples, no idle spin; handling/read/panel/return/wrapping continuity; composed reduced-motion/lifecycle/zoom/orientation/restoration reasons; initial readiness and trusted-touch retry during hold/zoom/reduced motion; source/shared failures, labelled reachable error controls in both orientations, usable unwrap/both-panel reading/return.                                 |
| `staged`    | Accepted staged positioning/extraction/centering and reverse return with the smaller controls layout, interruptions and existing owned-held-scroll cases.                                                                                                                                                                                                                                                                                                 |
| `inherited` | Existing pickup, unwrap, reading, same-jacket identity, native touch/selection/scroll, recovery and return assertions against the single-source background and smaller controls layout.                                                                                                                                                                                                                                                                   |

Final reports include a cross-navigation CDP counter for retired Photo 2 requests,
plus DOM/configuration absence checks and the existing third-party-request and
console checks. Controlled decode/frame/lifecycle/overlapping-retry probes are
synthetic boundary tests; actual local image bytes still load and decode. The
ordinary visible Photo 1 retry is exercised with trusted CDP touch input.

Visual spot-checks of pre- and post-CSS-repair static captures show the sole Photo 1 status and
inspection action over the lower portrait collection, and expanded full-turn
controls readable within the landscape viewport. The prepared source, framing
and registered player remain the accepted baseline; these spot-checks are not a
new artistic approval or a phone result.

Post-repair combined-error captures at both target orientations were inspected:
the dark fallback, status, **Retry Photo 1**, **Retry background** and inspection
action remain readable and fully visible with the reserved retry space.

The old two-candidate loops and A/B/A switching cases are retired. Their relevant
readiness, failure, stale-owner, pose and foreground assertions are retained in
single-source cases rather than preserving a fake ready-image reload path.

## Results

Post-repair [entry geometry](postrepair-entry-direct/browser-checks.json) passes
**63/63**, with zero console findings and zero Photo 2 requests. All **15 measured
geometry observations have 0px change**, including combined photo/shared
loading → failure → retry → ready in both target orientations. Status height
stays 34px; control height stays 140px portrait / 96px landscape; first-slot
document position stays fixed for each layout.

| Final group                  | Direct-file                                                | Existing server                                            | Captures per mode |
| ---------------------------- | ---------------------------------------------------------- | ---------------------------------------------------------- | ----------------- |
| Static                       | [41/41](postrepair-direct-static/browser-checks.json)      | [41/41](postrepair-server-static/browser-checks.json)      | 20                |
| Motion, continuity and entry | [119/119](postrepair-direct-motion/browser-checks.json)    | [119/119](postrepair-server-motion/browser-checks.json)    | 8                 |
| Staged handling              | [145/145](postrepair-direct-staged/browser-checks.json)    | [145/145](postrepair-server-staged/browser-checks.json)    | 8                 |
| Inherited journey            | [124/124](postrepair-direct-inherited/browser-checks.json) | [124/124](postrepair-server-inherited/browser-checks.json) | 12                |
| **Total**                    | **429/429**                                                | **429/429**                                                | **48**            |

All final reports have **zero warnings, errors, exceptions and Photo 2 requests**.
Both final motion runs record 15 observed geometry comparisons with **0px maximum
change**, including combined errors/retries in both orientations. Post-repair
portrait lower-collection, landscape expanded-full-turn and combined-error
captures were inspected. All browser groups completed serially and their browser
processes exited before repository gates.

The coordinator-prepared repository-gate runner completed serially after all
browsers exited: [all six repository gates pass](repository-gates.json)—format,
strict check, **329 tests in 14 files**, build, syntax and whitespace. Strict
check retains the existing `marker-fonts.js:91` `no-floating-promises` warning.

## Preserved intermediate checkpoints

- Pre-CSS-repair `direct-static-final/` **41/41**, `direct-staged/` **145/145**,
  `direct-inherited/` **124/124** and `direct-motion/` **103/103** passed, all with
  zero console findings and zero Photo 2 requests. The motion pass preceded the
  observed geometry assertions and is not final layout-stability coverage.
- `direct-entry-geometry/` stops at **6/7**, zero console findings. Photo 1
  loading → failure changed portrait control height 96 → 140px and first-slot
  document Y 396.515625 → 440.515625px, a real **44px** collection shift.
  Coordinator-directed runtime repair reserves 44px in `.photo-retries`; the
  stronger assertions remain and pass in the post-repair entry run above.
- `direct-static/`: initial **38/38 pass**, before the footer correction and
  before stronger stale status/angle, overlapping-retry, ready no-op and
  cross-navigation request-count checks. Superseded by the final static run.
- `direct-motion-attempt1/`: stopped at **73/74**, with zero console findings.
  The new retry-readiness assertion incorrectly compared sleeve lift from before
  a deliberate page scroll. The snapshot now occurs immediately before decode
  completion, isolating readiness from the intended scroll effect.
- `direct-motion-attempt2/`: stopped at **67/68**, zero console findings. A new
  landscape assertion incorrectly required the CSS grid's status row to retain
  identical height across retry appearance. The actual row changed from 37px to
  its reserved 34px; Retry remained visible at approximately 97 × 44px.
- `direct-entry-diagnostic/` and `direct-entry-diagnostic2/`: each stopped at
  **11/12**, zero console findings, preserving the same status-height checkpoint.
  The first diagnostic also exposed its own missing `rect` helper after fresh
  navigation; diagnostic bounds now use `getBoundingClientRect()` directly.
  A temporary minimum-height/no-overflow replacement subsequently passed, but
  independent review correctly identified that it did not test layout stability.
  Observed status/control/first-slot geometry assertions now supersede it and
  expose the actual 44px portrait shift recorded above.

The separately authorized footer correction was made between runs. The CSS
repair was supplied by the runtime agent after the real layout defect was
reported; it is included only in the explicitly labelled post-repair evidence.

## Reused evidence and remaining gates

- [T035 final direct-file](../t035-r1/postrepair-all-direct/browser-checks.json)
  and [existing-server](../t035-r1/postrepair-all-server/browser-checks.json)
  retain **561/561 per mode** at **`828ef2a` plus then-uncommitted repair/driver
  changes**, as documented in [their handoff](../t035-r1/README.md). Unchanged
  deeper material, swipe/quiet/input and owned-scroll semantics retain that
  historical attribution; the fresh focused groups above cover affected layout
  and single-source interactions.
- [Unchanged shared-material regression](../swipe-r1/material-direct/browser-checks.json)
  remains the recorded **149/149**; it was not rerun or re-attributed here.
- This is supplementary Chromium verification. Intended-phone Safari, actual
  background/resume, formal integrated records and release/production-integration
  gates retain their separately recorded status.

## Reproduce an affected group

Select/verify `.nvmrc` through nvm in the shell, then use the existing Chromium
executable and a **new output directory** to preserve these reports:

```sh
CHROME_BIN=<EXISTING_CHROMIUM_EXECUTABLE> \
STUDY_REVISION='<ACTUAL_BASE_AND_UNCOMMITTED_CHANGES>' \
STUDY_GROUP=static \
STUDY_OUTPUT=/tmp/opencode/photo1-static-rerun \
node tools/record-pickup-study/verify-pickup.mjs
```

Groups used here: `static`, `motion`, `staged`, `inherited`. For the server mode,
also set `STUDY_URL=http://localhost:5173/tools/record-pickup-study/` only while the
owner's existing server is available. Run groups serially.
