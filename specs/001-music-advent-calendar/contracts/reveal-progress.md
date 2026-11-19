# Contract: Reveal Progress

**Boundary**: Browser-local persistent storage and current-visit memory. **Version**: 1.

## Key and value

Storage key: `music-advent:progress:v1:<editionId>`.

Synthetic saved value:

```json
{
  "schemaVersion": 1,
  "editionId": "example-music-2026",
  "openedDates": ["2026-12-01", "2026-12-07"]
}
```

The date identifies a scheduled door, not a content revision. JSON content, timestamps, names, and listening URLs are never saved here. No expiration is applied by the application.

## Read behavior

1. Obtain the storage object and read only the active edition's key inside a failure boundary; even obtaining `localStorage` may throw.
2. Missing, inaccessible, unreadable JSON, unsupported version, wrong edition, wrong envelope type, or a non-array `openedDates` value yields an empty set silently.
3. For a compatible envelope, filter individual entries by type and membership in the active edition's 24 dates; deduplicate and retain every valid applicable date. Ignore extra envelope fields for forward tolerance.
4. Do not filter by today's date or discovery presence. A known future/empty door can legitimately have retained opened progress.
5. Do not erase current-visit successes on a later failed read. Reconcile a successful read by union with valid in-memory progress.

No error dialog, save status, warning, browser explanation, or recovery prompt is part of this interface.

## Successful reveal and write behavior

Once the readable discovery view successfully commits, add its date to memory idempotently, then attempt persistence. Merge any valid same-edition data available at write time, serialize canonical date order, and write only this edition's key. Failure retains the in-memory set and readable content. Retrying/revisiting the same date has no additional reveal effect.

Normal successful storage must survive reload, tab closure, and browser closure. Storage retained by the browser has no app-defined expiry. Cleared or unavailable storage may lose progress after reload; the next visit starts fresh without a notice and all released populated dates remain intentionally revealable.

The adapter does not promise atomic simultaneous-tab writes or cross-device synchronization. It must preserve valid recoverable progress it does observe. Another edition's key is untouched. A user-edited record is not a trusted access-control mechanism.

## Required behavioral checks

- Normal save/restore and edition separation.
- Mixed valid entries, wrong types, duplicates, unknown dates, another edition, unsupported/malformed envelopes, broken JSON, and missing value.
- Exceptions accessing storage, reading, and writing; current visit remains usable with zero saving-related UI messages.
- Clock rollback before an opened date and reload preserve that date when its record is retained.
- Content edit, deletion, and restoration retain opened dates and show current content/unavailable state appropriately.
- Failed/repeated/cancelled reveals, stale navigation results, and image failures follow the commit rule in [data-model.md](../data-model.md).
- Successful current-visit progress cannot be removed by later failed storage reads or writes.
