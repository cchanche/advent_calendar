import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { EditionLoader } from "../browser/edition-loader";
import type { CalendarNavigation } from "../browser/navigation";
import { createProgressStore, type GetProgressStorage } from "../browser/progress-store";
import { createClock, isVisible, subscribeVisibility } from "../browser/clock";
import {
  deriveDoors,
  deriveRecordDoor,
  deriveSchedule,
  type CalendarSchedule,
  type DoorPresentation,
  type LocalDate,
} from "../domain/calendar";
import type { CalendarEdition, MusicalDiscovery } from "../domain/edition";
import type { RecordProgress } from "../domain/progress";
import {
  authorizeCandidate,
  createRecordHandling,
  reduceRecordHandling,
  type InsidePanel,
  type PresentationCandidate,
  type RecordHandling,
  type RecordHandlingEvent,
  type RecordPresentation,
  type RecordSnapshot,
} from "./record-handling";

/** Compatibility for the retained-readable view; new operations use PresentationCandidate. */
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
  /** Retained caller compatibility; presentation preparation belongs to the scene. */
  prepareReveal?: () => Promise<void>;
  onOpened?: (editionId: string, date: string) => void;
  onUnwrapped?: (editionId: string, date: string) => void;
  getProgressStorage?: GetProgressStorage;
}

interface SessionRecord {
  readonly edition: CalendarEdition;
  readonly today: LocalDate;
  readonly progress: RecordProgress;
  readonly handling: RecordHandling;
}

interface ReadableSelection {
  readonly editionId: string;
  readonly year: number;
  readonly date: string;
  readonly panel: InsidePanel;
}

interface SessionContinuity {
  readable?: ReadableSelection;
}

