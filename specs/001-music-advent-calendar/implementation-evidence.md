# Implementation Evidence: Daily Music Advent Calendar

## Phase 1 — Setup (T001–T004)

Execution date: 2026-11-23. Scope: Phase 1 only, on `main`.

### Prerequisites and T001 baseline

- Prerequisite script succeeded. Checklist gate: `calendar.md` 35/35 and
  `requirements.md` 16/16 checked; checklist files were not modified.
- Existing scaffold inspected: React starter/disclosure, one Testing Library test,
  strict TypeScript, relative Vite base, `@` alias, Vite+ scripts, npm lockfile.
- Selected Node **v24.22.3** with nvm and verified the exact `.nvmrc` match in
  each command shell. Project Vite+ remains **1.6.0**.
- Initial clean install could not start because standalone `vp` was absent.
  With explicit owner approval, installed standalone Vite+ **1.6.0** in
  `$HOME/.vite-plus`, with Node/package-manager management disabled. Retained nvm
  and its global Node defaults; subsequent commands use its `bin` on `PATH`.
  This initial tooling blocker is resolved.

| Baseline command | Actual result                                                    |
| ---------------- | ---------------------------------------------------------------- |
| `vp pm ci`       | PASS, exit 0; 132 packages added, 139 audited, 0 vulnerabilities |
| `vp check`       | PASS, exit 0 (existing format/lint/type checks)                  |
| `vp test run`    | PASS, exit 0; 1 file, 1 starter test                             |
| `vp build`       | PASS, exit 0; static production artifact generated               |

Before migration, measured all production JavaScript files (a conservative upper
bound on the unique eager entry set) with Python `gzip.compress(bytes, mtime=0)`:

| Asset category | Files | Raw bytes | Gzip bytes |
| -------------- | ----: | --------: | ---------: |
| JavaScript     |     1 |   220,781 |     68,228 |
| CSS            |     1 |     9,454 |      2,765 |

JavaScript baseline: **66.63 KiB gzip**, below 250 KiB (256,000 bytes).
There is no calendar edition JSON or discovery artwork in the starter build.
These checks establish the starter baseline, not calendar acceptance or measured
browser performance.

### T002 — Safari-compatible build setup

- Replaced Tailwind 4/`@tailwindcss/vite` with exact development dependencies
  Tailwind **3.4.19**, PostCSS **8.5.33**, and Autoprefixer **10.6.2**. Verified
  installed and locked versions, and removal of `@tailwindcss/vite` from the lock.
- Added `tailwind.config.ts`, v3 directives, inline Vite PostCSS plugins, production
  targets `safari15.6`/`ios15.6`, and independent Browserslist targets
  `safari >= 15.6`/`ios_saf >= 15.6`. Retained React, relative base, alias, and scripts.
- Migrated starter utilities: `100vh` minimum-height fallback with supports-gated
  `100dvh`, matching v3 corner radius, and explicit focus outline style.
- Initial attempts using `vp pm install --package-lock-only` and
  `vp install --package-lock-only` were rejected by the CLI (exit 2). Its help
  identifies `vp install --lockfile-only`; that command succeeded (exit 0), followed
  by **`vp pm ci` PASS**, exit 0, 192 packages added/193 audited, 0 vulnerabilities.
- Production CSS inspection using PostCSS and selector parsing: **all 45 used
  starter utility classes present**; WebKit text-size/appearance prefixes present;
  `100vh` fallback present; dynamic viewport minimum height inside `@supports`;
  no Tailwind 4 `oklch()` or `@property` output. This is artifact evidence,
  not a real-Safari rendering result.

### T003 — Strict checking and setup hygiene

- `tsconfig.json` now includes `src`, `tests`, `tooling`, `vite.config.ts`, and
  `tailwind.config.ts`; preserved strict mode, supported relative `@` mapping,
  and Vite+ type-aware/type-check settings.
- Parsed the effective TypeScript project: current app, starter test, fixture
  modules, Vite config, and Tailwind config are included. `tooling` is reserved
  in the include list for Phase 2; no implementation module was needed here.
- Verified existing Git ignore setup and added build/coverage/log/environment and
  generated editor-file exclusions. Existing shared VS Code configuration remains
  tracked. No Docker, separate ESLint/Prettier, Terraform, or Helm setup requires
  another ignore file. `package.json` is private; npm publication ignores do not apply.

### T004 — Deterministic synthetic fixtures

- `tests/fixtures/editions.ts`: fresh complete, partly empty, and all-empty editions;
  four discovery types; long multiline/unbroken/plain-text content; optional local
  artwork; 28 malformed inputs; independent add/edit/delete/restore snapshots.
- `tests/fixtures/browser.ts`: locally constructed controllable dates, explicit
  instant changes, deferred fetch success/rejection/late completion after abort,
  synthetic JSON responses, restorable visibility, and storage getter/read/write
  exceptions that can be toggled during a visit. No implementation imports or
  external service requests.
- One-off local assertions passed for edition shape/type coverage, empty counts,
  independent factory calls, maintenance identity/content transitions, local
  midnight/rollback, defensive clock values, deferred success/failure, visibility
  event/restoration behavior, and storage failures/recovery. These checks exercise
  fixture utilities; they do not claim Phase 2 validation or calendar behavior.
