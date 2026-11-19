# Implementation Plan: Daily Music Advent Calendar

**Branch**: `001-music-advent-calendar` | **Date**: 2026-11-19 | **Spec**: [spec.md](spec.md)

**Branch context**: `001-music-advent-calendar` is the feature identifier returned as `BRANCH` by setup-plan. The actual Git working branch remains `scaffold/handoff-no-offline`, matching the specification's retained-branch workflow; planning does not create or switch branches.

**Input**: Feature specification from `specs/001-music-advent-calendar/spec.md`. User direction: reuse the existing technology stack and automation; prefer a simple edition JSON unless a better fit is demonstrated.

**Status**: Phase 0 research and Phase 1 design complete. Application implementation and runtime/release verification are subsequent work.

## Summary

Deliver a static, touch-first calendar with 24 December doors, intentional musical reveals, unlimited catch-up, and silent best-effort saved progress. Use one validated owner-maintained JSON file for the edition and a separate edition/date-keyed localStorage record. Serve build-pinned static content, guard every reveal with the fresh device-local date, and preserve successful opened progress across clock rollback and content edits/deletion/restoration.

Retain React, strict TypeScript, Vite+ automation, and Tailwind. The user's latest clarification requires Safari 15.8+; the installed Tailwind 4/Safari 16.4 baseline therefore needs the focused compatibility adjustment documented in [research.md](research.md). Keep source-owned components and explicit content/domain/browser/UI boundaries. No new runtime service is needed.

## Technical Context

**Language/Version**: Strict TypeScript 6.0.3; Node.js 24.21.0 reference environment, with a minimum of 24.15.0 on the supported 24.x line to satisfy the locked jsdom dependency.

**Primary Dependencies**: React/React DOM 19.3.1, Vite+ 1.6.0 and the existing React Vite plugin. For legacy Safari, replace installed Tailwind 4.3.5/`@tailwindcss/vite` with Tailwind 3.4.19, PostCSS 8.5.33, and Autoprefixer 10.6.2 through inline Vite PostCSS configuration; update the lockfile deliberately during implementation. These are build-only adjustments. No router, date, state, validation, player, or component-suite runtime dependency is required.

**Storage**: `src/content/edition.json` with 24 explicit dated doors and nullable discoveries; shared pure validation at build and browser-load boundaries. Vite-managed non-inlined hashed JSON asset, one snapshot per document load. `music-advent:progress:v1:<editionId>` localStorage envelope plus authoritative current-visit memory; record only successfully committed readable views.

**Testing**: Existing `vp test run` with APIs from `vite-plus/test`, React Testing Library 16.3.3 and jsdom 31.0.1; deterministic clock/storage/network boundaries. `npm run fmt -- --check`, `npm run check -- --continue-on-error`, `npm run test`, `npm run build`. Manual production-browser critical journey and legacy-Safari smoke test; DevTools Lighthouse mobile lab. No parallel test/lint/build framework.

**Target Platform**: Static hosting, including subdirectory deployment; Safari on iOS 15.8.x+ on iPhone SE, including the first generation. Use Vite `build.target: ['safari15.6', 'ios15.6']` and separate matching Autoprefixer/Browserslist targets to cover the legacy engine family. Check 320 × 568, 375 × 667, 568 × 320, and 667 × 375 CSS pixels. Exact phone/iOS/Safari and oldest-supported browser verification are release prerequisites.

**Project Type**: Single frontend static web application; no runtime server.

**Performance Goals**: Entry JavaScript ≤250 KiB gzip; median of three mobile Lighthouse cold-cache runs: LCP ≤2.5 s, CLS ≤0.1, TBT ≤200 ms. Main calendar visible ≤2.5 s median of three first visits; at least 19/20 reveals readable within 1 s. Review interaction tasks >50 ms.

