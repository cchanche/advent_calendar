# S03.2 — Static photographic turntable comparison

**Standalone design study · 2026-11-28 · feature 003 through T020 on `main`.**
Prepared **Photo 1 · red label** starts on the registered player; **Photo 2 · white
label** remains available for in-place comparison. **Inspect full turn** turns the
record and dotted rim together using manual steps. This milestone is static: native
scroll coupling and its interruption/rebase behavior await T021–T034 authorization.

The owner accepted the selected V3 rim's documented dot/tonal/resampling tradeoffs.
Final photograph, Photo 1 crop, live framing, integrated S03 design and physical Safari
review remain pending. Ten real reference covers, centered square dated sleeves,
bold staggered tabs, automatic lift, light veil and accepted pickup/reading/return
remain the foreground. Dates and reading notes are study fixtures.

**Photographic sleeve templates · 2026-11-29:** review the new
[five evenly spaced tab variants](separators.html), prepared from the owner's
`separator.png`. The comparison shows transparent photographic stock, smaller
corners, live date labels and a static five-album arrangement. Center-left and
center-right extend the original set following positive owner feedback. Downloadable PNGs,
geometry, reproducible preparation and actual checks are in the
[asset handoff](assets/separators/README.md). This asset proposal is ready for
review before later pickup-scene integration.

## Open and review

**Day-number lettering:** the owner requested December numbers without a month
label. [Compare six local marker-style fonts](marker-fonts.html) on the photographic
tabs, select any day 1–24, and toggle the ink finish. Source/licence and download-size
details are in the [font handoff](assets/marker-fonts/README.md). **Permanent Marker
selected by the owner on 2026-11-29; hold integration until their later signal.**

Open `index.html` directly, keeping this directory beside `record-material-study/`.
On the owner's existing visible `vp dev` server, open **`/tools/record-pickup-study/`**.
No server or dependency installation is needed for direct local HTML.

1. Reload: **Photo 1 · red label** appears after all required layers are ready. Compare
   **Photo 2 · white label** at the introduction and behind dates **11–14**, without
   changing page position, automatic lift or wrapping state. Feedback identifies the
   displayed and any loading/unavailable photo; **Retry photo** or **Retry background**
   recovers a failed request. The previous complete scene or dark fallback remains.
