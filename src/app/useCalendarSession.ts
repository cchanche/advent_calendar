import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { EditionLoader } from "../browser/edition-loader";
import type { CalendarNavigation } from "../browser/navigation";
import { createProgressStore, type GetProgressStorage } from "../browser/progress-store";
import { createClock, isVisible } from "../browser/clock";
import {
  deriveDoor,
  deriveDoors,
  deriveSchedule,
  type CalendarSchedule,
  type DoorPresentation,
} from "../domain/calendar";
import type { CalendarEdition, MusicalDiscovery } from "../domain/edition";

export interface ReadableCandidate {
  readonly generation: number;
  readonly date: string;
  readonly discovery: MusicalDiscovery;
}

type SessionView =
  | { readonly kind: "loading" | "load-unavailable" | "invalid" }
  | {
      readonly kind: "calendar";
      readonly edition: CalendarEdition;
      readonly doors: readonly DoorPresentation[];
    }
  | {
      readonly kind: "preview" | "revealing" | "locked" | "unavailable";
      readonly door: DoorPresentation;
    }
  | { readonly kind: "readable"; readonly candidate: ReadableCandidate };

interface SessionOptions {
  loader: EditionLoader;
  now: () => Date;
  navigation: CalendarNavigation;
  prepareReveal: () => Promise<void>;
  onOpened?: (editionId: string, date: string) => void;
  getProgressStorage?: GetProgressStorage;
}

