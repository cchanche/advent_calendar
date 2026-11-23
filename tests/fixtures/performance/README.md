# Frozen performance fixture — `sc005-v1`

This synthetic fixture implements the
[canonical SC-005 recipe](../../../specs/001-music-advent-calendar/quickstart.md#versioned-synthetic-fixture).
It is test data, not the active owner edition.

For T044, copy `edition.json` to `src/content/edition.json` and `example.png` to
`src/content/artwork/example.png` **only in an isolated production-build validation
directory**. Verify these digests before building. Never regenerate or reformat
these files during a measurement batch. A byte change requires a new revision and
full-batch remeasurement. Record the eventual production artifact digest separately.

| File           | Raw bytes | Gzip bytes | SHA-256                                                            |
| -------------- | --------: | ---------: | ------------------------------------------------------------------ |
| `edition.json` |    55,110 |      1,303 | `8d375c618a99616fa507445c6a03a106ca152d65d2acb3d2014b7c7c24682885` |
| `example.png`  |   442,610 |    438,159 | `a0b64af0d34e54b6e24f5480fd185082b7608f6f13d3f2d082af090eea2f7325` |

JSON: UTF-8, LF, final newline; formatted once with pinned Vite+ 1.6.0 before
freezing. Schema 1, edition `sc005-synthetic-2026`, all 24 dates in ascending order;
long content on days 05/10/15/20 and artwork on every even day.

PNG encoder: **`sc005-rgb-png-v1`**, a Python **3.12.3** standard-library encoder
with zlib **1.3**, compression level **9**. The PNG contains only `IHDR`, one `IDAT`,
and `IEND`, with standard CRC-32 values and big-endian lengths. `IHDR` specifies
600 × 600, 8-bit RGB (color type 2), compression/filter method 0, no interlace.
Each row begins with filter byte 0 (None), followed by opaque RGB pixels
`(x % 256, y % 256, (x + y) % 256)` at zero-based coordinates, left to right and
top to bottom. There are no timestamps, profiles, or ancillary chunks. The committed
PNG is authoritative; another encoder may produce different bytes from the same pixels.

Gzip measurements use Python `gzip.compress(data, mtime=0)` (default level 9).
These are fixture sizes, not measured browser-transfer sizes or timing results.
Initial verification checked every prescribed text value, every pixel, all PNG
chunk CRCs, dimensions, and artwork parity. See
[implementation evidence](../../../specs/001-music-advent-calendar/implementation-evidence.md).
