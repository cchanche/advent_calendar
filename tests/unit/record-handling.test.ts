import { describe, expect, test } from "vite-plus/test";
import {
  authorizeCandidate,
  createRecordHandling,
  reduceRecordHandling,
  type PresentationCandidate,
  type RecordHandling,
  type RecordHandlingEvent,
  type RecordPresentation,
  type RecordSnapshot,
} from "../../src/app/record-handling";
import { validateEdition } from "../../src/domain/edition";
import { createRecordOpeningFixture, createRecordProgress } from "../fixtures/record-opening";

const closedReady = {
  kind: "closed",
  coverOrFallbackReady: true,
  openActionUsable: true,
  returnUsable: true,
} as const;
const insideReady = {
  kind: "inside",
  leftReadable: true,
  rightComplete: true,
  rightReachable: true,
  listenUsable: true,
  returnUsable: true,
} as const;

function session() {
  const fixture = createRecordOpeningFixture();
  const parsed = validateEdition(fixture.edition);
  if (!parsed.ok) throw new Error("Invalid synthetic edition");
  let state = createRecordHandling();
  let snapshot: RecordSnapshot = {
    edition: parsed.edition,
    progress: fixture.progress,
    today: "2026-12-24",
    visible: true,
  };
  return {
    dates: fixture.dates,
    get state() {
      return state;
    },
    get snapshot() {
      return snapshot;
    },
    update(patch: Partial<RecordSnapshot>) {
      snapshot = { ...snapshot, ...patch };
    },
    send(event: RecordHandlingEvent) {
      const transition = reduceRecordHandling(state, event, snapshot);
      state = transition.state;
      if (transition.milestone) {
        const { date, operation } = transition.milestone;
        snapshot = {
          ...snapshot,
          progress: createRecordProgress({
            editionId: snapshot.edition.id,
            unwrappedDates: [...snapshot.progress.unwrapped, date],
            openedDates: [...snapshot.progress.opened, ...(operation === "open" ? [date] : [])],
          }),
        };
      }
      return transition;
    },
  };
}

type Session = ReturnType<typeof session>;

function pending(visitor: Session): PresentationCandidate {
  const candidate = visitor.state.candidate;
  if (!candidate) throw new Error("Expected pending synthetic presentation");
  return candidate;
}

function prepare(visitor: Session, operation: "unwrap" | "open") {
  const date = operation === "unwrap" ? visitor.dates.wrapped : visitor.dates.unwrapped;
  visitor.send({ type: "pickup", date });
  visitor.send({ type: operation });
  return pending(visitor);
}

function acknowledge(visitor: Session, presentation?: RecordPresentation) {
  const candidate = pending(visitor);
  return visitor.send({
    type: "acknowledge",
    candidate,
    presentation: presentation ?? (candidate.operation === "unwrap" ? closedReady : insideReady),
  });
}