**Constraints**: Date eligibility is device-local; use full local year/month/day keys, a 30-second visible clock poll, lifecycle refresh, and fresh pre-reveal/commit authorization. Retained opened status overrides date locking. Content presence is independent of opened status. Empty days allowed; malformed supplied content blocks publication. Storage failures are silent. All unrevealed details are withheld through ordinary navigation; static content is inspectable. Source-owned reusable controls ≥44 × 44 CSS pixels; long text fully readable. Use older-Safari-compatible CSS/APIs with production verification.

**Scale/Scope**: One active edition, one intended visitor, 24 doors, at most 24 supplied discoveries, calendar and discovery views. Code-deployment content maintenance; no administrative interface, offline feature, installation feature, or music-service integration in this specification.

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

Initial assessment against constitution 2.0.0: PASS for entry to research. No unjustified design violations or exceptions.

| Gate                              | Initial assessment                                                            | Evidence required by design/implementation                                                                                                                                 |
| --------------------------------- | ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| I. Maintainable quality           | PASS: retain stack; explicit content/domain/browser/UI boundaries             | Strict TS, boundary validation, existing formatting/check/test/build scripts                                                                                               |
| II. Behavior-focused verification | PASS: acceptance-driven deterministic tests planned                           | Date/zone boundaries, retained progress, failure and content-update scenarios; production-browser journey                                                                  |
| III. Touch-first SE               | PASS: both specified SE sizes/orientations and labelled touch actions planned | Long-content, scroll return, browser controls, ≥44 px targets; intended-device evidence                                                                                    |
| IV. Performance                   | PASS: adopt all budgets without exception                                     | First-implementation bundle baseline, three-run Lighthouse median, reveal timings, long-task review                                                                        |
| Static baseline and scope         | PASS: static assets, existing package scripts, source-owned UI                | No duplicate toolchain; focused Tailwind compatibility adjustment retains the baseline; specification governs over historical README suggestions                           |
| Verification honesty              | PASS: missing scaffold identified                                             | `index.html`, `src/`, `tsconfig.json`, browser/performance evidence are absent; their applicable runtime/release gates remain blocked until implementation and measurement |

### Post-design re-evaluation

**PASS — design compliance, no exception required.** Research resolves all initial technical questions, including the user's revised Safari support floor. A compatible Tailwind version within the same baseline is a necessary dependency adjustment, not replacement of the constitution's stack.

| Principle / gate           | Design evidence and result                                                                                                                                                                                               |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| I. Maintainable quality    | PASS: pure edition/calendar/progress rules; browser and build adapters; strict TS coverage; shared validated boundaries; small source-owned UI. Extra CSS build tooling is justified solely by Safari 15 support.        |
| II. Behavior-focused tests | PASS: the acceptance map below and quickstart cover success, boundaries, races, invalid values, and production-browser behavior with controlled inputs.                                                                  |
| III. Touch-first SE        | PASS: contracts define labels, 44 px controls, scroll return, all four viewports, all fallible states, and intended-device plus legacy-Safari evidence.                                                                  |
| IV. Measurable performance | PASS: budgets retained; startup content/text measured separately from JS, deferred artwork, first implementation baseline, three cold-run median, reveal timing and long-task review.                                    |
| Static operation / tooling | PASS: npm/Vite+ scripts retained; JSON/static assets + localStorage; build-only CSS adjustment; no runtime backend or added offline/install scope.                                                                       |
| Documentation gate         | PASS: local links, JSON examples, required sections, resolved decisions, and constitution consistency checked; Markdown formatting verified with the existing formatter. Application checks are not claimed by planning. |

**Open execution gates (not design exceptions)**: The repository's missing `index.html`, `src/`, strict TypeScript project, tests, and Safari-compatible CSS/build configuration must be implemented before runtime checks can pass. Actual Safari/device validation, owner link confirmation, and performance evidence must be collected before release. A failed or unavailable applicable check blocks that gate; no placeholder result counts as a pass.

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

### Source Code (repository root)

