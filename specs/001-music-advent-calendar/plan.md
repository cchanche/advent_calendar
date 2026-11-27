# Implementation Plan: Daily Music Advent Calendar

**Current-scope amendment — 2026-11-27:** This original plan is historical where it
requires performance budgets/timing, unknown-generation coverage or oldest Safari.
Use [current acceptance scope](../acceptance-scope.md), constitution 3.0.0 and the amended
spec: A2275/iOS 27.2.1 bundled Safari; no formal benchmark gate. Preserve runtime and
historical evidence; remaining functional, device and publication checks still apply.

The approved [record-box UI refinement](record-box-ui.md) supplies the implementation
and verification plan for the 2026-11-23/24 presentation changes.

**Branch**: `main` | **Date**: 2026-11-19 | **Spec**: [spec.md](spec.md)

**Branch context**: Work directly on `main`, the single trunk. `001-music-advent-calendar` is the feature identifier returned as `BRANCH` by setup-plan, not the Git branch. Planning and implementation do not create a feature branch.

**Input**: Feature specification from `specs/001-music-advent-calendar/spec.md`. User direction: reuse the existing technology stack and automation; prefer a simple edition JSON unless a better fit is demonstrated. This refinement resolves A1 (repeatable SC-005 measurements), I1 (current repository baseline), and I2 (exact Node selection in every shell), with owner-confirmed measurement choices. Approved product scope and constitution 2.0.0 are unchanged.

**Status**: Original planning complete; calendar behavior and the first record-box UI
iteration are now implemented. Release verification remains incomplete. The original
plan below records the foundation; the record-box addendum records iteration-one changes
and their implementation evidence.

## Summary

Deliver a static, touch-first calendar with 24 December doors, intentional musical reveals, unlimited catch-up, and silent best-effort saved progress. Use one validated owner-maintained JSON file for the edition and a separate edition/date-keyed localStorage record. Serve build-pinned static content, guard every reveal with the fresh device-local date, and preserve successful opened progress across clock rollback and content edits/deletion/restoration.

Retain React, strict TypeScript, Vite+ automation, and Tailwind. The user's latest clarification requires Safari 15.8+; the installed Tailwind 4/Safari 16.4 baseline therefore needs the focused compatibility adjustment documented in [research.md](research.md). Keep source-owned components and explicit content/domain/browser/UI boundaries. No new runtime service is needed.

## Technical Context

**Language/Version**: Strict TypeScript 6.0.3; select the exact Node.js version in `.nvmrc` in every shell, currently **24.22.3**, before any project command. Use nvm and the standalone global `vp`; verify `node --version` matches the pin. A compatible minimum or inherited shell version is not an alternative. Use `vp pm ci` with the existing npm lockfile; keep `.nvmrc`, package engines, and lockfile aligned when deliberately upgrading.

**Primary Dependencies**: React/React DOM 19.3.1, Vite+ 1.6.0 and the existing React Vite plugin. For legacy Safari, replace installed Tailwind 4.3.5/`@tailwindcss/vite` with Tailwind 3.4.19, PostCSS 8.5.33, and Autoprefixer 10.6.2 through inline Vite PostCSS configuration; update the lockfile deliberately during implementation. These are build-only adjustments. No router, date, state, validation, player, or component-suite runtime dependency is required.

**Storage**: `src/content/edition.json` with 24 explicit dated doors and nullable discoveries; shared pure validation at build and browser-load boundaries. Vite-managed non-inlined hashed JSON asset, one snapshot per document load. `music-advent:progress:v1:<editionId>` localStorage envelope plus authoritative current-visit memory; record only successfully committed readable views.

