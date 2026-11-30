# Data Model — Physical Record Opening

**Status**: Phase 1 design, 2026-11-24. Proposed runtime/state names describe contracts;
they do not claim the corresponding source changes exist.

Authority: [specification](spec.md), [research](research.md), and unchanged
[calendar edition model](../001-music-advent-calendar/data-model.md).

## 1. Authored entities — unchanged

### CalendarEdition

| Field           | Type / constraint                                                   |
| --------------- | ------------------------------------------------------------------- |
| `schemaVersion` | Literal `1`; the content schema does not become version 2           |
| `id`            | Stable validated edition slug; different edition/year uses a new ID |
| `name`          | Nonblank plain text                                                 |
| `year`          | Valid four-digit edition year                                       |
| `doors`         | Exactly 25 `DailyEntry` objects, one each for December 1–25         |

### DailyEntry / DatedSlot

`DailyEntry` retains `date` (exact `YYYY-MM-DD` within the edition schedule) and
`discovery` (`MusicalDiscovery | null`). Identity is edition ID plus date, never content
title, artwork, build revision, row index or a transient scene ID.

The derived dated slot always exists, including during pickup or content deletion. It
owns its divider, fixed collection footprint and stable wrapping/fallback seed. While the
active scene owns the jacket's visible rendering, the slot is a gap rather than a second
visible jacket. Neighbors and divider do not expand/move to accommodate inspection.

### MusicalDiscovery

| Field              | Type / validation                                                    |
| ------------------ | -------------------------------------------------------------------- |
| `title`, `creator` | Required nonblank plain text, displayed completely                   |
| `type`             | `song`, `album`, `live-performance`, or `other`                      |
| `typeLabel`        | Required nonblank text only for `other`                              |
| `listeningUrl`     | Valid complete HTTP(S) URL without credentials; external action only |
| `trivia`           | Optional nonempty array of nonblank plain-text items                 |
| `note`             | Optional nonblank plain text                                         |
| `artwork`          | Optional local `file` and positive intrinsic `width`, `height`       |

At least one nonempty trivia item or note is required. Existing unknown-field, schedule,
URL and artwork publication validation remains authoritative. No panel, wrapping, material
or physical-format fields are added. The jacket never implies a vinyl release.

## 2. RecordProgress — retained history

| Field       | Type                                | Meaning                                                                |
| ----------- | ----------------------------------- | ---------------------------------------------------------------------- |
| `editionId` | Validated active edition identity   | Scope of both sets                                                     |
| `unwrapped` | Read-only set of known date strings | Cover permission earned by usable closed presentation, or implied by O |
| `opened`    | Read-only set of known date strings | Complete discovery successfully opened/readably presented              |

Invariants:

1. `opened ⊆ unwrapped` after every restore, merge and successful milestone.
2. Unwrapped alone never grants opened, contributes to opened counts, or bypasses a first
   sleeve opening's release date.
3. Both sets are monotonic within the visit. Rollback, content edits/deletion/restoration,
   failed storage, return and later render failures never erase earned history.
4. Only exact known edition dates are retained; duplicates are removed. No expiry, content
   snapshot, artwork, listening URL, wall-clock completion timestamp or per-panel visit is stored.
5. Milestone acknowledgement is idempotent. Legacy restored O implies U without emitting
   new successful-unwrapping/opening callbacks. Restore is not a visitor event.

Storage uses the [v2 progress contract](contracts/record-progress.md); content still uses
schema version 1. Valid legacy opened progress supplies both sets immediately in memory.
Memory-only successes remain usable when persistence fails.

## 3. Derived capabilities and presentation

For a known date: `S` = currently supplied discovery, `R` = released by current device-local
date, `U` = normalized unwrapped, `O` = normalized opened. Derive these at every relevant
action/acknowledgement rather than storing them as durable permissions.

| Capability                | Condition                                                |
| ------------------------- | -------------------------------------------------------- |
| Retained cover            | `S && U`                                                 |
| Pickup                    | `S && (R \|\| U)`                                        |
| First unwrap              | `S && R && !U`, plus active held-wrapped explicit intent |
| Open sleeve               | `S && U && (R \|\| O)`, plus held-closed explicit action |
| Restore directly readable | `S && O`, from cold/history/reload date route            |

The initial eligible unwrap candidate grants temporary first-cover presentation permission
before U is committed. A pending request alone is insufficient: the candidate must still
be current and authorized. Permission gates image URL resolution/mounting, not just visibility.

