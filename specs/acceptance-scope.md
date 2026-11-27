# Current acceptance scope

**Owner decision: 2026-11-27.** Applies to the calendar foundation and physical-record
redesign under [constitution 3.0.0](../.specify/memory/constitution.md). This is current
guidance; older device matrices and performance protocols remain historical evidence.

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