- Added `tests/fixtures/artwork/example.svg`, a self-contained 600 × 600 image.
- Froze **`sc005-v1`** JSON and PNG after formatting. Verified all 24 scheduled
  dates, exact ordinary/long text, artwork parity, PNG dimensions/chunk CRCs, and
  all **360,000 RGB pixels** against the canonical recipe.

| Frozen synthetic file                     | Raw bytes | Gzip bytes | SHA-256                                                            |
| ----------------------------------------- | --------: | ---------: | ------------------------------------------------------------------ |
| `tests/fixtures/performance/edition.json` |    55,110 |      1,303 | `8d375c618a99616fa507445c6a03a106ca152d65d2acb3d2014b7c7c24682885` |
| `tests/fixtures/performance/example.png`  |   442,610 |    438,159 | `a0b64af0d34e54b6e24f5480fd185082b7608f6f13d3f2d082af090eea2f7325` |

PNG encoder: `sc005-rgb-png-v1`, Python 3.12.3 standard library, zlib 1.3,
level 9; RGB8, row filter None, one IDAT, no ancillary metadata. Gzip sizes use
the same deterministic measurement method as the baseline. Reuse committed bytes;
see the [fixture record](../../tests/fixtures/performance/README.md) for encoding
details and isolated-build placement. The T044 production artifact digest and
device measurements remain pending; this fixture is not part of the starter bundle.

### Post-change verification

All commands selected and verified Node **v24.22.3** in their shell.

| Command/check                        | Actual result                                                              |
| ------------------------------------ | -------------------------------------------------------------------------- |
| `vp fmt --check`                     | PASS, exit 0                                                               |
| `vp check`                           | PASS, exit 0; no warnings, lint errors, or type errors across 7 code files |
| `vp test run`                        | PASS, exit 0; 1 file, 1 starter test                                       |
| `vp build`                           | PASS, exit 0; static production artifact generated                         |
| Fixture/TS/dependency/CSS assertions | PASS; cases described above                                                |
| SC-005 recipe and binary inspection  | PASS; exact text, pixels, CRCs, sizes, digests                             |

| Production asset category | Files | Raw bytes | Gzip bytes | Gzip delta from T001 |
| ------------------------- | ----: | --------: | ---------: | -------------------: |
| JavaScript                |     1 |   220,842 |     68,249 |                  +21 |
| CSS                       |     1 |     5,695 |      2,036 |                 −729 |

All-production-JavaScript upper bound: **66.65 KiB gzip**, below **250 KiB**.
Measured with Python gzip level 9 consistently before/after; Vite's own displayed
gzip number uses a different compression setting. The starter has no emitted
calendar JSON or discovery artwork. The performance fixture is reported separately
above and is excluded from production source scanning.

### Phase 1 checkpoint and blockers

**PASS: T001–T004 complete.** Pinned dependencies clean-install, compatibility
configuration is in place, strict checks pass, and deterministic fixtures are ready.
Stop at this checkpoint; T005 onward remain unchecked.

**Current Phase 1 blockers: none.** The initial missing standalone CLI was resolved
with owner approval. No live server was needed or started.

**Later verification remains open:** no real browser/device session, four-viewport
touch/readability journey, oldest-supported Safari check, Lighthouse run, SC-005
capture/calibration, or long-task trace was performed. This environment supplied no
physical iPhone or owner-provided production preview for those checks. The build
target and successful starter test do not establish those release gates. Calendar
acceptance coverage and owner production content/confirmation belong to later phases.

## Phase 2 — Foundational (T005–T013)

Execution date: 2026-11-23. Scope: Phase 2 only, on `main`.

### Gate and test-first evidence

- Prerequisite script succeeded. Read-only checklist gate passed: `calendar.md`
  35/35 and `requirements.md` 16/16 checked. No checklist edits.
- Phase 1 work was present with a clean starting tree. Existing Git ignore patterns
  cover Node/build/coverage/environment files; shared VS Code configuration is
  intentional. No additional tool-specific ignore file applies to this private app.
- Selected and verified Node **v24.22.3** with nvm in each project-command shell;
  used the existing standalone Vite+ and installed pinned dependencies.
- Wrote T005–T007 before implementation. Temporary minimal validator/loader
  boundaries allowed assertions to run rather than fail on missing imports.
  Initial result: **159 expected failures, 4 passes, 3 files**. Invalid synthetic
  content demonstrably published before the plugin existed; snapshot/loading and
  validation assertions failed. The temporary implementations were replaced.
- A validator test was corrected to expect the more precise invalid trivia-item
  index. A JSON syntax fixture was adjusted to exercise a native parser error that
  supplies a numeric location; Node does not provide one for every parse failure.
  Raw parser messages are never included in publication diagnostics.

### Completed foundation

