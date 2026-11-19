# Data Model: Daily Music Advent Calendar

**Status**: Phase 1 design | **Related**: [edition contract](contracts/edition-content.md), [progress contract](contracts/reveal-progress.md), [UI contract](contracts/calendar-ui.md)

**Repository alignment**: These calendar entities and boundary modules remain to implement within the existing React starter; see the [plan inventory](plan.md#existing-repository-baseline-inspected-2026-11-19). The [SC-005 synthetic fixture](quickstart.md#sc-005-calendar-and-reveal-protocol) is a test instance of this unchanged model, not a new product entity. Measurement paint endpoints do not change the successful-commit persistence rule below.

## 1. CalendarEdition — owner-maintained root

One JSON file, `src/content/edition.json`, describes the single active edition. The file is loaded as an immutable snapshot for a running deployment.

| Field           | Type                | Rules                                                                                      |
| --------------- | ------------------- | ------------------------------------------------------------------------------------------ |
| `schemaVersion` | integer literal `1` | Reject unsupported versions; independent of content revisions                              |
| `id`            | string              | Stable lowercase ASCII slug, matching `^[a-z0-9]+(?:-[a-z0-9]+)*$`; unique to this edition |
| `name`          | string              | Nonblank display name                                                                      |
| `year`          | integer             | 1000–9999, permitting canonical four-digit dates                                           |
| `doors`         | array of DailyEntry | Exactly 24 entries, covering December 1–24 of `year` exactly once                          |

**Identity**: `id` and `year` are fixed for the life of an edition. Editing the name, notes, artwork, or listening destination does not change identity. A different year/edition uses a new ID and separate progress; there is no edition catalog UI.

**Validation**: JSON must be an object with the supported shape. Reject unknown fields so authoring typos are caught. Collect all discoverable issues rather than stopping at the first issue. Missing dates receive diagnostics for the expected date; duplicate, invalid, and out-of-schedule dates receive field/index diagnostics. Diagnostics include safe field/date information, not an echo of full prose or URLs.

## 2. DailyEntry — permanent dated door

| Field       | Type                       | Rules                                                                                   |
| ----------- | -------------------------- | --------------------------------------------------------------------------------------- |
| `date`      | string                     | Exact `YYYY-12-DD`, with `DD` from `01` through `24` and year equal to the edition year |
| `discovery` | MusicalDiscovery or `null` | Explicit null is a valid empty day; omission is an authoring error                      |

**Identity and relationships**: `(edition.id, date)` identifies the door. Every entry belongs to exactly one edition and contains zero or one discovery. The displayed day number comes from the validated date. Render in ascending date order regardless of array order. Do not create a separate content ID, unlock timestamp, or per-user schedule.

**Owner transitions**:

| Change                                                   | Content result                                    | Progress result                                                              |
| -------------------------------------------------------- | ------------------------------------------------- | ---------------------------------------------------------------------------- |
| Add content to null day                                  | Current supplied discovery                        | Existing opened status preserved; otherwise current date eligibility applies |
| Edit/replace discovery                                   | Latest supplied discovery                         | No reset or repeat reveal for retained opened dates                          |
| Set discovery to null                                    | Door remains; unavailable when released or opened | Retained opened status preserved                                             |
| Restore deleted discovery                                | Current supplied discovery returns                | Readable immediately for retained opened dates, even after clock rollback    |
| Remove door, duplicate date, change date out of schedule | Invalid edition                                   | Build/publication blocked                                                    |

## 3. MusicalDiscovery — replaceable curated content

| Field          | Type                  | Rules                                                                                                                           |
| -------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `title`        | string                | Nonblank, displayed in full                                                                                                     |
| `creator`      | string                | Nonblank artist or credited creator, displayed in full                                                                          |
| `type`         | enum                  | `song`, `album`, `live-performance`, or `other`                                                                                 |
| `typeLabel`    | optional string       | Nonblank and required only for `other`; omitted for the three predefined types                                                  |
| `listeningUrl` | string                | Complete `http://` or `https://` URL with host; no embedded credentials; owner verifies intended destination before publication |
| `trivia`       | optional string array | If supplied, contains at least one nonblank item; preserve order                                                                |
| `note`         | optional string       | Nonblank when supplied; preserve paragraph/line breaks                                                                          |
| `artwork`      | optional Artwork      | File reference and intrinsic dimensions; decorative and not reveal-critical                                                     |

At least one of `trivia` or `note` must supply nonblank text. A present but blank field is invalid even if the other field is valid. Reject whitespace-only required strings and unsupported shapes; trim outer whitespace while retaining internal content/paragraph breaks. No HTML or Markdown rendering: owner text is plain text, displayed without truncation.

### Artwork

| Field    | Type             | Rules                                                                                                    |
| -------- | ---------------- | -------------------------------------------------------------------------------------------------------- |
| `file`   | string           | Relative path under `src/content/artwork/`; no absolute paths or parent traversal; local web image asset |
| `width`  | positive integer | Authored intrinsic pixel width, used with height to reserve aspect ratio                                 |
| `height` | positive integer | Authored intrinsic pixel height                                                                          |

Artwork is decorative (`alt=""`); essential selection information remains in text. The build checks that the referenced asset exists. The UI fits it within the viewport and only requests image bytes for a readable discovery. Runtime image failure preserves text, listen, and return actions. Edition metadata/text is never contingent on image completion.

## 4. RevealProgress — independent browser state

The persistent representation is described in [reveal-progress.md](contracts/reveal-progress.md).

| Field           | Type                | Rules                                                                  |
| --------------- | ------------------- | ---------------------------------------------------------------------- |
| `schemaVersion` | integer literal `1` | Unknown/malformed envelope silently yields fresh progress              |
| `editionId`     | string              | Must equal the active validated edition ID                             |
| `openedDates`   | array               | Retain only unique string dates for actual doors in the active edition |

**Runtime representation**: A set of valid opened date strings. Keep successful current-visit openings here even if reading/writing storage fails. A compatible envelope can contain invalid elements: discard those elements and retain valid ones. A known empty door or a date later than the current local date remains a valid opened date. Content version, content presence, and the clock are not progress-validity criteria.

**What is not stored**: Discovery snapshots, user identifiers, first-use dates, expiry timestamps, last-opened quotas, or a maximum date seen. No account or synchronization model is required.

**Commit rule**: Record a previously unopened date only after that date's required discovery text and listening action have successfully committed to the active, visible readable detail view. Recheck eligibility in a narrow layout effect before the candidate can paint, and acknowledge the successful view idempotently outside render/reducers. Do not acknowledge while the document/detail is hidden; re-evaluate on resume. An image is not required. Make the commit idempotent for repeated activation and React effect replay. Clicking a door, showing a preview, attempting a request, or rendering an unavailable/locked/error state does not count as a successful reveal.

**Monotonicity within a visit**: Add successful opened dates; never remove them because of time changes, content edits, failed storage writes, or invalid later storage reads. Persist the union of current valid progress and any valid same-edition progress read before writing. This is best-effort browser persistence, not an atomic cross-tab transaction guarantee.

## 5. Derived calendar and door state

These values are calculated, not authored or persisted.

### LocalDate

A canonical `YYYY-MM-DD` key built from device-local year/month/day components. Compare valid canonical keys or numeric components; do not parse a date-only ISO string as a `Date` or derive today using UTC `toISOString()`. The clock is injectable for deterministic tests. Re-read the current clock on resume, date refresh, navigation, and reveal authorization.

### CalendarSchedule

| Field             | Values / derivation                                                                                     |
| ----------------- | ------------------------------------------------------------------------------------------------------- |
| `phase`           | `not-started` before December 1; `active` on December 1–24; `ended` afterward, including later years    |
| `nextOpeningDate` | December 1 before season; following scheduled date during December 1–23; absent from December 24 onward |
| `openedCount`     | Size of valid opened date set, independent of content presence                                          |
| `allDoorsOpened`  | True only when all 24 known doors have opened progress                                                  |

December 24 remains the final active day with no further scheduled opening. December 25 and later display an ended schedule while preserving all populated discoveries. The next date is a schedule fact, not a promise that content exists or an instruction to postpone catch-up.

### DoorPresentation

Evaluate opened progress first, then date eligibility, then content presence:

| Opened | Date released | Content  | Presented state      | Allowed content/action                                     |
| ------ | ------------- | -------- | -------------------- | ---------------------------------------------------------- |
| Yes    | Either        | Supplied | `opened`             | Current discovery readable without reveal                  |
| Yes    | Either        | Empty    | `opened-unavailable` | Opened marking + unavailable + retry; keep progress        |
| No     | No            | Either   | `locked`             | Opening date feedback only; withhold all discovery details |
| No     | Yes           | Supplied | `available`          | Date-only preview and intentional reveal action            |
| No     | Yes           | Empty    | `unavailable`        | Unavailable + retry; do not create progress                |

For unopened available doors, distinguish `today` from earlier `catch-up`. Future doors do not leak whether they are empty. No unrevealed titles, creators, listening URLs, artwork, or notes appear in visible text, hidden detail elements, image requests, tooltips, or navigation labels. The delivered asset remains inspectable; these are presentation rules, not access control.

### View/request state

Calendar load: `loading → ready | unavailable`, with retry from unavailable. Discovery interaction: `preview → revealing → readable | locked | unavailable`. Previously opened navigation goes directly to readable/unavailable after validation. Reveal disables duplicate activation while pending. Recheck current eligibility before a pending result enters the readable view; cancellation, a newer navigation, edition replacement, or an error prevents an obsolete commit.

A readable successful discovery remains readable across midnight/backward clock changes. Its retained opened status takes precedence. Leaving/re-entering a detail uses the latest loaded edition snapshot and the same progress rules. New deployments become authoritative on a subsequent document load.
