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