| Task | Implemented behavior and evidence                                                                                                                                                                                                                                                                                                                                                                                                   |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| T005 | **142 unit cases**: all authored fields, complete/partly empty/all-empty schedules, normalization and preserved plain text, chronological output, missing/duplicate/out-of-schedule dates, malformed shapes, conditional labels, HTTP(S)/credentials, accompanying text, artwork paths/dimensions, safe aggregated diagnostics, and all-or-nothing results.                                                                         |
| T006 | **18 isolated build cases** using the repository's actual Vite configuration: valid/empty content, missing edition, invalid JSON/schema, missing/non-image/wrong-format/directory/out-of-root artwork, original authored indices after sorting, and configuration import without validation. Direct build calls enforce the registered gate. Temporary fixtures are removed and never replace active content.                       |
| T007 | **7 loader cases**: normalized deeply frozen snapshots, one pending request, unsuccessful responses, JSON/schema/network/synchronous failures, retry, visit pinning, independent subsequent loaders, supplied base-aware URL, and no artwork fetch.                                                                                                                                                                                 |
| T008 | Pure readonly edition/door types, supported schema, slug/year/schedule rules, canonical safe dates, normalized chronological output, unknown-field rejection, and stable diagnostic categories.                                                                                                                                                                                                                                     |
| T009 | Discriminated discovery types, complete listening URLs, text combinations, preserved paragraphs/trivia ordering, optional local artwork and positive integer dimensions. No React, Node, storage, or clock dependencies.                                                                                                                                                                                                            |
| T010 | One labelled synthetic development JSON, 24 explicit doors, four supplied selection types and 20 empty dates. The production build passes it through the shared validator. Production edition/content confirmation remains T039.                                                                                                                                                                                                    |
| T011 | Build-only plugin with awaited `buildStart`, safe aggregated errors through `this.error`, realpath containment including symlinks, regular-file checks, and image format-signature checks. No listening-service requests.                                                                                                                                                                                                           |
| T012 | Same-origin GET of the Vite `?url&no-inline` asset, retryable failure, immutable visit snapshot, and Vite URL-only artwork manifest. Isolated production entries import the actual loader and manifest at relative and subdirectory bases, emit hashed JSON/images, execute generated URL wiring with a local fetch double, and confirm zero requests before load and one JSON request afterward. Mixed-case image extensions work. |
| T013 | Labelled native button/link and status primitives; pending/disabled feedback and recovery; isolated new-context links; shared typography, spacing, state, 44px target and wrapping tokens. Three DOM behavior checks cover pending/disabled activation, normal links, and plain-text status with recovery.                                                                                                                          |

### Final checks and artifact inspection

| Command/check                | Actual result                                                                                                                                                                                                  |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `vp fmt --check`             | PASS, exit 0                                                                                                                                                                                                   |
| `vp check`                   | PASS, exit 0; no warnings, lint errors, or type errors across 17 code files                                                                                                                                    |
| `vp test run`                | PASS, exit 0; **171 tests, 5 files** (167 boundary cases, 3 primitive cases, 1 existing starter smoke test)                                                                                                    |
| `vp build`                   | PASS, exit 0; active synthetic edition validated by the registered publication gate                                                                                                                            |
| CSS artifact assertions      | PASS: 44px minimum target width/height, readable wrapping and preserved paragraphs, `100vh` fallback, supports-gated `100dvh`, safe-area bottom space, WebKit appearance prefix, no absolute/fixed positioning |
| Isolated JSON/artwork builds | PASS: hashed non-inlined assets, base-aware emitted URL wiring, no image request during module initialization or edition loading; this is build/Node evidence, not browser rendering                           |

Measured all production JS/CSS using the same Python gzip level 9, `mtime=0`
method as Phase 1:

| Asset category | Files | Raw bytes | Gzip bytes | Gzip delta from Phase 1 |
| -------------- | ----: | --------: | ---------: | ----------------------: |
| JavaScript     |     1 |   220,842 |     68,249 |                       0 |
| CSS            |     1 |     8,387 |      2,699 |                    +663 |

The existing starter remains the application entry until T023. Therefore this
main build validates the edition but does not yet import/emit its JSON or artwork;
the actual foundation modules and their asset emission are exercised by the
isolated builds above. These bundle numbers are not the eventual calendar entry
size or measured mobile performance. Frozen SC-005 fixture files were not changed.

### Foundation checkpoint and remaining evidence

**PASS: T005–T013 complete.** Shared boundary suites pass, development content
builds through validation, invalid fixture builds fail, and the loader returns
only validated immutable content or content-free loading/failure states.
**Stopped before Phase 3; T014 onward remain unchecked.**

No `.specify/extensions.yml` existed at the pre- or post-implementation hook checks.
No hooks were registered for dispatch. No live server was needed or started.

Physical browser/touch acceptance is still pending: this environment has no
browser executable, browser automation integration, owner-provided preview, or
physical iPhone. The four viewport/orientation checks, 2× target, visible Safari
controls, actual target measurement, console review, intended-device and legacy
Safari acceptance, Lighthouse, and SC-005 paint timings were not performed.
CSS/DOM/build evidence does not establish those release gates. These are the
later browser/device/performance evidence tasks, not a foundation checkpoint pass.

## Phase 3 — User Story 1 (T014–T024)

