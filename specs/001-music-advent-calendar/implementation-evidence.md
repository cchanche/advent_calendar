# Implementation Evidence: Daily Music Advent Calendar

**Final closure — 2026-11-30:** T039 is complete by owner approval/adoption of current
content. T042/T043 close with reused evidence plus permanent waiver of remaining
phone/first-use observations, not technical passes of missing checks. Existing Spec Kit
acceptance is closed; [final disposition](../acceptance-closure.md) supersedes the earlier
blockers below. Do not request phone evidence. Historical results stay unchanged.

## Current inherited-gate reconciliation — 2026-11-30

Feature 002 T054/T055 now provide the [current publication decision and release matrix](../002-physical-record-opening/implementation-evidence.md#t054t055-reconciliation-checkpoint--2026-11-30).
The owner explicitly answers **“All approved”** for current curated content, every
intentional empty date and every new/changed listening destination followed and confirmed.
Approval applies to unchanged content at `3db81fb`: supplied 2026-12-01 and 2026-12-03–05;
empty 2026-12-02 and 2026-12-06–24. Current content is adopted without a content edit;
the earlier unapproved-example/content-not-ready status below is historical. Identity
and data-model acceptance remain. New content/destination changes need applicable approval.

T039's historical unchecked checkbox is retained: its sample-replacement prescription
is reconciled by owner adoption, not an invented replacement. Its approval dependency
is resolved; release evidence is not. T042/T043 remain incomplete for the current phone
release requirements. Newer synthetic root/subdirectory/maintenance/closure and T050
owner-phone evidence are attributed in the linked matrix, not rerun here. The owner
separately directed **“unblock this without observation, and just continue”** for the
specific SC-001 normal-mode in-season unassisted first-use observation: that evidence
gate is waived, not passed. Missing phone identification, measurements/zoom, console,
normal-mode date/restoration and external Listen return remain release blockers.
T044 is retired, T045 remains completed historical matrix work; no release eligibility
or deployment authority follows. Earlier results/failures and task states below retain
their checkpoint attribution.

**Scope amendment — 2026-11-27:** The results below are preserved historical evidence,
not rerun or reclassified as passing. [Current acceptance scope](../acceptance-scope.md)
retires formal performance/timed first-use gates (T044) and replaces old-device checks
with confirmed A2275/iOS 27.2.1 bundled Safari, both orientations at 2× and actual
visible-controls viewports. Old benchmark/oldest-Safari blockers below no longer govern;
remaining functional/device/publication outcomes are still required under the amended spec.

**Historical owner decision — 2026-11-23**: After the checkpoints below, the owner accepted the existing edition data model and withdrew the discovery-type/content refinement request; see [the clarification](spec.md#session-2026-11-23). Earlier model-refinement blockers in this historical evidence are resolved. The owner subsequently reconfirmed that curated production content is not ready, so T039 remained deferred and incomplete pending that content, intentional empty-date approval, listening-destination confirmation, and publication-readiness evidence. The 2026-11-30 approval above supersedes those content-approval blockers only.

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

## Phase 6 — Release verification (T042–T045)

Execution date: 2026-11-23. Working trunk: `main`. Production code revision:
`a6d1ef248c6c5314cf605f17546e814654852ae2`. The owner's new request authorizes
independent T042–T045 verification beyond the previous T039–T041 stopping point.
The current approved model is the validation subject; T039's model/content and
publication-approval blockers remain. **Release readiness: BLOCKED.**

### E60 — Prerequisites and fresh automated results

- Prerequisite script succeeded; absolute feature directory resolved and required
  design/contract documents reviewed. Read-only checklist gate: `calendar.md`
  35/35 and `requirements.md` 16/16 checked. No checklist markers changed.
- Existing Git ignores cover Node output, logs, environment and generated files.
  Shared VS Code files are intentional; private package, no Docker/separate
  ESLint/Prettier/Terraform/Helm setup. No new ignore files are necessary.
- Agent environment: Linux; no connected browser tools, standard browser binary,
  installed browser automation package, Lighthouse or Safari driver discovered.
  The owner operates Chrome; the agent does not have access to that browser tab.
- Owner reports an available **iPhone 13 running iOS 27.2**. This is availability
  metadata, not an executed device check. Intended SE generation, SE availability,
  oldest-supported Safari and physical A9 capture equipment remain unconfirmed.
- Selected and verified Node **v24.22.3** through nvm in command shells. Existing
  pinned dependencies used; no new packages or browser infrastructure installed.

| Command          | Actual agent-executed outcome                            |
| ---------------- | -------------------------------------------------------- |
| `vp fmt --check` | PASS, exit 0; 88 files, 0.76 s before evidence edits     |
| `vp check`       | PASS, exit 0; 88 files, format/lint/strict types, 1.90 s |
| `vp test run`    | PASS, exit 0; **326/326 tests, 13/13 files**, 6.95 s     |
| `vp build`       | PASS, exit 0; current source publication build, 1.13 s   |

The suite includes the real Vite publication boundary and invalid/empty fixture
builds. jsdom lifecycle/remount tests and emitted asset checks executed with a Node
fetch double remain deterministic evidence, not browser closure, touch or paint
measurements. No application behavior or dependency changed in this checkpoint.

### E61 — Isolated production artifacts

Prepared seven successful full-app builds through the same `vp build` pipeline
and checked code revision. The isolated source copies application/config/tooling
and public assets, uses the existing pinned dependencies, and substitutes only
synthetic edition/artwork. The owner's active content remains in its normal source.

Local handoff directory: `/tmp/opencode/phase6-validation-b3j8t_6_/`.
`manifest.json` records per-file raw/gzip sizes, SHA-256 values, fixture identities
and artifact digests. `artifacts/` retains canonical copies; `site/` is the mutable
rehearsal copy, initially complete at `/` and `/calendar-test/`. These are local
temporary assets, not committed release artifacts or an actual deployment claim.

Artifact digest algorithm: SHA-256 over UTF-8 lines sorted by relative POSIX file
path, each `file_sha256`, two spaces, relative path, LF. All files in each artifact
are included. Digests below refer only to synthetic artifacts.

| Variant     | Purpose                                                                 | Artifact SHA-256                                                   |
| ----------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `complete`  | 24 populated doors; long/unbroken/literal text on 5/10, artwork on 2/10 | `840017d4cac0eb828592bdb6d721c3aa0dc1a09084f2dc6dcb976ee62e720e39` |
| `beforeAdd` | Day 7 empty                                                             | `d7ad6efd340ead57ff888708371be98ed8fb4e06c11520059fe39211017eb6ff` |
| `added`     | Day 7 supplied                                                          | `1218a836a04fff8a26c5455f4b43761f6e56187e7aa2f84cb3df55f09e197f04` |
| `edited`    | Day 7 edited, same identity                                             | `f43ca1fcaa96f6842f7603648d1a55310573c6af9be68e4433eab6df7e3db3d2` |
| `deleted`   | Day 7 removed, door retained                                            | `d7ad6efd340ead57ff888708371be98ed8fb4e06c11520059fe39211017eb6ff` |
| `restored`  | Day 7 restored, same identity                                           | `17a1e33f085b72bac9327d3c5fcefe03e9d5b32f6cc99f965917fad443268f22` |
| `sc005-v1`  | Frozen physical performance fixture                                     | `431018c3bcbb925e7c02dd00af217e453435b67192a5382605341096743a69ea` |

Before building, verified both frozen fixture digests against the
[fixture record](../../tests/fixtures/performance/README.md). The SC-005 emitted
JSON remains 55,110 bytes / SHA-256
`8d375c618a99616fa507445c6a03a106ca152d65d2acb3d2014b7c7c24682885`;
PNG remains 442,610 bytes / SHA-256
`a0b64af0d34e54b6e24f5480fd185082b7608f6f13d3f2d082af090eea2f7325`.
This prepares an immutable candidate, not a measured SC-005 batch.

Also prepared isolated `missing-json` and `failed-image` response-failure variants
by removing the corresponding emitted asset from a copy of the successful complete
artifact. They are intentional broken-serving scenarios, not publication passes.

### E62 — Production-browser observations (owner operated)

Environment supplied by owner: **Windows 11, Chrome 157.0.8103.79**. The owner
started local production preview using the prepared `site/` at port 4173 and
confirmed both root and `/calendar-test/` load. OS time zone and build number were
requested but not supplied. This is a local production-artifact rehearsal, not
verification of the existing HTTPS deployment, transport or cache headers.

The owner selected the browser-only advancing local-date shim in
[the run sheet](release-checks.md#optional-desktop-browser-only-date-control),
starting at December 10, 2026 noon. The shim is test-console-only, disappears on
document reload/closure and does not alter the production code or OS clock. Its
clock/focus observations are controlled browser simulation. Real tab/reload actions
below are distinguished from jsdom remounts and from unexecuted Safari closure.

The evidence source is the owner's responses in this execution session; no browser
automation, screenshot, network export or trace was available to the agent. The
owner selected “All listed checks passed” for the expressly enumerated steps at
both URLs. This supports those observations only, without inferred timings or
unrequested scenarios.

| Check                           | Root       | Subdirectory | Observed evidence and limit                                                                                                        |
| ------------------------------- | ---------- | ------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| Initial load / Console          | Owner PASS | Owner PASS   | Both load; owner explicitly reports no console warnings/errors                                                                     |
| B01 reveal/listen/return        | Owner PASS | Owner PASS   | Day 10 date-only preview, intentional reveal, complete text, explicit new-tab Listen retaining original page, return               |
| B02 catch-up and repeated visit | Owner PASS | Owner PASS   | Days 3, 8, 1; revisit 10 without repeat reveal; day 11 locked                                                                      |
| B10 / SC-007 rendered copy      | Owner PASS | Owner PASS   | After reveal/return: December 11 at midnight, unlimited any-order catch-up, continued availability after December 24               |
| B04 reload                      | Owner PASS | Owner PASS   | Actual reload; opened entries remain readable after the shim is removed and real date is pre-season                                |
| B04 tab close/reopen            | Owner PASS | Owner PASS   | Actual tab closure/reopen reported; retained entries readable; Chrome only                                                         |
| B04 browser quit/reopen         | NOT RUN    | NOT RUN      | Tab closure does not establish browser closure                                                                                     |
| Remaining B03/B05–B09/B11       | NOT RUN    | NOT RUN      | Midnight/resume, full rollback/closure, deployment maintenance, post-season, failure/retry and network observations still required |

Root and subdirectory share origin-scoped progress. No independent fresh-progress
reset for each path was reported, so these passes do not establish two separate
cold first-use runs. SC-001 intended-visitor timing was not collected. Day-11
locking does not establish every invalid/deep-link failure branch.

### E63 — Touch and device evidence

**T043 remains incomplete.** No measured viewport/target, rotation, visible Safari
controls, physical touch, intended-visitor timing or oldest-Safari result has been
provided. The owner's available iPhone 13/iOS 27.2 does not satisfy the specified
intended-SE or physical first-generation-SE performance profiles. Its exact
Safari/WebKit and actual viewport have not been observed. Required V01–V04 and
D01–D03 cases are enumerated in [the run sheet](release-checks.md#touch-and-physical-safari--t043).

SC-007 has deterministic UI assertions and the separate owner-operated developer
inspection in E62. No visitor survey, interview, rating or coaching was used.

### E64 — Performance evidence and limits

Measured after the fresh production build, using Python `gzip.compress` level 9,
`mtime=0`, summing each production JS file once. There is one JS file in each
artifact; all-JS total is a conservative upper bound on unique eager entry JS, as
per quickstart section 6. These are compressed file sizes, not measured HTTP
transfer sizes or browser request traces. Comparison is to T001's pre-migration
baseline **68,228 bytes gzip**.

| Artifact / category                                           | Files | Raw bytes | Gzip bytes |
| ------------------------------------------------------------- | ----: | --------: | ---------: |
| Current owner build / JavaScript                              |     1 |   241,440 |     74,991 |
| Current owner build / CSS                                     |     1 |     7,423 |      2,384 |
| Current owner build / edition JSON                            |     1 |     2,445 |        524 |
| Current owner build / discovery artwork                       |     0 |         0 |          0 |
| Complete synthetic / JavaScript                               |     1 |   241,521 |     75,026 |
| Complete synthetic / CSS                                      |     1 |     7,423 |      2,384 |
| Complete synthetic / edition JSON                             |     1 |    34,533 |      1,250 |
| Complete synthetic / discovery SVG                            |     1 |       253 |        164 |
| SC-005 synthetic / JavaScript                                 |     1 |   241,521 |     75,029 |
| SC-005 synthetic / CSS                                        |     1 |     7,423 |      2,384 |
| SC-005 synthetic / edition JSON                               |     1 |    55,110 |      1,303 |
| SC-005 synthetic / discovery PNG                              |     1 |   442,610 |    438,159 |
| Public icons (each artifact, separate from discovery artwork) |     3 |    27,199 |     23,812 |

**JavaScript sub-gate PASS:** current build **73.23 KiB**, +6,763 bytes gzip
(+9.91%) from T001; representative synthetic candidates also below **256,000 bytes**.
Current-build budget headroom: 181,009 bytes. No runtime dependency was added.
Artwork request deferral in a real browser still requires B11 network evidence.

#### E65 — Received Lighthouse report: one run, partial evidence

The owner supplied one Lighthouse JSON report and subsequently confirmed **“one
run only.”** Parsed it locally and retained an
[allowlisted numeric/settings extract](evidence/lighthouse-l01-summary.json).
Screenshots, full URLs and page contents are not copied into shared evidence.
Network metadata matches six assets from the complete synthetic artifact, including
its sole script. The raw report was supplied in this session; a durable owner-local
export filename was not provided. The extract preserves the useful measured fields.

| Run    | Timestamp (UTC)          | Lighthouse |    LCP ms | CLS | TBT ms |
| ------ | ------------------------ | ---------- | --------: | --: | -----: |
| L01    | 2026-11-23T13:56:37.449Z | 13.5.0     | 1,662.264 |   0 |      0 |
| L02    | NOT RUN                  | —          |         — |   — |      — |
| L03    | NOT RUN                  | —          |         — |   — |      — |
| Median | **NOT AVAILABLE**        | —          |         — |   — |      — |

Navigation/mobile/simulated throttling; CPU slowdown 4×, simulated RTT 150 ms,
throughput 1,638.4 Kbit/s; detailed settings retained in the extract. Storage reset
is enabled (`disableStorageReset: false`); no run warnings/runtime error. Screen
emulation is **disabled** in the report, despite configured 412 × 823 / 1.75×
dimensions and a mobile user agent. Those configured values do not establish the
actual viewport. Independent cold-cache/site-data resets and actual mobile viewport
remain unconfirmed. Do not count L01 into an accepted batch until its conditions
are established; otherwise retain it as exploratory and collect three consistently
configured new cold runs. Its individual metrics are within the numerical budgets.

The report's load long-task audit lists **134 ms** (start 604.088 ms,
unattributable) and **126 ms** (start 738.088 ms, document attribution). These are
reported audit values, not manually inspected trace intervals. Zero lab TBT does
not imply zero >50 ms tasks. Without load/interaction traces or a comparable
baseline, introduced-regression attribution and mitigation cannot be determined.
Inspect load, reveal, return and date refresh, attribute relevant >50 ms tasks,
mitigate measured regressions, and retain before/after evidence. No unsupported
optimization was made from this audit alone.

The owner did not supply browser-quit, midnight elapsed, resume/history or time-zone
observations after clarification; “Results ready” was not treated as a result.
Those E62 cases remain NOT RUN/UNVERIFIED. The earlier explicit four-step Chrome
journey confirmation remains evidence for its stated scope.

**Unmeasured gates:** valid three-cold-run mobile Lighthouse medians; production
load/reveal/return/date-refresh traces and >50 ms task attribution; the physical
SC-005 C01–C03/R01–R20 batch. No INP, calibration, reset verification or painted
endpoints are inferred. T044 remains incomplete despite its passing JS sub-gate.

### E66 — Acceptance-to-evidence matrix (T045)

Evidence labels: **D** = deterministic suite passed in [E60](#e60--prerequisites-and-fresh-automated-results);
**B** = owner-operated Chrome observations in [E62](#e62--production-browser-observations-owner-operated);
**A** = artifact measurements in [E61](#e61--isolated-production-artifacts) /
[E64](#e64--performance-evidence-and-limits); **L** = single Lighthouse report in
[E65](#e65--received-lighthouse-report-one-run-partial-evidence). A passing subset
does not imply the row's remaining release acceptance passed. Physical-device
gaps are detailed in [E63](#e63--touch-and-device-evidence); scenario IDs B/V/D
refer to [the run sheet](release-checks.md).

#### Story and maintenance scenarios

| Acceptance                             | Actual evidence                                                                                                                             | Status / missing release evidence                                                                                 |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| US1.1 initial states/no spoilers       | D: [calendar](../../tests/integration/calendar.test.tsx), [domain calendar](../../tests/unit/calendar.test.ts); B: B01/B02                  | Partial; physical Safari, empty/retained-state browser variants and complete deep-link checks pending             |
| US1.2 intentional complete reveal      | D: [reveal](../../tests/integration/reveal.test.tsx); B: B01                                                                                | Chrome journey passed; intended Safari pending                                                                    |
| US1.3 explicit listening               | D: [controls](../../tests/integration/foundation-controls.test.tsx), calendar; B: B01                                                       | Synthetic new-tab action passed; T039 actual destination approval and Safari pending                              |
| US1.4 repeat and any-order catch-up    | D: calendar; B: B02                                                                                                                         | Chrome sequence passed; intended Safari pending                                                                   |
| US1.5 future navigation guards         | D: calendar, reveal, domain calendar; B: day 11 locked                                                                                      | Partial; all browser route/rollback variants pending                                                              |
| US1.6 long-text touch/scroll return    | D: calendar text and mocked scroll assertions; B: long day-10 journey                                                                       | Physical touch, computed layout/target sizes, rotation and Safari controls pending; mocks are not layout evidence |
| US1.7 nontechnical feedback            | D: calendar, reveal, [persistence](../../tests/integration/persistence.test.tsx); B: ordinary journey                                       | Browser failure/retry states and physical Safari pending                                                          |
| US2.1 before-season retained/locked    | D: calendar, [lifecycle](../../tests/integration/lifecycle.test.tsx), persistence; B: initial load and retained entries on real-date reload | Partial; empty retained variant/complete before-season browser inspection pending                                 |
| US2.2 next date and earlier catch-up   | D: domain calendar and SC-007 UI cases; B: B02/B10                                                                                          | Rendered Chrome copy passed; Safari pending                                                                       |
| US2.3 visible midnight ≤60 s           | D: fake-timer lifecycle tests                                                                                                               | B03 actual elapsed observation and Safari pending                                                                 |
| US2.4 resume/fresh date/rollback       | D: lifecycle, persistence                                                                                                                   | B03/B05 actual resume/history and full rollback pending; Date shim alone not real-device lifecycle evidence       |
| US2.5 last scheduled date              | D: domain calendar/calendar                                                                                                                 | B07 December 24 browser/device run pending                                                                        |
| US2.6 post-season/later years          | D: domain calendar, persistence                                                                                                             | B07 with/without progress, empty dates and actual Safari pending                                                  |
| US3.1 reload/tab/browser persistence   | D: persistence and [progress store](../../tests/integration/progress-store.test.ts); B: actual Chrome reload and tab closure                | Chrome full browser quit/reopen and all intended-Safari closure checks pending                                    |
| US3.2 unlimited revisits/catch-up      | D: calendar/persistence; B: B02                                                                                                             | Chrome sequence passed; broader post-season/Safari pending                                                        |
| US3.3 silent saving failure            | D: progress store/persistence throwing getter/read/write cases                                                                              | Deterministic acceptance passed; device reading/listening journey still pending                                   |
| US3.4 salvage/edition separation       | D: [progress model](../../tests/unit/progress.test.ts), progress store/persistence                                                          | Deterministic malformed/partial/other-edition cases passed; device gate still pending                             |
| US3.5 missing/cleared progress         | D: persistence                                                                                                                              | B09 explicit real-browser cleared-progress journey and Safari pending                                             |
| US3.6 retained openings after rollback | D: persistence/lifecycle; B: reload/tab closure with removed date shim                                                                      | Partial Chrome rollback evidence; full browser closure and Safari pending                                         |
| US3.7 edits/deletion/restoration       | D: [maintenance](../../tests/integration/maintenance.test.tsx); A: isolated variants built                                                  | Same-origin whole-artifact replacement B06 and Safari pending; remounts are not deployment evidence               |
| Maintenance 1 complete/empty readiness | D: [edition](../../tests/unit/edition.test.ts), [publication](../../tests/integration/build-content.test.ts); A: full synthetic builds      | Structural gate passed; owner content and empty-date approval T039 blocked                                        |
| Maintenance 2 malformed rejection      | D: edition/publication invalid date/field/link/text fixtures                                                                                | Automated publication rejection passed; owner readiness remains blocked                                           |
| Maintenance 3 type/full text           | D: calendar/edition; B: long day-10 view                                                                                                    | All types/long cases in actual Safari pending                                                                     |
| Maintenance 4 stable assigned order    | D: calendar/domain calendar; B: B02                                                                                                         | Chrome repeated assignments passed; intended Safari pending                                                       |
| Maintenance 5 add/edit deployment      | D: maintenance; A: beforeAdd/added/edited builds                                                                                            | B06 deployed replacement pending                                                                                  |
| Maintenance 6 delete/restore/retry     | D: maintenance/reveal; A: deleted/restored builds                                                                                           | B06/B08/B09 actual deployment, preserved progress and retry pending                                               |

#### Functional requirements

| Acceptance                                           | Actual evidence                                                               | Status / missing release evidence                                                            |
| ---------------------------------------------------- | ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| FR-001 edition/year/24 ordered doors                 | D: edition/calendar; B: initial load                                          | Structural/Chrome evidence; T039 curated edition and physical Safari pending                 |
| FR-002 labelled independent states                   | D: domain calendar/calendar/persistence; B: available/opened/locked           | Empty/opened-unavailable, schedule boundaries and Safari pending                             |
| FR-003 intentional reveal, no account                | D: calendar/reveal; B: B01                                                    | Chrome passed; Safari pending                                                                |
| FR-004 any order/future guards/rollback              | D: domain calendar/calendar/lifecycle/persistence; B: B02 and reload rollback | Browser route/full closure and device cases pending                                          |
| FR-005 device-local midnight                         | D: local-zone/domain calendar/lifecycle                                       | Actual boundary/time-zone/device observations pending                                        |
| FR-006 refresh/resume ≤60 s                          | D: lifecycle fake-time guards                                                 | B03 elapsed/actual resume and Safari pending                                                 |
| FR-007 first/next/final schedule                     | D: domain calendar/calendar; B: B10                                           | Active-date rendered wording passed; first/final/ended browser variants pending              |
| FR-008 complete plain text and type                  | D: edition/calendar/reveal; B: B01                                            | Computed long-text layout/all-type Safari checks pending                                     |
| FR-009 intentional independent listening             | D: controls/calendar/reveal; B: B01                                           | Synthetic action passed; owner music approval and actual Safari pending                      |
| FR-010 silent successful saved continuity            | D: progress/persistence/maintenance; B: Chrome reload/tab                     | Full Chrome/Safari closure and real maintenance replacement pending                          |
| FR-011 post-season/year access                       | D: domain calendar/persistence/maintenance                                    | B07 browser/device with/without progress pending                                             |
| FR-012 silent invalid/unavailable storage            | D: progress/progress store/persistence                                        | Deterministic failure and salvage checks passed; B09 cleared-progress/device journey pending |
| FR-013 owner content maintenance                     | D: edition/publication/maintenance; A: variants                               | B06 actual replacement plus T039 model/content approval pending                              |
| FR-014 publication readiness and correct destination | D: edition/publication invalid/empty cases                                    | Syntax/build gate passed; actual destination identity confirmation T039 BLOCKED              |
| FR-015 feedback/retry/no substitution                | D: reveal/calendar/lifecycle/persistence; B: ordinary journey                 | B08/B09 failure/retry/rendered-copy and Safari pending                                       |

#### Quality and success criteria

| Acceptance                           | Actual evidence                                                                     | Status / missing release evidence                                                                                            |
| ------------------------------------ | ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| QR-001 touch/44px/return             | D: controls, mocked scroll; B: desktop journey                                      | BLOCKED: V01–V04 computed targets/touch, D01 physical journey                                                                |
| QR-002 responsive long text/rotation | D: literal/full DOM text; A: historical T041 CSS inspection                         | BLOCKED: four actual viewport results, rotation/visible controls; DOM/CSS assertions not computed layout                     |
| QR-003 timely feedback/budgets       | D: pending/error/reveal states; A: JS budget PASS; L: one run                       | BLOCKED: three-run mobile medians, traces, physical SC-005                                                                   |
| QR-004 intended phone/oldest Safari  | E63 available iPhone 13 metadata only                                               | BLOCKED: intended SE generation/versions/viewport and oldest Safari actual journeys                                          |
| QR-005 governance and verification   | D: 326 tests, strict checks/build; B/A/L as scoped above; this matrix               | BLOCKED: outstanding owner/browser/touch/Safari/performance release gates; no approved exception                             |
| SC-001 unassisted first use ≤30 s    | No eligible visitor/device timing                                                   | BLOCKED: D03 on intended SE, during active date with today's content populated/unopened; developer practice not substituted  |
| SC-002 release pacing/catch-up       | D: calendar/lifecycle/reveal/persistence; B: B01/B02                                | Partial; B03/B05/B07–B09 and intended Safari pending                                                                         |
| SC-003 continuity/post-season        | D: progress/persistence/maintenance; B: reload/tab/rollback                         | Partial; full browser/Safari closure, actual maintenance and later-year fresh/retained visits pending                        |
| SC-004 maintainable content          | D: edition/publication/maintenance; A: variants                                     | Partial; T039 approvals and B06 same-path deployment outcomes pending                                                        |
| SC-005 calendar/reveal paint timing  | A: frozen fixture and immutable artifact verified                                   | BLOCKED: physical SE/A9, capture/calibration/reset and every C01–C03/R01–R20 sample absent; no median/pass count claimed     |
| SC-006 small-screen touch completion | No qualifying physical/viewport results                                             | BLOCKED: V01–V04 and intended-phone critical journey                                                                         |
| SC-007 self-explanatory calendar     | D: December 1/10/23 UI assertions; B: December 10 rendered inspection at both paths | **PASS for defined developer-verification criterion**, owner-reported Chrome inspection; global Safari gate remains separate |

### E67 — Task disposition and release gates

- **T042 INCOMPLETE:** partial owner-operated Chrome production-artifact evidence
  at root/subdirectory; actual full browser closure, midnight/resume/history,
  complete rollback/post-season/cleared-progress/failure/retry scenarios,
  successive same-path whole deployments, network/base-aware artwork and final
  console review remain. Chrome root/subdirectory reload is not live HTTPS-host
  validation or Safari acceptance.
- **T043 BLOCKED/INCOMPLETE:** all four measured viewports (including 375 × 667 at
  2×), ≥44px targets, long text, orientation, visible controls and touch; intended
  SE/oldest Safari versions/viewport/outcomes; SC-001 eligible intended-visitor
  timing. SC-007 alone is supported by deterministic and rendered-copy evidence.
- **T044 INCOMPLETE:** JS upper-bound budget passes; one exploratory Lighthouse
  report preserved. Need valid three-run mobile medians, confirmed cold-reset and
  viewport settings, four interaction traces/long-task review and mitigation, plus
  the complete calibrated physical-SE SC-005 batch with trace/frame references,
  uncertainty bounds and all indexed attempts. Missing evidence is not a pass.
- **T045 COMPLETE:** every story/maintenance scenario and FR/QR/SC ID is mapped to
  actual available evidence with its explicit gaps. This is completion of evidence
  review, **not** completion of T042–T044 or authorization to release.
- **T039 remains BLOCKED:** pending model refinement, curated content, intentional
  empty-date approval and owner confirmation of changed listening destinations.
  Rebuild and repeat affected checks after those changes; this checkpoint cannot
  certify a future revised model/content artifact.

The [run sheet](release-checks.md) supplies the remaining collection procedure.
No device outcome, three-run median, SC-005 sample, zero-long-task result, or
exception has been invented. **The feature is not release-ready.**

### E68 — Final document and hook verification

After the evidence/run-sheet/status edits, `vp fmt --check`, `vp check` and
`git diff --check` passed. Local document validation resolved **84 repository-local
links/anchors**, with no failures; the two documented external homelab-checkout
links are outside this environment. All **53** required story/maintenance/FR/QR/SC
matrix entries are present. Locally exercised the run sheet's Date shim in a Node
VM for default local date, explicit constructor arguments, static parse/now,
advancing midnight and restoration; that validates the helper, not browser/device
behavior. No app/test/config/dependency, owner-content or checklist changes occurred.
Documentation/evidence-only edits need no new application behavior tests; the fresh
326-test/build results in E60 remain applicable to the unchanged runtime revision.

Pre- and post-execution checks found no `.specify/extensions.yml`; no extension
hooks were registered or dispatched. T045 is checked; T039 and T042–T044 remain
unchecked. No release or deployment was performed.
