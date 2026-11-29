# S03 music-direction reference assets

Downloaded 2026-11-28 for the owner-requested standalone design study. Real covers replace
the synthetic “Winter Study” artwork. These are study selections, not the production edition
or owner-curated musical gifts. No playback or listening destinations are wired into the study.

## Album covers

Source: public Apple Music/iTunes catalogue artwork, discovered through the iTunes Search API.
Each local JPEG requests the catalogue's **1200 × 1200** image variant (Dummy is 1184 × 1200,
Kind of Blue is 1200 × 1192; the other eight are 1200 × 1200);
artwork remains proportional
with `object-fit: contain`. No blur, paper-grain overlay, tint or low-resolution thumbnail is
applied to the art. Album artwork belongs to the respective rights holders; it is not
represented as original or openly licensed artwork. Sources below identify the exact reference
editions (catalogue dates may describe reissues rather than original album release years).

| Local file                         | Artist — album                        | Catalogue source                                           |
| ---------------------------------- | ------------------------------------- | ---------------------------------------------------------- |
| `air-moon-safari.jpg`              | Air — Moon Safari (1998)              | [Apple Music](https://music.apple.com/us/album/693063670)  |
| `portishead-dummy.jpg`             | Portishead — Dummy (1994)             | [Apple Music](https://music.apple.com/us/album/1440653096) |
| `massive-attack-mezzanine.jpg`     | Massive Attack — Mezzanine (1998)     | [Apple Music](https://music.apple.com/us/album/724466069)  |
| `daft-punk-discovery.jpg`          | Daft Punk — Discovery (2001)          | [Apple Music](https://music.apple.com/us/album/697194953)  |
| `radiohead-in-rainbows.jpg`        | Radiohead — In Rainbows (2007)        | [Apple Music](https://music.apple.com/us/album/1109714933) |
| `khruangbin-con-todo-el-mundo.jpg` | Khruangbin — Con Todo El Mundo (2018) | [Apple Music](https://music.apple.com/us/album/1299241642) |
| `sade-promise.jpg`                 | Sade — Promise (1985)                 | [Apple Music](https://music.apple.com/gb/album/1524654447) |
| `miles-davis-kind-of-blue.jpg`     | Miles Davis — Kind of Blue (1959)     | [Apple Music](https://music.apple.com/gb/album/754338513)  |
| `bonobo-black-sands.jpg`           | Bonobo — Black Sands (2010)           | [Apple Music](https://music.apple.com/us/album/416292276)  |
| `the-xx-xx.jpg`                    | The xx — xx (2009)                    | [Apple Music](https://music.apple.com/us/album/1850810462) |

## Historical record-shop background

`record-cafe.jpg`: **Vinyl collection at a record store**, Mr Cup / Fabien Barral,
[Unsplash source](https://unsplash.com/photos/o6GEPQXnqMY), also documented on
[Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Vinyl_collection_at_a_record_store_%28Unsplash%29.jpg)
as CC0 (published before Unsplash's 2017 licence change). Downloaded from the
[Unsplash image CDN](https://images.unsplash.com/photo-1461360228754-6e81c478b882?w=1600&q=85&fit=crop)
at 1600 × 1063. S03.1 blurred and darkened this photograph as record-shop atmosphere;
S03.2 replaces its active use with the prepared turntable below. The initially considered café-interior
source could not be downloaded, so this is a record-store photograph, not a café claim.

## Typography

`barlow-condensed-700.ttf`: Barlow Condensed Bold by Jeremy Tribby, from
[Google Fonts](https://fonts.google.com/specimen/Barlow+Condensed), under the
[SIL Open Font License 1.1](OFL.txt). Used for the masthead and centered date numerals;
the reading/body stack retains the first draft's system sans-serif. Font and images load
locally, including when opening `index.html` directly. No third-party runtime requests.

## Photographic sleeve templates

For day-only December lettering, [compare six marker fonts](../marker-fonts.html).
Local numeral-only WOFF2s, provenance and licences live in
[`marker-fonts/`](marker-fonts/README.md). **Permanent Marker selected 2026-11-29;
integration awaits the owner's later signal.**

The owner's [original separator photograph](separators/separator-source.png) is prepared into five transparent,
small-radius **left / center-left / center / center-right / right** tab variants in
[`separators/`](separators/README.md).
The [live comparison](../separators.html) supplies date labels and a static album
arrangement. See the asset handoff for geometry, source treatment, rebuild commands
and verification. This is the 2026-11-29 asset proposal for later pickup-scene use.

## Feature 003 preparation setup

**Actual setup observations, 2026-11-28.** The owner authorized feature 003 through
T020 only. The initial environment blocker was resolved using the owner's existing
`uv`, explicitly authorized after the system-package installation was aborted. See the
[task checkpoint](../../../specs/003-macro-vinyl-background/tasks.md#t002-blocked-checkpoint--2026-11-28).

| Component            | Actual result                                                                                                                    |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Node                 | 24.22.3 selected with nvm, matching `.nvmrc`                                                                                     |
| Vite+                | Standalone and local 1.6.0; existing dependencies resolve; no clean install needed                                               |
| Python               | 3.12.3                                                                                                                           |
| Pillow               | 13.0.0 installed in the isolated environment from `../requirements-preparation.txt`                                              |
| Pin compatibility    | PyPI version metadata requires Python ≥3.11; CPython 3.12 Linux x86-64 wheel available                                           |
| Environment manager  | Existing uv 0.11.31; offline authoring only, application tooling stays Vite+                                                     |
| Isolated environment | `uv venv --allow-existing --python /usr/bin/python3.12` succeeded; isolated prefix verified                                      |
| Browser              | Existing cached Google Chrome for Testing 159.0.8154.6 launched through `CHROME_BIN`; material baseline driver passed 149 checks |

The initial `python3 -m venv` attempt failed because `ensurepip` was unavailable.
`uv` completed that ignored environment without needing pip inside it. No system
package or global default was changed. The requirements file remains the single
authoring dependency pin; no second application package manager was introduced.

From the repository root, the following setup commands passed:

```bash
uv venv --allow-existing --python /usr/bin/python3.12 tools/record-pickup-study/.venv
uv pip install --python tools/record-pickup-study/.venv/bin/python \
  --index-url https://pypi.org/simple --only-binary :all: \
  -r tools/record-pickup-study/requirements-preparation.txt
tools/record-pickup-study/.venv/bin/python -c \
  'import sys, PIL; print(sys.version.split()[0], PIL.__version__)'
```

The browser candidate can be selected without changing global defaults:

```bash
export CHROME_BIN="$HOME/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome"
test -x "$CHROME_BIN" || exit 1
"$CHROME_BIN" --version
```

Before subsequent project/driver commands, select and verify Node using the
[repository preamble](../../../readme.md#development) in every new shell. T003 inspected
the material study live first, then the pickup study: 149/149 and 123/123 checks passed
with zero recorded console findings. [R1 baseline evidence](../evidence/s03-macro-vinyl/r1/README.md#t003--live-inherited-baseline)
preserves those fresh runs and inspected captures. The owner resumed T005–T020 on
2026-11-28; the existing baseline was reviewed without an unnecessary rerun.
Use direct files or the owner's existing visible server; ask the owner to start
`vp dev` if a server is needed.

## Feature 003 source inventory — T005

Freshly measured with the isolated Python/Pillow above. All three originals match
Git `HEAD` byte-for-byte. [Preparation R1](turntable/preparation-r1.json) retains
local integrity values, source relationships, alpha counts and profile handling.
Creator/licence information was not supplied; no provenance is inferred.

The filenames below are the historical upload names. Following the owner's
2026-11-29 cleanup request, use the preserved locations in the next section.

| Source                 | Role                                                 | Dimensions  | Bytes     | Alpha / profile                                                  |
| ---------------------- | ---------------------------------------------------- | ----------- | --------- | ---------------------------------------------------------------- |
| `record_1.jpg`         | Preferred red-label record                           | 3000 × 2318 | 742,281   | Opaque RGB; embedded ICC retained on export                      |
| `record_2.png`         | White-label comparison                               | 1000 × 1000 | 393,418   | 291,477 transparent / 708,523 opaque; no partial alpha or ICC    |
| `at-lp120xusb_04.webp` | Shared fixed player and prepared rim/hardware source | 2000 × 2000 | 1,028,988 | 1,708,320 transparent / 2,283,658 opaque / 8,022 partial; no ICC |

Photo 2's opaque white label is source material, not exterior to key out. The player
is a common scene source, not a third record candidate. T009's earlier fidelity stop
was resolved by the owner's revision-specific acceptance of the V3 row-donor result.
[Preparation exit and attribution](../evidence/s03-macro-vinyl/r1/README.md#owner-acceptance-and-preparation-exit)
preserve the measured defects and completed T009–T011 checks. Original R1 and rejected
alternatives remain historical evidence.

## Original upload cleanup — 2026-11-29

The owner requested removal of manually supplied top-level images after confirming
that the originals exist elsewhere. Only `separator.png` was uncommitted before
cleanup. All four original byte streams are now preserved in the study asset folders:

| Removed root upload    | Preserved original                                                 | Disposition                                                                      |
| ---------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| `record_1.jpg`         | [turntable/photo-1-source.jpg](turntable/photo-1-source.jpg)       | Byte-identical original relocated; the trimmed prepared PNG is not a substitute. |
| `record_2.png`         | [turntable/photo-2-source.png](turntable/photo-2-source.png)       | Reused the existing byte-identical copy.                                         |
| `at-lp120xusb_04.webp` | [turntable/player-source.webp](turntable/player-source.webp)       | Reused the existing byte-identical copy.                                         |
| `separator.png`        | [separators/separator-source.png](separators/separator-source.png) | Previously untracked original preserved and tracked here before root removal.    |

This explicit cleanup supersedes earlier instructions to keep these files at the
repository root and `separator.png` untracked. Source pixels, dimensions, profiles,
accepted derivatives and prior evidence are retained. Preparation R1/R2 now point
to the asset locations; historical recipe upload-name aliases resolve to those same
bytes with the original integrity checks. Diagnostic scripts and the separator
source-comparison link use the preserved paths. Exporting copies with the same filename
into a fresh output directory remains supported; source files cannot be overwritten.

**Cleanup verification:** all four preserved originals match their pre-cleanup bytes;
all root uploads are absent. Eight synthetic preparation checks pass, including
historical-name resolution without root files and rejection of source overwrite.
All five current/historical recipe inventories resolve and pass original integrity
checks. Fresh R2 preparation reproduces all five selected turntable exports exactly;
separator preparation reproduces all five variants plus the contact sheet exactly.
Fifteen affected Python scripts parse. Pinned Node 24.22.3: formatting, 329 application
tests and build pass; `vp check` has zero errors and the existing protected marker-font
floating-promise warning. No visual/browser/phone review was rerun for path-only
relocation. This cleanup does not authorize separator/font integration or change the
accepted live design.

## Selected preparation and framing

The live **S03.4 Photo 1 study** uses [preparation R2](turntable/preparation-r2.json)
and restored unfiltered scene `scroll-r2-v3-accepted` in `../turntable.js`. The
owner withdrew `scroll-r2-v3-soft-blur-trial` and approved existing reflections.
The [T038 no-tuning decision](../evidence/s03-macro-vinyl/r2/t038-feedback.md) retains
these exact assets/settings; [T039 evidence reuse](../evidence/s03-macro-vinyl/r2/t039-verification-reuse.md)
adds no recipe, export or source revision. The 2026-11-29 owner waiver of remaining
feature 003 phone evidence closes its acceptance and phases 4/5; separate feature 002/S02
and production/release gates remain in the [current handoff](../evidence/s03-macro-vinyl/r2/README.md#owner-waiver-and-current-continuation--2026-11-29).
S03.2's historical
`static-r1-v3-accepted` used the same prepared images:

| Asset                              | Preparation and registration                                                                                                                                                                                                                                                                               |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `turntable/photo-1-r1.png`         | 2204 × 2204, projectively corrected from Photo 1; pivot (1102,1102), 1024px aperture. Retains 93.09% of corrected radius; loses outer lead-in/bevel, retains the four measured inter-track boundaries. Label/disc ratio 0.3592 versus 0.3344 before trim (+7.42%). No cloned repair in the selected image. |
| `turntable/photo-2-source.png`     | Byte-identical 1000 × 1000 original; pivot (499,501), measured mean radius 474.78125px. Opaque white label and exterior alpha retained.                                                                                                                                                                    |
| `turntable/player-source.webp`     | Byte-identical 2000 × 2000 player, fixed; shared source spindle (818,982).                                                                                                                                                                                                                                 |
| `turntable/platter-neutral-r2.png` | 1300 × 1300 plane, pivot (650,650), 644px aperture, V3 projection and 12 row donors. Owner-accepted remaining tonal patches, shortened/doubled boundary dots and extra polar resampling.                                                                                                                   |
| `turntable/hardware-r2.png`        | 2000 × 2000 transparent fixed patch containing the original spindle cap (802,965)–(835,1002).                                                                                                                                                                                                              |

Photo 1 mounts to canonical radius **575**, with **0°** source orientation and
unchanged source colours. One rotating group precedes the measured plane-to-player
projection; the fixed body/cap receive only common placement. No background blur
is applied: the owner requested removal of the 0.4px trial and approved the design's
existing reflections. Prepared pixels remain unfiltered; no new sampling/export
was performed. Preserve the historical trial evidence and accepted rim tradeoffs.
The owner approved **Photo 1 as the final source choice** on 2026-11-29, then
explicitly [retired Photo 2 from live use](../evidence/s03-macro-vinyl/r2/README.md#photo-1-only-review-and-retirement--2026-11-29).
Photo 2's asset-table entry, originals, prepared files and historical A/B evidence
remain preserved; no new preparation or image export is required.
[Source approval](../evidence/s03-macro-vinyl/r2/README.md#photo-1-approval-and-fresh-session-handoff--2026-11-29)
was followed by [overall background review closure](../evidence/s03-macro-vinyl/r2/README.md#background-design-review-closure--2026-11-29).
The documented crop/fidelity tradeoff is retained in the accepted presentation;
no further assessment is requested and no new source-scale inspection is claimed.
No recolouring or label replacement is requested.

**Owner-accepted live framing, 2026-11-29:** spindle at **80% width portrait / 79%
landscape**, **52% stable height**; platter radius **98.75% width portrait / 62.5%
landscape**. This enlarges the whole registered assembly **25%** from S03.2's
79% / 50% radii, cropping more of the player while preserving centered square
sleeves and gutters. After the authorized trial, the owner confirmed “the framing
feels great”; see [scoped attribution](../evidence/s03-macro-vinyl/r2/README.md#owner-framing-acceptance--2026-11-29).
Original source pixels, mounting and tonal
treatment are unchanged. Photo 1 is the sole live source.

**Owner-accepted speed, 2026-11-29:** **0.18° per CSS pixel**, clockwise with downward native document
travel, shared by both orientations. A 2000px uninterrupted segment
spans a revolution; the manual ±30°/±1° lab remains available independently. It pauses
coupling, and **Resume scroll coupling** retains its pose and rebases at the current
position. Stops have no separate coast; no filter/easing or viewport-dependent gain.
Reduced motion, held reading, zoom and lifecycle suspensions keep the current pose.
The owner confirmed “speed is good” and subsequently approved existing reflections;
the later overall background closure covers the remaining reversal-feel prompt
without a separate itemized observation or test result.
These are study settings, not acceptance thresholds. S03.2's zero gain is historical.
See [current evidence](../evidence/s03-macro-vinyl/r2/README.md) and the
[review sequence](../README.md#open-and-review); earlier
[static evidence](../evidence/s03-macro-vinyl/r1/README.md#live-static-verification--t019)
retains its original scope.

## Reproduce preparation — T007

After selecting/verifying Node with the repository preamble, use the existing
isolated interpreter. The output must be new or empty; preserve previous runs:

```bash
PREP_OUTPUT="$(mktemp -d /tmp/opencode/003-preparation.XXXXXX)"
tools/record-pickup-study/.venv/bin/python tools/record-pickup-study/prepare-turntable.py \
  --recipe tools/record-pickup-study/assets/turntable/preparation-r2.json \
  --output "$PREP_OUTPUT"
```

The tool validates the complete recipe, input integrity, finite/invertible geometry
and destinations before exporting. It stages the complete output set and rechecks
original integrity before publishing, returning concise nonzero error categories.
`preparation-output.json` records output relationships and local checksums; no
runtime fetch is needed. Photo 1 uses bicubic premultiplied-alpha sampling from the
original; the selected rim adds the documented polar row-donor resampling. Lossless
PNG retains source ICC when present. Source copies are byte-identical. T011's six
interface tests pass and two real recipe runs reproduced all five exports plus
manifests byte-for-byte. To rerun the synthetic interface checks:

```bash
tools/record-pickup-study/.venv/bin/python tools/record-pickup-study/verify-preparation.py
```

The current R2 recipe produces the **five selected exports** listed above. R1 still
reproduces its two historical candidates. Successful export alone is not visual
acceptance. Further diagnostic
scripts and rejected alternatives are retained in the [T009 investigation](../evidence/s03-macro-vinyl/r1/player-fit-v2/README.md);
the [V3 rail/tone/row-donor assessment](../evidence/s03-macro-vinyl/r1/player-retouch-v3/README.md)
preserves the measured defects later accepted by the owner. The selected recipe
reproduces that exact accepted result; earlier artifacts remain intact.
