import type { CalendarEdition } from "../domain/edition";
import { mergeProgress, restoreProgress, serializeProgress } from "../domain/progress";

export type GetProgressStorage = () => Pick<Storage, "getItem" | "setItem"> | undefined;

export function createProgressStore(
  edition: CalendarEdition,
  getStorage: GetProgressStorage = () => window.localStorage,
  initial: ReadonlySet<string> = new Set(),
) {
  const key = `music-advent:progress:v1:${edition.id}`;
  const opened = mergeProgress(edition, initial);

  function read(storage: ReturnType<GetProgressStorage>) {
    try {
      const saved = storage?.getItem(key);
      const value: unknown = saved ? JSON.parse(saved) : undefined;
      for (const date of restoreProgress(value, edition)) opened.add(date);
    } catch {
      // A failed read cannot remove current-visit or previously observed progress.
    }
  }

  return {
    get opened(): ReadonlySet<string> {
      return opened;
    },
    restore() {
      try {
        read(getStorage());
      } catch {
        // Obtaining storage can fail too; restoring never writes or notifies.
      }
    },
    /** Called only by the successful readable-view acknowledgement. */
    open(date: string) {
      if (opened.has(date) || !edition.doors.some((door) => door.date === date)) return;
      opened.add(date);
      try {
        const storage = getStorage();
        read(storage);
        storage?.setItem(key, serializeProgress(edition, opened));
      } catch {
        // Success is already in memory, regardless of persistence availability.
      }
    },
  };
}
