# Contract: Calendar Navigation and Visitor Experience

**Edition-length amendment — 2026-11-30:** The inherited calendar has 25 doors through
December 25; see the [calendar specification](../spec.md) for the updated schedule.
Earlier 24-day references below are superseded.

**Acceptance amendment — 2026-11-27:** Device/performance references in this original
contract are superseded by the amended [specification](../spec.md) and
[current acceptance scope](../../acceptance-scope.md): A2275/iOS 27.2.1 bundled Safari;
no formal performance or oldest-Safari gate. Other inherited behavior remains applicable.

**Record-box refinement:** [record-box-ui.md](../record-box-ui.md) supersedes the
full-page detail presentation and always-visible catch-up/continuity paragraphs.
First-tap inspection stays on the calendar; deliberate pickup opens a modal while
retaining guarded date fragments, retry, browser history, and scroll return. The
short schedule line remains on the calendar and longer explanations live in Help.

**Interface**: Touch-first static web UI in Safari 15.8+ on iPhone SE, including the legacy WebKit shipped with the first-generation phone's iOS 15.8 line. This is the user's final browser-floor clarification and supersedes the earlier Safari 16.4+ answer. Record the actual OS and browser-engine versions in compatibility evidence.

## Navigation

Use native fragments so static hosting needs no per-route rewrites:

| Address                               | Result                                                                                                               |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Document root or `#calendar`          | Calendar view; never automatically reveal unopened content                                                           |
| `#day/YYYY-MM-DD` for a known door    | Locked feedback, date-only reveal preview, current opened content, or unavailable state according to the state table |
| Unrecognized or invalid fragment/date | Brief unavailable feedback and a return-to-calendar action; no fallback to another discovery                         |

Invalid fragments and dates outside the loaded edition's 24 doors offer **Back to calendar** only, with no **Try again** action. This differs from a known released or previously opened door with unavailable content, which offers both actions; unopened future doors remain locked.

Tapping an available door opens its date-only preview; tapping **Reveal discovery** intentionally reveals it. Tapping an opened door shows its current content directly. Opening a link, resuming a page, using back/forward, reloading, or a clock refresh cannot bypass the same eligibility guard. No title/creator/listening URL/artwork/notes are included in a preview for an unopened door.

Capture the calendar's scroll position and source date before entering detail. **Back to calendar** and browser-back return to that position, with the door scrolled into view if orientation/layout changes make the old offset unsuitable. On a cold detail load, the return destination is the requested door when known. Return and listening actions remain reachable by ordinary vertical scrolling with Safari controls visible.

## Calendar surface

- Show edition name/year and all 24 dated doors in chronological order.
- Use visible state words: **Locked**, **Available today**, **Available · catch up**, **Opened**, **Unavailable**, or **Opened · unavailable**.
- A future unopened door stays locked whether populated or empty. Opened status takes precedence over the date.
- Before season: identify the first opening date.
- December 1–23: identify the next scheduled opening date and **midnight**, state that earlier released populated dates can be opened in any order without a daily limit, and explain that supplied discoveries remain available for catch-up and revisiting after December 24 (SC-007). Do not promise that the next date already contains content. Use ordinary visible calendar wording, without visitor questions or evaluation controls.
- December 24: indicate the last scheduled date and offer catch-up/revisits without a next release.
- December 25 onward, including later years: indicate the schedule has ended and keep all content usable. Do not call the edition fully opened unless all 24 dates actually have progress.
- Refresh visible availability every 30 seconds, plus visibility/pageshow/focus refresh. Always read the real current clock instead of incrementing a cached day. Recheck on navigation and immediately before a new reveal is committed.

## Discovery view and fallible states

