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

## Background

`record-cafe.jpg`: **Vinyl collection at a record store**, Mr Cup / Fabien Barral,
[Unsplash source](https://unsplash.com/photos/o6GEPQXnqMY), also documented on
[Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Vinyl_collection_at_a_record_store_%28Unsplash%29.jpg)
as CC0 (published before Unsplash's 2017 licence change). Downloaded from the
[Unsplash image CDN](https://images.unsplash.com/photo-1461360228754-6e81c478b882?w=1600&q=85&fit=crop)
at 1600 × 1063. The study blurs and darkens this photograph as record-shop atmosphere
behind the sharp records; it does not draw a crate. The initially considered café-interior
source could not be downloaded, so this is a record-store photograph, not a café claim.

## Typography

`barlow-condensed-700.ttf`: Barlow Condensed Bold by Jeremy Tribby, from
[Google Fonts](https://fonts.google.com/specimen/Barlow+Condensed), under the
[SIL Open Font License 1.1](OFL.txt). Used for the masthead and centered date numerals;
the reading/body stack retains the first draft's system sans-serif. Font and images load
locally, including when opening `index.html` directly. No third-party runtime requests.