/** Imperative browser/commit events own mutations; renders only read snapshots. */
function createSession(options: SessionOptions, progress: Map<string, ReadonlySet<string>>) {
  const clock = createClock({ now: options.now });
  let view: SessionView = { kind: "loading" };
  let snapshot: {
    view: SessionView;
    schedule?: CalendarSchedule;
    year?: number;
    calendar?: { name: string; year: number; doors: readonly DoorPresentation[] };
  } = { view };
  let edition: CalendarEdition | undefined;
  let opened: ReadonlySet<string> = new Set();
  let progressStore: ReturnType<typeof createProgressStore> | undefined;
  let generation = 0;
  let active = false;
  let loadPending = false;
  const listeners = new Set<() => void>();

  function publish(next: SessionView, today = clock.today()) {
    view = next;
    snapshot = {
      view,
      schedule: edition ? deriveSchedule(edition, today, opened) : undefined,
      year: edition?.year,
      calendar: edition
        ? { name: edition.name, year: edition.year, doors: deriveDoors(edition, today, opened) }
        : undefined,
    };
    for (const listener of listeners) listener();
  }

  function select() {
    generation += 1;
    if (!edition) return;
    const route = options.navigation.getRoute();
    const today = clock.today();
    if (route.kind === "calendar") {
      publish({ kind: "calendar", edition, doors: deriveDoors(edition, today, opened) }, today);
      return;
    }
    const entry =
      route.kind === "day" ? edition.doors.find((door) => door.date === route.date) : undefined;
    if (!entry) {
      publish({ kind: "invalid" });
      return;
    }
    const door = deriveDoor(entry, today, opened);
    if (door.state === "opened" && entry.discovery) {
      publish({
        kind: "readable",
        candidate: { generation, date: entry.date, discovery: entry.discovery },
      });
    } else if (door.state === "available") {
      publish({ kind: "preview", door });
    } else {
      publish({ kind: door.state === "locked" ? "locked" : "unavailable", door });
    }
  }

  function refresh() {
    if (!active || !edition) return;
    const today = clock.today();
    const route = options.navigation.getRoute();
    if (view.kind === "readable" || view.kind === "revealing" || view.kind === "unavailable") {
      const date = view.kind === "readable" ? view.candidate.date : view.door.date;
      const entry = edition.doors.find((door) => door.date === date);
      if (route.kind === "day" && route.date === date && entry) {
        const door = deriveDoor(entry, today, opened);
        if (door.state !== "locked") {
          // Refresh messages/labels without cancelling intention, remounting a
          // successful discovery, or silently retrying a failed readable view.
          publish(view.kind === "readable" ? view : { ...view, door }, today);
          return;
        }
      }
    }
    // A newly locked pending candidate is cancelled by select's generation bump.
    select();
  }

  async function load() {
    if (loadPending) return;
    loadPending = true;
    const request = ++generation;
    publish({ kind: "loading" });
    try {
      const result = await options.loader.load();
      if (!active || request !== generation) return;
      if (result.status !== "ready") {
        publish({ kind: "load-unavailable" });
        return;
      }
      edition = result.edition;
      const identity = `${edition.id}:${edition.year}`;
      progressStore = createProgressStore(
        edition,
        options.getProgressStorage,
        progress.get(identity),
      );
      progressStore.restore();
      opened = progressStore.opened;
      progress.set(identity, opened);
      select();
    } catch {
      if (active && request === generation) publish({ kind: "load-unavailable" });
    } finally {
      if (active && (request === generation || edition)) loadPending = false;
    }
  }

  function current(candidate: ReadableCandidate): boolean {
    const route = options.navigation.getRoute();
    return (
      active &&
      candidate.generation === generation &&
      view.kind === "readable" &&
      view.candidate === candidate &&
      route.kind === "day" &&
      route.date === candidate.date
    );
  }

  function authorize(candidate: ReadableCandidate): boolean {
    if (!current(candidate) || !edition) return false;
    const entry = edition.doors.find((door) => door.date === candidate.date);
    if (!entry || entry.discovery !== candidate.discovery) return false;
    if (!opened.has(candidate.date) && candidate.date > clock.today()) {
      select();
      return false;
    }
    return true;
  }

  return {
    getSnapshot: () => snapshot,
    subscribe(this: void, listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    start() {
      active = true;
      const unsubscribe = options.navigation.subscribe(() => {
        if (edition) select();
      });
      if (edition) select();
      else void load();
      const unsubscribeClock = clock.subscribe(refresh);
      return () => {
        active = false;
        generation += 1;
        loadPending = false;
        unsubscribe();
        unsubscribeClock();
      };
    },
    load,
    refresh,
    reveal(this: void) {
      if (!active || view.kind !== "preview" || !edition) return;
      const date = view.door.date;
      // Navigation and the activation itself both read the fresh local clock.
      select();
      if (view.kind !== "preview") return;
      const entry = edition.doors.find((door) => door.date === date);
      if (!entry?.discovery) return;
      const candidate = { generation, date, discovery: entry.discovery };
      publish({ kind: "revealing", door: view.door });
      void (async () => {
        try {
          await options.prepareReveal();
          if (!active || candidate.generation !== generation) return;
          if (!opened.has(date) && date > clock.today()) {
            select();
            return;
          }
          publish({ kind: "readable", candidate });
        } catch {
          if (active && candidate.generation === generation) {
            const door = deriveDoor(entry, clock.today(), opened);
            publish({ kind: door.state === "locked" ? "locked" : "unavailable", door });
          }
        }
      })();
    },
    authorize,
    acknowledge(candidate: ReadableCandidate): boolean {
      if (!isVisible() || !authorize(candidate) || !edition || !progressStore) return false;
      if (!opened.has(candidate.date)) {
        progressStore.open(candidate.date);
        options.onOpened?.(edition.id, candidate.date);
        publish(view);
      }
      return true;
    },
    fail(candidate: ReadableCandidate) {
      if (!current(candidate) || !edition) return;
      const entry = edition.doors.find((door) => door.date === candidate.date);
      if (entry) {
        const door = deriveDoor(entry, clock.today(), opened);
        publish({ kind: door.state === "locked" ? "locked" : "unavailable", door });
      }
    },
  };
}

export function useCalendarSession(options: SessionOptions) {
  const [progress] = useState(() => new Map<string, ReadonlySet<string>>());
  const { loader, now, navigation, prepareReveal, onOpened, getProgressStorage } = options;
  const session = useMemo(
    () =>
      createSession(
        { loader, now, navigation, prepareReveal, onOpened, getProgressStorage },
        progress,
      ),
    [loader, now, navigation, prepareReveal, onOpened, getProgressStorage, progress],
  );
  const snapshot = useSyncExternalStore(session.subscribe, session.getSnapshot);
  useEffect(() => session.start(), [session]);
  return { ...snapshot, session };
}

export type CalendarSession = ReturnType<typeof useCalendarSession>["session"];