**Testing**: Existing `vp test run` with APIs from `vite-plus/test`, React Testing Library 16.3.3 and jsdom 31.0.1. `src/App.test.tsx` already tests the starter disclosure; calendar behavior tests with deterministic clock/storage/network boundaries remain to implement. Existing gates are `vp check` (non-mutating format/lint/types), `vp test run`, and `vp build`, also exposed by the constitution's `npm run check`, `npm run test`, and `npm run build` aliases. Manual production-browser critical journey and legacy-Safari smoke test; DevTools Lighthouse mobile lab. Extend the existing GitHub Actions workflow; no parallel test/lint/build framework.

**Target Platform**: Static hosting, including subdirectory deployment; Safari on iOS 15.8.x+ on iPhone SE, including the first generation. Use Vite `build.target: ['safari15.6', 'ios15.6']` and separate matching Autoprefixer/Browserslist targets to cover the legacy engine family. Check 320 × 568, 375 × 667, 568 × 320, and 667 × 375 CSS pixels. Exact phone/iOS/Safari and oldest-supported browser verification are release prerequisites.

**Project Type**: Single frontend static web application; no runtime server.

**Performance Goals**: Entry JavaScript ≤250 KiB gzip; median of three mobile Lighthouse cold-cache runs: LCP ≤2.5 s, CLS ≤0.1, TBT ≤200 ms. Main calendar visible ≤2.5 s median of three first visits; at least 19/20 reveals readable within 1 s. Review interaction tasks >50 ms.