2. Open **Inspect full turn**. Use **+30°** twelve times for a revolution and **−30°**
   to return; **±1°** permits boundary inspection. Compare both photos at the same
   angle and page position. The player body, arm and spindle cap stay fixed. Choose
   **Finish inspection** to retain the selected pose; scrolling still leaves it static.
   Compare the [source-scale preparation and crop tradeoffs](assets/README.md#selected-preparation-and-framing)
   and [T019 captures/results](evidence/s03-macro-vinyl/r1/README.md#live-static-verification--t019).
   Repeat at **375 × 667 / 667 × 375**, **2×**, with visible browser controls.
3. Browse **05–14 DEC**: all ten actual reference covers start unwrapped. The nearby
   sleeve lifts automatically. Review the centered date numerals, staggered tabs,
   square covers and exposed photographic cues behind lower sleeves.
4. **Tap any album once** → inspect its full cover against the light veil → **Open sleeve**
   → switch panels and scroll → **tap outside** to gather and return. The inside uses its
   real album/artist/year, with explicitly identified sample reading prose.
   Photo/inspection controls disappear throughout pickup, reading and return, then
   reappear after the jacket is back. Pickup closes manual inspection at its current pose.
5. At the top, choose **Try gift wrapping** for the alternating wrapped/unwrapped lab.
   **Tap 07's record once** to pick it up. Watch the same wrapped jacket leave its measured
   slot with a source gap and stable neighbors, then settle against the light veil. Pause.
   **Tap the veil outside the jacket** (including the top hint area) to put it back, still wrapped.
6. Tap 07 again → **Unwrap gift** to reveal Mezzanine. Pause at the closed cover → **tap outside**.
   Tap 07 once more: the cover stays unwrapped throughout this page visit. Tapping the cover
   itself does not put it back; use **Open sleeve** to read.
7. **Open sleeve → View right inside → View left inside**. Scroll each face partway;
   optional swipes use the accepted panel travel and retain offsets. From **left inside**,
   **tap outside** and watch the leaves gather before the return. Repeat from **right**.
8. Tap **06 or 08** (unwrapped in gift mode), including a sleeve that is not automatically
   lifted, and the lower **13/14** slots. Tap outside during pickup, paper removal, opening,
   closing and panel travel. **Tap outside again** during return to settle immediately;
   late panel input must not reopen the departing record. Reading/scrolling/swiping and
   dragging across the veil must not accidentally put it back.
9. Rotate during pickup/reading/return. Under **Return geometry lab**, try **Lab · scroll
   source out of view** and **Lab · lose next return geometry**, then return: a short
   settle/fade finds the selected divider, rather than old coordinates or the box start.
10. Repeat with visible browser controls, reduced motion, long text and actual
    background/resume. **Lab reset · restore wrapping** explicitly restores the initial
    alternating wrapped/unwrapped samples; **Show all album covers** or reload returns to
    cover-review mode. These are explicit study controls, not product rewrapping/progress behavior.

## Design decisions and requirement trace

- **Feature 003 static scene:** preparation R2 / scene `static-r1-v3-accepted` uses
  one measured plane projection and shared player-space placement. Both candidates
  mount at radius 575 with zero orientation offset; only the record image changes on
  choice. Detached readiness and latest-request ownership reject stale successes/errors.
  Shared-layer failure keeps the complete assembly hidden. Source-specific crop,
  original quality, accepted rim defects and proposed framing are documented in the
  [asset record](assets/README.md#selected-preparation-and-framing). Trace: 003
  FR-001–009/017–018, QR-002–004; scroll-motion requirements remain later work.
- Ten study dates, **05–14 December**, show actual album covers initially. Gift mode restores
  alternating wrapped/unwrapped samples. Stable 184px slot pitch, overlapping square jackets
  with an 18px nominal inset inside their dividers and staggered date-only tabs establish context. The literal crate,
  grain backdrop and front lip are removed. The registered photographic player replaces
  the historical blurred record-store backdrop, whose asset and credits are retained.
  Native **page scrolling** browses a viewport-filling collection; no nested scroller. A sleeve near the upper third
  of the viewport gets a 12px lift, with no click-selected outline or action row.
  The final fullscreen browsing requirement is recorded in FR-001 and the interaction contract.
  Lift position/size are study design values awaiting review, not owner-approved measurements.
  Trace: S03; FR-001–004; US1.1–2; interaction contract §§1, 3.
- Each date has one mounted jacket. Pickup reparents that same study/jacket; no snapshot,
  duplicate cover or replacement article. A dedicated outer travel wrapper samples the
  live source center and transform (rotation, uniform scale and current lift).
  Local jacket perspective/materials remain shared. Controls never enter the scaled rig.
  Proposals: 820ms extraction, 740ms return, eased departure/settle; design values, not gates.
- Reuse [accepted C6–C8](../record-material-study/README.md): material CSS and controller
  now support independently identified study instances. Paper exit, segmented construction,
  handling, opening pull-back/pacing, immediate skips, connected full-size panel travel,
  scroll retention and optional conservative swipe remain shared. No dedicated tilt action.
  The original material study remains independently runnable and regression-checked.
- S03-only surface overrides remove grain/tint overlays from the album art, use thin clean
  jacket edges and lighter inside stock, and add locally hosted Barlow Condensed for display/
  date typography. Geometry, segmented wrapping and shared unwrap/fold/swipe controller remain.
  Ten source images are at least 1184px wide; preserve proportions with `contain`, not crops
  or upscaled thumbnails. [Asset credits and exact catalogue references](assets/README.md).
  Broken artwork falls back to a generic listening-club cover with geometry/actions intact.
- Put back commits return intent immediately and cancels gesture candidates. Open leaves
  gather through the accepted closing fold sampled from current opening/closing/travel.
  Then the same jacket travels to freshly measured slot geometry. A second **outside tap**
  settles immediately. Generation ownership, cancellation cleanup and bounded recovery
  timers reject old route completions. Late controls cannot override return.
  Trace: FR-005–009/014–015; US1.3–6, US3.5–6; contract §§3, 7.
- Explicit unwrap updates only this synthetic visit's cover state when the usable closed
  destination is selected; paper completion does not earn state. Return during removal
  retains that cover. Both holds persist until input. No storage, authorization, production
  progress acknowledgements or listening destinations are implemented.
- Page scroll stays unchanged on the continuous route. Scroll/viewport/orientation/lifecycle
  changes settle obsolete routes; reading keeps its selected face and clamped offsets.
  Offscreen/invalid geometry uses a 180ms exit fade and minimally locates the selected
  divider. Reduced motion uses immediate placement. Lab geometry controls are explicit.
- The full-viewport veil receives outside taps, with a visible **Tap outside to put back**
  hint in its fixed unscaled header, even on short landscape screens. There is no dedicated
  pickup or return button. Cover/reading/control surfaces intercept their own touches;
  pointer cancellation/movement rejects pan/pinch contacts rather than turning them into taps.
  Held content scrolls natively; Close/panel/read-now controls are reachable by scrolling.
  Surrounding intro/lab/end-of-collection copy is hidden while holding to avoid ghost text; the stack
  remains recognizable under a quiet wash. Trace: QR-001, SC-003/004; contract §9.

## Evidence and remaining review

[Current preparation/static comparison evidence](evidence/s03-macro-vinyl/r1/README.md)
records T001–T020, selected V3 acceptance, V1–V3 outcomes and final validation.
[Previous proportions/date refinement and verification](evidence/s03-proportions/README.md).
[Previous music-direction checks and captures](evidence/s03-music/README.md) preserve the
123-check run before the browsing compression and sleeve sizing corrections.
[Previous direct-tap refinement evidence](evidence/s03-review/README.md) preserves the
114-check run with the former six synthetic jackets and drawn crate.
[Initial implementation evidence](evidence/s03/README.md) preserves the previous 94-check
run and captures with two-step controls; those describe the superseded presentation.
Primary authority: [active feature](../../.specify/feature.json),
[S03 brief](../../specs/002-physical-record-opening/design/study-follow-ups.md#s03--separate-pickup-and-return-study),
[interaction contract](../../specs/002-physical-record-opening/contracts/record-interaction.md),
[constitution 3.0.0](../../.specify/memory/constitution.md),
[current acceptance scope](../../specs/acceptance-scope.md). Trace also QR-005 / SC-001/006.

Owner review questions:

1. Which record photograph is preferable at matching intro/lower positions and angles?
   Are Photo 1's documented trim, the accepted V3 rim repairs, label exposure and
   proposed framing satisfactory? Compare the source-scale evidence too. Final source
   choice remains pending; native reversal and rotating-reflection feel need the later
   scroll-coupled revision.
2. Does extraction/return feel like the **same sleeve**, with a clear source gap and calm
   neighbors, at different box scroll positions in both orientations?
3. Does **gather then return** feel coherent from either panel and during interruption?
4. Does the floating album collection feel music-first rather than craft-like? Are the date
   typography, photographic atmosphere and unfiltered actual covers right? Are automatic lift,
   near-divider jacket sizing and direct sleeve/outside taps natural?
   Is the short-fade/divider-location fallback understandable, with return comfortable when
   Safari controls are visible?

Target: iPhone SE (2nd generation, A2275), iOS 27.2.1 and bundled Safari. Actual installed
versions, layout/visual viewports, density/zoom, console and real background/resume outcomes
have not been supplied for S03. Chromium checks are supplementary.

S01 design and phone approval remain [owner-attributed](../record-material-study/evidence/r3-c7/README.md#owner-approval--2026-11-27),
with detailed measurements unsupplied. S02 design is owner-approved; its physical Safari
check remains [pending](../record-material-study/evidence/r3-c8/README.md#owner-approval--2026-11-28).
Feature **002** T020/T021 and production tasks remain incomplete. Feature **003** stops
at its separate T020 static-comparison handoff; T021 onward awaits authorization.
Production integration requires separate
authorization. No product listening or saved-progress acceptance is claimed. Formal
performance benchmarks and calibrated timing gates remain retired.
