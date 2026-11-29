# Day-only marker lettering — R1

**2026-11-29.** Owner request: December day numbers, no month, several marker-style
fonts to choose from. [Live comparison](../../marker-fonts.html) and
[sources/licences/size record](../../assets/marker-fonts/README.md).

Six candidates: Permanent Marker, Rock Salt, Kalam Bold, Caveat Brush, Knewave and
Covered By Your Grace. Each uses the same photographic tab, charcoal finish,
day selection and full 1–24 set. The fonts have explicit optical size adjustments;
this comparison does not imply equal physical size at equal CSS font-size.

Preparation downloaded server-generated numeral WOFF2 subsets and upstream
licences. Total font payload **28,660 bytes**; individual fonts **2,096–7,896 bytes**.
Runtime resources are local. No new package dependency or live font-service call.

## Verification

- **26/26 browser checks passed** in separate cached Chrome **159.0.8154.6**, direct
  local HTML. Zero console warnings/errors/exceptions. All six fonts and shared
  photographs loaded; every runtime resource was local.
- Layout/visual viewports **375 × 667 / 667 × 375**, density **2**, initial zoom
  **1**, including portrait → landscape → portrait. No horizontal overflow;
  links, select, labels and disclosure targets measure ≥44px. Native zoom to 2 works.
- Every day **1–24** fits every tab at both sizes. The day control updates all six
  candidates; the finish toggle and full-day disclosures work through touch events.
  All complete sets contain exactly 1–24 without a month or leading zero.
- Initial inspection found slight line-box overshoot in three candidates. Reduced
  the Kalam vertical offset and Caveat Brush/Covered By Your Grace sizing; the final
  all-days fit check passes. Font outlines remain unmodified.
- Inspected the [six-candidate desktop comparison](six-candidates-desktop.png),
  [phone-size tabs](candidates-375x667.png) and [full date set](expanded-375x667.png).
  [Landscape capture](candidates-667x375.png) and [browser report](browser-checks.json).
  Blue disclosure highlighting in touch captures is transient browser tap feedback.
- Local links resolve; manifest sizes match the actual files. Node **24.22.3** /
  `vp test run`: **329 tests / 14 files passed**. `vp build` passed.
- `vp fmt --check`, `vp check` and `git diff --check` passed after formatting the
  browser report JSON.

Final ink treatment and actual intended-phone Safari review remain pending.
This is a reversible visual comparison, using browser visual/touch checks
rather than introducing domain tests.

## Owner selection — 2026-11-29

The owner selected **Permanent Marker** and explicitly asked to hold that selection
until a later signal to integrate with the study. Use the local weight-400 digit
subset for future December day-only lettering. Font selection is recorded;
integration is on hold. This decision does not approve a specific opacity, slant
or other ink-treatment setting. This follow-up records the decision in documentation.
