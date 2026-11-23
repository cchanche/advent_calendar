---
description: "Executable implementation tasks for the Daily Music Advent Calendar"
---

# Tasks: Daily Music Advent Calendar

**Input**: Design documents in `specs/001-music-advent-calendar/`: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [quickstart.md](quickstart.md), and [contracts/](contracts/).

**Governance**: [Constitution 2.0.0](../../.specify/memory/constitution.md), repository `AGENTS.md`, and the current pinned toolchain.

**Tests**: Included because spec QR-005 explicitly requires deterministic behavior checks and production-browser evidence. Write each phase's behavior tests first, observe the expected behavioral failures, and then implement. Use the existing `vite-plus/test`, React Testing Library, and jsdom stack; layout and Safari acceptance require actual browser/device evidence.

**Organization**: Three user-story increments, in specification order: US1 (P1), US2 (P1), and US3 (P2). Owner/developer maintenance is a shared content-boundary concern plus US3 continuity coverage, not a fourth user story.

## Format: `[ID] [P?] [Story] Description`

- Each checkbox is one executable task with a sequential ID and repository-relative target paths.
- `[P]` marks disjoint-file work that can run concurrently within the dependency-ready waves described below, not permission to bypass prerequisites.
- `[US1]`, `[US2]`, and `[US3]` are required only in user-story phases.
- A link whose label is `Entity.field` cites that field's canonical constraint in `data-model.md`; implement those definitions rather than maintaining a second constraint list here.

## Path Conventions and Current Repository Facts

- This is one frontend at the repository root. Extend the existing `index.html`, `src/main.tsx`, `src/App.tsx`, `src/App.test.tsx`, `src/style.css`, and `tsconfig.json`.
- New boundaries follow the plan: `src/domain/`, `src/browser/`, `src/app/`, `src/content/`, `src/components/`, `src/styles/`, `tooling/`, and `tests/`.
- Work directly on `main`. The refined plan records the existing source, starter test, strict TypeScript configuration, and CI as the implementation baseline.
- Select the exact Node version from `.nvmrc` in every shell before project commands; the current pin is **24.22.3**, matching the refined plan. Use standalone `vp`, `vp pm ci`, the existing npm lockfile, and existing checks.
- The Safari 15.8+ product decision and the plan's focused Tailwind 3.4/PostCSS/Autoprefixer migration remain applicable. Preserve the relative Vite base and `@` alias.
- Development examples are explicitly synthetic. The actual edition identity, year, display name, and curated selections require owner confirmation in T039; synthetic examples do not select the production edition.
- Record actual outcomes and safe environment metadata in `specs/001-music-advent-calendar/implementation-evidence.md` as work proceeds. Keep private content, full listening destinations, storage payloads, and private deployment addresses out of shared evidence.
- The owner starts `vp dev` in their visible terminal when needed; request a server if none is running. Production checks use an owner-provided preview or existing static deployment.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Prepare the existing application and its pinned tooling for the planned boundaries and older Safari target.