| Released? | Progress        | Supplied? | Safe presentation and actions                                                        |
| --------- | --------------- | --------- | ------------------------------------------------------------------------------------ |
| No        | Neither         | Either    | Wrapped, locked, date/midnight label; no content-presence distinction, art or pickup |
| Yes       | Neither         | Yes       | Wrapped available/today/catch-up; pickup, then explicit unwrap                       |
| Yes       | Neither         | No        | Wrapped unavailable; retry and return, no pickup                                     |
| Either    | U only          | Yes       | Current cover/fallback; pickup; first open enabled only if released                  |
| Either    | U only          | No        | Generic unwrapped fallback, unavailable/retry; no art or pickup                      |
| Either    | O (therefore U) | Yes       | Opened marking, current cover/fallback, pickup and full readable access              |
| Either    | O (therefore U) | No        | Opened marking plus unavailable/retry, generic fallback, no art or pickup            |

Wrapping, opened marking, availability and action capabilities are orthogonal. A locked
first-open action can coexist with retained cover/pickup. Only `opened.size` controls the
opened count and all-doors-opened wording. Date schedule/Help wording otherwise remains
inherited. Calendar-load and unknown-date failures are outside this known-date matrix.

## 4. RecordHandling — visit-local semantic state

One session owns at most one active date and one active record. Model the stable poses
separately from decorative phases:

| Pose           | Required information                                      | Visible purpose                                  |
| -------------- | --------------------------------------------------------- | ------------------------------------------------ |
| `collection`   | Optional inspected date                                   | Browse/inspect one fixed slot                    |
| `date-preview` | Known date and safe capabilities                          | Cold unopened link; explicit pickup still needed |
| `held-wrapped` | Active date                                               | Stable gift, Unwrap gift / Put back              |
| `held-closed`  | Active date, cover permission                             | Stable cover, Open sleeve / Put back             |
| `inside`       | Active date, selected `left` or `right`, panel projection | Open jacket with selected readable panel         |

Fallible operation state adds `idle`, `preparing-unwrap`, `preparing-open`, or applicable
`unavailable`/`failed` feedback with candidate identity. Loading/disabling an initiating
action must not disable return. Global loading/load-unavailable/invalid-route states retain
their existing retry/return contracts.

Inspection does not navigate. Date routing and direct-open restoration use the
[navigation contract](contracts/navigation.md). Geometry, motion phase and URL alone cannot
create semantic reveal intent.

### Semantic transitions

| Event                           | Guard                                   | Result / milestone                                                                           |
| ------------------------------- | --------------------------------------- | -------------------------------------------------------------------------------------------- |
| Inspect / change inspected date | Calendar ready                          | One modest lift; no navigation or milestone                                                  |
| Settle inspected slot           | Inspected                               | Browsing, no milestone                                                                       |
| Pick up                         | Current pickup capability               | Held-wrapped if !U, otherwise held-closed; date route; no milestone                          |
| Unwrap gift                     | Held-wrapped, current supplied/released | Prepare authorized closed presentation; successful acknowledgement adds U only               |
| Open sleeve                     | Held-closed, current open capability    | Prepare both panels, select left; successful complete acknowledgement adds O and ensures U   |
| View right / left inside        | Open, destination ready                 | Set selected panel; no new intent/milestone; motion follows                                  |
| Put back / navigate away        | Any active stage                        | Cancel unearned candidate immediately, gather if open and return/browse; preserve earned U/O |
| Date rollback before U          | Pending/wrapped, permission lost        | Cancel new disclosure, settle safely to wrapped slot with locked feedback                    |
| Date rollback after U, before O | Supplied held jacket                    | Preserve cover, cancel unearned open, hold closed with disabled Open sleeve                  |
| Date rollback after O           | Supplied                                | Preserve full reading/access and current panel                                               |
| Content unavailable             | Any                                     | Cancel new disclosure, retain U/O, no art/pickup; usable unavailable/retry/return            |
| Rotation / visible resume       | Active scene                            | Recheck permission, rebase/settle motion; preserve panel when continuing valid reading       |

Returning during unwrapping before successful closed presentation leaves no U. Returning
after successful closed presentation retains U even if paper decoration has not finished.
Likewise returning after complete readable-left/right-ready acknowledgement retains O without
visiting right; cancellation before that boundary creates no O.