describe("explicit record handling and independent milestones", () => {
  test("inspection and cold dates grant no reveal intent; pickup holds without revealing", () => {
    const visitor = session();
    expect(visitor.send({ type: "unwrap" }).milestone).toBeUndefined();
    expect(visitor.send({ type: "open" }).state.pose).toEqual({ kind: "collection" });
    visitor.send({ type: "inspect", date: visitor.dates.wrapped });
    expect(visitor.state.pose).toEqual({ kind: "collection", date: visitor.dates.wrapped });
    expect(visitor.state.candidate).toBeNull();
    visitor.send({ type: "settle-inspection" });
    expect(visitor.state.pose).toEqual({ kind: "collection" });
    visitor.send({ type: "navigate", date: visitor.dates.wrapped });
    expect(visitor.state.pose.kind).toBe("date-preview");
    visitor.send({ type: "unwrap" });
    expect(visitor.state.candidate).toBeNull();
    visitor.send({ type: "pickup", date: visitor.dates.wrapped });
    expect(visitor.state.pose.kind).toBe("held-wrapped");
    visitor.send({ type: "open" });
    // Refresh represents arbitrarily later observations, with no timeout-driven transition.
    for (let observation = 0; observation < 3; observation++) {
      const observed = visitor.send({ type: "refresh" });
      expect(observed.state.pose.kind).toBe("held-wrapped");
      expect(observed.state.candidate).toBeNull();
      expect(observed.milestone).toBeUndefined();
    }
    expect(visitor.snapshot.progress.unwrapped.has(visitor.dates.wrapped)).toBe(false);
  });

  test("usable cover earns only unwrap; a separate explicit open earns complete discovery", () => {
    const visitor = session();
    const unwrap = prepare(visitor, "unwrap");
    expect(visitor.state.pose.kind).toBe("held-closed");
    expect(visitor.state.stage).toBe("preparing-unwrap");
    expect(visitor.snapshot.progress.unwrapped.has(unwrap.date)).toBe(false);
    expect(authorizeCandidate(visitor.state, unwrap, visitor.snapshot)).toBe(true);
    visitor.send({ type: "open" });
    visitor.send({ type: "unwrap" });
    expect(pending(visitor)).toBe(unwrap);
    expect(acknowledge(visitor).milestone).toEqual({
      editionId: visitor.snapshot.edition.id,
      date: unwrap.date,
      operation: "unwrap",
    });
    expect(visitor.state).toMatchObject({ pose: { kind: "held-closed" }, stage: "idle" });
    expect(visitor.snapshot.progress.unwrapped.has(unwrap.date)).toBe(true);
    expect(visitor.snapshot.progress.opened.has(unwrap.date)).toBe(false);
    expect(visitor.send({ type: "refresh" }).state.pose.kind).toBe("held-closed");
    visitor.send({ type: "open" });
    expect(visitor.state.pose).toEqual({ kind: "inside", date: unwrap.date, panel: "left" });
    expect(visitor.snapshot.progress.opened.has(unwrap.date)).toBe(false);
    expect(acknowledge(visitor).milestone?.operation).toBe("open");
    expect(visitor.snapshot.progress.opened.has(unwrap.date)).toBe(true);
    expect(visitor.snapshot.progress.unwrapped.has(unwrap.date)).toBe(true);
  });

  test.each(["coverOrFallbackReady", "openActionUsable", "returnUsable"] as const)(
    "unwrap cannot acknowledge missing %s",
    (field) => {
      const visitor = session();
      prepare(visitor, "unwrap");
      expect(acknowledge(visitor, { ...closedReady, [field]: false }).milestone).toBeUndefined();
      expect(visitor.state.stage).toBe("preparing-unwrap");
      expect(visitor.snapshot.progress.unwrapped.has(visitor.dates.wrapped)).toBe(false);
      visitor.send({ type: "put-back" });
      expect(visitor.state.pose.kind).toBe("collection");
    },
  );

  test.each([
    "leftReadable",
    "rightComplete",
    "rightReachable",
    "listenUsable",
    "returnUsable",
  ] as const)("open cannot acknowledge missing %s", (field) => {
    const visitor = session();
    prepare(visitor, "open");
    expect(acknowledge(visitor, { ...insideReady, [field]: false }).milestone).toBeUndefined();
    expect(visitor.state.stage).toBe("preparing-open");
    expect(visitor.snapshot.progress.opened.has(visitor.dates.unwrapped)).toBe(false);
    expect(visitor.snapshot.progress.unwrapped.has(visitor.dates.unwrapped)).toBe(true);
    expect(acknowledge(visitor).milestone?.operation).toBe("open");
  });

  test.each(["unwrap", "open"] as const)(
    "%s rejects the other operation's evidence",
    (operation) => {
      const visitor = session();
      prepare(visitor, operation);
      expect(
        acknowledge(visitor, operation === "unwrap" ? insideReady : closedReady).milestone,
      ).toBeUndefined();
    },
  );

  test.each(["unwrap", "open"] as const)(
    "%s failure invalidates late success and permits fresh retry",
    (operation) => {
      const visitor = session();
      const candidate = prepare(visitor, operation);
      const before = visitor.snapshot.progress;
      visitor.send({ type: "presentation-failed", candidate });
      expect(visitor.state.stage).toBe("failed");
      expect(visitor.state.pose.kind).toBe(operation === "unwrap" ? "held-wrapped" : "held-closed");
      expect(visitor.state.candidate).toBeNull();
      expect(
        visitor.send({
          type: "acknowledge",
          candidate,
          presentation: operation === "unwrap" ? closedReady : insideReady,
        }).milestone,
      ).toBeUndefined();
      expect(visitor.snapshot.progress).toBe(before);
      visitor.send({ type: operation });
      expect(pending(visitor).generation).toBeGreaterThan(candidate.generation);
      expect(acknowledge(visitor).milestone?.operation).toBe(operation);
    },
  );

  test("failed opening retains its failure across rollback while reporting current locked permission", () => {
    const visitor = session();
    const candidate = prepare(visitor, "open");
    const progress = visitor.snapshot.progress;
    visitor.send({ type: "presentation-failed", candidate });
    visitor.update({ today: "2026-11-30" });
    expect(visitor.send({ type: "refresh" }).state).toMatchObject({
      pose: { kind: "held-closed", date: candidate.date },
      stage: "failed",
      feedback: "locked",
      candidate: null,
    });
    const lockedGeneration = visitor.state.generation;
    expect(visitor.send({ type: "refresh" }).state).toMatchObject({
      stage: "failed",
      feedback: "locked",
      generation: lockedGeneration,
      candidate: null,
    });
    expect(visitor.send({ type: "open" }).state.candidate).toBeNull();
    expect(
      visitor.send({ type: "acknowledge", candidate, presentation: insideReady }).milestone,
    ).toBeUndefined();
    expect(visitor.snapshot.progress).toBe(progress);
    expect(progress.unwrapped.has(candidate.date)).toBe(true);
    expect(progress.opened.has(candidate.date)).toBe(false);

    visitor.update({ today: "2026-12-24" });
    expect(visitor.send({ type: "refresh" }).state).toMatchObject({
      stage: "failed",
      feedback: "failed",
      candidate: null,
    });
    visitor.send({ type: "open" });
    expect(pending(visitor).generation).toBeGreaterThan(candidate.generation);
    expect(acknowledge(visitor).milestone?.operation).toBe("open");
  });

  test("acknowledgement is once-only, including late failures and repeated completion callbacks", () => {
    const visitor = session();
    const candidate = prepare(visitor, "open");
    expect(acknowledge(visitor).milestone?.operation).toBe("open");
    const earned = visitor.snapshot.progress;
    expect(
      visitor.send({ type: "acknowledge", candidate, presentation: insideReady }).milestone,
    ).toBeUndefined();
    visitor.send({ type: "presentation-failed", candidate });
    expect(visitor.state).toMatchObject({
      pose: { kind: "inside", panel: "left" },
      stage: "idle",
    });
    expect(visitor.snapshot.progress).toBe(earned);
  });
});

