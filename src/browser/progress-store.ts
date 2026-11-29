import type { CalendarEdition } from "../domain/edition";
import {
  mergeProgress,
  restoreProgress,
  serializeProgress,
  type RecordProgress,
} from "../domain/progress";

export type GetProgressStorage = () => Pick<Storage, "getItem" | "setItem"> | undefined;

export function createProgressStore(
  edition: CalendarEdition,
  getStorage: GetProgressStorage = () => window.localStorage,
  initial: ReadonlySet<string> | RecordProgress = new Set(),
) {
  const keys = {
    1: `music-advent:progress:v1:${edition.id}`,
    2: `music-advent:progress:v2:${edition.id}`,
  };
  const normalized = mergeProgress(
    edition,
    "editionId" in initial
      ? initial
      : { editionId: edition.id, unwrapped: initial, opened: initial },
  );
  // Keep these references stable for callers retaining the current visit's sets.
  const unwrapped = new Set(normalized.unwrapped);
  const opened = new Set(normalized.opened);
  const progress: RecordProgress = { editionId: edition.id, unwrapped, opened };
  const known = new Set(edition.doors.map((door) => door.date));

  function read() {
    for (const version of [2, 1] as const) {
      try {
        const saved = getStorage()?.getItem(keys[version]);
        const value: unknown = saved ? JSON.parse(saved) : undefined;
        const recovered = restoreProgress(value, edition, version);
        for (const date of recovered.unwrapped) unwrapped.add(date);
        for (const date of recovered.opened) opened.add(date);
      } catch {
        // Getter, read and parse failures cannot suppress the other version's recovery.
      }
    }
  }

  function commit(date: string, milestone: Set<string>): boolean {
    if (milestone.has(date) || !known.has(date)) return false;
    unwrapped.add(date);
    milestone.add(date);
    read();
    try {
      getStorage()?.setItem(keys[2], serializeProgress(edition, progress));
    } catch {
      // Success is already in memory, regardless of persistence availability.
    }
    return true;
  }

  return {
    get progress(): RecordProgress {
      return progress;
    },
    get unwrapped(): ReadonlySet<string> {
      return unwrapped;
    },
    get opened(): ReadonlySet<string> {
      return opened;
    },
    restore(): void {
      read();
    },
    /** Called only by the authorized usable closed-presentation acknowledgement. */
    unwrap(date: string): boolean {
      return commit(date, unwrapped);
    },
    /** Called only by the authorized complete readable-view acknowledgement. */
    open(date: string): boolean {
      return commit(date, opened);
    },
  };
}