**2026-11-29 clarification:** there is no visitor close-and-keep-holding transition.
Outside return owns internal gathering; subsequent pickup presents the retained
unwrapped closed cover and fresh opening selects left. [Confirmed disposition](spec.md#session-2026-11-29--outside-return-replaces-close-and-hold).

Removing dedicated animation-only skips adds or removes no semantic transition.
Ordinary intent may settle/supersede decoration at its authorized destination;
neither settling nor animation completion creates a progress acknowledgement.

## 5. PresentationCandidate — transient authorization

Fields: `editionId`, `date`, current edition/discovery snapshot identity, `operation`
(`unwrap` or `open`), monotonically increasing session generation, expected semantic stage.
Candidates are never serialized into URLs, history or storage.

Only a live explicit eligible action creates a first milestone candidate. Validate currency
before disclosure, after asynchronous preparation, and before committing its presentation
acknowledgement. Navigation, cancellation, unmount/replacement or permission loss invalidates
it synchronously. Same-date reentry is a new candidate, not a continuation. Hidden pages
cannot acknowledge; visible resume refreshes the date/content before proceeding.

Progress callbacks/storage receive only successfully acknowledged new milestones. Duplicate
or stale callbacks are no-ops. Restore/opened reentry needs permission checks but never a
new first-opening event. Motion has its own revision so switching panels does not invalidate
an otherwise completed discovery or create another opening.

## 6. InsideProjection and readiness

Derive both panels from the same validated `MusicalDiscovery`:

- **Left:** complete title, creator and authored type label.
- **Right:** every trivia item in author order and complete note, with distinct headings.
- **Shared context/actions:** date and horizontal swipe to the opposite panel,
  Listen and outside-tap Put back. Actions stay reachable from either panel; no
  dedicated close-and-hold or animation-only skip action is exposed.
  The 2026-11-29 quiet-UI direction removes redundant current-panel/state/gesture
  captions, not functional control labels, actual content or permission/loading/error
  feedback. [Attributed direction](../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#quiet-ui-intake-and-authorization--2026-11-29).

Each panel contains discovery content even for valid note-only or trivia-only selections.
Text remains plain text, including all supplied paragraphs/unbroken strings. Each panel
can grow vertically. Optional artwork is not a required content-readiness field.

An open candidate may earn O only if:

1. Left's full assigned text is committed, laid out and readable through normal scrolling.
2. Every right-panel content item has successfully rendered/prepared, with no missing,
   failed or pending required content. Only its deliberate inactive-panel concealment is
   allowed; no descendant may be silently omitted or hidden as a purported success.
3. The right-panel swipe is usable and reveals that prepared panel without a new
   fallible content-loading step. Listen and outside-tap gather/return are reachable.
4. Both panels belong to this current candidate, inside its render-error boundary.

Switching immediately selects the destination. Retain visit-local per-panel scroll
offsets while switching, reset them on a fresh open and clamp them after resize; a
fresh open starts on the left at its beginning. Rotation/resume preserves the selected
panel and usable reading position.
No per-panel read/visited/completion entity is persisted.
The owner's 2026-11-29 swipe-only direction supersedes labelled panel alternatives
for pickup; the semantic View right/left commands remain internal. No left/right/
overview button is required, and no gesture or decorative completion creates progress.

## 7. RecordJacket and SceneGeometry — presentation only

The shared jacket has deterministic edition/date Christmas paper, square front cover,
outer/inner front-leaf faces, spine/thickness and right/back inside. Generic fallback is
distinct from wrapping and independent of content/type/service. Current supplied artwork
keeps its proportions/meaningful edges. Type labels alter text only, never construction.

Scene data includes source date/divider reference, source pose (bounds, tilt, transform
origin, perspective), current visual viewport, return target, motion revision and animation
handles. It contains no durable permission. There is exactly one visible rendering owner
(slot or active scene), transferred atomically; a short fallback can replace an impossible
path but cannot substitute another date.

Motion phases include lift, extraction, paper removal, hinge/spread cue, panel travel and
return/settle. Completion can clean up decorative layers or hand slot rendering back;
it cannot acknowledge a milestone or unlock an essential action. Current geometry is
measured on return, including after rotation/Safari controls changes. Reduced motion and
motion failures settle into the same semantic state without requiring those phases.

## 8. Boundary ownership

| Boundary                                         | Owner                                                              |
| ------------------------------------------------ | ------------------------------------------------------------------ |
| Authored JSON / local artwork validation         | Existing edition domain and build plugin                           |
| Storage validation / set invariants              | Pure progress domain; browser store catches access failures        |
| Fresh date, edition snapshot, candidate currency | Calendar domain and session orchestration                          |
| Complete usable presentation                     | Jacket/inside renderer plus guarded acknowledgement/error boundary |
| Hash/history and scroll destination              | Navigation adapter coordinated with the scene                      |
| Geometry, cancellation and optional motion       | Browser motion adapter and source-owned CSS                        |

This separation keeps calendar/date rules testable without layout and prevents decorative
work from granting content permission or corrupting saved progress.
