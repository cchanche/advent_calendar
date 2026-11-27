# Record-box UI — implemented iteration 1

**Acceptance amendment — 2026-11-27:** This iteration-one record retains its original
results. [Current acceptance scope](../acceptance-scope.md) and the amended calendar
spec supersede its old-device/performance obligations: confirmed A2275/iOS 27.2.1
bundled Safari; formal benchmark and oldest-Safari gates retired. Existing results
are not new verification or acceptance of feature 002.

**Status:** Implemented first iteration; working baseline, with release checks still
outstanding. The evidence below covers this iteration only.

Approved direction: owner conversation, 2026-11-23. This addendum supersedes the
earlier full-page discovery presentation and always-visible explanatory paragraphs.
Approval to build this iteration does not imply acceptance of its visual treatment as
the final physical-record experience. Its expanding inspection layout and framed modal
are the starting point for further redesign, not constraints on that redesign.

**Next iteration:** [Feature 002](../002-physical-record-opening/spec.md) is the canonical
working specification for physical pickup, a held-closed jacket, hinged opening, and
spatial return. It remains a draft pending owner decisions. Its approval will supersede
only explicitly changed requirements; this document remains the record of iteration 1.

## Experience and acceptance

- The calendar is a chronological box of 24 overlapping record sleeves with taller
  dated dividers. A compact edition/year header and next/first opening or ended-season
  line remain visible. Catch-up and continuity explanations live in **Help**.
- Native vertical scrolling animates the visible sleeves. The first tap lifts one
  sleeve for inspection without navigating, revealing content, or saving progress.
- A separate **Pick up record** action intentionally reveals an eligible unopened
  discovery. Previously opened records use **Open record** from the lifted preview.
  No double-tap timing, drag gesture, hover, or animation completion is required.
- Locked and unavailable records stay lower in the box, use gentler tap feedback,
  and have no pickup action. Their visible states and opening date/retry remain clear.
- Unopened or unavailable covers are deterministic, locally drawn abstract artwork.
  Only successfully opened, currently supplied records may show authored artwork in
  the box and lifted preview. Missing or failed artwork falls back to the abstract cover.
- A picked-up record opens as an animated gatefold in a scrollable modal over the
  collection. Its frontal cover and full title, creator, type, trivia, note, and explicit
  listening link remain readable. Closing returns to the same record and scroll position.
  Existing fragment links, browser Back, cold links, retry, and date guards still work.
- Keep the existing explicit external **Listen** link. Embedded service players need
  a separately agreed provider and loading behavior; this change adds no integration.
- Reduced-motion preference removes decorative movement. Animation never gates the
  successful readable-view acknowledgement or access to the content/actions.

## Implementation and verification plan

Reuse the session's guarded reveal/commit logic and progress store. Expose only eligible
opened artwork in door presentation. Keep the calendar mounted behind a reusable modal;
use component-owned CSS transforms and a passive, animation-frame-coalesced scroll
listener rather than adding a rendering engine. Clean up listeners, frames, and body
scroll locking on close/unmount. Shared tokens cover typography, controls, and motion.

Behavior tests cover first-tap/no-spoiler, deliberate pickup, opened-artwork eligibility,
locked/unavailable suppression, help, modal return/history, failure, rollback, persistence,
and the existing complete-readable-view boundary. Run `vp fmt --check`, `vp check`,
`vp test run`, and `vp build` with the pinned Node version. Record bundle before/after.

Check 320 × 568, 375 × 667 at 2×, 568 × 320, and 667 × 375, long text, touch targets
≥44 × 44, orientation changes, console warnings, and scroll/overlay behavior. Real SE
and Safari 15.8+ checks with browser controls visible remain release gates. Browser
simulation does not establish physical-device compatibility. Performance evidence must
distinguish measured bundle size from outstanding frame/long-task and mobile timing checks.

Constitution review: preserves frontend-only scope, source-owned reusable controls,
deterministic behavior tests, small-screen touch use, and the 250 KiB entry-JS budget.
No constitution exception is requested.

## Implementation evidence — 2026-11-24

- Implemented in the live React app with shared CSS cover artwork, a passive scroll
  animation hook, two-step sleeve inspection/pickup, and a reusable modal. No runtime
  dependency was added. Day fragments remain usable; direct eligible unopened links
  retain their explicit **Reveal discovery** action.
- Node 24.22.3: `vp fmt --check`, `vp check`, `vp test run`, and `vp build` pass.
  **329 tests pass**, with zero type/lint warnings. The multi-visit persistence test
  passes independently; its timeout now allows 15 seconds for nine complete modal
  journeys when publication builds run concurrently. Behavioral assertions remain.
- Independent headless Chromium touch emulation passed at **320 × 568 (2×)**,
  **375 × 667 (2×)**, **568 × 320**, and **667 × 375**. Checked the existing dev server
  and built production HTML/JS/CSS; production files were supplied through browser
  request interception, with synthetic content and a fixed December 10 clock.
  This establishes frontend behavior, not deployment/network correctness.
- Checked 24 chronological dates, first-tap/no-spoiler behavior, pickup, complete
  long-title/trivia/note reading, unbroken-text wrapping, listening-link reachability,
  close/revisit, exact same-orientation scroll return, browser Back, locked feedback,
  Help, and absence of horizontal overflow. Modal actions meet 44 × 44 CSS pixels.
  Zero console warnings/errors occurred in these runs.
- At 375 × 667, verified scroll-dependent sleeve transforms, rotation to 667 × 375
  while the modal was open followed by return to the selected record, and reduced-motion
  suppression of sleeve transforms and modal animation. Browser checks caught and fixed
  overlapping-sleeve hit interception and modal scaling that temporarily shrank controls.
- Production JavaScript: **76,617 gzip bytes (74.8 KiB)** across startup chunks, below
  250 KiB. Previous local build artifact: 74,991 bytes; increase 1,626 bytes (1.6 KiB).
  The earlier artifact's build provenance was not re-established. Production CSS:
  14,699 uncompressed bytes. No new fonts, remote artwork, or media players are loaded.
- A PerformanceObserver around the synthetic 375 × 667 production interaction sequence
  recorded **zero tasks over 50 ms** on this Linux host, without CPU/network throttling.
  This is a local interaction check, not an SE benchmark, mobile Lighthouse median, or
  field-performance measurement.

Still required before release: physical intended-iPhone-SE and oldest Safari checks,
visible browser controls and actual viewport/OS/WebKit recording, three-cold-run mobile
performance measurements, and the existing content/deployment release gates. The current
authored edition has no artwork; automated synthetic fixtures verify opened-artwork
eligibility and failed-image fallbacks.