| State                                                | Visible content                                                                               | Available actions                                               |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Calendar loading                                     | Brief calendar loading label; no guessed door states                                          | Wait; duplicate requests suppressed                             |
| Calendar unavailable                                 | “The calendar isn't available right now.”                                                     | **Try again**                                                   |
| Locked                                               | Date and next applicable opening information; no discovery details                            | **Back to calendar**                                            |
| Available preview                                    | Date, today/catch-up status, no selection details                                             | **Reveal discovery**, **Back to calendar**                      |
| Revealing                                            | Brief experience-focused loading label                                                        | Reveal disabled; return can cancel the pending result           |
| Readable                                             | Full title, creator, type, trivia and/or note in separate labelled sections; optional artwork | **Listen**, **Back to calendar**                                |
| Released/previously opened empty or failed discovery | “This discovery isn't available right now.”; retain any opened marking                        | **Try again**, **Back to calendar**                             |
| Artwork failure                                      | Same readable discovery without the failed image                                              | **Listen**, **Back to calendar**                                |
| App-observable listening-action failure              | Existing content and brief “Please try that again.” feedback                                  | **Listen** again, **Back to calendar**                          |
| Any progress-storage failure                         | Identical to the successful in-memory experience                                              | Normal calendar/reveal/listen/return actions; no saving message |

The reveal success boundary is complete required text plus the listening action in a committed readable view. Playback, artwork downloads, and decorative effects are not prerequisites. Stale/cancelled/failed attempts cannot add opened progress or substitute content from another date. Repeated successful activation returns the same discovery in the loaded deployment.

**Retry**: A failed initial edition load can retry the same asset request. For an unavailable discovery behind a known released or previously opened door, **Try again** reloads the document at its date to acquire the current deployment. The reloaded page reapplies current date and restored-progress rules. Unopened entries require a fresh intentional reveal, while retained opened entries require none. Invalid/unknown date links use the return-only navigation flow, not document-reload retry.

## Listening

Use a normal owner-supplied HTTP(S) anchor labelled **Listen**, opening a new browsing context with `rel="noopener noreferrer"` so the discovery page remains available. Navigation occurs only on the visitor's tap. Do not embed a player or start media automatically. Cross-origin HTTP failures, sign-in requirements, and regional restrictions are not reliably observable by the app; do not pretend to detect them. The original page retains the full text and listening link for retry.

## Touch and readability acceptance

- Every interactive target is at least 44 × 44 CSS pixels with clear visible wording; state never depends on color alone.
- Validate 320 × 568, 375 × 667, 568 × 320, and 667 × 375 CSS-pixel viewports, long titles/notes, and visible Safari browser controls.
- Ordinary content wraps without horizontal scrolling, clipping, line clamping, or concealed paragraphs. Vertical scrolling is permitted.
- Reveal/listen/retry/return do not depend on hover, precision gestures, a physical keyboard, or completion of an animation.
- Shared source-owned controls and Tailwind tokens keep typography, spacing, states, and wording consistent.
- The CSS and JavaScript build must cover legacy iOS 15 WebKit. Use ordinary document scrolling and a `100vh`/content-flow fallback rather than making essential controls depend on newer dynamic viewport units. Avoid runtime APIs without support at the selected floor unless a small explicit fallback is justified. A successful modern-browser build is not compatibility evidence.
- Final acceptance requires the intended physical iPhone SE, recording generation, actual viewport, iOS/Safari version, scenarios, and outcomes. Simulated dimensions are supplementary evidence.

## Observable timing contract

- Visible active calendar reflects a changed date within 60 seconds; design polling target is 30 seconds plus lifecycle/event refresh.
- Main calendar appears within 2.5 seconds, median of three cold first visits under recorded mobile conditions.
- At least 19 of 20 populated-door reveal attempts display full required text within one second of **Reveal discovery** activation. Measure external listening separately.
- Follow the owner-confirmed [SC-005 protocol](../quickstart.md#sc-005-calendar-and-reveal-protocol): physical first-generation SE/A9, iOS 15.8.x Safari, 320 × 568 at 2×, native CPU, 10/1 Mbit/s with 100 ms added RTT and zero configured loss. Use the fixed synthetic fixture and date, three independent cold navigations, then days 01–20 in order with a complete cache/progress/document reset before every attempt. The loaded edition remains in memory between preview readiness and reveal activation.
- Calendar timing starts at document navigation start and ends at the first labelled, usable calendar paint. Reveal timing starts at the triggering input event's timestamp, including input queue delay, and ends at the first paint of complete readable text/actions; text may extend below the fold but must be fully laid out and scrollable. Correlate remote Safari timelines with recorded frames. Commit markers alone do not establish the paint endpoint. Preserve slow/failed attempts and block verification when required capture/reset evidence is missing.
- Entry JS and Lighthouse budgets are in [plan.md](../plan.md) and the [validation guide](../quickstart.md).
