import { createActiveEditionLoader, type EditionLoader } from "../browser/edition-loader";
import type { GetProgressStorage } from "../browser/progress-store";

export function isPhoneTestMode(search: string): boolean {
  return new URLSearchParams(search).get("mode") === "test";
}

// The existing progress store retains this visit's milestones without reading or
// writing either version of ordinary saved progress. A new document starts empty.
const getProgressStorage: GetProgressStorage = () => undefined;

/** Real content and handling, with all loaded dates eligible for a fresh phone run. */
export function createPhoneTestMode(source: EditionLoader = createActiveEditionLoader()) {
  let latestDate: string | undefined;
  const loader: EditionLoader = {
    getState: () => source.getState(),
    async load() {
      const result = await source.load();
      if (result.status === "ready") {
        latestDate = result.edition.doors.reduce(
          (latest, door) => (door.date > latest ? door.date : latest),
          "",
        );
      }
      // Set the clock before the session receives and derives the ready edition.
      return result;
    },
  };

  const now = () => {
    if (!latestDate) return new Date(); // Loading/unavailable has no edition permissions.
    // Construct local noon, not a UTC date-only parse. Reconstructing also preserves
    // the same calendar day if the device's timezone changes during this visit.
    return new Date(
      Number(latestDate.slice(0, 4)),
      Number(latestDate.slice(5, 7)) - 1,
      Number(latestDate.slice(8, 10)),
      12,
    );
  };

  return { loader, now, getProgressStorage };
}
