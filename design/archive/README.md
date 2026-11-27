# Historical design archive

[`physical-record-opening.penpot`](physical-record-opening.penpot) is the
owner-supplied native export, received as `New File 1.penpot` and archived on
2026-11-27 without changing its contents. Its exact revision and board coverage
have not been verified; the download filename does not establish either.

Earlier Penpot work includes editable collection, return, fallback/error and other
explorations not implemented in the live study. Later screenshot boards mostly
duplicate repository evidence. This archive preserves the supplied design file
for optional historical reference; it is **not the current design source or a
synchronization target**. The [historical design record](../../specs/002-physical-record-opening/design/penpot.md)
describes past boards and decisions without certifying this export's coverage.

To inspect it, use **Import files** in a Penpot dashboard project menu, select the
native `.penpot` file, then open the imported design and check its pages, components
and assets. Import creates a design in that workspace; it does not synchronize
with Git or require OpenCode/MCP. See the [official import guide](https://help.penpot.app/user-guide/export-import/export-import-files/).

Local archive verification found a 26,112,714-byte ZIP with 3,428 entries and valid
entry CRCs. Byte identity was verified before/after the move. No embedded content
was printed and no import or board-coverage audit was performed. The separate
download-metadata sidecar is preserved locally, ignored by Git and not archived.

For current review and continuation, start with the
[live-study handoff](../../tools/record-material-study/README.md#current-handoff).
