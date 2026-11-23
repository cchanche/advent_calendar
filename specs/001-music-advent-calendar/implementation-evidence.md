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
