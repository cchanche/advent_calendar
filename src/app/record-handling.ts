import { deriveRecordCapabilities, deriveRecordDoor, type LocalDate } from "../domain/calendar";
import type { CalendarEdition, DailyEntry, MusicalDiscovery } from "../domain/edition";
import type { RecordProgress } from "../domain/progress";

export type InsidePanel = "left" | "right";
export type RecordPose =
  | { readonly kind: "collection"; readonly date?: string }
  | { readonly kind: "date-preview" | "held-wrapped" | "held-closed"; readonly date: string }
  | { readonly kind: "inside"; readonly date: string; readonly panel: InsidePanel };
export type RecordStage = "idle" | "preparing-unwrap" | "preparing-open" | "unavailable" | "failed";

interface CandidateIdentity {
  readonly editionId: string;
  readonly date: string;
  readonly edition: CalendarEdition;
  readonly discovery: MusicalDiscovery;
  readonly generation: number;
}

/** Visit-local references, never a URL, history entry or storage envelope. */
export type PresentationCandidate = CandidateIdentity &
  (
    | { readonly operation: "unwrap"; readonly expectedStage: "preparing-unwrap" }
    | { readonly operation: "open"; readonly expectedStage: "preparing-open" }
  );

export interface RecordSnapshot {
  readonly edition: CalendarEdition;
  readonly today: LocalDate;
  readonly progress: RecordProgress;
  readonly visible: boolean;
}

export interface RecordHandling {
  readonly pose: RecordPose;
  readonly stage: RecordStage;
  readonly feedback: "locked" | "unavailable" | "failed" | null;
  readonly edition: CalendarEdition | null;
  readonly candidate: PresentationCandidate | null;
  readonly generation: number;
  /** Decoration ownership only: never used to authorize a milestone. */
  readonly motionRevision: number;
  readonly needsVisibleRefresh: boolean;
}

/** Renderer-owned evidence; this pure module does not certify DOM layout/readability. */
export type RecordPresentation =
  | {
      readonly kind: "closed";
      readonly coverOrFallbackReady: boolean;
      readonly openActionUsable: boolean;
      readonly returnUsable: boolean;
    }
  | {
      readonly kind: "inside";
      readonly leftReadable: boolean;
      readonly rightComplete: boolean;
      readonly rightReachable: boolean;
      readonly listenUsable: boolean;
      readonly returnUsable: boolean;
    };

export type RecordHandlingEvent =
  | { readonly type: "inspect" | "pickup"; readonly date: string }
  | { readonly type: "navigate"; readonly date: string | null }
  | {
      readonly type:
        | "settle-inspection"
        | "unwrap"
        | "open"
        | "put-back"
        | "cancel"
        | "refresh"
        | "rebase-motion";
    }
  | {
      readonly type: "view-panel";
      readonly panel: InsidePanel;
      readonly destinationReady: boolean;
    }
  | {
      readonly type: "acknowledge";
      readonly candidate: PresentationCandidate;
      readonly presentation: RecordPresentation;
    }
  | { readonly type: "presentation-failed"; readonly candidate: PresentationCandidate };

export interface RecordMilestone {
  readonly editionId: string;
  readonly date: string;
  readonly operation: "unwrap" | "open";
}

export interface RecordTransition {
  readonly state: RecordHandling;
  readonly milestone?: RecordMilestone;
}

export function createRecordHandling(): RecordHandling {
  return {
    pose: { kind: "collection" },
    stage: "idle",
    feedback: null,
    edition: null,
    candidate: null,
    generation: 0,
    motionRevision: 0,
    needsVisibleRefresh: false,
  };
}

function entryFor(snapshot: RecordSnapshot, date: string | undefined): DailyEntry | undefined {
  // Calendar capabilities consume canonical sets; edition scoping belongs at this boundary.
  if (snapshot.progress.editionId !== snapshot.edition.id) return;
  return snapshot.edition.doors.find((entry) => entry.date === date);
}

function isCurrentCandidate(
  state: RecordHandling,
  candidate: PresentationCandidate,
  snapshot: RecordSnapshot,
): boolean {
  const entry = entryFor(snapshot, candidate.date);
  if (
    state.candidate !== candidate ||
    state.edition !== snapshot.edition ||
    candidate.edition !== snapshot.edition ||
    candidate.editionId !== snapshot.edition.id ||
    entry?.discovery !== candidate.discovery ||
    !entry?.discovery ||
    state.pose.date !== candidate.date ||
    state.generation !== candidate.generation ||
    state.stage !== candidate.expectedStage
  )
    return false;
  const capabilities = deriveRecordCapabilities(entry, snapshot.today, snapshot.progress);
  return candidate.operation === "unwrap"
    ? candidate.expectedStage === "preparing-unwrap" &&
        state.pose.kind === "held-closed" &&
        capabilities.unwrapAvailable
    : candidate.expectedStage === "preparing-open" &&
        state.pose.kind === "inside" &&
        state.pose.panel === "left" &&
        capabilities.openAvailable;
}