Execution date: 2026-11-23. Scope: Phase 3 only, on `main`.

### Gate and test-first evidence

- Prerequisite script succeeded; both read-only checklists passed (35/35 and
  16/16). Checklist files were not modified. Foundation tasks were already complete.
- Existing Git ignores cover the private Node frontend. No additional applicable
  ignore file or dependency installation was needed.
- Selected and verified Node **v24.22.3** through nvm in each check/build shell;
  retained the installed standalone Vite+ **1.6.0** and pinned project dependencies.
- Wrote the three US1 suites first, using temporary minimal module boundaries to
  exercise behavior assertions. Initial result: **41 expected failures, 1 pass**.
  Replaced the temporary implementations with the actual feature.
- A long-text assertion initially read the preview heading before reveal completion;
  corrected it to wait for the expected discovery title.
- Added regressions before fixes: rejected pending work after clock rollback
  incorrectly offered retry; hidden required descendant content could acknowledge
  success. Observed the failures, then corrected state derivation and committed-DOM
  visibility checks. All cases pass without skips.

### Completed tasks and acceptance coverage

| Task | Implemented behavior / evidence                                                                                                                                                                                                                                                                                                                                                             |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| T014 | 11 pure date/state cases: explicit positive/negative UTC-boundary local components, full years, chronological doors, today/catch-up, all eight opened/released/content combinations, rollback precedence and spoiler-free future presentations.                                                                                                                                             |
| T015 | 17 navigation/UI cases: 24 initial labels, root/date/invalid routes, no preview selection DOM/links/images, intentional reveal, repeated and nonchronological catch-up, four selection types, full literal long text, Listen attributes/activation, empty-date retry, calendar return, browser back/forward and cold-entry return.                                                          |
| T016 | 22 reveal-boundary cases: deferred loading, duplicate suppression, failure/retry, cancellation including return to the same date, unmount, stale initial loads and edition replacement, current-visit opened-unavailable state, hidden completion/resume, pre-paint rollback, render/incomplete/hidden-content failures, Strict Mode idempotence, artwork and observable listening failure. |
| T017 | Pure local date keys and safe door presentation with opened-first precedence. No discovery details are included in calendar/preview models.                                                                                                                                                                                                                                                 |
| T018 | Native fragment/history adapter with strict date routes, fresh session authorization, captured offset/source date, orientation-aware door fallback, known cold-detail return, and same-date document-reload retry.                                                                                                                                                                          |
| T019 | Chronological labelled 24-door calendar with edition name/year, today/catch-up and opened-unavailable labels, using shared touch controls.                                                                                                                                                                                                                                                  |
| T020 | Date-only preview; complete plain-text title/creator/type, separate trivia/note sections; normal isolated new-context Listen anchor; deferred decorative dimensioned artwork and image-error fallback.                                                                                                                                                                                      |
| T021 | Visit-local session with injected boundaries, authoritative edition/date memory, synchronous duplicate suppression and generation-based cancellation. Previews and attempts do not add progress.                                                                                                                                                                                            |
| T022 | Active visible required DOM plus listening action acknowledge success from a narrow layout effect after fresh authorization. Hidden/stale/failed candidates cannot open dates; replay is idempotent. Artwork starts after successful acknowledgement. One documented narrow lint suppression permits this required bounded pre-paint state update.                                          |
| T023 | Integrated `CalendarApp` through `App`; the existing `main.tsx` StrictMode mount already supplies the entry wiring. First-load asset retry, known-date document retry, invalid return-only feedback and experience-focused failure copy are connected.                                                                                                                                      |
| T024 | Updated entry smoke test. Independent injected-date preview → reveal → full text → explicit Listen → return/revisit journey passes without storage or a live listening service.                                                                                                                                                                                                             |

The US1 coverage total is **51 tests across 4 files**, including the integrated
entry smoke test. Coverage was reviewed against the US1 contract and failure-risk
matrix above, not inferred from a line-coverage percentage. History, scroll and
visibility assertions run in jsdom with controlled browser boundaries; they do not
establish physical layout, native Safari restoration or actual external playback.

### Final checks and production artifact

| Command/check      | Result                                                                                                                                                                              |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `vp fmt --check`   | PASS, exit 0                                                                                                                                                                        |
| `vp check`         | PASS, exit 0; no warnings, lint errors or type errors across 30 code files                                                                                                          |
| `vp test run`      | PASS, exit 0; **221 tests, 8 files**, including the 51 US1/entry cases and existing foundation/build suites                                                                         |
| `vp build`         | PASS, exit 0; active edition validated and emitted as separate hashed JSON                                                                                                          |
| CSS inspection     | PASS: 44px minimum width/height, readable wrapping and preserved paragraphs, 100vh fallback, responsive two/three-column layout, intrinsic artwork sizing, WebKit appearance prefix |
| `git diff --check` | PASS; no whitespace errors; checklist and frozen performance fixtures unchanged                                                                                                     |

Measured all production JavaScript/CSS/edition JSON with Python gzip level 9 and
`mtime=0`, consistently with prior phases:

