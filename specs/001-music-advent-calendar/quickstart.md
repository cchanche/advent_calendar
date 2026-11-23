# Quickstart and Validation Guide

## Status and prerequisites

This is the Phase 1 validation guide for extending the existing starter. `index.html`, `src/main.tsx`, `src/App.tsx`, `src/style.css`, `src/App.test.tsx`, strict `tsconfig.json`, Vite configuration, public metadata/icons, and `.github/workflows/ci.yml` already exist. Check/test/build commands can run now. Calendar modules and fixtures, their acceptance tests, content validation, and legacy-Safari configuration are implementation deliverables; a starter pass does not prove them. See the [repository inventory](plan.md#existing-repository-baseline-inspected-2026-11-19). This plan claims no runtime/build/browser/performance result.

- Use the repository root as the working directory and work directly on `main`; do not create a feature branch.
- In **every shell**, load nvm and select the **exact** `.nvmrc` version, currently **24.22.3**, before running any project command. Verify it, rather than relying on the parent shell or a compatible minimum. Retain nvm and standalone global `vp`; use `vp pm ci` with `package-lock.json`.
- The user selected Safari on iOS 15.8.x+ during planning. Implement Tailwind 3.4/PostCSS/Autoprefixer and the `safari15.6`/`ios15.6` production capability targets in [research.md](research.md) first. This is an implementation prerequisite, not an assertion that the current Tailwind 4 scaffold supports that browser.
- Have the intended physical iPhone SE for final release checks and an oldest-supported Safari environment for the compatibility smoke check. Record actual OS/browser versions; screen-size simulation alone is insufficient.
- Use complete synthetic fixture content for repeatable boundary and deployment-change tests. The fixtures listed below are implementation deliverables, not existing files.
- Use a static host for the complete production `dist/`; no application server is needed. For performance lab results, use Chrome DevTools Lighthouse with the same browser/tool version and mobile settings for all three runs.

See [data-model.md](data-model.md), [content contract](contracts/edition-content.md), [progress contract](contracts/reveal-progress.md), and [UI contract](contracts/calendar-ui.md) for the expected states and data rules.

## 1. Install and run

Run this selection preamble in every new shell, including shells used only for checks, builds, measurements, or planning scripts. All later command blocks assume it has succeeded in that same shell:

```bash
export NVM_DIR="$HOME/.nvm"
. "$NVM_DIR/nvm.sh"
nvm use "$(cat .nvmrc)" || exit 1
node --version
test "$(node --version)" = "v$(cat .nvmrc)" || exit 1
```

If the pinned version is absent, run `nvm install "$(cat .nvmrc)"` and repeat the selection/verification preamble. Do not change global defaults or switch Node managers. Then install and start development:

```bash
vp pm ci
vp dev
```

The owner runs `vp dev` in a visible terminal; an agent asks them to start it when needed. The current app shows the starter page and disclosure. After implementation, expect a calendar-loading state followed by the configured edition's 24 dated doors. The real local date determines unopened-door eligibility. A first load reveals no musical details. Calendar-load failures and known released/opened doors with unavailable content show experience-focused feedback and retry. Invalid/unknown date links offer **Back to calendar** only.

Before feature changes, record the starter baseline; before merge, run the same existing checks against the feature:

```bash
vp check
vp test run
vp build
```

Expected now: format/lint/types cover the existing source and Vite config, the starter test runs, and the starter builds. Expected after implementation: strict coverage extends to feature tests/tooling/Tailwind config, deterministic calendar acceptance tests pass, and the production build validates the active edition/assets and rejects malformed supplied content. `vp check` validates formatting without modifying files; `vp fmt` alone is not format-check evidence. The constitution's `npm run check`, `npm run test`, and `npm run build` aliases invoke these same tools. Existing CI already runs clean install/check/test/build for PRs and pushes to `main`; a successful `main` push uploads `dist/` with 30-day retention. Extend that pipeline rather than adding a second CI system. Keep its Vite+ version aligned when upgrading the project pin.

Run the production artifact locally for rehearsal:

```bash
vp preview --host 127.0.0.1 --port 4173 --strictPort
```

Open `http://127.0.0.1:4173/` locally. For the intended phone, serve the same production artifact at an existing reachable static test deployment. Do not treat the preview server as required production infrastructure. Also validate a subdirectory deployment to exercise `base: './'`, JSON/artwork URLs, fragments, and refreshes.

## 2. Deterministic automated acceptance scenarios

Use injected clocks, fake timers, stub storage, and controllable fetch responses/deferred promises in the existing `vite-plus/test` runner. No test waits for an actual December day or contacts a listening service. Browser lifecycle and UI interactions use the existing Testing Library/jsdom setup; physical layout checks are in section 5.

| Group / planned file                      | Runnable scenario after implementation                                                                                                                                   | Expected result / coverage                                                                                                                             |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `tests/unit/edition.test.ts`              | Full, partly empty, and all-empty 24-door fixtures; missing/duplicate/out-of-schedule dates; malformed field/type/link/note; missing artwork reference at build boundary | Valid empty days pass; each invalid case fails with affected date/field; FR-001, 013–014; maintenance 1–4; SC-004                                      |
| `tests/unit/calendar.test.ts`             | November 30, December 1, December 10, December 23–25, January and December of a later year                                                                               | Correct schedule phase, today/catch-up labels, next date/midnight text, no quota or annual reset; FR-002, 004–007, 011; US2.1–6                        |
| `tests/unit/calendar.test.ts`             | UTC-positive/negative local boundaries, time-zone change, clock forward without reveal, then backward; previously opened and empty dates                                 | Full local-date comparisons; only actual opened progress overrides rollback; US1.5, US2.4, US3.6                                                       |
| `tests/unit/progress.test.ts`             | Normal restore, mixed valid/invalid entries, wrong edition/version, malformed JSON, unknown dates, duplicates, empty/future known dates; throwing getter/read/write      | Partial salvage, edition separation, no expiry, silent fallback, memory retained; FR-010, 012; US3.1, 3, 4–6                                           |
| `tests/integration/calendar.test.tsx`     | Load calendar; inspect all labels/DOM; select today; reveal; repeat activation; listen; return; catch up in nonchronological order                                       | No unrevealed detail leakage or autoplay; complete readable text and type; deterministic assignment; scroll return; US1.1–4, 6–7; US3.2                |
| `tests/integration/lifecycle.test.tsx`    | Fake time crosses midnight while visible; simulate focus, visible, pageshow, hidden completion, and clock rollback before commit                                         | Refresh ≤60 s; all navigation/reveal guards use fresh date; hidden/stale/cancelled work cannot open a door; FR-005–006; US2.3–4                        |
| `tests/integration/reveal.test.tsx`       | Loading and duplicate suppression; missing/invalid request; render error; navigate away before completion; retry; image error; Strict Mode replay                        | No failed/stale opening recorded; recoverable nontechnical feedback; successful committed text creates one opened date; FR-003, 008–010, 015           |
| `tests/integration/maintenance.test.tsx`  | Load content A, edit to B, delete, restore while preserving edition/date and stored progress; repeat with backward clock and after December 24                           | Latest supplied content, permanent doors, preserved opened markings, unavailable retry, no repeat reveal for retained openings; maintenance 5–6; US3.7 |
| `tests/integration/build-content.test.ts` | Exercise the local build plugin with valid/invalid fixture files and missing artwork                                                                                     | Active valid edition passes; invalid data fails publication with diagnostics using the same domain validator; FR-014                                   |

Run the suite through `vp test run`. Tests should assert observable outcomes, not exact component internals. Listening navigation can be asserted as a normal link; third-party availability is exercised manually, never as a live automated dependency.

## 3. Owner publication validation

Prepare fixture variants during implementation: a complete edition, one with null days, an all-empty edition, invalid schedule/content cases, and successive add/edit/delete/restore snapshots sharing the same ID/year/dates. Keep fixture text and links synthetic.

In an isolated temporary validation directory, use the same `vp build` pipeline with each fixture selected as the active edition. Select the exact Node pin in that shell too. Keep source work on `main` and the owner's active content intact:

1. Complete edition: build succeeds; owner confirms each real listening destination before actual publication.
2. Some/all discoveries null: build succeeds with all 24 doors present.
3. Missing December date, duplicate date, another-year date, or December 25: build fails and identifies the affected date/path.
4. Missing title/creator/type/listening URL, unsupported type, incomplete/non-web URL, blank trivia/note, or missing required `other` label: build fails with the field/date and reason.
5. Correct all issues: build succeeds. Never deploy stale `dist/` from an earlier successful run after a failed build.
6. Add/modify/delete/restore discovery content in successive complete deployments: reload or tap the unavailable retry action and confirm the current snapshot is used. Keep the same edition ID and dated door. Preserve the actual edition source in its normal working copy.

The expected structural contract is [edition-content.md](contracts/edition-content.md). Automated URL syntax acceptance does not replace the owner's check that the link identifies the intended music.

## 4. Production-browser critical journey

Use a complete synthetic edition with a chosen year and a controllable browser/device local date for boundary runs. Keep clock overrides in test adapters/fixtures only; no visitor-facing production date override is needed. On physical-device runs, set the test device's date as needed and record it. Record release identifier, scenario, environment, and outcome for each check.

1. **First use, December 10**: Set the local date to December 10 of the edition's year and start with no progress and today's discovery populated. All 24 dates are present. Populated December 1–10 doors are intentionally revealable in any order; December 11–24 are locked. Open day 10, read the complete note/trivia, tap Listen, return to the app and then the calendar. Confirm no autoplay, correct scroll return, and next scheduled date at midnight. First-time user identifies/reveals today's selection and finds the text/listening action within 30 seconds of seeing the calendar, using touch without assistance (SC-001). Assess this timing target only during December 1–24 of the edition's year with today's discovery populated and unopened; record it as not applicable otherwise and assess the existing availability, waiting, and catch-up requirements.
2. **Catch-up and duplicate actions**: Open days 3, 8, and 1 in that order. Revisit and rapidly activate the same entry. Confirm no daily limit, no replacement discovery, and unchanged future dates.
3. **Midnight/resume**: Leave December 10's calendar visible just before midnight. Day 11 updates within 60 seconds. Repeat after backgrounding and returning, plus back/forward restoration; reveal eligibility is current before details are shown.
4. **Saved continuity**: Open several doors; reload; close/reopen the tab; close/reopen Safari. Retained progress stays opened and readable. Move the local date before those releases and repeat: opened entries remain readable, unopened future dates stay locked.
5. **Content maintenance**: On the same edition/date, deploy revised content, then null, then restored content; load each deployment. Opened status persists, revised/restored text needs no repeat reveal, null content is unavailable with retry, and future unopened doors remain locked. Repeat after clock rollback and after the season.
6. **End of season**: On December 24, show no further scheduled release; on December 25 and in a later year, with and without progress, all populated dates remain intentionally revealable/revisitable and empty doors remain unavailable. Do not equate an ended schedule with all doors opened.
7. **Unavailable content**: Exercise a missing/invalid edition asset and confirm calendar unavailable with **Try again**. With a valid edition loaded, use malformed/unknown fragments and an out-of-schedule date such as December 25: show unavailable feedback and **Back to calendar** only, with no retry. For known released or previously opened doors with empty content or failed display, offer **Try again** and **Back to calendar** while retaining any opened marking; unopened future doors remain locked. A bare root or `#calendar` still opens the calendar normally. Exercise unavailable imagery and confirm complete readable text. Check applicable loading/disabled states, no substituted discovery, and no progress from a failed reveal. Content retry follows current date/restored-progress rules and can load a corrected deployment, but still-empty content remains unavailable.
8. **Storage failures**: Use automated adapter scenarios for getter/read/write errors and synthetic malformed stored values. Verify the corresponding real-browser clear-progress scenario: a fresh visit still permits all otherwise eligible reveals, with zero storage explanations or recovery prompts. Current-visit successes remain usable on write failure in integration tests.
9. **Listening service**: Confirm the owner's chosen destination opens only on tap. If the external destination is unavailable or requires an account, the calendar's original readable page remains available with a link to try again.
10. **Self-explanatory calendar**: The developer uses the synthetic edition on December 10 of its year, successfully reveals a populated discovery, and returns to the calendar. Inspect the visible wording for all three SC-007 facts: the next opening is December 11 at local midnight; earlier populated releases can be opened in any order without a daily limit; and supplied discoveries remain available for catch-up and revisiting after December 24. Verify the wording with UI assertions and rendered-interface inspection; record the scenario and outcome. This check requires no visitor participation, questions, coaching, survey, rating, or response collection.

## 5. Small-screen and Safari compatibility

Validate all of these CSS viewports, with long titles, a long unbroken word, multiple trivia paragraphs, a long personal note, and artwork both present and absent:

- 320 × 568 and 375 × 667 portrait.
- 568 × 320 and 667 × 375 landscape.

Expected: no horizontal scroll for ordinary content, no concealed text, no clipped/unreachable controls, every target ≥44 × 44 CSS pixels, meaningful text state labels, successful touch reveal/listen/retry/return, and correct scroll restoration after an orientation change. Check with Safari browser controls visible and after returning from the external listening destination. Essential access never waits for animation.

Record the oldest-supported Safari smoke journey and the intended physical iPhone SE journey against the production output. Check computed layouts and real interactions, not just successful JavaScript parsing. Browser emulation and jsdom cannot verify older WebKit CSS support or physical touch behavior.

For the oldest-supported run, prefer a first-generation SE on iOS 15.8.x; record OS version and actual Safari/WebKit version separately. Check generated utility CSS/prefixes, viewport fallbacks, and all used browser APIs. The explicit Vite production target does not establish legacy support for the development server. Confirm the same production artifact also works on the intended phone when that is a newer SE.

## 6. Performance evidence

Use the production artifact and representative long content/artwork. The first implementation establishes the baseline; later loading/rendering/dependency changes record before/after comparisons. Record release, device/CPU, OS, browser/Lighthouse version, viewport, connection/throttling profile, cache state, and results.

### JavaScript budget

Measure the unique gzip-compressed application JavaScript resources requested for the entry view, including vendor chunks, module preloads, and startup dynamic imports. Exclude source maps; report edition JSON and artwork separately so deferring them does not hide their effect on page load. Required entry total: **≤250 KiB (256,000 bytes)**.

A quick conservative upper-bound measurement over all production JS can be run from the repository root:

```bash
python3 - <<'PY'
from pathlib import Path
import gzip
files = list(Path('dist').rglob('*.js'))
if not files:
    raise SystemExit('No production JavaScript found')
total = sum(len(gzip.compress(path.read_bytes(), mtime=0)) for path in files)
print(f'All production JavaScript gzip: {total} bytes ({total / 1024:.1f} KiB)')
PY
```

If this total is within budget, the entry subset is also within budget. If it exceeds budget, identify the actual eager request closure from a cold production-browser network recording and sum each unique resource once; do not exclude eagerly requested “lazy” chunks by name alone. The complete first-load performance gates still apply.

### Lighthouse mobile laboratory gate

1. In Chrome DevTools Lighthouse, use mobile navigation/performance mode and its standard mobile throttling preset; keep settings and tool version fixed. Clear browser cache/site data for each of three cold runs. Export reports.
2. Record the median metric across the three runs: **LCP ≤2.5 s, CLS ≤0.1, TBT ≤200 ms**. Compare raw values, not just the aggregate score.

This constitution-defined Chromium mobile lab is independent of SC-005's physical-Safari protocol below. LCP is not automatically calendar visibility. Neither lab emulation nor this timing reference replaces the intended visitor's Safari touch/compatibility journey.

### SC-005 calendar and reveal protocol

**Owner-confirmed choices, 2026-11-19**: Physical first-generation SE, native CPU, controlled network, independent cold/no-progress reset before each attempt, remote Safari timeline capture plus correlated screen recording, fixed synthetic edition and December 24/noon/UTC test date. Keep **median calendar ≤2,500 ms across three first visits** and **at least 19 of 20 reveals ≤1,000 ms**. These are unchanged SC-005 thresholds. This section is the canonical procedure for the plan and UI contract.

#### Fixed environment and capture

| Condition       | Required setting / evidence                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Device / CPU    | Physical first-generation iPhone SE, Apple A9 at native speed; no emulated or artificial CPU slowdown. Record device generation and exact installed iOS 15.8.x plus Safari/WebKit versions separately.                                                                                                                                                                                                                                                                                                                                            |
| Display / state | Portrait 320 × 568 CSS-pixel layout viewport, 2× density, default text/page zoom, Safari controls visible at navigation start; record actual visual viewport. Safari foregrounded, Low Power Mode off, no background downloads or other active workload, normal thermal state. Keep power/charging state and capture overhead consistent and recorded.                                                                                                                                                                                            |
| Network         | Shape all app-origin requests to **10,000,000 bit/s download**, **1,000,000 bit/s upload**, **100 ms added round-trip latency** (50 ms each direction), **0% configured packet loss**. Cellular off; fixed Wi-Fi band/access point/location. No second browser throttle. Record shaping tool/version/configuration and transport (including whether HTTP/3 is shaped); record baseline and shaped RTT/throughput from a separate synthetic calibration endpoint before the batch. If the profile cannot be applied/verified, the gate is blocked. |
| Build / host    | One immutable production artifact built with Node from `.nvmrc`; no dev server/HMR. Use the same existing reachable HTTPS static test host for all samples, with stable compression/cache headers. Record build commit/digest, fixture digest, asset sizes, host class and HTTP version, without private hostnames or network identifiers. Server-side assets may be warm and remain unchanged; browser caches must be cold. Shaping/capture are test equipment, not app deployment infrastructure.                                               |
| Date            | Before **each** navigation/attempt, set the test phone's local wall clock to **2026-12-24 12:00:00**, time zone **UTC**; disable automatic date changes for the batch. This releases every fixture date without a production override. Keep the wall clock unchanged during capture and use monotonic trace timestamps for durations. Restore normal phone settings afterward.                                                                                                                                                                    |
| Capture         | Remote Safari Web Inspector navigation/input/layout/paint timelines correlated with a screen recording; keep the same inspector/recording configuration throughout. Record host Safari/Web Inspector version, recording method/version/frame rate and timestamp resolution. Any temporary measurement marks are test-only observers, not production UI or substitutes for paint evidence.                                                                                                                                                         |

Before counting runs, verify capture correlation/resolution and network shaping on a separate synthetic calibration page. Include input queueing in the timing; a handler-start mark is insufficient. Do not perform an uncounted app navigation or practice reveal to prime the application. Timing uncertainty must be reported: use the upper bound of the qualifying paint interval when judging a threshold, rather than rounding a near-threshold sample down. If trace and recording cannot establish a reliable start/end interval, record a measurement blocker instead of estimating or claiming a pass.

#### Versioned synthetic fixture

Implement `tests/fixtures/performance/edition.json` and its local artwork during feature implementation, selecting them only in an isolated production-build validation directory. This is not a second owner-maintained edition. Use the content/data contracts unchanged:

- Fixture revision `sc005-v1`: schema 1, ID `sc005-synthetic-2026`, name `Synthetic Performance Calendar`, year 2026, exactly December 1–24 doors in ascending order, every discovery populated. Record the fixture and final artifact digests and JSON raw/gzip byte sizes. Freeze these bytes before the baseline; fixture changes require a new revision and whole-batch remeasurement.
- For two-digit day `DD`, ordinary content uses title `Synthetic Selection DD`, creator `Synthetic Creator DD`, type `song`, listening URL `https://example.com/listen/DD`, two trivia items `Synthetic trivia DD A.` and `Synthetic trivia DD B.`, and a note consisting of `Synthetic note DD. ` repeated 20 times, then outer-trimmed. Substitute `DD` consistently; all text is synthetic plain text.
- Days **05, 10, 15, 20** are long-content cases: title `Synthetic long title DD ` repeated 8 times, creator `Synthetic creator DD ` repeated 4 times, four trivia items each repeating `Synthetic trivia DD. ` 20 times, and eight note paragraphs each repeating `Synthetic note DD. ` 50 times, separated by two newlines. Outer-trim each string/paragraph. These exercise wrapping and scrolling without changing product content limits.
- Even-numbered days reference the same synthetic 600 × 600 local PNG; odd days omit artwork. Generate it once with opaque RGB pixels `(x mod 256, y mod 256, (x + y) mod 256)` for zero-based coordinates and retain its exact bytes/digest, encoder version, and size. Authored width/height are both 600. The browser must request artwork only on reveal; image completion is not a timing endpoint.
- Do not follow listening links or make live music-service requests during the batch. Empty/failed-content fixtures belong to behavioral checks, not replacement samples for the supplied-content timing fixture.

#### Timing boundaries

**Calendar start**: The new document's navigation-start timestamp, before DNS/connection/TLS/request work. Include asset fetch, decoding, validation, storage restore, execution, style/layout and paint; do not start at JavaScript initialization, `DOMContentLoaded`, `load`, or JSON completion.

**Calendar end**: The first painted frame showing the actual edition name/year, schedule message, and correctly labelled, touch-usable calendar in the initial viewport, with all 24 dated controls rendered and available through normal vertical scrolling. A loading screen, skeleton, empty grid, or unlabelled/noninteractive doors does not qualify. All 24 doors need not fit above the fold. Verify the full calendar state and inspect the qualifying frame in the trace/recording.

**Reveal start**: The browser's originating timestamp for the trusted activation event that triggers **Reveal discovery** from the ready date-only preview, before event-handler queue delay. Record the event type and timestamp source; convert to the trace's monotonic time base where necessary. Opening the date-only preview and waiting for calendar readiness are setup, not part of this interval.

**Reveal end**: The first painted readable discovery frame whose complete title, creator, type, all trivia/note text, and listening action are committed, laid out, unobscured and available by ordinary vertical scrolling. Verify the full text against the fixture and scroll it after the timed interval to confirm no truncation/hidden sections. Below-fold text need not be simultaneously visible. Loading placeholders, a React commit alone, text hidden behind animation, or a view missing paragraphs does not qualify. Include rendering and input delay; do not wait for optional artwork, animation completion, external navigation or playback. A failed/cancelled/stale reveal is not a successful endpoint.

#### Exact sequence and reset policy

Run the complete batch in this order, without app warm-up runs:

1. **C01, C02, C03**: Three independent first visits to the root/`#calendar`. Before each, perform the full reset below, start capture before navigation, navigate once and measure calendar visibility. Preserve each raw interval/outcome. Do not reveal a door in these three visits. Report the middle of the three unrounded durations; a calendar that never qualifies is a failed sample, represented as infinity for median calculation, not discarded.
2. **R01–R20**: Exactly 20 independent first-reveal attempts, targeting days **01, 02, 03, …, 20**, respectively. Before **each** attempt, perform the full reset and navigate anew to the calendar. Wait for its qualifying ready state, tap that day's door once, and wait for the date-only preview/Reveal action to be ready. Tap **Reveal discovery** once and capture activation-to-readable-paint. No fixed sleeps, pre-reveals, preopened progress, retry, reload or repeated tap may replace the sample. The edition snapshot loaded for this document is intentionally already in memory at activation; optional artwork has not been fetched. Calendar-load setup times are recorded but are not added to the reveal interval or substituted for C01–C03.
3. Keep all 20 indexed results, including errors, missing endpoints and over-budget attempts. A product failure in setup prevents that reveal and counts as a failed attempt, not a reason to choose another door. Pass only when at least **19/20** completed readable paints have upper-bound durations **≤1,000 ms**. No averaging of reveal durations, dropping outliers, counting revisits, or resetting only after a failure.

**Full reset before every C and R sample**: Close all test-origin tabs and discard the prior document/in-memory edition/progress; clear that origin's persistent/session storage and HTTP memory/disk cache using the same recorded Safari procedure; open a new tab and perform a new navigation, never history back/forward restoration. Ensure the fixture's progress key is absent, no service worker controls the page, and document/JS/CSS/JSON are actually transferred (not memory/disk cache or 304 responses). No bfcache or saved opened dates may carry between attempts. Capture must confirm the reset; otherwise the batch lacks valid evidence. OS DNS/TLS caches need not be flushed and must not be selectively flushed between attempts. Reset the test date and recheck the fixed foreground/power/network conditions. Do not clear caches or storage again between the ready preview and its reveal.

If capture equipment fails, the reset cannot be verified, or conditions drift, mark the batch incomplete/invalid and retain its results/reason; do not report it as a pass or patch its sample list. After correcting the setup, start a newly identified complete C01–C03/R01–R20 batch with the same fixture and policy. A slow or failed application attempt alone is not grounds to invalidate a batch. A subsequent code fix produces a new artifact and new full batch; retain the earlier failure evidence.

#### Result record

Store only safe synthetic evidence in `implementation-evidence.md`: batch/build/fixture IDs; exact device/CPU/OS/browser/viewport/capture versions; calibrated connection settings/results; host class and cache-reset verification; clock/power conditions; and all indexed samples. For each sample record date, readiness/reset outcome, start/end timestamps and source, raw duration/uncertainty upper bound, complete-content outcome, trace/frame reference and pass/fail. Summarize the three calendar durations/median and reveal pass count out of 20. Record external music-service timing separately if measured; it never changes these results. Missing required evidence blocks SC-005 verification.

### Long tasks and field measurements

Inspect production performance traces of load, reveal, return, and date refresh for introduced main-thread tasks over **50 ms**; document and mitigate relevant tasks. Check reserved artwork space and deferred bytes. If representative field measurements later exist, compare p75 **LCP ≤2.5 s, CLS ≤0.1, INP ≤200 ms**. Laboratory TBT is not measured INP. No field-telemetry integration is required for this single-user feature.

Missing tooling, an unavailable physical device, or a failing budget is a blocked applicable gate, not a pass.

## 7. Completion evidence

Record command outcomes, content-readiness/owner link confirmation, actual-browser scenarios, layout/touch outcomes, legacy-Safari outcome, and performance reports with safe environment metadata. Include acceptance IDs and any remaining blockers. Never include browser storage contents, personal notes, private deployment addresses, or credentials in shared diagnostics.

For this documentation-only refinement, validate Markdown/content consistency, changed relative links, data examples, exact Node guidance, repository inventory, and constitution alignment. Existing runtime checks are available but are not required for these documentation-only edits; they remain implementation baseline and runtime-change gates. No new behavioral tests or unrelated build run is needed to validate this plan.
