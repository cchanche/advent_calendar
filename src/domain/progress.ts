import type { CalendarEdition } from "./edition";

export function restoreProgress(value: unknown, edition: CalendarEdition): Set<string> {
  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value) ||
    !("schemaVersion" in value) ||
    value.schemaVersion !== 1 ||
    !("editionId" in value) ||
    value.editionId !== edition.id ||
    !("openedDates" in value) ||
    !Array.isArray(value.openedDates)
  )
    return new Set();

  // Extra envelope fields are forward-compatible; only known door identities matter.
  return mergeProgress(edition, value.openedDates);
}

export function mergeProgress(
  edition: CalendarEdition,
  ...sources: Iterable<unknown>[]
): Set<string> {
  const known = new Set(edition.doors.map((door) => door.date));
  const opened = new Set<string>();
  for (const source of sources) {
    for (const date of source) {
      if (typeof date === "string" && known.has(date)) opened.add(date);
    }
  }
  return opened;
}

export function serializeProgress(edition: CalendarEdition, opened: Iterable<string>): string {
  return JSON.stringify({
    schemaVersion: 1,
    editionId: edition.id,
    openedDates: [...mergeProgress(edition, opened)].sort(),
  });
}