| Category     | Files | Raw bytes | Gzip bytes | Gzip delta from Phase 2 |
| ------------ | ----: | --------: | ---------: | ----------------------: |
| JavaScript   |     1 |   238,370 |     74,002 |                  +5,753 |
| CSS          |     1 |     7,198 |      2,319 |                    −380 |
| Edition JSON |     1 |     2,471 |        537 |                    +537 |

All-production-JavaScript upper bound: **72.27 KiB gzip**, below 250 KiB.
No discovery artwork is authored in the active synthetic edition; artwork behavior
uses synthetic injected URLs and the foundation's asset-pipeline tests. The old
starter's removed utility usage accounts for the CSS reduction. These are artifact
sizes, not mobile paint or interaction-time measurements.

### Phase 3 checkpoint and unavailable device evidence

**PASS: T014–T024 complete for the independent deterministic US1 checkpoint.**
Stopped before T025. Automatic schedule/lifecycle refresh and cross-visit saved
progress remain the later user stories. The visibility listener here serves only
the successful-readable-view boundary.

No `.specify/extensions.yml` exists at the pre- or post-execution hook checks;
there are no hooks to dispatch. No server was started or restarted.

No browser executable, browser integration or physical iPhone was available.
The real production-browser journey, four SE viewports/orientations including
375 × 667 at 2×, measured touch targets, visible Safari controls, browser-console
review, intended-iPhone and oldest-supported Safari checks remain **unverified**.
Lighthouse, long-task traces and SC-005 measurements also remain uncollected.
The deterministic checkpoint is not full-feature or release acceptance; those
device/performance gates remain open for the later evidence tasks.

## Phase 4 — User Story 2 (T025–T030)

Execution date: 2026-11-23. Scope: Phase 4 only, on `main`.

### Gates and test-first execution

- The prerequisite script succeeded with the existing feature directory and tasks.
  Read-only checklists passed: `calendar.md` 35/35 and `requirements.md` 16/16.
- The working tree was initially clean; T001–T024 were already complete. Existing
  Git ignores cover the private Node frontend; tracked VS Code configuration was
  retained. No other setup-specific ignore file was applicable.
- Selected and verified Node **v24.22.3** with nvm in every project-command shell.
  Used the installed pinned Vite+ toolchain and existing dependencies.
- Added schedule/UI and lifecycle behavior tests before implementation. A temporary
  minimal schedule return allowed behavior assertions to run: **30 expected failures,
  35 passes across 3 files**. Replaced the temporary return with the derived model.
- The initial integrated US1/US2/entry checkpoint passed **88 tests across 5 files**.
  Added first/final/post-season midnight transitions and initially-hidden adapter
  cleanup coverage. Four lint warnings from timer callbacks returning the timer
  utility were resolved by making those callbacks return void.

### Completed tasks and acceptance coverage

| Task | Implemented behavior / evidence                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| T025 | 12 new domain tests and 9 new UI tests: November 30; December 1/10/23/24/25; January and December in later years; first/next/no-next opening; local midnight; null content; known opened-date counts independent of release/content; ended versus fully opened. SC-007 wording is asserted after December 1/10/23 reveals, on return, and with empty content. Post-season journeys reveal dates in arbitrary order and revisit without expiry.                                       |
| T026 | 20 lifecycle tests with injected clocks, fake timers and Strict Mode: visible midnight within 30 seconds; hidden suspension; immediate visibility/focus/persisted-pageshow refresh; history restoration; local-component time-zone correction; pending-reveal preservation; rollback cancellation; pre-paint authorization; hidden completion/resume; retained readable DOM/image-failure state; initially-hidden subscription and complete cleanup.                                 |
| T027 | Pure `CalendarSchedule` derivation in `src/domain/calendar.ts`, using the fixed edition's complete dates and known opened membership. Neither observing a released date nor an ended schedule adds progress.                                                                                                                                                                                                                                                                         |
| T028 | Injectable `src/browser/clock.ts`: fresh local-date reads, one 30-second visible poll, immediate lifecycle refresh, hidden-page suspension and listener/timer cleanup. Shared visibility helpers support the readable commit boundary.                                                                                                                                                                                                                                               |
| T029 | `src/components/ScheduleMessage.tsx`: first/next opening at midnight, final December 24 wording, ended-season catch-up/revisits, unrestricted earlier releases, and continued availability of supplied discoveries. Shared text/spacing styles retain ordinary wrapping and document flow.                                                                                                                                                                                           |
| T030 | Integrated schedule snapshots and clock refresh in the app/session/readable boundary. The calendar renders its schedule before the doors; detail states retain visible schedule information. Eligible pending reveals keep their intention; rollback invalidates their generation. Successfully opened readable components are preserved across polling/resume/rollback, including failed-image state. Fresh pre-paint authorization and idempotent acknowledgement remain required. |

Coverage adds **41 tests** to the prior 221. The combined calendar-domain,
calendar-UI, lifecycle, reveal-boundary and entry-smoke coverage now comprises
**92 tests across 5 files**. The full suite also includes the foundation and
publication-validation tests. Acceptance coverage was reviewed against US2.1–6,
FR-005–007/011 and SC-007, not inferred from a line-coverage percentage.

