# Contract: Record Progress v2

**Status**: Planned feature-002 storage interface. This supersedes the single-milestone
parts of [calendar reveal progress](../../001-music-advent-calendar/contracts/reveal-progress.md)
when implemented. The authored edition schema remains version 1.

## Keys and envelope

New writes use:

```text
music-advent:progress:v2:<editionId>
```

The JSON object has:

| Field            | Value                                     |
| ---------------- | ----------------------------------------- |
| `schemaVersion`  | Literal number `2`                        |
| `editionId`      | Exact active validated edition ID         |
| `unwrappedDates` | Array of exact known edition date strings |
| `openedDates`    | Array of exact known edition date strings |

Illustrative synthetic data only:

```json
{
  "schemaVersion": 2,
  "editionId": "synthetic-2026",
  "unwrappedDates": ["2026-12-01", "2026-12-02"],
  "openedDates": ["2026-12-01"]
}
```

Legacy read-through uses the existing key:

```text
music-advent:progress:v1:<editionId>
```

Its accepted envelope remains `schemaVersion: 1`, matching `editionId`, and `openedDates`.
Legacy valid opened dates grant both unwrapped and opened. Restore never emits a successful
visitor-action event.

## Validation and normalization

1. Treat storage and parsed data as untrusted and potentially unavailable. Catch getter,
   read, parse and write failures silently. A failure in one read must not suppress an
   independently recoverable record from the other version.
2. Require a non-array object, the correct supported version for the key, and exact active
   edition identity. Unsupported version/wrong edition/invalid envelope contributes no data.
3. Validate each v2 milestone array independently. Missing/non-array values contribute an
   empty set for that milestone; valid entries in the other array remain recoverable.
4. Accept only strings exactly matching a known dated door. Do not trim/coerce/repair
   values. Deduplicate, and ignore malformed, unknown-date and other-edition entries.
5. Ignore unrecognized envelope fields; they grant no permission and are not reproduced
   by canonical serialization. Never copy stored prose, URLs or arbitrary metadata.
6. Union all recovered and in-memory opened dates. Union all recovered and in-memory
   unwrapped dates, then include every opened date. Thus `opened ⊆ unwrapped` always holds.
7. Do not filter by current date, content presence or age. Rollback and content deletion
   are not reasons to remove a valid known milestone.

## Restore and migration

Read v2 and v1 independently and merge with current visit memory. Restoration is
read-only: no eager migration, repair or cleanup write. Corrupt v2 plus valid v1 recovers
legacy history; corrupt v1 plus valid v2 recovers new history. Repeated restore cannot
erase previously recovered or newly earned visit-local progress.

Leave the v1 key intact. The next successful new milestone writes the normalized union
to v2. New code continues importing v1 so valid history written by an older still-open
document can be salvaged on a later restore/save. No dual-write or atomic simultaneous-tab
guarantee is added. Older application builds read v1 only and do not see new v2-only
milestones; this design guarantees legacy import, not bidirectional downgrade synchronization.

## Successful operations and write ordering

Domain/store operation names may evolve, but their observable contract is:

| Operation                             | Effect                                                                                |
| ------------------------------------- | ------------------------------------------------------------------------------------- |
| Restore                               | Return/retain normalized sets from memory plus independently valid storage            |
| Commit unwrapped known date           | Add U only after the session's authorized usable closed-presentation acknowledgement  |
| Commit opened known date              | Add O and ensure U only after authorized readable-left/complete-right acknowledgement |
| Commit already present milestone      | No duplicate event or unnecessary save                                                |
| Commit unknown date / stale candidate | No milestone/event/write; stale authorization is rejected by the session              |

For a new successful milestone:

1. Update normalized memory first so failure cannot undo the current-visit success.
2. Merge recoverable current v1/v2 storage into both in-memory sets before writing.
3. Serialize the active edition ID with unique lexically sorted dates in both arrays.
4. Attempt one v2 `setItem`. A failure is silent; retain all memory progress.

The browser store knows edition/date validity, not release eligibility or render success.
The session must validate the candidate before invoking a commit. UI status counts only
opened; successful unwrapping alone never appears as an opening.

## Milestone boundaries

### Unwrapped

Requires explicit currently eligible **Unwrap gift**, supplied content, and a successfully
presented unwrapped closed jacket with cover or fallback and usable Open sleeve/Put back.
Cover-image loading and decorative paper-removal completion are not prerequisites.
Pickup, wrapped hold, action dispatch, URL entry and abandoned/failed presentation do not
establish U. Returning after the boundary preserves U without an opened marking.

### Opened

Requires explicit currently eligible **Open sleeve** for a first opening, successfully
readable left content, and all right content successfully prepared/rendered and reachable
through swipe navigation under the owner's 2026-11-29 input direction. Missing,
incomplete or failed content on either panel prevents
new O. Artwork loading, motion completion, the brief spread preview, right-panel visitation
and reading every passage are not prerequisites. Reopening already-opened content creates
no new successful-opening event. Cold/history opened access creates none either.

The [2026-11-29 bounded fold correction](../spec.md#session-2026-11-29--approved-content-bearing-fold-correction)
allows content to move with the brief spread and requires immediate full-size reading
through fresh reading input, plus immediate swipe/outside-return interruption. It
does not authorize a timer-based acknowledgement: establish O only from actual
committed usable presentation satisfying the left/right conditions above. A small
moving preview or the ability to request readable content is not itself that boundary.
Natural settling may establish actual usable DOM presentation without another gesture;
an independent readiness probe can acknowledge the current candidate only after the
conditions above hold. Animation completion alone is not success, and return before
that boundary must produce no new O.

Cancellation before a boundary saves nothing for that operation. Failure after a boundary
retains what was already earned; failed sleeve opening therefore preserves prior U.

## Continuity and degraded behavior

- With retained successful storage, both milestones survive reload and tab/browser closure.
- U preserves supplied cover/pickup after rollback but not first sleeve opening before release.
- O preserves current supplied readable access after rollback and always implies U.
- Edit/delete/restore of same-edition/date content preserves both milestones. Unavailable
  content suppresses art/pickup and gives applicable retry/return; it never substitutes a date.
- Getter/read/write/parse failures show no storage message or troubleshooting prompt. Current-
  visit successes remain usable; reload may lose unsaved or unrestorable progress.
- A different edition has independent keys and history. No expiry or clearing operation is
  added. Concurrent writes remain best-effort, with merge-before-write reducing lost updates.

## Required contract checks

Use synthetic editions and storage doubles to verify legacy migration, malformed sibling
array salvage, independent key read failure, opened-implies-unwrapped normalization,
idempotence, sorted output, no restore writes, pre-write union, rollback/empty-date retention,
edition isolation, and silent memory-first failure. Integration checks must verify the
actual two presentation boundaries and stale/cancelled rejection, not merely store methods.