/** Use before disclosure, after async preparation, and again at acknowledgement. */
export function authorizeCandidate(
  state: RecordHandling,
  candidate: PresentationCandidate,
  snapshot: RecordSnapshot,
): boolean {
  return (
    snapshot.visible && !state.needsVisibleRefresh && isCurrentCandidate(state, candidate, snapshot)
  );
}

function replacePose(
  state: RecordHandling,
  pose: RecordPose,
  feedback: RecordHandling["feedback"] = null,
): RecordHandling {
  return {
    ...state,
    pose,
    stage: feedback === "unavailable" || feedback === "failed" ? feedback : "idle",
    feedback,
    candidate: null,
    generation: state.generation + 1,
    motionRevision: state.motionRevision + 1,
  };
}

function feedbackFor(entry: DailyEntry, snapshot: RecordSnapshot): RecordHandling["feedback"] {
  const door = deriveRecordDoor(entry, snapshot.today, snapshot.progress);
  if (door.state === "unavailable" || door.state === "opened-unavailable") return "unavailable";
  return entry.date > snapshot.today && !door.capabilities.openAvailable ? "locked" : null;
}

function recover(state: RecordHandling, snapshot: RecordSnapshot): RecordHandling {
  const entry = entryFor(snapshot, state.pose.date);
  if (!entry) return replacePose(state, { kind: "collection" }, "unavailable");
  const capabilities = deriveRecordCapabilities(entry, snapshot.today, snapshot.progress);
  const pose: RecordPose =
    entry.discovery && capabilities.pickupAvailable
      ? { kind: capabilities.coverAvailable ? "held-closed" : "held-wrapped", date: entry.date }
      : { kind: "collection", date: entry.date };
  return replacePose(state, pose, feedbackFor(entry, snapshot));
}

/** All events recheck current date/content. A visible refresh explicitly resumes pending work. */
function refreshContext(state: RecordHandling, snapshot: RecordSnapshot): RecordHandling {
  let current = state;
  if (!snapshot.visible && !current.needsVisibleRefresh) {
    current = { ...current, needsVisibleRefresh: true, motionRevision: current.motionRevision + 1 };
  }
  if (current.edition && current.edition.id !== snapshot.edition.id) {
    current = replacePose(current, { kind: "collection" });
  }
  if (current.edition !== snapshot.edition) current = { ...current, edition: snapshot.edition };
  const date = current.pose.date;
  if (!date) return current;
  const entry = entryFor(snapshot, date);
  if (!entry) return replacePose(current, { kind: "collection" }, "unavailable");
  if (current.candidate && !isCurrentCandidate(current, current.candidate, snapshot)) {
    return recover(current, snapshot);
  }
  const capabilities = deriveRecordCapabilities(entry, snapshot.today, snapshot.progress);
  const active = current.pose.kind !== "collection" && current.pose.kind !== "date-preview";
  if (active && !capabilities.pickupAvailable) return recover(current, snapshot);
  if (current.pose.kind === "inside" && !capabilities.openAvailable)
    return recover(current, snapshot);
  if (current.pose.kind === "held-closed" && !capabilities.coverAvailable && !current.candidate) {
    return recover(current, snapshot);
  }
  if (current.pose.kind === "held-wrapped" && capabilities.coverAvailable) {
    return replacePose(current, { kind: "held-closed", date }, feedbackFor(entry, snapshot));
  }
  // Permission feedback can change without resolving a failed presentation.
  const waitingToUnwrap =
    current.pose.kind === "held-wrapped" && !entry.discovery && current.feedback === null;
  const feedback = waitingToUnwrap
    ? null
    : (feedbackFor(entry, snapshot) ?? (current.stage === "failed" ? "failed" : null));
  return {
    ...current,
    feedback,
    stage:
      current.candidate || current.stage === "failed"
        ? current.stage
        : feedback === "unavailable" || feedback === "failed"
          ? feedback
          : "idle",
  };
}

function presentationReady(
  candidate: PresentationCandidate,
  presentation: RecordPresentation,
): boolean {
  if (candidate.operation === "unwrap") {
    return (
      presentation.kind === "closed" &&
      presentation.coverOrFallbackReady &&
      presentation.openActionUsable &&
      presentation.returnUsable
    );
  }
  return (
    presentation.kind === "inside" &&
    presentation.leftReadable &&
    presentation.rightComplete &&
    presentation.rightReachable &&
    presentation.listenUsable &&
    presentation.returnUsable
  );
}

/**
 * Pure semantic targets, independent of animation and browser routing. The caller supplies
 * fresh validated content/date/progress on every call, dispatches refresh on visibility
 * changes, and applies each returned milestone to canonical memory before the next event.
 * No presentation callback may commit directly to storage without these guards.
 */
