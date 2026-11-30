# Phase 6 release check run sheet

**Final closure — 2026-11-30:** this run sheet is historical. Existing acceptance
is closed; all remaining phone evidence is permanently waived, not passed.
Do not request further phone records. [Final disposition](../acceptance-closure.md)
supersedes earlier release blockers and mandatory phone procedures below.

**Current reconciliation — 2026-11-30:** use feature 002's [acceptance matrix and
R1–R5 release blockers](../002-physical-record-opening/implementation-evidence.md#t054t055-reconciliation-checkpoint--2026-11-30).
Current content, intentional empty dates and changed/new Listen destinations are
owner-approved. Newer T049/T050 evidence supersedes earlier NOT RUN/BLOCKED entries
only within its recorded revision and scope; the historical ledger below is preserved.
The owner explicitly waives the specific foundation SC-001 in-season normal-mode
unassisted first-use observation, including D03 and its duplicate T042/T043 requirements,
without a passing observation. The constitution's phone critical journey and remaining
version/build, viewport/zoom, console, normal-mode date/restoration and external Listen
return requirements remain blocked. [Waiver scope](../acceptance-scope.md#foundation-first-use-observation-waiver--2026-11-30).

**Current-scope amendment — 2026-11-27:** [Acceptance scope](../acceptance-scope.md)
supersedes this original run sheet's performance and old-device obligations. T044 and
all formal timing/Lighthouse/trace campaigns are retired, not passed. T043 now uses
A2275/iOS 27.2.1 bundled Safari in both 375 × 667 / 667 × 375 standard CSS orientations
at 2×, plus actual visible-controls viewports and real background/resume. No oldest-Safari
or first-generation-SE gate remains. Preserve historical ledgers; collect remaining
functional/device/publication outcomes under the amended spec.

This is a collection procedure, **not passing evidence**. Actual outcomes belong in
[implementation evidence](implementation-evidence.md#phase-6--release-verification-t042t045).
The [quickstart](quickstart.md#4-production-browser-critical-journey) retains the
historical procedure; apply the amendments above. The old SC-005 performance protocol
below is retired and is not a current acceptance procedure.

## Artifact and environment record

Use the verified production code revision and record the selected synthetic artifact
digest. Deploy a whole artifact at both a root and a trailing-slash subdirectory on
the same test origin. For maintenance, replace the artifact at the **same URL and
origin**; visiting separate variant URLs does not establish deployed replacement.
Keep the SC-005 artifact immutable throughout a measurement batch.

Record the following without private addresses, personal prose, destination URLs,
storage payloads, or device identifiers:

- Execution date, operator (owner/agent), source revision, variant and artifact digest.
- Host class (local preview/existing HTTPS static test host), root/subdirectory label,
  HTTP version and cache/compression behavior where required.
- Desktop OS, browser version and Lighthouse version; physical phone model/generation,
  exact iOS version, separately identified Safari/WebKit version and capture method.
- Device-local test date/time/time zone and whether it is actual or test-controlled.
- Layout viewport, visual viewport, pixel density, zoom, visible browser controls.
- Scenario ID, steps actually performed, observed result, PASS/FAIL/BLOCKED/NOT RUN,
  and local screenshot/report/trace reference. Screenshots should contain only the
  synthetic test page. Console reports should give counts and sanitized categories.

The owner's available **iPhone 13 / iOS 27.2** is supplementary. It does not satisfy
the intended-iPhone-SE or oldest-supported-Safari gates. Record independently
observed versions rather than treating the iOS number as a Safari/WebKit version.

## Browser execution ledger — T042

Run each applicable row at **both** root and subdirectory; keep separate outcomes.
Use the complete synthetic edition for ordinary journeys and isolated variants for
maintenance/failure scenarios. A check performed in Chrome is real-browser evidence
for that environment, not physical Safari evidence.

| ID  | Setup and action                                                                                    | Required observation                                                                                                                                                                        |
| --- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| B01 | Fresh document, December 10, complete edition, no progress; reveal day 10, Listen, return           | 24 dated doors; 1–10 eligible, 11–24 locked; date-only preview; full title/creator/type/trivia/note; explicit new-context listening, no autoplay; opened marking and scroll return          |
| B02 | Reveal 3, 8, 1; repeat and revisit; try a future date fragment                                      | Unlimited any-order catch-up, stable assignments, no future spoilers, no unintended reveal                                                                                                  |
| B03 | December 10→11 midnight while visible; background/resume and browser back/forward                   | Visible calendar updates within 60 s; actual elapsed interval recorded; fresh eligibility before any new content                                                                            |
| B04 | Retain normal progress; reload, actually close/reopen tab, actually quit/reopen browser             | Record all three operations separately; opened content needs no repeat reveal; no saving notice. Remounts or new browser contexts are not closure evidence                                  |
| B05 | Roll clock to November 30 and repeat B04                                                            | Opened entries stay readable; unopened future entries remain locked                                                                                                                         |
| B06 | Same-origin, same-path before-add → added → edited → deleted → restored artifacts on day 7          | Current snapshot after each whole deployment/reload; opened identity and another opened day retained; null gives retry; restored needs no new reveal; repeat under rollback and post-season |
| B07 | December 24, December 25, January and December of later year; with/without retained progress        | Final/ended wording; no annual reset, next unlock, quota or expiry; empty states; all populated content still available                                                                     |
| B08 | Missing/invalid JSON response; malformed/unknown fragment; known empty door; missing image response | Appropriate initial-load retry, invalid-route return only, known-door retry+return, no substituted/false opening; image failure preserves complete readable text/actions                    |
| B09 | Correct the broken deployment then retry; clear only test-origin progress                           | Retry acquires correct snapshot at same date; unopened content still needs intention; empty stays unavailable; fresh visit has no technical saving messages                                 |
| B10 | Reveal December 10 and return; developer inspects visible calendar                                  | All SC-007 facts: December 11 at midnight, earlier supplied discoveries in any order without daily limit, availability after December 24; no visitor evaluation                             |
| B11 | Observe network, fragments, refresh, cold day URL, retries and Console throughout                   | Same-origin base-aware hashed JSON, no artwork request before reveal, correct deferred image URL, intact assets after replacement; warning/error counts and categories reviewed             |

Synthetic Listen destinations demonstrate explicit navigation and the original
page remaining readable; they do not confirm the owner's intended music (T039).
Storage getter/read/write failures remain covered by the deterministic adapter suite;
the real-browser cleared-progress journey is separately required.

### Optional desktop browser-only date control

The owner selected this method for Chrome rehearsal. Run the following in DevTools
Console on the **synthetic test page only**. It replaces the page's clock, not the
OS clock, and is removed on reload/closure. It changes no production artifact and
does not supply real-device or SC-005 evidence. The clock advances normally from
the selected local date, permitting the midnight test without fixed sleeps.

```js
(() => {
  if (window.__phase6Clock) throw new Error("Test clock already installed");
  const NativeDate = window.Date;
  let base = new NativeDate(2026, 11, 10, 12, 0, 0).getTime();
  let anchor = performance.now();
  const now = () => base + performance.now() - anchor;
  window.Date = new Proxy(NativeDate, {
    construct(target, args, newTarget) {
      return Reflect.construct(target, args.length ? args : [now()], newTarget);
    },
    apply() {
      return new NativeDate(now()).toString();
    },
    get(target, key) {
      return key === "now" ? now : Reflect.get(target, key);
    },
  });
  window.__phase6Clock = {
    setLocal(year, month, day, hour = 12, minute = 0, second = 0) {
      base = new NativeDate(year, month - 1, day, hour, minute, second).getTime();
      anchor = performance.now();
      window.dispatchEvent(new Event("focus"));
    },
    restore() {
      window.Date = NativeDate;
      delete window.__phase6Clock;
      window.dispatchEvent(new Event("focus"));
    },
  };
  window.dispatchEvent(new Event("focus"));
  return "Synthetic page clock: December 10, 2026 at local noon";
})();
```

`window.__phase6Clock.setLocal(2026, 12, 10, 23, 59, 50)` sets up midnight.
Use `setLocal(2026, 11, 30)` for rollback, `setLocal(2026, 12, 24)` for final-day,
`setLocal(2026, 12, 25)` for post-season, and `setLocal(2027, 1, 1)` /
`setLocal(2027, 12, 10)` for later-year checks. Record the actual OS time zone.
Reinstall after a new document; a Date shim in a closed document cannot establish
real midnight/resume behavior across that closure. Normally retained opened doors
should stay readable on reload under the real pre-season date, which also exercises
rollback persistence. Keep actual reload/tab/browser closure observations distinct
from synthetic focus/clock events. Remove the shim and clear test-site data before
Lighthouse runs. The site's root and subdirectory share origin-scoped progress;
clear only the synthetic edition's key when a scenario requires fresh progress.

## Touch and physical Safari — T043

For each viewport, record actual dimensions, browser, density, target measurements,
long-text outcome, touch reveal/listen/retry/return, scroll return, overflow/clipping,
orientation change, visible Safari controls and console outcome:

| ID  | Required CSS viewport                                                                               | Result                                       |
| --- | --------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| V01 | 320 × 568                                                                                           | NOT RUN                                      |
| V02 | 375 × 667, including 2× pixel density                                                               | NOT RUN                                      |
| V03 | 568 × 320                                                                                           | NOT RUN                                      |
| V04 | 667 × 375                                                                                           | NOT RUN                                      |
| D01 | Intended physical iPhone SE, actual viewport recorded                                               | BLOCKED: device not supplied                 |
| D02 | Oldest-supported Safari, preferably first-generation SE/iOS 15.8.x                                  | BLOCKED: device not supplied                 |
| D03 | SC-001 intended visitor, intended SE, populated/unopened today during December 1–24 of edition year | BLOCKED: visitor/device session not arranged |

Use the long-title/creator/trivia/note, unbroken-word and literal-text cases, with
and without artwork. Measure every interactive target at least 44 × 44 CSS pixels.
SC-001 measures from first seeing the calendar until the visitor independently
reveals today's selection and finds its text and listening action, within 30 s.
Developer practice or coaching is not an eligible first-use measurement. An
out-of-season observation is not applicable to that timing target and does not
discharge the required in-season check. SC-007 needs only developer inspection.

## Performance — T044

### Lighthouse and long tasks

Use a representative synthetic long-content/artwork production artifact. In Chrome
DevTools run three mobile navigation/performance audits, same browser/Lighthouse
version and standard mobile preset. Clear test-site cache/data independently before
each run. Export each report locally; record raw LCP (ms), CLS and TBT (ms), settings,
environment, artifact and report reference. Report per-metric medians against
2,500 ms / 0.1 / 200 ms. A score alone is insufficient.

| Run | Cold reset verified                                             | LCP ms    | CLS | TBT ms | Report reference                                               |
| --- | --------------------------------------------------------------- | --------- | --- | ------ | -------------------------------------------------------------- |
| L01 | Enabled in report; independent cold-reset procedure unconfirmed | 1,662.264 | 0   | 0      | [Partial report extract](evidence/lighthouse-l01-summary.json) |
| L02 | NOT RUN                                                         | —         | —   | —      | —                                                              |
| L03 | NOT RUN                                                         | —         | —   | —      | —                                                              |

Capture separate production traces for load, reveal, return and date refresh. For
each, record trace reference, all main-thread tasks >50 ms, durations, attribution,
impact and mitigation/retest if needed. No trace means NOT RUN, not zero long tasks.
Laboratory TBT must not be called measured INP.

L01 is the sole received report (Lighthouse 13.5.0). Its disabled screen-emulation
setting leaves the actual mobile viewport unconfirmed. Confirm its conditions
before including it in a three-run batch; otherwise preserve it as exploratory
and collect three new consistently configured cold runs. See
[the recorded limitations](implementation-evidence.md#e65--received-lighthouse-report-one-run-partial-evidence).

### SC-005 physical reference batch

Follow [the canonical protocol](quickstart.md#sc-005-calendar-and-reveal-protocol)
without substitutions: frozen `sc005-v1`, immutable artifact, physical first-gen
SE/A9 at native speed, iOS 15.8.x Safari, 320 × 568 at 2×, calibrated 10/1 Mbit/s,
100 ms added RTT, zero configured loss; December 24, 2026 at noon UTC reset before
every sample. Use correlated remote Safari timelines and recorded frames.

Before starting, record exact inspector/recording/shaper versions, calibration
results, timestamp resolution/correlation, power/thermal state, host/cache headers,
and the verified cache/progress/document reset procedure. Missing setup evidence
blocks the batch. Do not prime the app with a practice navigation or reveal.

Collect C01–C03, then R01–R20 on days 01–20. For **every** indexed sample record:

`batch; sample; date; reset proof; setup/readiness; event type/start source;
start timestamp; qualifying paint interval; duration upper bound/uncertainty;
complete-content outcome; trace/frame reference; pass/fail`

Calendar median must be ≤2,500 ms; ≥19/20 complete reveals must have upper bounds
≤1,000 ms from originating activation including input queueing. Preserve slow and
failed attempts; missing calendar endpoints count as infinity. Equipment/reset
failure invalidates the batch; retain it and restart a whole newly identified batch
after correcting setup. Code changes require a new artifact and full batch. A
React commit, Lighthouse run or iPhone 13 timing cannot replace this evidence.

## Evidence review — T045

For each acceptance ID, link actual deterministic, browser, device and timing
evidence and explicitly name missing gates. Leave T042–T044 unchecked while any
required part is unavailable. A completed matrix can document blocked acceptance;
it does not declare the feature release-ready. After T039 model/content changes,
rebuild and repeat the affected gates against the new release candidate.