describe("candidate currency and synchronous invalidation", () => {
  test.each(["unwrap", "open"] as const)(
    "%s authorization binds snapshot, identity, stage, generation and pose",
    (operation) => {
      const visitor = session();
      const candidate = prepare(visitor, operation);
      const { state, snapshot } = visitor;
      const wrongStates: RecordHandling[] = [
        { ...state, stage: "idle" },
        { ...state, stage: operation === "unwrap" ? "preparing-open" : "preparing-unwrap" },
        { ...state, generation: state.generation + 1 },
        { ...state, candidate: null },
        { ...state, pose: { kind: "collection", date: candidate.date } },
        { ...state, pose: { kind: "held-wrapped", date: candidate.date } },
        { ...state, pose: { kind: "held-closed", date: visitor.dates.empty } },
        { ...state, pose: { kind: "inside", date: candidate.date, panel: "right" } },
        { ...state, needsVisibleRefresh: true },
        { ...state, edition: { ...snapshot.edition } },
      ];
      for (const invalid of wrongStates) {
        expect(authorizeCandidate(invalid, candidate, snapshot)).toBe(false);
      }
      expect(authorizeCandidate(state, { ...candidate }, snapshot)).toBe(false);
      expect(authorizeCandidate(state, candidate, { ...snapshot, visible: false })).toBe(false);
      expect(authorizeCandidate(state, candidate, { ...snapshot, today: "2026-11-30" })).toBe(
        false,
      );
      expect(
        authorizeCandidate(state, candidate, { ...snapshot, edition: { ...snapshot.edition } }),
      ).toBe(false);
      expect(
        authorizeCandidate(state, candidate, {
          ...snapshot,
          progress: createRecordProgress({
            editionId: "synthetic-other-edition",
            openedDates: [candidate.date],
          }),
        }),
      ).toBe(false);
      const altered: PresentationCandidate[] = [
        { ...candidate, date: visitor.dates.empty },
        { ...candidate, editionId: "synthetic-other-edition" },
        { ...candidate, discovery: { ...candidate.discovery } },
        { ...candidate, edition: { ...candidate.edition } },
        { ...candidate, generation: candidate.generation + 1 },
      ];
      for (const changed of altered) {
        expect(authorizeCandidate({ ...state, candidate: changed }, changed, snapshot)).toBe(false);
      }
    },
  );

  test.each(["put-back", "cancel", "navigate"] as const)(
    "%s revokes even same-date callbacks, and reentry gets a newer generation",
    (type) => {
      const visitor = session();
      const old = prepare(visitor, "unwrap");
      visitor.send(type === "navigate" ? { type, date: old.date } : { type });
      expect(visitor.state.candidate).toBeNull();
      expect(authorizeCandidate(visitor.state, old, visitor.snapshot)).toBe(false);
      visitor.send({ type: "pickup", date: old.date });
      visitor.send({ type: "unwrap" });
      const fresh = pending(visitor);
      expect(fresh.generation).toBeGreaterThan(old.generation);
      expect(
        visitor.send({ type: "acknowledge", candidate: old, presentation: closedReady }).milestone,
      ).toBeUndefined();
      visitor.send({ type: "presentation-failed", candidate: old });
      expect(pending(visitor)).toBe(fresh);
      expect(acknowledge(visitor).milestone?.operation).toBe("unwrap");
    },
  );

  test("a new same-edition snapshot cancels old preparation, even with unchanged content reference", () => {
    const visitor = session();
    const old = prepare(visitor, "open");
    visitor.update({ edition: { ...visitor.snapshot.edition } });
    expect(authorizeCandidate(visitor.state, old, visitor.snapshot)).toBe(false);
    visitor.send({ type: "refresh" });
    expect(visitor.state).toMatchObject({ pose: { kind: "held-closed" }, candidate: null });
    visitor.send({ type: "open" });
    const fresh = pending(visitor);
    expect(fresh.edition).toBe(visitor.snapshot.edition);
    expect(fresh.generation).toBeGreaterThan(old.generation);
    expect(
      visitor.send({ type: "acknowledge", candidate: old, presentation: insideReady }).milestone,
    ).toBeUndefined();
    expect(acknowledge(visitor).milestone?.operation).toBe("open");
  });

  test("advancing the local date keeps eligible pending work current without wall-clock identity", () => {
    const visitor = session();
    const candidate = prepare(visitor, "unwrap");
    visitor.update({ today: "2027-01-01" });
    visitor.send({ type: "refresh" });
    expect(pending(visitor)).toBe(candidate);
    expect(authorizeCandidate(visitor.state, candidate, visitor.snapshot)).toBe(true);
    expect(acknowledge(visitor).milestone?.operation).toBe("unwrap");
  });

  test("hidden callbacks cannot acknowledge and a visible refresh is required before continuing", () => {
    const visitor = session();
    const candidate = prepare(visitor, "open");
    visitor.update({ visible: false });
    expect(acknowledge(visitor).milestone).toBeUndefined();
    expect(pending(visitor)).toBe(candidate);
    visitor.update({ visible: true });
    expect(authorizeCandidate(visitor.state, candidate, visitor.snapshot)).toBe(false);
    expect(acknowledge(visitor).milestone).toBeUndefined();
    visitor.send({ type: "refresh" });
    expect(authorizeCandidate(visitor.state, candidate, visitor.snapshot)).toBe(true);
    expect(acknowledge(visitor).milestone?.operation).toBe("open");
  });

  test("visible resume cancels pending work when the refreshed date loses permission", () => {
    const visitor = session();
    const candidate = prepare(visitor, "open");
    visitor.update({ visible: false });
    visitor.send({ type: "refresh" });
    visitor.update({ visible: true, today: "2026-11-30" });
    visitor.send({ type: "refresh" });
    expect(visitor.state).toMatchObject({
      pose: { kind: "held-closed" },
      feedback: "locked",
      candidate: null,
    });
    expect(
      visitor.send({ type: "acknowledge", candidate, presentation: insideReady }).milestone,
    ).toBeUndefined();
    expect(visitor.snapshot.progress.opened.has(candidate.date)).toBe(false);
  });
});