/** Browser commands own semantic state and progress; the scene owns presentation evidence. */
function createSession(
  options: SessionOptions,
  progress: Map<string, RecordProgress>,
  continuity: SessionContinuity,
) {
  const clock = createClock({ now: options.now });
  let view: SessionView = { kind: "loading" };
  let snapshot: {
    view: SessionView;
    record?: SessionRecord;
    schedule?: CalendarSchedule;
    year?: number;
    calendar?: { name: string; year: number; doors: readonly DoorPresentation[] };
  } = { view };
  let edition: CalendarEdition | undefined;
  let progressStore: ReturnType<typeof createProgressStore> | undefined;
  let handling = createRecordHandling();
  let loadGeneration = 0;
  let active = false;
  let loadPending = false;
  let livePickup: { date: string; edition: CalendarEdition; generation: number } | undefined;
  let retainedReading: ReadableSelection | undefined;
  const listeners = new Set<() => void>();

  function context(): RecordSnapshot | undefined {
    return edition && progressStore
      ? { edition, today: clock.today(), progress: progressStore.progress, visible: isVisible() }
      : undefined;
  }

  function publish(next: SessionView = view, today = clock.today()) {
    view = next;
    const currentProgress = progressStore?.progress;
    const doors =
      edition && currentProgress ? deriveDoors(edition, today, currentProgress.opened) : [];
    snapshot = {
      view,
      record:
        edition && currentProgress
          ? { edition, today, progress: currentProgress, handling }
          : undefined,
      schedule:
        edition && currentProgress
          ? deriveSchedule(edition, today, currentProgress.opened)
          : undefined,
      year: edition?.year,
      calendar: edition ? { name: edition.name, year: edition.year, doors } : undefined,
    };
    for (const listener of listeners) listener();
  }

  function publishHandling(today = clock.today()) {
    if (!edition || !progressStore) return;
    const route = options.navigation.getRoute();
    if (route.kind === "calendar") {
      publish(
        { kind: "calendar", edition, doors: deriveDoors(edition, today, progressStore.opened) },
        today,
      );
      return;
    }
    const entry =
      route.kind === "day" ? edition.doors.find((door) => door.date === route.date) : undefined;
    if (!entry) {
      publish({ kind: "invalid" }, today);
      return;
    }
    const door = deriveRecordDoor(entry, today, progressStore.progress);
    if (handling.stage === "failed" || handling.stage === "unavailable") {
      publish({ kind: "unavailable", door }, today);
    } else if (
      handling.pose.kind === "inside" &&
      entry.discovery &&
      progressStore.opened.has(entry.date)
    ) {
      const candidate =
        view.kind === "readable" &&
        view.candidate.generation === handling.generation &&
        view.candidate.date === entry.date
          ? view.candidate
          : { generation: handling.generation, date: entry.date, discovery: entry.discovery };
      publish({ kind: "readable", candidate }, today);
    } else {
      publish(
        {
          kind:
            door.state === "locked"
              ? "locked"
              : door.state === "unavailable" || door.state === "opened-unavailable"
                ? "unavailable"
                : "preview",
          door,
        },
        today,
      );
    }
  }

  function dispatch(event: RecordHandlingEvent): boolean {
    const current = context();
    if (!active || !current || !progressStore) return false;
    const previous = handling;
    const transition = reduceRecordHandling(previous, event, current);
    handling = transition.state;
    // Acceptance is distinct from earning a new milestone (notably a deliberate reopen).
    const accepted =
      event.type === "acknowledge" &&
      previous.candidate === event.candidate &&
      handling.candidate === null &&
      handling.stage === "idle" &&
      handling.generation === previous.generation + 1 &&
      handling.pose.kind === previous.pose.kind;
    const milestone = transition.milestone;
    let committed = false;
    if (milestone) {
      committed =
        milestone.operation === "unwrap"
          ? progressStore.unwrap(milestone.date)
          : progressStore.open(milestone.date);
    }
    publishHandling(current.today);
    if (milestone && committed) {
      const callback = milestone.operation === "unwrap" ? options.onUnwrapped : options.onOpened;
      callback?.(milestone.editionId, milestone.date);
    }
    return accepted;
  }

  function select() {
    // A route change during replacement abandons the warm reading position too.
    retainedReading = undefined;
    const current = context();
    if (!active || !current) return;
    const route = options.navigation.getRoute();
    const intent = livePickup;
    livePickup = undefined;
    if (
      intent &&
      route.kind === "day" &&
      route.date === intent.date &&
      intent.edition === edition &&
      intent.generation === handling.generation
    ) {
      dispatch({ type: "pickup", date: intent.date });
      return;
    }
    // A return already revoked the candidate before changing its address. Preserve its slot.
    if (route.kind === "calendar" && handling.pose.kind === "collection") {
      dispatch({ type: "refresh" });
    } else {
      dispatch({ type: "navigate", date: route.kind === "day" ? route.date : null });
    }
  }

  function refresh() {
    if (active && edition) dispatch({ type: "refresh" });
  }

  async function load() {
    if (!active || loadPending) return;
    loadPending = true;
    livePickup = undefined;
    const oldContext = context();
    if (oldContext) handling = reduceRecordHandling(handling, { type: "cancel" }, oldContext).state;
    const request = ++loadGeneration;
    publish({ kind: "loading" });
    try {
      const result = await options.loader.load();
      if (!active || request !== loadGeneration) return;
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
      progress.set(identity, progressStore.progress);
      const reading = retainedReading;
      select();
      // Only a settled, still-readable same-edition/date replacement inherits selection.
      // Cold routes and pending operations keep the reducer's left-first restoration.
      if (
        reading &&
        reading.editionId === edition.id &&
        reading.year === edition.year &&
        handling.pose.kind === "inside" &&
        handling.pose.date === reading.date &&
        handling.stage === "idle" &&
        progressStore.opened.has(reading.date)
      ) {
        handling = { ...handling, pose: { ...handling.pose, panel: reading.panel } };
        publishHandling();
      }
    } catch {
      if (active && request === loadGeneration) publish({ kind: "load-unavailable" });
    } finally {
      if (request === loadGeneration) loadPending = false;
    }
  }

  function currentRoute(date: string): boolean {
    const route = options.navigation.getRoute();
    return active && route.kind === "day" && route.date === date;
  }

  function authorize(candidate: ReadableCandidate | PresentationCandidate): boolean {
    const current = context();
    if (!current || !currentRoute(candidate.date)) return false;
    if ("operation" in candidate) {
      const allowed = authorizeCandidate(handling, candidate, current);
      if (!allowed && handling.candidate === candidate) {
        // Recover revoked permission immediately, but only an explicit visible lifecycle
        // refresh may lift the background barrier.
        const next = reduceRecordHandling(handling, { type: "rebase-motion" }, current).state;
        if (
          next.candidate !== handling.candidate ||
          next.needsVisibleRefresh !== handling.needsVisibleRefresh
        ) {
          handling = next;
          publishHandling(current.today);
        }
      }
      return allowed;
    }
    return (
      current.visible &&
      !handling.needsVisibleRefresh &&
      view.kind === "readable" &&
      view.candidate === candidate &&
      handling.pose.kind === "inside" &&
      handling.pose.date === candidate.date &&
      handling.generation === candidate.generation &&
      current.progress.opened.has(candidate.date) &&
      current.edition.doors.some(
        (entry) => entry.date === candidate.date && entry.discovery === candidate.discovery,
      )
    );
  }

  function pickup(date: string) {
    const current = context();
    if (!active || !current) return;
    const proposed = reduceRecordHandling(handling, { type: "pickup", date }, current).state;
    if (
      (handling.pose.kind !== "collection" && handling.pose.kind !== "date-preview") ||
      proposed.pose.date !== date ||
      (proposed.pose.kind !== "held-wrapped" && proposed.pose.kind !== "held-closed") ||
      proposed.generation === handling.generation
    ) {
      // Even rejected input must revoke work whose permission disappeared since the last frame.
      handling = proposed;
      publishHandling(current.today);
      return;
    }
    livePickup = { date, edition: current.edition, generation: handling.generation };
    try {
      if (currentRoute(date)) select();
      else options.navigation.toDay(date);
    } finally {
      // Only the synchronous navigation notification can consume this live action.
      livePickup = undefined;
    }
  }

  function putBack() {
    livePickup = undefined;
    dispatch({ type: "put-back" });
    if (active) options.navigation.toCalendar();
  }

  function acknowledge(
    candidate: ReadableCandidate | PresentationCandidate,
    presentation?: RecordPresentation,
  ): boolean {
    if (!isVisible() || !authorize(candidate)) return false;
    if (!("operation" in candidate)) return true; // Restored opened history only, no write.
    return presentation ? dispatch({ type: "acknowledge", candidate, presentation }) : false;
  }

  function fail(candidate: ReadableCandidate | PresentationCandidate) {
    if (!currentRoute(candidate.date)) return;
    if ("operation" in candidate) dispatch({ type: "presentation-failed", candidate });
    else if (authorize(candidate)) {
      const current = context();
      if (!current) return;
      // Retained readable access has no pending presentation candidate. Revoke its
      // generation through the reducer, then publish one failed held destination,
      // keeping the jacket and its return/retry controls owned by the scene.
      const cancelled = reduceRecordHandling(handling, { type: "cancel" }, current).state;
      handling = {
        ...cancelled,
        pose: { kind: "held-closed", date: candidate.date },
        stage: "failed",
        feedback: "failed",
      };
      publishHandling(current.today);
    }
  }

  /** Controlled scenes receive the actual synchronous result, including navigation effects. */
  function dispatchRecord(event: RecordHandlingEvent): RecordHandling {
    if (!active) return handling;
    switch (event.type) {
      case "pickup":
        pickup(event.date);
        break;
      case "put-back":
        putBack();
        break;
      case "acknowledge":
        acknowledge(event.candidate, event.presentation);
        break;
      case "presentation-failed":
        fail(event.candidate);
        break;
      case "navigate":
        // Scene route requests have cold-route semantics, never live pickup intent.
        livePickup = undefined;
        if (event.date === null) putBack();
        else if (currentRoute(event.date)) select();
        else options.navigation.toDay(event.date);
        break;
      case "unwrap":
      case "open":
      case "view-panel":
        if (handling.pose.date && currentRoute(handling.pose.date)) dispatch(event);
        break;
      case "cancel":
        livePickup = undefined;
        dispatch(event);
        break;
      default:
        dispatch(event);
    }
    return handling;
  }

  return {
    get record() {
      return snapshot.record;
    },
    getSnapshot: () => snapshot,
    subscribe(this: void, listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    start() {
      active = true;
      retainedReading = continuity.readable;
      continuity.readable = undefined;
      const unsubscribe = options.navigation.subscribe(select);
      if (edition) select();
      else void load();
      // The clock only calls back while visible; hidden changes must also reach the reducer.
      const unsubscribeVisibility = subscribeVisibility(() => {
        if (!isVisible()) refresh();
      });
      const unsubscribeClock = clock.subscribe(refresh);
      return () => {
        const pose = handling.pose;
        // Keep only reading position, never a candidate or authority from the old session.
        continuity.readable =
          edition &&
          view.kind === "readable" &&
          pose.kind === "inside" &&
          handling.stage === "idle" &&
          handling.candidate === null &&
          progressStore?.opened.has(pose.date)
            ? { editionId: edition.id, year: edition.year, date: pose.date, panel: pose.panel }
            : undefined;
        active = false;
        retainedReading = undefined;
        livePickup = undefined;
        loadGeneration += 1;
        loadPending = false;
        const current = context();
        if (current) handling = reduceRecordHandling(handling, { type: "cancel" }, current).state;
        unsubscribe();
        unsubscribeVisibility();
        unsubscribeClock();
      };
    },
    load,
    refresh,
    dispatchRecord,
    inspect(date: string) {
      dispatch({ type: "inspect", date });
    },
    pickup,
    unwrap() {
      dispatchRecord({ type: "unwrap" });
    },
    open() {
      dispatchRecord({ type: "open" });
    },
    viewPanel(panel: InsidePanel, destinationReady: boolean) {
      dispatchRecord({ type: "view-panel", panel, destinationReady });
    },
    putBack,
    /** Legacy pickup callers may not bypass the explicit unwrap/open commands. */
    reveal(this: void) {
      const route = options.navigation.getRoute();
      if (route.kind === "day") pickup(route.date);
    },
    authorize,
    acknowledge,
    fail,
  };
}

export function useCalendarSession(options: SessionOptions) {
  const [progress] = useState(() => new Map<string, RecordProgress>());
  const [continuity] = useState<SessionContinuity>(() => ({}));
  const { loader, now, navigation, onOpened, onUnwrapped, getProgressStorage } = options;
  const session = useMemo(
    () =>
      createSession(
        { loader, now, navigation, onOpened, onUnwrapped, getProgressStorage },
        progress,
        continuity,
      ),
    [loader, now, navigation, onOpened, onUnwrapped, getProgressStorage, progress, continuity],
  );
  const snapshot = useSyncExternalStore(session.subscribe, session.getSnapshot);
  useEffect(() => session.start(), [session]);
  return { ...snapshot, session };
}

export type CalendarSession = ReturnType<typeof useCalendarSession>["session"];