- [x] T001 Select the exact version in `.nvmrc` with nvm and verify `node --version` matches before project commands in every shell, run `vp pm ci`, inspect the existing scaffold and scripts in `package.json`, and record baseline check/test/build outcomes and production JavaScript size in `specs/001-music-advent-calendar/implementation-evidence.md`; record any unavailable baseline as a blocker rather than a passing result.
- [x] T002 [P] Apply research R8's build-only compatibility migration in `package.json`, `package-lock.json`, `vite.config.ts`, `tailwind.config.ts`, and `src/style.css`: Tailwind 3.4.19, PostCSS 8.5.33, Autoprefixer 10.6.2, inline PostCSS configuration, v3 directives, explicit Safari/iOS production and Browserslist targets, and removal of `@tailwindcss/vite`; migrate the existing starter styles while retaining the React plugin, relative base, alias, and Vite+ automation.
- [x] T003 [P] Extend `tsconfig.json` to strictly check app code, `tests/`, `tooling/`, `vite.config.ts`, and `tailwind.config.ts`, preserving the supported relative `@` path mapping and existing checker configuration.
- [x] T004 [P] Create self-contained synthetic factories and browser doubles in `tests/fixtures/editions.ts`, `tests/fixtures/browser.ts`, and `tests/fixtures/artwork/example.svg`: complete/partly empty/all-empty editions, every discovery type, long plain text, malformed variants, add/edit/delete/restore snapshots, controllable local clocks, deferred fetches, visibility, and throwing storage getters/reads/writes; keep fixture data independent of implementation imports. Also prepare `tests/fixtures/performance/edition.json` and its fixed local PNG per the [SC-005 versioned synthetic fixture](quickstart.md#versioned-synthetic-fixture), preserving revision `sc005-v1`, exact content/artwork bytes and recorded digests/size/encoder metadata for T044's isolated production build.

**Checkpoint**: Pinned dependencies install, compatibility configuration is in place, and deterministic fixtures are available. T002–T004 start after T001 and can proceed together.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Establish validated owner content, static loading, and shared presentation primitives used by every story.

**Critical**: Complete this phase before starting user-story implementation. Owner publication validation belongs here because all three stories consume the same edition contract.

### Shared Boundary Tests

- [x] T005 [P] Add behavior tests in `tests/unit/edition.test.ts` for every authored field in `data-model.md` and the result interface in `contracts/edition-content.md`: valid complete and empty editions, missing/duplicate/out-of-schedule dates, unknown fields, malformed types, string normalization, conditional selection labels, URL credentials/protocols, accompanying-text combinations, artwork path/dimension rules, and aggregated safe date/field diagnostics without partially publishable output.
- [x] T006 [P] Add publication-boundary tests in `tests/integration/build-content.test.ts` using isolated synthetic files and the existing Vite build pipeline: valid/empty content succeeds; invalid JSON, invalid editions, missing/non-image artwork, and out-of-root artwork fail with safe actionable diagnostics; importing configuration alone does not validate content, and direct builds cannot bypass validation. Keep the owner's active content untouched.
- [x] T007 [P] Add static-loading contract tests in `tests/integration/edition-loader.test.ts` for `contracts/edition-content.md`: validated immutable snapshots, unsuccessful responses, invalid JSON/schema, network failure, retry, duplicate-load suppression, and no usable unvalidated result; verify the loader can consume a supplied base-aware asset URL without fetching artwork.

### Shared Implementation

- [x] T008 Implement root/door types, schedule membership, normalization, and aggregated validation in `src/domain/edition.ts`, including unknown-field rejection and safe issue `code`, `path`, `date`, and `message` values, according to [`CalendarEdition.schemaVersion`](data-model.md#1-calendaredition--owner-maintained-root), [`CalendarEdition.id`](data-model.md#1-calendaredition--owner-maintained-root), [`CalendarEdition.name`](data-model.md#1-calendaredition--owner-maintained-root), [`CalendarEdition.year`](data-model.md#1-calendaredition--owner-maintained-root), [`CalendarEdition.doors`](data-model.md#1-calendaredition--owner-maintained-root), [`DailyEntry.date`](data-model.md#2-dailyentry--permanent-dated-door), and [`DailyEntry.discovery`](data-model.md#2-dailyentry--permanent-dated-door).
- [x] T009 Complete discovery/artwork parsing and the cross-field accompanying-text rule in `src/domain/edition.ts` according to [`MusicalDiscovery.title`](data-model.md#3-musicaldiscovery--replaceable-curated-content), [`MusicalDiscovery.creator`](data-model.md#3-musicaldiscovery--replaceable-curated-content), [`MusicalDiscovery.type`](data-model.md#3-musicaldiscovery--replaceable-curated-content), [`MusicalDiscovery.typeLabel`](data-model.md#3-musicaldiscovery--replaceable-curated-content), [`MusicalDiscovery.listeningUrl`](data-model.md#3-musicaldiscovery--replaceable-curated-content), [`MusicalDiscovery.trivia`](data-model.md#3-musicaldiscovery--replaceable-curated-content), [`MusicalDiscovery.note`](data-model.md#3-musicaldiscovery--replaceable-curated-content), [`MusicalDiscovery.artwork`](data-model.md#3-musicaldiscovery--replaceable-curated-content), [`Artwork.file`](data-model.md#artwork), [`Artwork.width`](data-model.md#artwork), and [`Artwork.height`](data-model.md#artwork); keep the validator independent of React, Node, storage, and the wall clock.
- [x] T010 Add a clearly labelled synthetic development edition in `src/content/edition.json`, expanding the example in `contracts/edition-content.md` into a complete schedule with both supplied and empty discoveries; validate it with `src/domain/edition.ts` and retain one owner-editable JSON source rather than a second editable schedule.
- [x] T011 [P] Implement `tooling/validate-edition-plugin.ts` and register it in `vite.config.ts` with build-only application and awaited `buildStart`: read the active JSON, call the shared validator, resolve artwork within the permitted directory, check local web-image existence, and fail publication via `this.error` with safe parse/date/field diagnostics; satisfy T006 through the normal build pipeline.
- [x] T012 [P] Implement `src/browser/edition-loader.ts` and `src/content/artwork.ts` with the `?url&no-inline` edition asset, same-origin fetch/unknown-value validation, retryable load state, a visit-pinned immutable snapshot, and a base-aware Vite artwork URL manifest that defers image bytes until display; satisfy T007 and the static-loading interface in `contracts/edition-content.md`.
- [x] T013 [P] Add source-owned labelled touch controls and status primitives in `src/components/TouchAction.tsx` and `src/components/StatusMessage.tsx`, plus shared typography/spacing/state tokens in `src/styles/calendar.css` imported by `src/style.css`; provide compatible document-flow/viewport fallbacks, readable wrapping, and the touch/readability behavior in `contracts/calendar-ui.md`.

**Checkpoint**: T005–T007 pass, the development edition builds through the shared validation gate, invalid fixture builds fail, and the loader never exposes invalid content. T011–T013 form a parallel wave after T008–T010; shared boundary tests precede their implementations.

---

## Phase 3: User Story 1 — Unbox Today's Musical Discovery (Priority: P1) — MVP

**Goal**: Present the dated calendar and deliver an intentional, complete, readable discovery with explicit listening and reliable return navigation.

**Independent Test**: With an injected active date and fresh in-memory progress, identify today's door, inspect a date-only preview, reveal it, read all text, activate the normal listening link, and return to the original door. Future routes reveal no selection details; repeated activation keeps the same discovery; empty/error paths offer recovery without marking a new opening. The same touch journey is exercised on the intended iPhone during final device verification.

### Tests for User Story 1

- [x] T014 [P] [US1] Add pure date/door behavior tests in `tests/unit/calendar.test.ts` for full device-local dates, UTC-positive/negative boundary examples, chronological doors, today's versus earlier availability, future populated/empty indistinguishability, and the opened-first state table in `data-model.md`; include unlimited nonchronological reveals and retained opened state after clock rollback.
- [x] T015 [P] [US1] Add UI/navigation contract tests in `tests/integration/calendar.test.tsx` for `contracts/calendar-ui.md`: initial 24-door labels, no automatic reveal or hidden DOM/link/artwork spoilers, guarded root/date/invalid fragments, intentional reveal, repeat activation, complete plain-text/type presentation, listening-link attributes without autoplay, return/browser-back scroll restoration, and known-door return on cold detail entry. Assert invalid/unknown date links offer Back to calendar only, without retry or substituted content; known released/opened doors with unavailable content offer retry and return, and calendar-load failures offer retry.
- [x] T016 [P] [US1] Add reveal-boundary tests in `tests/integration/reveal.test.tsx` for loading/disabled feedback, duplicate activation, failed rendering, cancelled/stale results, edition replacement, image failure, React Strict Mode replay, nontechnical unavailable/retry states, same-date document retry, and successful-view-only acknowledgement; assert an unopened entry still needs an intentional reveal after retry.

### Implementation for User Story 1

- [x] T017 [US1] Implement injectable local-date conversion/comparison and pure door derivation in `src/domain/calendar.ts` according to [LocalDate and DoorPresentation](data-model.md#5-derived-calendar-and-door-state), using edition/date identity and opened-first precedence; expose safe date/state presentation data separately from unrevealed discovery content and satisfy T014's door/date cases.
- [x] T018 [P] [US1] Implement `src/browser/navigation.ts` for `#calendar` and `#day/YYYY-MM-DD`, strict invalid-route handling with return-only feedback for invalid/unknown date links, fresh-date authorization hooks on every navigation, browser back/forward, captured calendar position/source date, orientation-aware door fallback, cold-detail return, and same-fragment reload for known-door content retry as defined by `contracts/calendar-ui.md`.
- [x] T019 [P] [US1] Implement the ordered calendar and labelled doors in `src/components/Calendar.tsx` and `src/components/CalendarDoor.tsx`, showing edition name/year, all required states, today's versus catch-up availability, and retained opened-unavailable markings using only the safe presentation model from `src/domain/calendar.ts`.
- [x] T020 [P] [US1] Implement date-only previews and complete readable discoveries in `src/components/DiscoveryPreview.tsx` and `src/components/DiscoveryView.tsx` per `contracts/calendar-ui.md` and the validated discovery/artwork definitions in `data-model.md`: separate trivia/note sections, type labels, full plain text, explicit new-context Listen anchor, decorative deferred artwork with reserved dimensions, image-error fallback, and reachable return actions.
- [x] T021 [US1] Implement visit-local orchestration in `src/app/useCalendarSession.ts`: injected loader/clock/navigation boundaries, an authoritative in-memory opened-date set, preview/revealing/readable/locked/unavailable transitions, stable edition/date selection, duplicate suppression, and generation-based cancellation on navigation or snapshot replacement; attempts and previews must not add opened progress.
- [x] T022 [US1] Implement `src/app/ReadableDiscovery.tsx` and `src/app/DiscoveryBoundary.tsx` using the successful-view commit rule in `data-model.md`: reauthorize from the fresh clock before candidate paint in a narrow layout effect, require the active visible view's required text and listening action, acknowledge idempotently outside renders/reducers, and reject hidden/stale/cancelled/error candidates while preserving already successful readable content.
- [x] T023 [US1] Wire the loader, calendar, previews, guarded readable boundary, navigation, and visit-local session in `src/app/CalendarApp.tsx`, `src/App.tsx`, and `src/main.tsx`; provide first-load retry and discovery document-reload retry, unavailable/locked feedback and disabled pending actions, preserve current content on observable listening-action failure, and keep every visitor message experience-focused.
- [x] T024 [US1] Update the existing `src/App.test.tsx` smoke check for the integrated calendar entry point, run it with `tests/unit/calendar.test.ts`, `tests/integration/calendar.test.tsx`, and `tests/integration/reveal.test.tsx`, and resolve failures so US1's independent journey and failure paths pass without a storage adapter or live listening service.

**Checkpoint**: A visitor can intentionally reveal and revisit discoveries within the current visit; future selection details remain withheld across navigation and failed attempts. This is the core demo increment. Automatic lifecycle scheduling and cross-visit persistence arrive in US2 and US3.

---

## Phase 4: User Story 2 — Anticipate the Next Day (Priority: P1)

**Goal**: Explain the next scheduled opening and keep eligibility current across midnight, resume, travel/clock changes, and the end of the season.

**Independent Test**: Without persistent storage or external services, control dates before December 1, around midnight, on December 24–25, and in later years. Confirm visible refresh within 60 seconds, fresh authorization before display after resume/rollback, correct next-opening messaging, unrestricted earlier catch-up, and no annual reset or content expiry.

### Tests for User Story 2

- [x] T025 [P] [US2] Extend `tests/unit/calendar.test.ts` with schedule and count cases for November 30, December 1/10/23/24/25, and January/December in later years: first/next/no-next opening, local-midnight semantics, incomplete progress after an ended schedule, empty dates, and the distinction between all dates released and all doors opened. Add UI assertions in `tests/integration/calendar.test.tsx` for SC-007's visible next-opening, unrestricted catch-up, and post-season-availability wording after a December 1–23 reveal, without visitor evaluation controls.
- [x] T026 [P] [US2] Add lifecycle integration tests in `tests/integration/lifecycle.test.tsx` with controlled local clocks and fake timers for visible midnight refresh, hidden timer suspension, focus/visibility/pageshow refresh, back/forward restoration, time-zone/clock correction, rollback between activation and commit, hidden completion followed by resume, and cleanup/effect replay; assert no release observation alone records progress and no stale unopened content paints.

### Implementation for User Story 2

- [x] T027 [P] [US2] Implement schedule derivation in `src/domain/calendar.ts` according to [`CalendarSchedule.phase`](data-model.md#calendarschedule), [`CalendarSchedule.nextOpeningDate`](data-model.md#calendarschedule), [`CalendarSchedule.openedCount`](data-model.md#calendarschedule), and [`CalendarSchedule.allDoorsOpened`](data-model.md#calendarschedule), satisfying T025 without tying eligibility to elapsed hours, previously observed dates, or content presence.
- [x] T028 [P] [US2] Implement the injectable browser clock subscription in `src/browser/clock.ts` with the design's 30-second visible polling, immediate visible/focus/pageshow refresh, fresh local-component reads, hidden-page suspension, and complete listener/timer cleanup; reuse the local-date boundary established in US1.
- [x] T029 [US2] Add `src/components/ScheduleMessage.tsx` for before-season first opening, December 1–23 next date at midnight, the final scheduled date, and ended-season catch-up/revisits; consume the derived schedule without promising supplied content or equating an ended schedule with all doors opened, following `contracts/calendar-ui.md`.
- [x] T030 [US2] Integrate clock refresh and schedule messaging in `src/app/CalendarApp.tsx`, `src/app/useCalendarSession.ts`, and `src/app/ReadableDiscovery.tsx`; refresh on navigation/resume, reauthorize pending unread discoveries before display, preserve successful readable discoveries through rollback, and satisfy T026's timing and lifecycle cases.

**Checkpoint**: The release schedule remains correct without reload during active use and on return, including after the final date and in later years. US2 can be verified with fresh or seeded in-memory opened dates independently of US3 storage.

---

## Phase 5: User Story 3 — Catch Up and Return to Favorite Discoveries (Priority: P2)

**Goal**: Silently restore successful openings across visits, retain usable progress through storage failure, and display the latest supplied content across owner edits/deletion/restoration.

**Independent Test**: With controlled December 10 and post-season dates, open several supplied doors out of order, remount/reload with retained storage, roll the date backward, and load add/edit/delete/restore snapshots of the same edition. Confirm current content and opened markings, no repeat reveal for retained openings, partial salvage, edition separation, and a usable silent in-memory fallback. Real tab/browser closure is verified in the production-browser task rather than inferred from jsdom.

### Tests for User Story 3

- [x] T031 [P] [US3] Add envelope/merge behavior tests in `tests/unit/progress.test.ts` from `contracts/reveal-progress.md`: correct and wrong edition/version, unknown extra envelope fields, wrong shapes, mixed invalid elements, duplicate/unknown dates, valid empty/future opened doors, stable sorted serialization, and no time/content-based expiry or invalidation.
- [x] T032 [P] [US3] Add adapter contract tests in `tests/integration/progress-store.test.ts` for the exact edition-scoped key, unavailable getter/read/write, malformed JSON, no eager initialization rewrite, union with recoverable same-edition data before writes, untouched other-edition keys, and monotonic memory despite later read/write failures.
- [x] T033 [P] [US3] Add persistence journey tests in `tests/integration/persistence.test.tsx` for successful committed-view saving, remount/restore, nonchronological catch-up during and after the season, repeated visits, rollback with retained opened dates, cleared/invalid/unavailable storage, no progress on failed reveals, and zero saving-related messages while reading/listening remain usable.
- [x] T034 [P] [US3] Add deployment-continuity tests in `tests/integration/maintenance.test.tsx` loading successive synthetic add/edit/delete/restore snapshots with unchanged edition/date identities, including empty/future dates, rollback, post-season visits, and document-retry semantics; assert current supplied content, retained opened-unavailable markings, no repeated reveal for restored opened dates, unchanged other-door progress, and normal rules for unopened dates.

### Implementation for User Story 3

- [x] T035 [US3] Implement pure envelope validation, per-element salvage, set union, and canonical serialization in `src/domain/progress.ts` according to [`RevealProgress.schemaVersion`](data-model.md#4-revealprogress--independent-browser-state), [`RevealProgress.editionId`](data-model.md#4-revealprogress--independent-browser-state), and [`RevealProgress.openedDates`](data-model.md#4-revealprogress--independent-browser-state), including the forward-tolerant extra-field behavior in `contracts/reveal-progress.md`.
- [x] T036 [US3] Implement `src/browser/progress-store.ts` per `contracts/reveal-progress.md`: obtain storage inside the failure boundary, read only `music-advent:progress:v1:<editionId>`, restore silently, merge observed valid progress before writes, persist only after an in-memory successful opening, and preserve current-visit successes on every failure without initialization writes or visitor notifications.
- [x] T037 [US3] Integrate the progress adapter in `src/app/useCalendarSession.ts`, restoring before initial door derivation and persisting through the existing idempotent readable-view acknowledgement; keep memory monotonic for the same edition, scope a different edition separately, and leave eligibility/catch-up independent of whether progress was saved.
- [x] T038 [US3] Complete restored-progress and deployment-continuity integration in `src/app/CalendarApp.tsx`: directly display the current snapshot for retained opened dates, preserve opened markings when empty, reload the same date on retry, and require an intentional reveal only for eligible unopened entries; satisfy `tests/integration/persistence.test.tsx` and `tests/integration/maintenance.test.tsx` without persisting content snapshots or build identifiers.

**Checkpoint**: All three stories work together. Persistence succeeds normally and degrades silently; changing supplied content never changes the permanent door identity or clears valid opened history.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Finalize owner content and operational guidance, then collect the required quality, production-browser, Safari, and performance evidence.

**2026-11-23 owner decision for the T039–T041 checkpoint**: T039 remains blocked by two separate dependencies: the owner wants to refine the edition's door data model, and curated content is not ready. Identity fields have been selected locally in `src/content/edition.json`; its retained synthetic door data is not approved production content. Listening-destination confirmation and intentional empty-date approval remain pending. Continue independent T040–T041 checks against the current approved model, then stop before T042. See [checkpoint evidence](implementation-evidence.md#phase-6--owner-decisions-documentation-and-automated-gates-t039t041).

**2026-11-23 subsequent T042–T045 execution**: The owner authorized independent release verification beyond that stopping point. Fresh automated gates and the JavaScript size sub-gate pass. Owner-operated Chrome root/subdirectory reveal/catch-up/reload/tab-closure and SC-007 checks provide partial browser evidence; one Lighthouse report is preserved. T042–T044 remain unchecked for the outstanding browser, physical-SE, layout and performance checks. T045's full acceptance matrix is complete and explicitly records blocked release readiness. See [release verification evidence](implementation-evidence.md#phase-6--release-verification-t042t045) and [remaining run sheet](release-checks.md). T039 remains blocked.

**2026-11-23 subsequent model decision**: The owner accepted the existing edition data model and withdrew the refinement request; see [the clarification](spec.md#session-2026-11-23). This supersedes the model-refinement blocker recorded above. The owner subsequently reconfirmed that curated production content is not ready, so T039 remains deferred and unchecked. Resume when owner-supplied production content is available; intentional empty-date approval, listening-destination confirmation, and publication-readiness evidence are also required for completion.

- [ ] T039 Obtain the owner's production edition ID/year/display name and locally supplied curated content, replace the labelled development sample in `src/content/edition.json` and any referenced `src/content/artwork/` assets, and record publication-readiness and owner confirmation of each new/changed listening destination in `specs/001-music-advent-calendar/implementation-evidence.md`; validate complete or intentionally empty schedules and keep identity stable through later edits, without copying personal prose or destination URLs into evidence.
- [x] T040 Update `readme.md` and `specs/001-music-advent-calendar/quickstart.md` for the implemented paths, exact Node selection/verification in every shell, `vp pm ci` and Vite+ checks, existing CI/manual deployment workflow, content authoring/build diagnostics, edition/date continuity, build-pinned reload/retry behavior, whole-artifact/subdirectory verification, Safari support, and actual remaining release gates; preserve hosting decisions and reference the existing deployment procedure.
- [x] T041 Run `vp fmt --check`, `vp check`, `vp test run`, and `vp build` after selecting and verifying the exact `.nvmrc` version in that shell, resolve applicable failures, and record actual outcomes in `specs/001-music-advent-calendar/implementation-evidence.md`; confirm malformed synthetic content rejects publication, the JSON emits as a separate hashed asset, generated CSS contains the required utilities/prefixes, and strict checks cover app/tests/config/tooling.
- [ ] T042 Execute `specs/001-music-advent-calendar/quickstart.md` sections 3–4 against production artifacts at root and subdirectory URLs, using isolated synthetic deployment variants for destructive cases; record first use, any-order catch-up, midnight/resume, reload/tab/browser closure, rollback, add/edit/delete/restore, retry, failed imagery, post-season/new-year access with and without progress, and explicit listening in `specs/001-music-advent-calendar/implementation-evidence.md`, including browser console-warning review and observed base-aware JSON/artwork/navigation behavior.
- [ ] T043 Perform the touch/readability journey from `specs/001-music-advent-calendar/quickstart.md` section 5 at 320 × 568, 375 × 667, 568 × 320, and 667 × 375 CSS pixels, including the 375 × 667 2× touch target; verify semantic labelled controls, long text, target sizes, scroll return, rotation, visible Safari controls, and reachable actions, then record intended-physical-iPhone and oldest-supported Safari results plus actual generation/viewport/OS/browser versions in `specs/001-music-advent-calendar/implementation-evidence.md`; collect SC-001's first-use timing with the intended visitor. Verify SC-007 through developer inspection of the visible calendar wording per quickstart section 4.10 and T025's UI assertions, without visitor evaluation or response collection.
- [ ] T044 Measure the production baseline against T001 in `specs/001-music-advent-calendar/implementation-evidence.md` following `specs/001-music-advent-calendar/quickstart.md` section 6: unique eager JavaScript gzip ≤250 KiB, separately reported JSON/artwork, three cold mobile Lighthouse runs with median LCP ≤2.5 s/CLS ≤0.1/TBT ≤200 ms, and load/reveal/return/refresh traces for tasks >50 ms. Execute the canonical [SC-005 calendar and reveal measurement protocol](quickstart.md#sc-005-calendar-and-reveal-protocol) using T004's fixed `sc005-v1` fixture in an isolated immutable production build, physical first-generation SE/A9 at native CPU speed, iOS 15.8.x Safari, 320 × 568 at 2×, calibrated 10/1 Mbit/s network with 100 ms added RTT and zero configured loss, and the fixed December 24, 2026 noon UTC date. Capture correlated Safari timelines/screen recordings for C01–C03 navigation-to-qualifying-calendar-paint (median ≤2.5 s) and R01–R20 first reveals of days 01–20, from the originating activation timestamp including input queueing to complete readable paint (≥19/20 ≤1 s), with the protocol's full cache/progress/document reset before every sample and ready-preview setup before each reveal. Record build/fixture digests, exact environment/capture versions, calibration/reset evidence, all indexed samples including slow/failed attempts, uncertainty upper bounds and trace/frame references; follow the protocol's full-batch remeasurement policy, block acceptance when required evidence is missing, and mitigate measured regressions before accepting the gate.
- [x] T045 Complete the acceptance-to-evidence matrix in `specs/001-music-advent-calendar/implementation-evidence.md` for US1–US3, maintenance scenarios, FR-001–015, QR-001–005, and SC-001–007; link actual command/browser/device/performance results, distinguish deterministic simulation from real Safari/closure evidence, and identify any unavailable or failing release gate explicitly before declaring the feature release-ready.

**Checkpoint**: Required checks have evidence from the actual build/environment. Unavailable devices, missing owner confirmation, and failed budgets remain explicit blockers to their corresponding release gates.

---

## Dependencies & Execution Order

### Phase Dependencies

```text
Phase 1: Setup (T001–T004)
             |
Phase 2: Foundation (T005–T013)
             |
Phase 3: US1 / core reveal (T014–T024)  <-- MVP checkpoint
             |
             +---------------------------+
             |                           |
Phase 4: US2 / scheduling          Phase 5: US3 / continuity
         (T025–T030)                       (T031–T038)
             |                           |
             +---------------------------+
                         |
Phase 6: Owner content, quality and release evidence (T039–T045)
```

- Default single-trunk order is Setup → Foundation → US1 → US2 → US3 → Polish.
- US1 depends only on the shared foundation and supports its complete current-visit journey without later stories.
- US2 depends on US1's door/reveal/navigation boundaries, but not US3 persistence; use injected in-memory progress for independent tests.
- US3 depends on US1's successful-view boundary and existing any-order reveal behavior, but not US2's polling or schedule messaging; use a fixed injected date for independent tests.
- US2 and US3 can develop their distinct tests and pure/adaptor modules concurrently after US1. Serialize their shared orchestration edits: T030 before T037–T038 in the default order. This avoids conflicts in `src/app/CalendarApp.tsx` and `src/app/useCalendarSession.ts`.
- T039–T040 precede final checks. T041 precedes production evidence tasks T042–T044, which use the same verified code revision; synthetic variants, including T044's SC-005 fixture build, use the same checked production pipeline in isolated validation directories with their own recorded artifact digests. T044 additionally depends on T004's fixed performance fixture and uses one immutable artifact throughout each SC-005 batch. T045 closes the evidence review. Record a blocker if owner/device access is unavailable, while continuing independent checks that remain feasible.

### Within-Phase Ordering

| Phase      | Dependency-ready execution waves                                                                         |
| ---------- | -------------------------------------------------------------------------------------------------------- |
| Setup      | T001 → T002/T003/T004 in parallel                                                                        |
| Foundation | T005/T006/T007 in parallel → T008 → T009 → T010 → T011/T012/T013 in parallel → boundary/build checkpoint |
| US1        | T014/T015/T016 in parallel → T017 → T018/T019/T020 in parallel → T021 → T022 → T023 → T024               |
| US2        | T025/T026 in parallel → T027/T028 in parallel → T029 → T030                                              |
| US3        | T031/T032/T033/T034 in parallel → T035 → T036 → T037 → T038                                              |
| Polish     | T039 → T040 → T041 → T042 → T043 → T044 → T045                                                           |

Tests are written before their implementation. A missing module can be a temporary test-first setup failure, but verify the intended behavior assertions fail before considering the implementation exercised. Domain models precede adapters; independent components precede shared orchestration. No runtime endpoint phase is needed for the static asset/UI/storage contracts.

### Contract and Acceptance Mapping

| Design surface                                               | Implementing tasks               | Behavior/evidence tasks    | Story ownership                      |
| ------------------------------------------------------------ | -------------------------------- | -------------------------- | ------------------------------------ |
| `contracts/edition-content.md` authoring/publication         | T008–T011, T039                  | T005–T006, T041–T042       | Shared foundation; owner maintenance |
| `contracts/edition-content.md` static loading/retry          | T012, T023                       | T007, T016, T042           | US1; deployment continuity in US3    |
| `contracts/calendar-ui.md` navigation/reveal/listening       | T017–T023                        | T014–T016, T024, T042–T043 | US1.1–7                              |
| `contracts/calendar-ui.md` release/schedule/lifecycle        | T027–T030                        | T025–T026, T042            | US2.1–6                              |
| `contracts/reveal-progress.md` storage and successful reveal | T021–T022, T035–T038             | T016, T031–T033, T042      | US1 success boundary; US3.1–6        |
| Content add/edit/delete/restore and permanent identity       | T008–T012, T037–T039             | T034, T042                 | US3.7; maintenance 1–6               |
| Touch, readability, browser support, and timing              | T002, T013, T018–T023, T028–T030 | T043–T044                  | QR-001–005; SC-001, SC-005–007       |

---

## Parallel Example: User Story 1

After foundation, write T014 (`tests/unit/calendar.test.ts`), T015 (`tests/integration/calendar.test.tsx`), and T016 (`tests/integration/reveal.test.tsx`) together. After T017 establishes door/date interfaces, implement these disjoint slices together:

```text
T018: src/browser/navigation.ts
T019: src/components/Calendar.tsx and src/components/CalendarDoor.tsx
T020: src/components/DiscoveryPreview.tsx and src/components/DiscoveryView.tsx
```

Join before session/commit-boundary wiring in T021–T024; do not parallelize edits to shared orchestration.

## Parallel Example: User Story 2

After US1, write T025 (`tests/unit/calendar.test.ts`) and T026 (`tests/integration/lifecycle.test.tsx`) together. Then run the pure schedule and browser clock tasks concurrently:

```text
T027: src/domain/calendar.ts
T028: src/browser/clock.ts
```

Join before schedule presentation and app integration in T029–T030.

## Parallel Example: User Story 3

After US1, the four independent test files can be prepared together:

```text
T031: tests/unit/progress.test.ts
T032: tests/integration/progress-store.test.ts
T033: tests/integration/persistence.test.tsx
T034: tests/integration/maintenance.test.tsx
```

Progress model → adapter → session integration remains sequential within US3. Its domain/adapter work in T035–T036 can overlap US2's T027–T029 because those files are disjoint; finish US2's shared app edits before US3's shared integration.

---

## Implementation Strategy

### MVP First — User Story 1

1. Complete T001–T013 to establish compatible tooling, validated synthetic content, static loading, and shared UI primitives.
2. Complete T014–T024 for the intentional reveal/listen/return journey and current-visit opened state.
3. Demonstrate US1 with controlled dates and synthetic content; verify its independent acceptance criteria before adding more behavior.
4. Treat this as the smallest useful demo, not completion of the feature's scheduling, persistence, or release gates.

### Incremental Delivery

1. **Foundation**: The same canonical content validator protects publication and browser loading.
2. **US1**: Deliver complete intentional discovery and guarded navigation.
3. **US2**: Add live schedule anticipation and lifecycle date correctness without changing the success boundary.
4. **US3**: Add silent cross-visit continuity and current-content restoration without changing release rules.
5. **Polish**: Finalize owner content, verify the combined build, and collect actual Safari/touch/performance evidence before release.

### Parallel Team Strategy

Use only the dependency-ready waves above. Agree on validated edition, safe door presentation, injectable browser boundaries, and successful-view acknowledgement interfaces before splitting work. Share one trunk; serialize shared-file integration and evidence-document writes.

## Notes

- Every authored constrained field and each derived `CalendarSchedule` field has a resolving canonical citation in T008, T009, T027, or T035.
- Boundary diagnostics identify safe date/field categories; visitor feedback follows the UI contract, including silent progress failures.
- Use deterministic synthetic data for failure/deployment tests. Keep the owner's content source intact during destructive checks.
- Run relevant tests at each checkpoint and the full Vite+ gates after integration. Documentation-only task generation itself requires document/format validation, not application implementation or device claims.
