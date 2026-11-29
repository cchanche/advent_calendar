# Photographic sleeve templates — R2 / five positions

**2026-11-29.** The owner responded positively to R1 and requested five possible
tab positions, explicitly allowing some horizontal overlap. Added **center-left**
and **center-right**, giving tab origins **18 / 119 / 220 / 321 / 422 px** on the
shared 600px canvas. Neighboring 160px-wide tabs overlap horizontally by 59px.

The [preview](../../separators.html) now displays five downloadable variants and
a five-album static arrangement. The desktop comparison shows all five across;
medium widths use three columns and target phone layouts use one readable column.
[Asset contract and preparation](../../assets/separators/README.md).

## Verification

- All five exports inspected: **600 × 722 RGBA**, transparent exterior, opaque
  face interior, with tab boundaries spaced by the expected **101px** interval.
- The original left/center/right PNGs reproduce **byte-for-byte**.
- Inspected the five-position contact sheet: same photographed wear, small corner
  radius, unmirrored lighting and continuous tab shoulders.
- Supplementary cached Chrome **159.0.8154.6**, direct local preview:
  **15/15 checks passed**, zero warnings/errors/exceptions. Images/font loaded;
  date labels fit all five tabs, links/radio targets measured ≥44px, light-surface
  touch selection worked, and there was no horizontal overflow through portrait
  → landscape → portrait. Layout/visual viewports **375 × 667 / 667 × 375**, density
  **2**, initial zoom **1**; native zoom to **2** worked.
  [Results](browser-checks.json), [desktop comparison](desktop-dark.png),
  [portrait stack](stack-375x667.png), [new rightward positions](stack-lower-375x667.png)
  and [landscape](stack-lower-667x375.png).
- Inspected the current desktop comparison and lower portrait stack: all five
  positions appear in sequence, with aligned readable dates on the new tabs.
- All 25 preview asset/download references and local handoff/evidence links resolve.
- Node **24.22.3**: `vp fmt --check`, `vp check`, `vp test run` (**329 tests / 14 files**),
  `vp build` and `git diff --check` passed.

Historical [R1 evidence](../separators-r1/README.md) remains a three-position record.
Five-position owner review and actual intended-phone Safari review are pending.
