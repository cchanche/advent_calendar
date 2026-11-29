# Marker numerals — Permanent Marker selected

**2026-11-29.** The owner clarified **December**, requested **day numbers without
the month**, and asked for several marker-like fonts to choose from. Open
[`marker-fonts.html`](../../marker-fonts.html) directly or
`/tools/record-pickup-study/marker-fonts.html` on the existing server.

**Owner decision — 2026-11-29:** select **Permanent Marker** for December day
numbers without a month label. **Hold integration until the owner's later signal.**
Selected asset: `permanent-marker-400-digits.woff2`, weight 400, **5,332 bytes**.
This records the font choice; exact ink treatment remains a preview proposal.

Each candidate appears on the same photographic center tab, with a selectable
day **1–24**, a representative **1 / 7 / 12 / 18 / 24** line, and an expandable
full date set. No leading zero or month. Candidate names use the regular UI font;
the downloaded files contain numerals only.

## Shortlist and sources

| Candidate                                                                        | Designer            | Character to compare          | WOFF2 bytes | Licence                                      |
| -------------------------------------------------------------------------------- | ------------------- | ----------------------------- | ----------: | -------------------------------------------- |
| [Permanent Marker](https://fonts.google.com/specimen/Permanent+Marker)           | Font Diner          | Broad, quick felt tip         |       5,332 | [Apache 2.0](permanent-marker-LICENSE.txt)   |
| [Rock Salt](https://fonts.google.com/specimen/Rock+Salt)                         | Sideshow            | Scratchy, irregular felt tip  |       7,076 | [Apache 2.0](rock-salt-LICENSE.txt)          |
| [Kalam Bold](https://fonts.google.com/specimen/Kalam)                            | Indian Type Foundry | Rounded everyday handwriting  |       3,516 | [OFL 1.1](kalam-LICENSE.txt)                 |
| [Caveat Brush](https://fonts.google.com/specimen/Caveat+Brush)                   | Impallari Type      | Narrow, upright brush strokes |       7,896 | [OFL 1.1](caveat-brush-LICENSE.txt)          |
| [Knewave](https://fonts.google.com/specimen/Knewave)                             | Tyler Finck         | Heavy, slanted paint marker   |       2,096 | [OFL 1.1](knewave-LICENSE.txt)               |
| [Covered By Your Grace](https://fonts.google.com/specimen/Covered+By+Your+Grace) | Kimberly Geswein    | Loose, fine-tip handwriting   |       2,744 | [OFL 1.1](covered-by-your-grace-LICENSE.txt) |

The original shortlist highlighted Permanent Marker, Rock Salt and Kalam Bold;
the owner subsequently selected **Permanent Marker**. Rock Salt's official description identifies
felt-tip marker origins; the visual descriptions above are comparison judgments.
Knewave/Caveat Brush supply heavier/lighter brush alternatives.

All six together are **28,660 bytes (~28 KiB)**; the selected Permanent Marker
subset is **5,332 bytes (~5.2 KiB)**. These are actual local font bytes, not a claim
about the complete page weight: the photo and shared heading font also load.

## Local preparation and rendering

`../../prepare-marker-fonts.py` requests static WOFF2 subsets from the public
Google Fonts CSS2 API with `text=0123456789`, then downloads the returned binary
and upstream licence. See [sources.json](sources.json) for source paths, exact
subset queries, local filenames, weights and byte counts. This is an authoring
download; the preview itself loads only local assets. The server-produced subsets
retain their original family names. No local outlines or name tables were edited.

```bash
python3 tools/record-pickup-study/prepare-marker-fonts.py
```

The upstream service may revise its fonts, so the checked-in binaries are the
review snapshot; re-downloading later is not promised to reproduce identical bytes.
Update the comparison's size labels if refreshed assets change size.

Live HTML numerals use each face's native weight, optical size adjustments and
`font-synthesis: none`. The optional finish uses charcoal at 88% opacity,
`mix-blend-mode: multiply` within the local paper surface, and a fixed −2° slant.
Turning it off provides a clean letterform comparison. No animated rendering,
canvas renderer, per-date image export, shadow or embossing is used.

## Review

The comparison preserves all six candidates and full date sets as review evidence.
Permanent Marker is selected for later use; pickup-scene integration awaits the
owner's explicit signal. The prior sleeve geometry preview remains the earlier
typography reference, with a link to this day-only comparison.

Current verification is recorded in
[marker-fonts-r1 evidence](../../evidence/marker-fonts-r1/README.md).
Integration authorization, final ink treatment and physical intended-phone Safari
review remain pending.
