# Photographic sleeve templates — R1 evidence

**2026-11-29 · supplementary local review, awaiting owner judgment.**
See the [asset handoff](../../assets/separators/README.md) for source treatment,
dimensions, proposed radius, rebuild instructions and integration contract.

## Browser review

Direct local `separators.html`, cached Chrome for Testing **159.0.8154.6**, separate
headless session. **15/15 checks passed**, zero console warnings/errors/exceptions.
The one-off CDP reviewer used touch events for surface changes, inspected image/font
readiness and geometry, and captured the actual rendered comparison. Its safe
result is retained in [browser-checks.json](browser-checks.json).

- Portrait **375 × 667**, landscape **667 × 375**, then portrait again; layout and
  visual viewport match, density **2**, initial zoom **1**. No horizontal overflow.
- All live dates fit their tab boxes; all links/radio labels measure ≥44 × 44px.
- Light-surface choice works through a touch tap in both orientations.
- Native page zoom reaches **2**. No zoom-disabling viewport setting.
- All preview images and the local display font loaded.

Inspected captures:

- [Desktop dark comparison](desktop-dark.png)
- [Portrait three-album arrangement](stack-375x667.png)
- [Landscape three-album arrangement](stack-667x375.png)
- [Landscape light surface](light-667x375.png)

The blue highlight in the light-surface capture is Chromium's transient tap
feedback on the radio label. It is not a photographic asset color.

The primary pickup scene's existing inherited suite also passed **123/123** as
fresh baseline inspection before asset preparation, with zero console findings.
It does not exercise these templates inside the interactive scene.

## Local asset and repository checks

- All three **600 × 722 RGBA** PNGs have transparent exterior corners and opaque
  body interiors. Shared geometry aligns the three independently exported tabs.
- Preparation reproduced all four PNG outputs byte-for-byte in an isolated temp
  output directory, including the contact sheet.
- Node **24.22.3**, selected with nvm from `.nvmrc`.
- `vp test run`: **329/329**, **14/14** files passed.
- `vp build`: passed.
- `vp fmt --check` and `vp check`: passed after formatting the captured report JSON.
- Preview/handoff local references resolved; `git diff --check` passed.

Owner visual judgment and actual intended-phone Safari review remain pending.
This preview adds reusable images and a static arrangement; it does not constitute
interactive pickup integration or feature 003's final background approval.