export function reduceRecordHandling(
  state: RecordHandling,
  event: RecordHandlingEvent,
  snapshot: RecordSnapshot,
): RecordTransition {
  let current = refreshContext(state, snapshot);
  const result = (next: RecordHandling = current): RecordTransition => ({ state: next });
  switch (event.type) {
    case "refresh":
      return result(snapshot.visible ? { ...current, needsVisibleRefresh: false } : current);
    case "rebase-motion":
      return result({ ...current, motionRevision: current.motionRevision + 1 });
    case "put-back":
    case "cancel": {
      const entry = entryFor(snapshot, current.pose.date);
      return result(
        replacePose(
          current,
          {
            kind: "collection",
            ...(current.pose.date ? { date: current.pose.date } : {}),
          },
          entry ? feedbackFor(entry, snapshot) : null,
        ),
      );
    }
    case "navigate": {
      const entry = entryFor(snapshot, event.date ?? undefined);
      const pose: RecordPose = entry
        ? deriveRecordCapabilities(entry, snapshot.today, snapshot.progress).restoreReadable
          ? { kind: "inside", date: entry.date, panel: "left" }
          : { kind: "date-preview", date: entry.date }
        : { kind: "collection" };
      return result(
        replacePose(
          current,
          pose,
          entry ? feedbackFor(entry, snapshot) : event.date === null ? null : "unavailable",
        ),
      );
    }
    case "inspect": {
      const entry = entryFor(snapshot, event.date);
      if (current.pose.kind !== "collection" || !entry) return result();
      const feedback = feedbackFor(entry, snapshot);
      return result({
        ...current,
        pose: { kind: "collection", date: entry.date },
        stage: feedback === "unavailable" ? "unavailable" : "idle",
        feedback,
        motionRevision: current.motionRevision + 1,
      });
    }
    case "settle-inspection":
      return current.pose.kind === "collection"
        ? result({ ...current, pose: { kind: "collection" }, stage: "idle", feedback: null })
        : result();
    case "pickup": {
      const entry = entryFor(snapshot, event.date);
      if (
        !snapshot.visible ||
        current.needsVisibleRefresh ||
        !entry ||
        (current.pose.kind !== "collection" && current.pose.kind !== "date-preview")
      )
        return result();
      const capabilities = deriveRecordCapabilities(entry, snapshot.today, snapshot.progress);
      if (!capabilities.pickupAvailable) return result();
      return result(
        replacePose(
          current,
          { kind: capabilities.coverAvailable ? "held-closed" : "held-wrapped", date: entry.date },
          entry.discovery ? feedbackFor(entry, snapshot) : null,
        ),
      );
    }
    case "unwrap":
    case "open": {
      if (!snapshot.visible || current.needsVisibleRefresh || current.candidate) return result();
      const entry = entryFor(snapshot, current.pose.date);
      if (!entry) return result();
      if (!entry.discovery) {
        return event.type === "unwrap" && current.pose.kind === "held-wrapped"
          ? result({ ...current, stage: "unavailable", feedback: "unavailable" })
          : result();
      }
      const capabilities = deriveRecordCapabilities(entry, snapshot.today, snapshot.progress);
      if (
        event.type === "unwrap"
          ? current.pose.kind !== "held-wrapped" || !capabilities.unwrapAvailable
          : current.pose.kind !== "held-closed" || !capabilities.openAvailable
      )
        return result();
      const generation = current.generation + 1;
      const identity: CandidateIdentity = {
        editionId: snapshot.edition.id,
        date: entry.date,
        edition: snapshot.edition,
        discovery: entry.discovery,
        generation,
      };
      const candidate: PresentationCandidate =
        event.type === "unwrap"
          ? { ...identity, operation: "unwrap", expectedStage: "preparing-unwrap" }
          : { ...identity, operation: "open", expectedStage: "preparing-open" };
      return result({
        ...current,
        pose:
          event.type === "unwrap"
            ? { kind: "held-closed", date: entry.date }
            : { kind: "inside", date: entry.date, panel: "left" },
        stage: candidate.expectedStage,
        feedback: null,
        candidate,
        generation,
        motionRevision: current.motionRevision + 1,
      });
    }
    case "view-panel":
      if (
        !snapshot.visible ||
        current.needsVisibleRefresh ||
        current.pose.kind !== "inside" ||
        current.stage !== "idle" ||
        !event.destinationReady
      )
        return result();
      return result({
        ...current,
        pose: { ...current.pose, panel: event.panel },
        motionRevision: current.motionRevision + 1,
      });
    case "presentation-failed":
      if (!isCurrentCandidate(current, event.candidate, snapshot)) return result();
      current = recover(current, snapshot);
      return result({ ...current, stage: "failed", feedback: "failed" });
    case "acknowledge": {
      if (
        !authorizeCandidate(current, event.candidate, snapshot) ||
        !presentationReady(event.candidate, event.presentation)
      )
        return result();
      const { editionId, date, operation } = event.candidate;
      const alreadyEarned =
        operation === "unwrap"
          ? snapshot.progress.unwrapped.has(date) || snapshot.progress.opened.has(date)
          : snapshot.progress.opened.has(date);
      return {
        state: {
          ...current,
          candidate: null,
          stage: "idle",
          feedback: null,
          generation: current.generation + 1,
        },
        ...(!alreadyEarned ? { milestone: { editionId, date, operation } } : {}),
      };
    }
  }
}