```text
index.html
tsconfig.json
vite.config.ts
tailwind.config.ts
tooling/
└── validate-edition-plugin.ts
src/
├── main.tsx
├── app/                  # Calendar/detail orchestration and readable commit boundary
├── content/
│   ├── edition.json      # Single active edition, owner-edited
│   └── artwork/          # Optional local assets, Vite URL manifest
├── domain/
│   ├── edition.ts        # Types, date membership, pure validation
│   ├── calendar.ts       # Release/schedule/door-state derivation
│   └── progress.ts       # Envelope validation, salvage, set merging
├── browser/
│   ├── edition-loader.ts # Validated snapshot fetch/retry
│   ├── clock.ts          # Local date/lifecycle refresh
│   ├── progress-store.ts # Silent localStorage adapter
│   └── navigation.ts    # Fragment navigation and scroll restoration
├── components/           # Source-owned calendar, door, preview, discovery, status, controls
└── styles/               # Shared tokens and compatible Tailwind entry
tests/
├── fixtures/             # Synthetic editions, progress, clocks, deferred loaders
├── unit/                 # Domain validation, dates, saved progress
└── integration/          # User behavior, lifecycle, content changes, build validation
```

**Structure Decision**: One frontend in the repository root, retaining `@` and the existing relative deployment base. Vite configuration, package scripts, and lockfile already exist; the source tree above is proposed, not implemented. Keep PostCSS configuration inline in Vite and include the Tailwind config in strict checking. Domain modules cannot depend on React, storage, Node, or wall-clock globals. Node file access belongs only in the local build-validation plugin. Tests/config/tooling belong in the strict TypeScript project. `tasks.md` is subsequent task-generation output and is not part of this command.

## Phase 0 — Research Decisions

See [research.md](research.md) for evidence, rationale, alternatives, and the superseding browser clarification.

1. One explicit edition JSON with 24 stable dates and nullable discoveries; separate progress.
2. Shared validator used by tests, a build-only Vite plugin, and runtime JSON loading.
3. One build-pinned static snapshot; retry may reload the current deployment without changing date/progress rules.
4. Native full local-date comparisons and 30-second visible/lifecycle refresh; opened progress precedes date gating.
5. Commit success from the actual active, visible readable view; guard stale/cancelled results and React effect replay.
6. Reuse current npm/Vite+ checks and jsdom automation; collect actual production Safari and Lighthouse evidence.
7. Respect the revised Safari 15.8+ floor with a focused compatible Tailwind/build adjustment; no unresolved architectural choice remains.

## Phase 1 — Design and Contracts

### Data and runtime flow

1. **Publication**: The build plugin parses the edition, checks its entire schedule and all supplied discoveries, and resolves artwork references. Invalid content fails publication. Empty dates pass. The owner separately confirms intended listening destinations.
2. **Entry**: Load and validate the immutable edition snapshot, restore valid progress silently, read the current local date, then derive 24 door labels and schedule messaging. Never auto-reveal on arrival.
3. **Navigation**: Use `#calendar` and `#day/YYYY-MM-DD` fragments. Available unopened dates show a date-only preview with an intentional reveal action. All routes share eligibility checks; invalid dates never substitute another discovery.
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
| SC-001, SC-007                     | Intended visitor's first-use ≤30 s and understanding/personal-gift rating, recorded with actual environment                                                            |
| SC-002–004, QR-005                 | Acceptance scenario matrix and publication/continuity evidence in quickstart; deterministic tests plus actual browser                                                  |
| SC-005–006, constitution IV        | ≥19/20 reveals ≤1 s; calendar visible ≤2.5 s median; entry JS ≤250 KiB gzip; three-run Lighthouse LCP/CLS/TBT; long tasks; physical SE and oldest-supported Safari     |

### Scope and completion boundary

This command ends at design. Runtime code, dependency changes, fixture implementations, release evidence, and detailed task generation follow in implementation/task planning. No constitutional amendment is needed for the older-Safari-compatible Tailwind adjustment because the stack remains React/TypeScript/Vite+/Tailwind.

## Complexity Tracking

No constitutional exceptions requested.