describe("current content, rollback and retained reading", () => {
  test.each(["unwrap", "open"] as const)(
    "rollback before %s acknowledgement cancels unearned disclosure",
    (operation) => {
      const visitor = session();
      const candidate = prepare(visitor, operation);
      const progress = visitor.snapshot.progress;
      visitor.update({ today: "2026-11-30" });
      const late = visitor.send({
        type: "acknowledge",
        candidate,
        presentation: operation === "unwrap" ? closedReady : insideReady,
      });
      expect(late.milestone).toBeUndefined();
      expect(visitor.state.pose).toEqual({
        kind: operation === "unwrap" ? "collection" : "held-closed",
        date: candidate.date,
      });
      expect(visitor.state.feedback).toBe("locked");
      expect(visitor.state.candidate).toBeNull();
      expect(visitor.snapshot.progress).toBe(progress);
      visitor.update({ today: "2026-12-24" });
      visitor.send({ type: "refresh" });
      expect(authorizeCandidate(visitor.state, candidate, visitor.snapshot)).toBe(false);
    },
  );

  test("retained unwrapping permits pickup after rollback but not a first opening", () => {
    const visitor = session();
    prepare(visitor, "unwrap");
    acknowledge(visitor);
    visitor.send({ type: "put-back" });
    visitor.update({ today: "2026-11-30" });
    visitor.send({ type: "pickup", date: visitor.dates.wrapped });
    expect(visitor.state).toMatchObject({ pose: { kind: "held-closed" }, feedback: "locked" });
    visitor.send({ type: "open" });
    expect(visitor.state.candidate).toBeNull();
    expect(visitor.snapshot.progress.unwrapped.has(visitor.dates.wrapped)).toBe(true);
    expect(visitor.snapshot.progress.opened.has(visitor.dates.wrapped)).toBe(false);
  });

  test("unwrapped-only date restoration still needs pickup and a separate open", () => {
    const visitor = session();
    visitor.send({ type: "navigate", date: visitor.dates.unwrapped });
    expect(visitor.state.pose.kind).toBe("date-preview");
    visitor.send({ type: "open" });
    expect(visitor.state.candidate).toBeNull();
    visitor.send({ type: "pickup", date: visitor.dates.unwrapped });
    expect(visitor.state.pose.kind).toBe("held-closed");
    expect(visitor.state.candidate).toBeNull();
    visitor.send({ type: "open" });
    expect(acknowledge(visitor).milestone?.operation).toBe("open");
  });

  test("opened content loss preserves both histories and restoration uses the same current date", () => {
    const visitor = session();
    const date = visitor.dates.opened;
    const supplied = visitor.snapshot.edition;
    const progress = visitor.snapshot.progress;
    visitor.send({ type: "navigate", date });
    visitor.send({ type: "view-panel", panel: "right", destinationReady: true });
    visitor.update({
      edition: {
        ...supplied,
        doors: supplied.doors.map((entry) =>
          entry.date === date ? { ...entry, discovery: null } : entry,
        ),
      },
    });
    visitor.send({ type: "refresh" });
    expect(visitor.state).toMatchObject({
      pose: { kind: "collection", date },
      stage: "unavailable",
      candidate: null,
    });
    expect(visitor.snapshot.progress).toBe(progress);
    expect(progress.unwrapped.has(date)).toBe(true);
    expect(progress.opened.has(date)).toBe(true);
    visitor.update({ edition: supplied, today: "2026-11-30" });
    expect(visitor.send({ type: "navigate", date }).milestone).toBeUndefined();
    expect(visitor.state.pose).toEqual({ kind: "inside", date, panel: "left" });
    expect(visitor.snapshot.progress).toBe(progress);
  });

  test.each(["unwrap", "open"] as const)(
    "content loss during %s preserves progress and never substitutes another date",
    (operation) => {
      const visitor = session();
      const old = prepare(visitor, operation);
      const supplied = visitor.snapshot.edition;
      const progress = visitor.snapshot.progress;
      visitor.update({
        edition: {
          ...supplied,
          doors: supplied.doors.map((entry) =>
            entry.date === old.date ? { ...entry, discovery: null } : entry,
          ),
        },
      });
      visitor.send({ type: "refresh" });
      expect(visitor.state).toMatchObject({
        pose: { kind: "collection", date: old.date },
        stage: "unavailable",
        candidate: null,
      });
      expect(visitor.snapshot.progress).toBe(progress);
      expect(
        visitor.send({
          type: "acknowledge",
          candidate: old,
          presentation: operation === "unwrap" ? closedReady : insideReady,
        }).milestone,
      ).toBeUndefined();
      visitor.send({ type: "pickup", date: old.date });
      expect(visitor.state.pose.kind).toBe("held-wrapped");
      visitor.update({ edition: supplied });
      visitor.send({ type: "refresh" });
      visitor.send({ type: "pickup", date: old.date });
      expect(visitor.state.pose.kind).toBe(operation === "unwrap" ? "held-wrapped" : "held-closed");
      visitor.send({ type: operation });
      expect(pending(visitor).generation).toBeGreaterThan(old.generation);
      expect(acknowledge(visitor).milestone?.operation).toBe(operation);
    },
  );

  test("new preparation uses edited current content; edition replacement clears active ownership", () => {
    const visitor = session();
    const old = prepare(visitor, "open");
    const changed = { ...old.discovery, title: "Synthetic revised title" };
    visitor.update({
      edition: {
        ...visitor.snapshot.edition,
        doors: visitor.snapshot.edition.doors.map((entry) =>
          entry.date === old.date ? { ...entry, discovery: changed } : entry,
        ),
      },
    });
    visitor.send({ type: "refresh" });
    visitor.send({ type: "open" });
    expect(pending(visitor).discovery).toBe(changed);
    visitor.update({
      edition: { ...visitor.snapshot.edition, id: "synthetic-replacement" },
      progress: createRecordProgress({ editionId: "synthetic-replacement" }),
    });
    visitor.send({ type: "refresh" });
    expect(visitor.state.pose).toEqual({ kind: "collection" });
    expect(visitor.state.candidate).toBeNull();
    expect(visitor.state.generation).toBeGreaterThan(old.generation);
  });

  test("future supplied and empty previews are equally locked, and unknown dates have no candidate", () => {
    const visitor = session();
    visitor.update({ today: "2026-11-30" });
    for (const date of [visitor.dates.wrapped, visitor.dates.empty]) {
      visitor.send({ type: "navigate", date });
      expect(visitor.state).toMatchObject({
        pose: { kind: "date-preview", date },
        feedback: "locked",
        stage: "idle",
      });
      visitor.send({ type: "pickup", date });
      expect(visitor.state.pose.kind).toBe("date-preview");
      expect(visitor.state.candidate).toBeNull();
    }
    visitor.send({ type: "navigate", date: "2026-12-25" });
    expect(visitor.state).toMatchObject({
      pose: { kind: "collection" },
      stage: "unavailable",
      candidate: null,
    });
  });

  test("opened route restoration stays readable after rollback and never emits a first milestone", () => {
    const visitor = session();
    visitor.update({ today: "2026-11-30" });
    expect(
      visitor.send({ type: "navigate", date: visitor.dates.opened }).milestone,
    ).toBeUndefined();
    expect(visitor.state.pose).toEqual({
      kind: "inside",
      date: visitor.dates.opened,
      panel: "left",
    });
    visitor.send({ type: "view-panel", panel: "right", destinationReady: true });
    visitor.update({ visible: false });
    visitor.send({ type: "refresh" });
    visitor.update({ visible: true });
    visitor.send({ type: "refresh" });
    visitor.send({ type: "rebase-motion" });
    expect(visitor.state.pose).toEqual({
      kind: "inside",
      date: visitor.dates.opened,
      panel: "right",
    });
    visitor.send({ type: "put-back" });
    visitor.send({ type: "pickup", date: visitor.dates.opened });
    expect(visitor.state.pose.kind).toBe("held-closed");
    visitor.send({ type: "open" });
    expect(visitor.state.pose).toEqual({
      kind: "inside",
      date: visitor.dates.opened,
      panel: "left",
    });
    expect(acknowledge(visitor).milestone).toBeUndefined();
  });
});

