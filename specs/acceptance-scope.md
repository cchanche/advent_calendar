# Current acceptance scope

**Owner decision: 2026-11-27; feature 002/003 amendments: 2026-11-29–30.** Applies to the
calendar foundation and physical-record redesign under [constitution 3.1.0](../.specify/memory/constitution.md).
This is current guidance; older device matrices and performance protocols remain
historical evidence.

## Intended device and browser

- **iPhone SE (2nd generation, 2020), model A2275**, confirmed by the owner.
- Apple lists an **A13 Bionic**, a **4.7-inch Retina HD LCD**, and **750 × 1334 physical
  pixels at 326 ppi**. These hardware facts identify the device, not a browser test result.
- Target the standard **375 × 667 portrait / 667 × 375 landscape CSS layouts at 2×**.
  Record actual layout and visual viewport dimensions, display/page zoom and visible
  Safari controls on the phone; browser chrome can reduce the available reading area.
- Owner-selected OS: **iOS 27.2.1**, with its bundled **Safari (27.2 release line)**.
  Record the installed OS/build and identifiable Safari/WebKit version during device
  verification; do not infer an exact WebKit build from the OS version or a frozen UA token.
- The former Safari 15.8+ compatibility gate and first-generation-SE 320 × 568 /
  568 × 320 mandatory matrix are retired. Existing captures at those sizes stay valid
  historical results, not required future coverage. Conservative existing build targets
  may remain until a separately scoped implementation change.

Before release, verify the production critical journey on this physical phone: touch,
both orientations, long/unbroken text, visible Safari controls, ≥44 × 44 CSS-pixel
labelled targets, reduced motion, rotation, actual background/resume and console
warnings. Desktop emulation remains supplementary. This decision identifies the target;
it does not claim a device check has occurred.

### Feature 002 T021 scoped review override — 2026-11-29

The owner reports all asked T021 review questions passing in VS Code integrated-browser
device emulation at 375 × 667 / 667 × 375 CSS pixels at 2×, with specific deferred
opening/closing/return and presentation revisions, and explicitly prefers the simpler
unwrap. **T021 is complete by scoped owner review**, superseding the earlier full
pre-integration QR-005/SC-006 evidence package. The owner declines physical-phone review
until production and instructs that it not block progress: intended-phone review is
deferred to production/pre-release, not a prerequisite to broad integration.

