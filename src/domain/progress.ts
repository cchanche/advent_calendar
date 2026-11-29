import type { CalendarEdition } from "./edition";

export interface RecordProgress {
  readonly editionId: string;
  readonly unwrapped: ReadonlySet<string>;
  readonly opened: ReadonlySet<string>;
}

function knownDates(edition: CalendarEdition, ...sources: Iterable<unknown>[]): Set<string> {
  const known = new Set(edition.doors.map((door) => door.date));
  const dates = new Set<string>();
  for (const source of sources) {
    for (const date of source) {
      if (typeof date === "string" && known.has(date)) dates.add(date);
    }
  }
  return dates;
}

export function restoreProgress(
  value: unknown,
  edition: CalendarEdition,
  version: 1 | 2,
): RecordProgress {
  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value) ||
    !("schemaVersion" in value) ||
    value.schemaVersion !== version ||
    !("editionId" in value) ||
    value.editionId !== edition.id
  )
    return mergeProgress(edition);

  // Each array is independently recoverable; opened history always grants unwrapping.
  const opened = knownDates(
    edition,
    "openedDates" in value && Array.isArray(value.openedDates) ? value.openedDates : [],
  );
  const unwrapped = knownDates(
    edition,
    opened,
    version === 2 && "unwrappedDates" in value && Array.isArray(value.unwrappedDates)
      ? value.unwrappedDates
      : [],
  );
  return { editionId: edition.id, unwrapped, opened };
}

export function mergeProgress(
  edition: CalendarEdition,
  ...sources: RecordProgress[]
): RecordProgress {
  const matching = sources.filter((source) => source.editionId === edition.id);
  const opened = knownDates(edition, ...matching.map((source) => source.opened));
  const unwrapped = knownDates(edition, opened, ...matching.map((source) => source.unwrapped));
  return { editionId: edition.id, unwrapped, opened };
}

export function serializeProgress(edition: CalendarEdition, progress: RecordProgress): string {
  const normalized = mergeProgress(edition, progress);
  return JSON.stringify({
    schemaVersion: 2,
    editionId: edition.id,
    unwrappedDates: [...normalized.unwrapped].sort(),
    openedDates: [...normalized.opened].sort(),
  });
}