Lifecycle checks are deterministic jsdom simulations. History-event simulation is
supplemented by the existing real-jsdom back/forward test. Synchronous layout-effect
checks verify stale candidates are rejected before returning control; they are not
physical Safari paint measurements. No test contacts a listening service or uses
persistent progress.

### Final checks and artifact impact

| Command/check      | Result                                                                 |
| ------------------ | ---------------------------------------------------------------------- |
| `vp fmt --check`   | PASS, exit 0                                                           |
| `vp check`         | PASS, exit 0; formatting, lint and strict types; no remaining warnings |
| `vp test run`      | PASS, exit 0; **262 tests, 9 files**, no skipped failures              |
| `vp build`         | PASS, exit 0; validated active edition emitted as separate hashed JSON |
| `git diff --check` | PASS; no whitespace errors                                             |

All-production artifact measurements use Python gzip level 9 with `mtime=0`,
consistent with the Phase 3 baseline measured again before building:

| Category     | Files | Raw bytes | Gzip bytes | Gzip delta from Phase 3 |
| ------------ | ----: | --------: | ---------: | ----------------------: |
| JavaScript   |     1 |   240,454 |     74,668 |                    +666 |
| CSS          |     1 |     7,423 |      2,384 |                     +65 |
| Edition JSON |     1 |     2,471 |        537 |                       0 |

All-production JavaScript is **72.92 KiB gzip**, below the 250 KiB entry budget.
These are artifact sizes rather than mobile performance results.

### Phase 4 checkpoint and remaining evidence gates

**PASS: T025–T030 complete for the independent deterministic US2 checkpoint.**
All six task checkboxes are checked; execution stops before T031.

No `.specify/extensions.yml` exists at the pre/post hook checks, so no extension
hooks are registered. Checklist markers were retained read-only.

No browser executable, browser automation dependency/integration or physical
iPhone was available in this environment. The rendered-browser SC-007 inspection,
four SE viewport/orientation checks (including 375 × 667 at 2×), touch targets,
visible Safari controls, native resume/history behavior, browser-console review,
intended-iPhone and oldest-supported Safari checks remain **unverified**. The
existing later device/performance gates also still require Lighthouse, long-task
traces and SC-005 measurement evidence. No development/preview server was started
or restarted. This checkpoint establishes Phase 4 behavior under controlled tests;
it is not full-feature release acceptance.

## Phase 5 — User Story 3 (T031–T038)

Execution date: 2026-11-23. Scope: Phase 5 only, on `main`.

### Gates and test-first execution

- The prerequisite script succeeded. Read-only checklists passed: `calendar.md`
  35/35 and `requirements.md` 16/16. The working tree was initially clean and
  T001–T030 were already complete.
- Verified the existing Git ignores for the private Node frontend. Existing
  tracked editor configuration was retained; no other setup-specific ignore file
  was applicable. Used the installed pinned dependencies, with Node **v24.22.3**
  selected and verified through nvm in every project-command shell.
- Wrote the four requested behavior suites before implementation. Temporary
  no-op domain/adapter interfaces let the actual assertions run: **25 expected
  failures, 37 passes across 4 files**. Failures demonstrated missing salvage,
  merging, serialization, writes, restoration and current-content continuity.
  The temporary interfaces were replaced with the implementation.
- Sequential checkpoints passed: **22 domain tests** (T035), **13 adapter tests**
  (T036), then **20 persistence journey tests** (T037). Added two integration cases
  for write-time observed progress and visit-pinned content; the combined story
  regression checkpoint passed **132 tests across 7 files**.

### Completed tasks and acceptance coverage

| Task | Implemented behavior / evidence                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| T031 | 22 tests in `tests/unit/progress.test.ts`: envelope type/version/edition rejection, forward-tolerant fields, per-element salvage, exact known-date membership, duplicate removal, empty/future retention, nonmutating union and canonical sorted serialization. Changed content and ignored expiry/build metadata cannot invalidate history.                                                                                                                                                                                          |
| T032 | 13 tests in `tests/integration/progress-store.test.ts`: exact edition key, missing or malformed data, getter/read/write exceptions, unavailable storage object, no initialization rewrite, merge-before-write, other-edition isolation, idempotent writes, memory-before-storage ordering and preservation through later failures.                                                                                                                                                                                                    |
| T033 | 21 tests in `tests/integration/persistence.test.tsx`: nonchronological catch-up during/after the season and in later years; repeated remounts and rollback; partial salvage; cleared/invalid/inaccessible records; complete visible-view-only saving in Strict Mode; rejected/cancelled/stale/unmounted/incomplete/failed-render guards; optional-image failure; write-time reconciliation. Failure journeys assert usable reading/listening, zero saving-related UI messages and no console warnings/errors from storage exceptions. |
| T034 | 8 tests in `tests/integration/maintenance.test.tsx`: successive add/edit/delete/still-empty/restore snapshots; current text; retained opened-unavailable markings; unchanged other-door history; rollback/post-season visits; unopened future populated/empty guards; same-date document-retry remounts; intentional first reveal; new-edition separation; same-visit memory continuity through failure; visit-pinned content until a new document loads.                                                                             |
| T035 | `src/domain/progress.ts` validates compatible envelopes, salvages individual known dates, unions valid sets and serializes only schema version, edition identity and sorted date identities. No React, browser, wall clock or content-revision dependency.                                                                                                                                                                                                                                                                            |
| T036 | `src/browser/progress-store.ts` owns a monotonic in-memory set, obtains storage within its exception boundary, restores silently without writing, and saves only after adding a successful date to memory. It merges valid observed data before each new-opening write; read and write failures cannot erase history.                                                                                                                                                                                                                 |
| T037 | `src/app/useCalendarSession.ts` restores after edition validation and before initial door/schedule derivation. Its existing active/visible/idempotent readable-view acknowledgement owns persistence. Same-edition memory survives session/snapshot replacement and different editions remain separate.                                                                                                                                                                                                                               |
| T038 | `src/app/CalendarApp.tsx` forwards the injectable storage boundary. Existing opened-first rendering and same-date retry now consume restored progress: current supplied content is direct-readable, empty doors retain markings, and unopened dates still obey release/intention rules. Earlier US1/US2 suites inject memory-only storage to retain their independent test scope.                                                                                                                                                     |

