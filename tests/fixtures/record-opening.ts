import type { RecordProgress } from "../../src/domain/progress";
import { createDiscovery, createEdition, createLongDiscovery } from "./editions";

/** Fresh canonical sets for valid-history scenarios; malformed storage stays test-owned. */
export function createRecordProgress({
  editionId = "synthetic-record-opening-2026",
  unwrappedDates = [],
  openedDates = [],
}: {
  editionId?: string;
  unwrappedDates?: Iterable<string>;
  openedDates?: Iterable<string>;
} = {}): RecordProgress {
  const opened = new Set(openedDates);
  return { editionId, unwrapped: new Set([...unwrappedDates, ...opened]), opened };
}

/** Synthetic authoring input, independent of calendar/reducer implementation. */
export function createRecordOpeningFixture({
  year = 2026,
  id = `synthetic-record-opening-${year}`,
}: {
  year?: number;
  id?: string;
} = {}) {
  const day = (value: number) => `${year}-12-${String(value).padStart(2, "0")}`;
  const dates = {
    wrapped: day(1),
    unwrapped: day(2),
    opened: day(3),
    empty: day(4),
    noteOnly: day(5),
    triviaOnly: day(6),
    longText: day(7),
    unbrokenText: day(8),
    song: day(9),
    album: day(10),
    livePerformance: day(11),
    other: day(12),
    artworkAbsent: day(13),
    artworkPending: day(14),
    artworkFailure: day(15),
    artworkNonSquare: day(16),
  };
  const edition = createEdition({ id, year, emptyDays: [4], artworkDays: [14, 15, 16] });

  const noteOnly = createDiscovery(5);
  delete noteOnly.trivia;
  edition.doors[4].discovery = noteOnly;

  const triviaOnly = createDiscovery(6, "album");
  delete triviaOnly.note;
  edition.doors[5].discovery = triviaOnly;

  edition.doors[6].discovery = createLongDiscovery(7);
  edition.doors[7].discovery = {
    ...createDiscovery(8, "other"),
    title: "SyntheticUnbrokenTitle".repeat(24),
    creator: "SyntheticUnbrokenCredit".repeat(18),
    typeLabel: "SyntheticUnbrokenTypeLabel".repeat(8),
    trivia: ["SyntheticUnbrokenTrivia".repeat(36)],
    note: "SyntheticUnbrokenNote".repeat(48),
  };

  // The base edition cycles through all four types, including a custom-labelled other.
  // Image outcomes are controlled by tests, never fetched by these fixtures. These
  // filenames are synthetic resolver inputs, not promises of production assets.
  edition.doors[13].discovery = {
    ...createDiscovery(14, "album"),
    artwork: { file: "synthetic-pending.svg", width: 600, height: 600 },
  };
  edition.doors[14].discovery = {
    ...createDiscovery(15, "live-performance"),
    artwork: { file: "synthetic-failed.svg", width: 600, height: 600 },
  };
  edition.doors[15].discovery = {
    ...createDiscovery(16, "other"),
    artwork: { file: "synthetic-wide.svg", width: 900, height: 600 },
  };

  return {
    edition,
    dates,
    progress: createRecordProgress({
      editionId: edition.id,
      unwrappedDates: [dates.unwrapped],
      openedDates: [dates.opened],
    }),
  };
}