The [attributed decision and T021-F1–F4 follow-ups](002-physical-record-opening/implementation-evidence.md#t021-scoped-owner-review-and-deferred-revisions--2026-11-29)
preserve desired choreography without approving its reported faults. Engine/version,
actual viewports/zoom and recordings remain unrecorded; no agent visual proof or
physical-device result is claimed. The owner's subsequent “proceed” authorizes
T022–T027 including T021-F1–F4, stopping at the US1 MVP checkpoint without a new
commit or push. Completion remains subject to actual verification.
This changes pre-integration acceptance timing only: the production/pre-release phone
requirements above and separate S02 obligations remain, and feature 003's permanent
closure below is untouched.

### Feature 002 T050 production recording waiver — 2026-11-30

After clarifying that the production review was visual only, with **no recording**,
the owner explicitly selected **“Yes, waive recording requirement”** for T050 and
accepted the documented live visual review instead. This narrowly supersedes the
production recording evidence required by feature 002 US1's independent test,
SC-001 and quickstart §3 **for T050 only**. Physical-continuity outcomes remain
required; this is acceptance of an alternative evidence form, not a captured or
reviewed recording pass. The earlier revised-preview capture claim is superseded
by the owner's no-recording correction.

This dated exception changes no earlier gate, T051 requirement, intended-phone
visible-controls/viewport requirement, separate S02 obligation, global constitution
or production/release requirement. At that checkpoint T050 remained incomplete while
phone-dependent evidence was unavailable; the later scoped closure follows. See the
[attributed continuation evidence](002-physical-record-opening/implementation-evidence.md#t050-production-touchreadability--in-progress-2026-11-30).

### Feature 002 T050 phone review and measurement waiver — 2026-11-30

The owner explicitly confirms production `?mode=test` on the intended **iPhone SE
(2nd generation, A2275), iOS 27.2.1 and bundled Safari**, both orientations with visible Safari controls, and all
remaining T050 touch/reading/return/motion checks reviewed successfully. The owner
then explicitly selects **“Waive T050 measurement records”**, accepting that successful
phone review without numeric layout/visual viewport, density and zoom records for
**T050 only**. Those numbers remain unrecorded, not verified values. Together with
the earlier T050-only recording exception, this completes T050 by owner-reported
execution and scoped evidence waivers.

This exception does not waive physical-phone execution or change earlier gates,
T051's installed OS/build, Safari/WebKit identification, actual viewports/density/
zoom, background/resume and other required records. T051 was unopened at that closure;
it is now [administratively closed by owner direction](002-physical-record-opening/implementation-evidence.md#t051-administrative-closure--owner-direction-2026-11-30),
with technical verification incomplete and unwaived evidence gaps still blocking
release. Administrative closure changes no acceptance requirement. Separate
S02, the global constitution and remaining production/release gates retain their
scope. See [T050 completion attribution](002-physical-record-opening/implementation-evidence.md#t050-completion--owner-phone-review-and-measurement-waiver-2026-11-30).

### Feature 003 standalone-study acceptance waiver — 2026-11-29

The owner explicitly approves closing feature 003 without collecting the
outstanding T036/V7 phone evidence discussed during T038–T040, to finish the study
and move on. **Phases 4–5 are accepted by explicit owner waiver**, retaining the existing
owner-reported execution pass; unrecorded versions, viewports, density/zoom,
console findings and tested revision remain unrecorded, not verified passes.
No further collection of those facts is required for feature 003's study closure.

The [named constitution exception](../.specify/memory/constitution.md#feature-003-standalone-study-phone-record-exception)
permanently retires that closure's outstanding phone-documentation requirement;
it does not expire or reopen the same evidence obligation later. This one-off,
nonrelease decision covers only the outstanding phone documentation under
feature 003 **QR-001–002, SC-005, V7, study contract §7** and their **QR-004/SC-007
phase 4–5** dependencies. The [phase-exit review](003-macro-vinyl-background/phase-exit-review.md)
and canonical [phone record](../tools/record-pickup-study/evidence/s03-macro-vinyl/r1/phone.md)
retain the distinction between acceptance by waiver and technical verification.
It authorizes no implementation and claims no new test or runtime-performance
result. Feature 002, S02, production integration and constitution-mandated
production/release gates remain outside this waiver.

## Performance acceptance retired

The owner removed formal performance acceptance. There is no required JavaScript-size
budget, Lighthouse batch, Web Vitals threshold, long-task trace, calibrated timing batch
or timed first-use gate. Retire foundation T044 and redesign T002/T052/T053 as requirements,
without marking their measurements passed. Historical reports and frozen fixtures stay
preserved; collecting new benchmark evidence is optional diagnostic work only.

Functional responsiveness remains required: decorative motion cannot block reading,
labelled actions, interruption, closing or return, and cannot grant progress. Existing
calendar/date-refresh behavior, deterministic tests, code-quality/build checks, live
owner design review and content/publication approval remain applicable.

## Public reference lookup — 2026-11-27

- [Apple: iPhone SE (2nd generation) technical specifications](https://support.apple.com/en-us/111882)
  identifies A2275, display and chip.
- [Apple: iPhone models compatible with iOS 27](https://support.apple.com/guide/iphone/iphone-models-compatible-with-ios-27-iphe3fa5df43/ios)
  includes iPhone SE (2nd generation).
- [Apple security releases](https://support.apple.com/en-us/100100) lists iOS 27.2.1
  on November 9, 2026.
- [Apple: Safari 27.2 release notes](https://developer.apple.com/documentation/safari-release-notes/safari-27_2-release-notes)
  identifies the Safari release available with iOS 27.2. The device record remains the
  source for the exact browser/engine build bundled with the installed patch release.
- [Blisk: iPhone SE 2020 viewport reference](https://blisk.io/devices/details/iphone-se-2020)
  lists the standard 375 × 667 CSS viewport and 2× pixel ratio. Actual browser-control
  and zoom-adjusted viewports still need measurement on the phone.

Public search results supplied these references; direct Apple Support-page fetching was
unavailable in this session. No physical-device or browser verification was performed.