Coverage adds **64 tests** to the prior 262. Reviewed against US3.1–7,
FR-010–013/015, maintenance 5–6 and the reveal-progress contract rather than
inferring acceptance from a line-coverage percentage. Tests use only synthetic
content, controlled clocks and isolated storage doubles.

### Final checks and artifact impact

| Command/check      | Result                                                              |
| ------------------ | ------------------------------------------------------------------- |
| `vp fmt --check`   | PASS, exit 0                                                        |
| `vp check`         | PASS, exit 0; formatting, lint and strict types; no warnings/errors |
| `vp test run`      | PASS, exit 0; **326 tests, 13 files**, no skipped failures          |
| `vp build`         | PASS, exit 0; validated content emitted as separate hashed JSON     |
| `git diff --check` | PASS; no whitespace errors                                          |

One full-suite attempt concurrent with build/check hit the default five-second
timeout in a multi-visit persistence journey (325 passed, 1 timed out). Rerunning
the complete suite on its own passed all 326 tests without changing the test or
its timeout. The build also emitted an informational plugin-timing diagnostic;
this is build-time output, not a browser-console result.

All-production artifact measurements use Python gzip level 9 with `mtime=0`,
consistent with the Phase 4 artifact measured before building:

| Category     | Files | Raw bytes | Gzip bytes | Gzip delta from Phase 4 |
| ------------ | ----: | --------: | ---------: | ----------------------: |
| JavaScript   |     1 |   241,440 |     74,992 |                    +324 |
| CSS          |     1 |     7,423 |      2,384 |                       0 |
| Edition JSON |     1 |     2,471 |        537 |                       0 |

All-production JavaScript is **73.23 KiB gzip**, below the 250 KiB entry budget.
No runtime dependency was added. These artifact sizes do not establish mobile
performance or physical Safari timing.

### Phase 5 checkpoint and remaining evidence gates

**PASS: T031–T038 complete for the deterministic US3 checkpoint.** All eight task
checkboxes are checked; execution stops before T039.

No `.specify/extensions.yml` exists at the pre/post hook checks, so no extension
hooks are registered. Checklist markers were retained read-only.

Persistence and deployment continuity here are deterministic jsdom/adapter
evidence using remounts and successive validated snapshots. Real tab/browser
closure, deployed-artifact replacement at root/subdirectory URLs, intended-iPhone
and Safari 15.8+ behavior remain **unverified Phase 6 release gates**. No live
deployment or device result is inferred from these tests. The existing touch,
viewport, Safari-controls, browser-console, Lighthouse, long-task and SC-005
physical-device evidence remains outstanding. This checkpoint is not a
full-feature release acceptance claim.

## Phase 6 — Owner decisions, documentation and automated gates (T039–T041)

Execution date: 2026-11-23. Scope: T039–T041 on `main`, with the owner's explicit
direction to record T039 blocked and continue independent documentation/checks.
Production-browser, device, and performance verification (T042–T045) remains pending.

### Prerequisites and owner decisions

- Prerequisite script passed. Read-only checklist gate: `calendar.md` 35/35 and
  `requirements.md` 16/16 checked. All T001–T038 tasks were already checked.
- Owner selected the edition identity locally in `src/content/edition.json`.
  Local comparison with the starting revision found only `id` and `name` changed;
  the year and all door data were unchanged. The agent preserved those owner edits.
  Identity values, personal prose, and destination URLs are not copied here.
- Current structural inventory: 24 dated doors, 4 synthetic supplied discoveries,
  20 null discoveries. These are retained development examples, not publication
  approval or confirmation that those dates should intentionally remain empty.
- **T039 blocker — door data model refinement:** the owner explicitly wants to
  refine the door model before supplying content. Resolve the requirements through
  `/speckit.clarify` for an in-scope clarification or `/speckit.specify` for changed
  requirements, then reconcile plan/data model/contracts/tasks and implementation.
  The current approved schema remains the basis of this automated checkpoint.
