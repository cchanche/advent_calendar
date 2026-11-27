# Penpot — historical reference only

**Routine workflow retired on 2026-11-27 by owner decision.** The owner reviews
the [live record-material study](../record-material-study/README.md#current-handoff)
directly. Use its README for current review, decisions, evidence and continuation.
Resolve the active feature through [the selector](../../.specify/feature.json);
the approved specification, constitution and live owner/device gates still govern.

Design iterations no longer require or automatically perform Penpot connection,
screenshot uploads, board creation, canvas audits or exports. The project Penpot
MCP entry and the former design command have been removed. No application, build
or test dependency on Penpot was found.

## Preserved work and optional import

The [native archive](../../design/archive/README.md) preserves the owner-supplied
`physical-record-opening.penpot` without modifying its contents. Its exact revision
and board coverage are unverified. Earlier editable explorations cover collection,
return, fallback/error states and other areas beyond the live study; recent
screenshot boards mostly duplicate repository evidence.

To inspect the archive, choose **Import files** from a Penpot dashboard project
menu and select the native file. Open the imported design and check pages,
components and assets. See the archive README for provenance/integrity notes and
the [official import documentation](https://help.penpot.app/user-guide/export-import/export-import-files/).
MCP is not needed for import. The archive is neither the current design source nor
a synchronization target; routine iterations need no refreshed export.

The feature's [historical design record](../../specs/002-physical-record-opening/design/penpot.md)
retains earlier decisions, board inventories and recorded checks. Its old next-step
and export-pending notes describe those checkpoints, not current obligations.

## Local ownership

The owner separately manages the Penpot stack and its database/assets. Workflow
retirement does not uninstall software, stop containers or remove design data.
Private local connection data remains untouched and ignored by Git. Never read or
print `tools/penpot/.local/mcp-url` or an authenticated MCP URL into agent context.