**SC-005 measurement profile (owner confirmed)**: Physical first-generation iPhone SE, Apple A9 at native speed, iOS 15.8.x Safari, 320 × 568 CSS-pixel layout viewport at 2× density; controlled 10 Mbit/s down / 1 Mbit/s up, 100 ms added RTT, zero configured loss. Use the fixed synthetic fixture, three cold first visits, and 20 separately reset first reveals in the [SC-005 protocol](quickstart.md#sc-005-calendar-and-reveal-protocol). Remote Safari timelines plus correlated screen recording measure navigation/input through the first qualifying paint. Record exact installed versions and calibration at execution; missing evidence blocks the measurement gate. This reference device does not reduce the approved four-viewport layout coverage or replace intended-user phone acceptance.

**Constraints**: Date eligibility is device-local; use full local year/month/day keys, a 30-second visible clock poll, lifecycle refresh, and fresh pre-reveal/commit authorization. Retained opened status overrides date locking. Content presence is independent of opened status. Empty days allowed; malformed supplied content blocks publication. Storage failures are silent. All unrevealed details are withheld through ordinary navigation; static content is inspectable. Source-owned reusable controls ≥44 × 44 CSS pixels; long text fully readable. Use older-Safari-compatible CSS/APIs with production verification.

**Scale/Scope**: One active edition, one intended visitor, 24 doors, at most 24 supplied discoveries, calendar and discovery views. Code-deployment content maintenance; no administrative interface, offline feature, installation feature, or music-service integration in this specification.

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

Initial assessment against constitution 2.0.0: PASS for entry to research. No unjustified design violations or exceptions.

| Gate                              | Initial assessment                                                            | Evidence required by design/implementation                                                                                                                                                 |
| --------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| I. Maintainable quality           | PASS: retain stack; explicit content/domain/browser/UI boundaries             | Strict TS, boundary validation, existing formatting/check/test/build scripts                                                                                                               |
| II. Behavior-focused verification | PASS: acceptance-driven deterministic tests planned                           | Date/zone boundaries, retained progress, failure and content-update scenarios; production-browser journey                                                                                  |
| III. Touch-first SE               | PASS: both specified SE sizes/orientations and labelled touch actions planned | Long-content, scroll return, browser controls, ≥44 px targets; intended-device evidence                                                                                                    |
| IV. Performance                   | PASS: adopt all budgets without exception                                     | First-implementation bundle baseline, three-run Lighthouse median, reveal timings, long-task review                                                                                        |
| Static baseline and scope         | PASS: static assets, existing package scripts, source-owned UI                | No duplicate toolchain; focused Tailwind compatibility adjustment retains the baseline; specification governs over historical README suggestions                                           |
| Verification honesty              | PASS: existing starter distinguished from planned feature modules             | Entry point, source, strict TS, starter test, and CI exist; runtime commands are available now. Calendar coverage, Safari compatibility work, and release measurements remain outstanding. |

### Post-design re-evaluation

**PASS — design compliance, no exception required.** Research resolves all initial technical questions, including the user's revised Safari support floor. A compatible Tailwind version within the same baseline is a necessary dependency adjustment, not replacement of the constitution's stack.

| Principle / gate           | Design evidence and result                                                                                                                                                                                               |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| I. Maintainable quality    | PASS: pure edition/calendar/progress rules; browser and build adapters; strict TS coverage; shared validated boundaries; small source-owned UI. Extra CSS build tooling is justified solely by Safari 15 support.        |
| II. Behavior-focused tests | PASS: the acceptance map below and quickstart cover success, boundaries, races, invalid values, and production-browser behavior with controlled inputs.                                                                  |
| III. Touch-first SE        | PASS: contracts define labels, 44 px controls, scroll return, all four viewports, all fallible states, and intended-device plus legacy-Safari evidence.                                                                  |
| IV. Measurable performance | PASS: budgets retained; owner-confirmed SC-005 device/CPU/network, synthetic fixture, paint boundaries, cold-reset sequence, and 20-attempt counting policy; separate Lighthouse median and long-task review.            |
| Static operation / tooling | PASS: npm/Vite+ scripts retained; JSON/static assets + localStorage; build-only CSS adjustment; no runtime backend or added offline/install scope.                                                                       |
| Documentation gate         | PASS: local links, JSON examples, required sections, resolved decisions, and constitution consistency checked; Markdown formatting verified with the existing formatter. Application checks are not claimed by planning. |

**Open execution gates (not design exceptions)**: Existing starter check/test/build commands can run now; implementation first records their outcomes and bundle baseline. Calendar modules, fixtures, acceptance tests, strict coverage of new directories, content build validation, and the Safari-compatible CSS/build adjustment remain to implement. A passing starter test is not calendar acceptance. Actual Safari/device validation, owner link confirmation, calibrated SC-005 capture, and production performance evidence remain release gates. This documentation-only refinement uses content/link/format validation; it neither claims runtime results nor treats existing tooling as unavailable. Any failed or unavailable applicable check blocks its gate.

## Project Structure

### Documentation (this feature)

```text
specs/001-music-advent-calendar/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
└── contracts/
    ├── edition-content.md
    ├── reveal-progress.md
    └── calendar-ui.md
```

### Existing repository baseline (inspected 2026-11-19)

| Existing files                                 | Present role / implementation delta                                                                                                                                                                                                |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `index.html`, `src/main.tsx`, `src/App.tsx`    | Entry document, StrictMode mount, static starter and installation disclosure. Extend the existing entry/App for the calendar.                                                                                                      |
| `src/style.css`                                | Existing Tailwind 4 import; migrate its CSS integration and add shared feature tokens.                                                                                                                                             |
| `src/App.test.tsx`                             | One Testing Library starter/disclosure test; adapt when replacing the starter and add calendar acceptance coverage.                                                                                                                |
| `tsconfig.json`, `vite.config.ts`              | Strict `src`/Vite-config coverage, `@` alias, relative `base: './'`, React/Tailwind plugins, jsdom, type-aware lint/type checking. Extend coverage to new tests/tooling/Tailwind config; add explicit legacy-Safari targets.       |
| `package.json`, `package-lock.json`, `.nvmrc`  | Existing Vite+ scripts, locked dependencies, exact Node 24.22.3 pin. Retain this toolchain and nvm workflow.                                                                                                                       |
| `public/manifest.webmanifest`, `public/icons/` | Existing relative Home Screen metadata and three PNG icons; starter assets do not establish installation/offline acceptance.                                                                                                       |
| `.github/workflows/ci.yml`                     | Existing PR and `main` push checks: Vite+ 1.6.0 / Node from `.nvmrc`, `vp pm ci`, `vp check`, `vp test run`, `vp build`; successful `main` artifact upload of `dist/`, retained 30 days. Feature validation extends this pipeline. |

Deployment already uses GitHub Actions artifacts and manual Ansible deployment per project instructions; README deployment-status text and historical handoffs are not execution blockers or new infrastructure tasks.

### Feature source layout (extend starter; new paths labelled)

```text
index.html                 # Existing: extend as needed
tsconfig.json              # Existing: extend strict includes
vite.config.ts             # Existing: compatibility and content-plugin changes
tailwind.config.ts         # New: compatible Tailwind configuration
tooling/                   # New
└── validate-edition-plugin.ts
src/
├── main.tsx              # Existing mount
├── App.tsx               # Existing starter: integrate CalendarApp
├── App.test.tsx          # Existing starter test: adapt with App behavior
├── style.css             # Existing entry: migrate CSS integration
├── app/                  # New: calendar/detail orchestration and readable commit boundary
├── content/              # New
│   ├── edition.json      # Single active edition, owner-edited
│   └── artwork/          # Optional local assets, Vite URL manifest
├── domain/               # New
│   ├── edition.ts        # Types, date membership, pure validation
│   ├── calendar.ts       # Release/schedule/door-state derivation
│   └── progress.ts       # Envelope validation, salvage, set merging
├── browser/              # New
│   ├── edition-loader.ts # Validated snapshot fetch/retry
│   ├── clock.ts          # Local date/lifecycle refresh
│   ├── progress-store.ts # Silent localStorage adapter
│   └── navigation.ts    # Fragment navigation and scroll restoration
├── components/           # New: source-owned calendar, door, preview, discovery, controls
└── styles/               # New: shared tokens imported through existing style entry
tests/                    # New: supplements existing colocated starter test
├── fixtures/             # Synthetic editions, progress, clocks, deferred loaders
├── unit/                 # Domain validation, dates, saved progress
└── integration/          # User behavior, lifecycle, content changes, build validation
```

**Structure Decision**: Extend the single existing frontend in the repository root, retaining `@`, the relative deployment base, source entry points, and CI. New feature directories in the tree remain proposed. Keep PostCSS configuration inline in Vite and extend the existing strict project to new tests/tooling/Tailwind config. Domain modules cannot depend on React, storage, Node, or wall-clock globals. Node file access belongs only in the local build-validation plugin. Existing `tasks.md` is downstream task-planning output; this refinement does not generate an implementation task phase.

## Phase 0 — Research Decisions

See [research.md](research.md) for evidence, rationale, alternatives, and the superseding browser clarification.

1. One explicit edition JSON with 24 stable dates and nullable discoveries; separate progress.
2. Shared validator used by tests, a build-only Vite plugin, and runtime JSON loading.
3. One build-pinned static snapshot; retry may reload the current deployment without changing date/progress rules.
4. Native full local-date comparisons and 30-second visible/lifecycle refresh; opened progress precedes date gating.
5. Commit success from the actual active, visible readable view; guard stale/cancelled results and React effect replay.
6. Reuse current npm/Vite+ checks and jsdom automation; collect actual production Safari and Lighthouse evidence.
7. Respect the revised Safari 15.8+ floor with a focused compatible Tailwind/build adjustment; no unresolved architectural choice remains.
8. Use the owner-confirmed SC-005 protocol in quickstart: fixed physical A9 device, calibrated network, versioned synthetic content, three cold navigation measurements and 20 independent cold-reset first reveals; no unresolved measurement-policy choice remains.

## Phase 1 — Design and Contracts

### Data and runtime flow

1. **Publication**: The build plugin parses the edition, checks its entire schedule and all supplied discoveries, and resolves artwork references. Invalid content fails publication. Empty dates pass. The owner separately confirms intended listening destinations.
2. **Entry**: Load and validate the immutable edition snapshot, restore valid progress silently, read the current local date, then derive 24 door labels and schedule messaging. Never auto-reveal on arrival.
3. **Navigation**: Use `#calendar` and `#day/YYYY-MM-DD` fragments. Available unopened dates show a date-only preview with an intentional reveal action. All routes share eligibility checks; invalid/unknown date links show unavailable feedback and **Back to calendar** only, without retry or a substitute discovery. Known released/opened doors with unavailable content offer **Try again** and **Back to calendar**; calendar-load failure offers **Try again**.
4. **Reveal**: Guard on current date or retained opened status, render the required readable content, recheck before commit, and acknowledge success once. Optional artwork and external listening are independent. Persist best-effort after the in-memory update. Hidden/failed/cancelled/stale requests cannot succeed.
5. **Revisit**: Retained opened dates display the current supplied discovery directly or retain the opened marking with unavailable/retry feedback when empty, including after clock rollback. All other dates follow current eligibility.
6. **Deployment changes**: The next document load supplies edited/deleted/restored content, never a stored content snapshot. Identity and progress stay tied to the same edition/date. Retry re-applies the same rules.

### Artifacts

- [data-model.md](data-model.md): edition, permanent dated entry, replaceable discovery, artwork, progress, derived states/transitions.
- [contracts/edition-content.md](contracts/edition-content.md): authoring/validation and static delivery.
- [contracts/reveal-progress.md](contracts/reveal-progress.md): localStorage envelope and failure behavior.
- [contracts/calendar-ui.md](contracts/calendar-ui.md): navigation, touch interaction, messaging, fallible states, listening, and timing.
- [quickstart.md](quickstart.md): install/run commands, deterministic and production validation scenarios, owner workflow, compatibility/touch and performance evidence.

### Acceptance and risk coverage

| Acceptance scope                   | Planned verification                                                                                                                                                   |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| US1.1–5, FR-001–004, 008–009       | Domain/DOM tests: initial no-spoiler view, today/catch-up labels, intentional reveal, repeated activation, future navigation guards, complete text, explicit listening |
| US1.6–7, QR-001–004                | Recorded SE touch journey at all four viewports; scroll return, long text, orientation/browser controls; copy/state assertions                                         |
| US2.1–6, FR-005–007, 011           | Injected clock/zone/lifecycle tests around first day, midnight, last day, later years, resume and rollback; no expired or daily-limited catch-up                       |
| US3.1–6, FR-010, 012               | Storage-boundary tests for partial salvage and thrown failures; current-visit memory; actual reload/tab/browser closure with retained storage                          |
| US3.7, maintenance 1–6, FR-013–014 | Add/edit/delete/restore fixtures and successive deployments; exact 24 dates; null allowed; malformed rejected; identity/progress preserved                             |
| Edge failures and FR-015           | Deferred loads, render failure, stale navigation, hidden completion, image failure, retry/current-date guard; no false openings or storage notices                     |
| SC-001, SC-007                     | First-use ≤30 s; developer UI assertions and rendered-copy inspection for SC-007, without visitor evaluation                                                           |
| SC-002–004, QR-005                 | Acceptance scenario matrix and publication/continuity evidence in quickstart; deterministic tests plus actual browser                                                  |
| SC-005–006, constitution IV        | ≥19/20 reveals ≤1 s; calendar visible ≤2.5 s median; entry JS ≤250 KiB gzip; three-run Lighthouse LCP/CLS/TBT; long tasks; physical SE and oldest-supported Safari     |

### Scope and completion boundary

This command ends at design. Runtime code, dependency changes, fixture implementations, release evidence, and detailed task generation follow in implementation/task planning. No constitutional amendment is needed for the older-Safari-compatible Tailwind adjustment because the stack remains React/TypeScript/Vite+/Tailwind.

## Complexity Tracking

No constitutional exceptions requested.