- **T039 blocker — curated content not ready:** the owner has not supplied final
  discoveries/artwork or approved the production empty-date schedule. Each new or
  changed listening destination still needs owner confirmation of musical identity.
  No listening destinations were followed or represented as owner-confirmed here.
- **Publication readiness: BLOCKED. T039 remains unchecked.** A structurally valid
  build does not resolve either owner blocker or replace content/link approval.

### T040 — Operational documentation

Updated `readme.md` and `quickstart.md` for the implemented source boundaries,
exact per-shell Node selection/verification, clean npm-lockfile installation,
all four Vite+ gates, content diagnostics and owner workflow, stable edition/date
identity, build-pinned snapshots, same-date document retry, and progress continuity.
Documented the existing GitHub Actions artifact/manual Ansible procedure,
whole-artifact publication, relative-base/subdirectory checks, Safari 15.8+ scope,
and the actual outstanding owner/browser/device/performance/acceptance gates.
Historical design and handoff documents are not current runtime-status evidence.

Setup inspection found adequate existing Git ignores, intentionally shared tracked
VS Code configuration, no Docker/separate ESLint/Prettier/Terraform/Helm setup,
and a private npm package. No additional ignore file was needed.

Documentation validation passed: 51 repository-local links/anchors resolved across
the four edited Markdown files. The two external homelab links are explicitly
documented as requiring the owner's adjacent checkout; they were not verified in
this environment. Reviewed current source/configuration, CI command/artifact
metadata, content/retry semantics, exact Node guidance, and constitution alignment.
No behavior changed, so no new implementation-mirroring tests were added.

### T041 — Automated gate results

Selected and verified Node **v24.22.3** with nvm in each command shell. Project
Vite+ remains **1.6.0**. Clean `vp pm ci` passed (exit 0; 192 packages added;
0 reported vulnerabilities). Ran the four required gates sequentially:

| Command/check                                | Actual outcome                                                    |
| -------------------------------------------- | ----------------------------------------------------------------- |
| `vp fmt --check`                             | PASS, exit 0; 86 files checked                                    |
| `vp check`                                   | PASS, exit 0; format, type-aware lint, strict types               |
| `vp test run`                                | PASS, exit 0; **326 tests across 13 files**, all passed           |
| `vp build`                                   | PASS, exit 0; current edition and artwork publication gate passed |
| Artifact/CSS/effective TypeScript inspection | PASS; assertions described below                                  |
| `git diff --check`                           | PASS, exit 0                                                      |

The initial format check identified drift in the owner's edited edition JSON.
Applied the existing formatter only and compared parsed data before/after: **all
owner values preserved**. A subsequent format check identified task-checkbox casing
after marking T040; normalized it with the project formatter. Final gates passed
without changes to runtime behavior, validation rules, or tests.

`tests/integration/build-content.test.ts` ran within the passing full suite. Its
isolated synthetic builds confirm complete/partly empty/all-empty schedules pass;
malformed JSON, missing/duplicate dates, invalid destinations, unreadable content,
and invalid/missing/out-of-root artwork reject publication with safe diagnostics.
Direct builds cannot bypass the validator. Configuration import alone does not
validate content. Relative-base and subdirectory asset wiring is tested through
emitted code with a Node fetch double; this remains automated artifact evidence,
not T042 production-browser verification. The actual owner source was not used for
destructive test variants, and no listening service was contacted.

Local inspection of the successful production output confirmed:

- Exactly one separately emitted hashed edition JSON; decoded output matches the
  active source. JavaScript references the emitted asset and contains none of the
  inspected authored identity/title/creator/link/note/trivia values. No content or
  asset hash is copied into this record.
- All **16** class selectors declared in the shared calendar stylesheet are present
  in generated CSS, with no missing selectors. Generated Tailwind utilities include
  `block`, `hidden`, `relative`, and `visible`; WebKit text-size/appearance prefixes,
  `100vh` fallback, supports-guarded `100dvh`, the 44px target token, and plain-text
  wrapping declarations are present. This is output inspection, not a computed
  layout or Safari rendering result.
- The effective TypeScript project has strict mode enabled and no config parse
  errors. All **22 app files** (including the colocated smoke test), **14 files
  under tests** (including fixtures), **1 tooling file**, and **2 config files**
  are included. Vite+ type-aware lint and type checking are enabled.

### Checkpoint status and remaining gates

**T040 and T041 complete; T039 blocked.** Owner identity selection is recorded;
the separate door-model refinement and curated-content blockers remain open,
including production empty-date approval and confirmation of new/changed listening
destinations. These automated results apply to the currently implemented schema
and retained sample door data; repeat affected gates after model/content changes.

T042–T045 remain unchecked. No production-browser journey, actual tab/browser
closure, root/subdirectory live deployment, touch/viewport/device/Safari run,
console review, first-use timing, Lighthouse/long-task/SC-005 measurement, or final
acceptance matrix was performed in this checkpoint. The guide retains their
procedures and required evidence. **This build is not release-ready.**

Pre/post execution checks found no `.specify/extensions.yml`; no extension hooks
were registered. Checklist files and their markers were retained read-only.