describe("motion owns no semantic progress", () => {
  test("motion rebasing cannot invalidate current preparation or acknowledge it", () => {
    const visitor = session();
    const candidate = prepare(visitor, "open");
    const before = visitor.state.motionRevision;
    for (let revision = 0; revision < 3; revision++) {
      expect(visitor.send({ type: "rebase-motion" }).milestone).toBeUndefined();
      expect(pending(visitor)).toBe(candidate);
      expect(authorizeCandidate(visitor.state, candidate, visitor.snapshot)).toBe(true);
    }
    expect(visitor.state.motionRevision).toBeGreaterThan(before);
    expect(visitor.snapshot.progress.opened.has(candidate.date)).toBe(false);
    expect(acknowledge(visitor).milestone?.operation).toBe("open");
  });

  test("switching ready panels changes only pose/motion; return and fresh opening select left", () => {
    const visitor = session();
    const candidate = prepare(visitor, "open");
    visitor.send({ type: "view-panel", panel: "right", destinationReady: true });
    expect(visitor.state.pose).toEqual({ kind: "inside", date: candidate.date, panel: "left" });
    acknowledge(visitor);
    const generation = visitor.state.generation;
    const progress = visitor.snapshot.progress;
    visitor.send({ type: "view-panel", panel: "right", destinationReady: false });
    expect(visitor.state.pose).toEqual({ kind: "inside", date: candidate.date, panel: "left" });
    for (const panel of ["right", "left", "right", "right"] as const) {
      expect(
        visitor.send({ type: "view-panel", panel, destinationReady: true }).milestone,
      ).toBeUndefined();
      expect(visitor.state.pose).toEqual({ kind: "inside", date: candidate.date, panel });
      expect(visitor.state.generation).toBe(generation);
    }
    expect(visitor.snapshot.progress).toBe(progress);
    visitor.send({ type: "put-back" });
    visitor.send({ type: "view-panel", panel: "left", destinationReady: true });
    visitor.send({ type: "open" });
    expect(visitor.state.pose.kind).toBe("collection");
    visitor.send({ type: "pickup", date: candidate.date });
    visitor.send({ type: "open" });
    expect(visitor.state.pose).toEqual({ kind: "inside", date: candidate.date, panel: "left" });
    expect(acknowledge(visitor).milestone).toBeUndefined();
  });
});
