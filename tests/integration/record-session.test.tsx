import { StrictMode, type ReactNode } from "react";
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { useCalendarSession, type CalendarSession } from "../../src/app/useCalendarSession";
import type { RecordPresentation } from "../../src/app/record-handling";
import { createEditionLoader } from "../../src/browser/edition-loader";
import { createNavigation } from "../../src/browser/navigation";
import { createEdition } from "../fixtures/editions";
import {
  createJsonResponse,
  createLocalClock,
  createStorageDouble,
  installVisibility,
} from "../fixtures/browser";

const date = "2026-12-10";
const closed: RecordPresentation = {
  kind: "closed",
  coverOrFallbackReady: true,
  openActionUsable: true,
  returnUsable: true,
};
const inside: RecordPresentation = {
  kind: "inside",
  leftReadable: true,
  rightComplete: true,
  rightReachable: true,
  listenUsable: true,
  returnUsable: true,
};
let visibility: ReturnType<typeof installVisibility>;

beforeEach(() => {
  vi.useFakeTimers();
  visibility = installVisibility(document);
  window.history.replaceState(null, "", "/#calendar");
});

afterEach(() => {
  cleanup();
  visibility.restore();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

async function start({
  route = "#calendar",
  unwrapped = false,
  opened = false,
  brokenStorage = false,
}: { route?: string; unwrapped?: boolean; opened?: boolean; brokenStorage?: boolean } = {}) {
  window.history.replaceState(null, "", `/${route}`);
  const edition = createEdition();
  const storage = createStorageDouble({
    [`music-advent:progress:v2:${edition.id}`]: JSON.stringify({
      schemaVersion: 2,
      editionId: edition.id,
      unwrappedDates: unwrapped ? [date] : [],
      openedDates: opened ? [date] : [],
    }),
  });
  storage.failures.write = brokenStorage;
  const local = createLocalClock();
  const navigation = createNavigation();
  const onOpened = vi.fn();
  const onUnwrapped = vi.fn();
  const options = {
    loader: createEditionLoader({ fetch: async () => createJsonResponse(edition) }),
    now: local.now,
    navigation,
    onOpened,
    onUnwrapped,
    getProgressStorage: () => storage.storage,
  };
  const hook = renderHook(({ loader }) => useCalendarSession({ ...options, loader }), {
    initialProps: { loader: options.loader },
    wrapper: ({ children }: { children: ReactNode }) => <StrictMode>{children}</StrictMode>,
  });
  await act(async () => {});
  const session = hook.result.current.session;
  expect(session.record).toBeDefined();
  return { ...hook, session, storage, navigation, onOpened, onUnwrapped, local };
}

function candidate(session: CalendarSession) {
  const current = session.record?.handling.candidate;
  if (!current) throw new Error("Missing synthetic session candidate");
  return current;
}

function unwrap(session: CalendarSession) {
  act(() => {
    session.pickup(date);
    session.unwrap();
  });
  const current = candidate(session);
  act(() => {
    expect(session.acknowledge(current, closed)).toBe(true);
  });
}

test("inspection, live pickup, return and cold reentry carry no persisted intent", async () => {
  const { session, navigation, storage } = await start();
  const push = vi.spyOn(window.history, "pushState");
  act(() => session.inspect(date));
  expect(navigation.getRoute()).toEqual({ kind: "calendar" });
  expect(push).not.toHaveBeenCalled();
  act(() => session.pickup(date));
  expect(session.record?.handling.pose).toEqual({ kind: "held-wrapped", date });
  expect(push).toHaveBeenCalledTimes(1);
  act(() => session.unwrap());
  const abandoned = candidate(session);
  let authorizedDuringRouteChange = true;
  const unsubscribe = navigation.subscribe(() => {
    authorizedDuringRouteChange = session.authorize(abandoned);
  });
  act(() => session.putBack());
  expect(authorizedDuringRouteChange).toBe(false);
  unsubscribe();
  expect(session.record?.handling.pose).toEqual({ kind: "collection", date });
  act(() => navigation.toDay(date));
  expect(session.record?.handling.pose).toEqual({ kind: "date-preview", date });
  const entries = push.mock.calls.length;
  act(() => session.pickup(date));
  expect(push).toHaveBeenCalledTimes(entries);
  act(() => {
    expect(session.acknowledge(abandoned, closed)).toBe(false);
  });
  expect(storage.calls.writes).toHaveLength(0);
});

test("two presentation boundaries save independently and reopening accepts without duplicate events", async () => {
  const { session, storage, onOpened, onUnwrapped } = await start({ brokenStorage: true });
  unwrap(session);
  expect(session.record?.progress.unwrapped.has(date)).toBe(true);
  expect(session.record?.progress.opened.has(date)).toBe(false);
  expect(onUnwrapped).toHaveBeenCalledTimes(1);
  act(() => session.open());
  const pending = candidate(session);
  act(() => {
    expect(session.acknowledge(pending, { ...inside, rightComplete: false })).toBe(false);
  });
  expect(onOpened).not.toHaveBeenCalled();
  act(() => {
    expect(session.acknowledge(pending, inside)).toBe(true);
  });
  expect(session.record?.progress.opened.has(date)).toBe(true);
  expect(onOpened).toHaveBeenCalledTimes(1);
  act(() => {
    session.putBack();
    session.pickup(date);
    session.open();
  });
  const replay = candidate(session);
  act(() => {
    expect(session.acknowledge(replay, inside)).toBe(true);
  });
  expect(session.record?.handling.stage).toBe("idle");
  expect(onOpened).toHaveBeenCalledTimes(1);
  expect(onUnwrapped).toHaveBeenCalledTimes(1);
  expect(storage.calls.writes).toHaveLength(2);
});

test.each([false, true])(
  "cold route restores progress without visitor callbacks (opened=%s)",
  async (opened) => {
    const { session, onOpened, onUnwrapped, storage } = await start({
      route: `#day/${date}`,
      unwrapped: true,
      opened,
    });
    expect(session.record?.handling.pose.kind).toBe(opened ? "inside" : "date-preview");
    expect(session.record?.handling.candidate).toBeNull();
    expect(onOpened).not.toHaveBeenCalled();
    expect(onUnwrapped).not.toHaveBeenCalled();
    expect(storage.calls.writes).toHaveLength(0);
    if (!opened) {
      act(() => session.pickup(date));
      expect(session.record?.handling.pose.kind).toBe("held-closed");
      expect(session.record?.handling.candidate).toBeNull();
    }
  },
);

test("hidden acknowledgements wait for visible refresh; rollback revokes first opening synchronously", async () => {
  const { session, local, onOpened, onUnwrapped } = await start();
  act(() => {
    session.pickup(date);
    session.unwrap();
  });
  const unwrapping = candidate(session);
  act(() => visibility.set("hidden"));
  act(() => {
    expect(session.acknowledge(unwrapping, closed)).toBe(false);
  });
  expect(onUnwrapped).not.toHaveBeenCalled();
  act(() => visibility.set("visible"));
  act(() => {
    expect(session.acknowledge(unwrapping, closed)).toBe(true);
  });
  act(() => session.open());
  const opening = candidate(session);
  local.setLocal({ year: 2026, month: 12, day: 9 });
  act(() => {
    expect(session.acknowledge(opening, inside)).toBe(false);
  });
  expect(session.record?.handling.candidate).toBeNull();
  expect(session.record?.handling.pose.kind).toBe("held-closed");
  expect(session.record?.progress.unwrapped.has(date)).toBe(true);
  expect(onOpened).not.toHaveBeenCalled();
  local.setLocal({ year: 2026, month: 12, day: 10 });
  act(() => session.open());
  expect(candidate(session)).not.toBe(opening);
  act(() => {
    expect(session.acknowledge(opening, inside)).toBe(false);
  });
});

test.each(["action", "acknowledgement"] as const)(
  "first U rechecks rollback at %s without a lifecycle notification",
  async (boundary) => {
    const { session, local, storage, onUnwrapped, onOpened } = await start();
    act(() => session.pickup(date));
    if (boundary === "action") {
      local.setLocal({ year: 2026, month: 12, day: 9 });
      act(() => session.unwrap());
    } else {
      act(() => session.unwrap());
      const pending = candidate(session);
      local.setLocal({ year: 2026, month: 12, day: 9 });
      act(() => {
        expect(session.acknowledge(pending, closed)).toBe(false);
      });
      local.setLocal({ year: 2026, month: 12, day: 10 });
      act(() => {
        expect(session.acknowledge(pending, closed)).toBe(false);
      });
    }
    expect(session.record?.handling).toMatchObject({
      pose: { kind: "collection", date },
      candidate: null,
      feedback: "locked",
    });
    expect(session.record?.progress.unwrapped.has(date)).toBe(false);
    expect(session.record?.progress.opened.has(date)).toBe(false);
    expect(storage.calls.writes).toHaveLength(0);
    expect(onUnwrapped).not.toHaveBeenCalled();
    expect(onOpened).not.toHaveBeenCalled();
  },
);

test("first O rechecks rollback on action while retained U still permits pickup", async () => {
  const { session, local, onUnwrapped, onOpened, storage } = await start();
  unwrap(session);
  local.setLocal({ year: 2026, month: 12, day: 9 });
  act(() => session.open());
  expect(session.record?.handling).toMatchObject({
    pose: { kind: "held-closed", date },
    candidate: null,
    feedback: "locked",
  });
  act(() => {
    session.putBack();
    session.pickup(date);
    session.open();
  });
  expect(session.record?.handling.pose).toEqual({ kind: "held-closed", date });
  expect(session.record?.handling.candidate).toBeNull();
  expect(onUnwrapped).toHaveBeenCalledOnce();
  expect(onOpened).not.toHaveBeenCalled();
  expect(storage.calls.writes).toHaveLength(1);
  local.setLocal({ year: 2026, month: 12, day: 10 });
  act(() => session.open());
  const pending = candidate(session);
  act(() => {
    expect(session.acknowledge(pending, inside)).toBe(true);
  });
  expect(onUnwrapped).toHaveBeenCalledOnce();
  expect(onOpened).toHaveBeenCalledOnce();
  expect(storage.calls.writes).toHaveLength(2);
});

test("content replacement revokes pending first O but permits wrapped pickup while retaining earned U", async () => {
  const { session, result, rerender, onUnwrapped, onOpened, storage } = await start();
  unwrap(session);
  act(() => session.open());
  const pending = candidate(session);
  await act(async () => {
    rerender({
      loader: createEditionLoader({
        fetch: async () => createJsonResponse(createEdition({ emptyDays: [10] })),
      }),
    });
  });
  const replacement = result.current.session;
  expect(replacement.getSnapshot().view.kind).toBe("unavailable");
  expect(replacement.record?.progress.unwrapped.has(date)).toBe(true);
  expect(replacement.record?.progress.opened.has(date)).toBe(false);
  act(() => {
    expect(session.acknowledge(pending, inside)).toBe(false);
    expect(replacement.acknowledge(pending, inside)).toBe(false);
    replacement.pickup(date);
  });
  expect(replacement.record?.handling.pose.kind).toBe("held-wrapped");
  expect(replacement.record?.handling.candidate).toBeNull();
  expect(onUnwrapped).toHaveBeenCalledOnce();
  expect(onOpened).not.toHaveBeenCalled();
  expect(storage.calls.writes).toHaveLength(1);
});

test("failed and unmounted presentations cannot save; earned unwrapping survives failure", async () => {
  const { session, unmount, onOpened, onUnwrapped } = await start();
  unwrap(session);
  act(() => session.open());
  const failed = candidate(session);
  act(() => session.fail(failed));
  expect(session.record?.handling.stage).toBe("failed");
  expect(session.record?.progress.unwrapped.has(date)).toBe(true);
  act(() => {
    expect(session.acknowledge(failed, inside)).toBe(false);
  });
  act(() => session.open());
  const abandoned = candidate(session);
  unmount();
  expect(session.authorize(abandoned)).toBe(false);
  expect(session.acknowledge(abandoned, inside)).toBe(false);
  expect(onOpened).not.toHaveBeenCalled();
  expect(onUnwrapped).toHaveBeenCalledTimes(1);
});

test("retained-readable failure keeps a failed held jacket until explicit retry or return", async () => {
  const { session, navigation, storage, onOpened, onUnwrapped } = await start({
    route: `#day/${date}`,
    opened: true,
  });
  const initial = session.getSnapshot().view;
  if (initial.kind !== "readable") throw new Error("Missing synthetic retained readable view");
  const retained = initial.candidate;
  const poses: string[] = [];
  const unsubscribe = session.subscribe(() => {
    const pose = session.record?.handling.pose.kind;
    if (pose) poses.push(pose);
  });
  act(() => session.fail(retained));
  expect(poses).toEqual(["held-closed"]);
  unsubscribe();
  expect(session.record?.handling).toMatchObject({
    pose: { kind: "held-closed", date },
    stage: "failed",
    feedback: "failed",
    candidate: null,
  });
  expect(session.record?.handling.generation).toBeGreaterThan(retained.generation);
  expect(session.record?.progress.opened.has(date)).toBe(true);
  expect(session.record?.progress.unwrapped.has(date)).toBe(true);
  expect(session.getSnapshot().view.kind).toBe("unavailable");
  expect(navigation.getRoute()).toEqual({ kind: "day", date });
  expect(session.authorize(retained)).toBe(false);
  act(() => {
    session.refresh();
    visibility.set("hidden");
    visibility.set("visible");
  });
  expect(session.record?.handling.pose).toEqual({ kind: "held-closed", date });
  expect(session.record?.handling.stage).toBe("failed");
  act(() => session.open());
  const retry = candidate(session);
  act(() => session.fail(retained));
  expect(candidate(session)).toBe(retry);
  act(() => {
    expect(session.acknowledge(retry, inside)).toBe(true);
  });
  expect(session.record?.handling.stage).toBe("idle");
  const reopened = session.getSnapshot().view;
  if (reopened.kind !== "readable") throw new Error("Missing synthetic reopened view");
  act(() => {
    session.fail(reopened.candidate);
    session.putBack();
  });
  expect(session.record?.handling.pose).toEqual({ kind: "collection", date });
  expect(navigation.getRoute()).toEqual({ kind: "calendar" });
  expect(storage.calls.writes).toHaveLength(0);
  expect(onOpened).not.toHaveBeenCalled();
  expect(onUnwrapped).not.toHaveBeenCalled();
});

test("panel selection and visible refresh preserve the readable pose without history", async () => {
  const { session, navigation } = await start({ route: `#day/${date}`, opened: true });
  const push = vi.spyOn(window.history, "pushState");
  act(() => session.viewPanel("right", false));
  expect(session.record?.handling.pose).toEqual({ kind: "inside", date, panel: "left" });
  act(() => {
    session.viewPanel("right", true);
    visibility.set("hidden");
    visibility.set("visible");
  });
  expect(session.record?.handling.pose).toEqual({ kind: "inside", date, panel: "right" });
  expect(push).not.toHaveBeenCalled();
  expect(navigation.getRoute()).toEqual({ kind: "day", date });
});

test("controlled dispatch returns the synchronous session result through pickup, acknowledgement and return", async () => {
  const { session, navigation, onUnwrapped } = await start();
  act(() => {
    const held = session.dispatchRecord({ type: "pickup", date });
    expect(held).toBe(session.record?.handling);
    expect(held.pose).toEqual({ kind: "held-wrapped", date });
    expect(navigation.getRoute()).toEqual({ kind: "day", date });
    const preparing = session.dispatchRecord({ type: "unwrap" });
    expect(preparing.candidate).not.toBeNull();
    const owner = candidate(session);
    const ready = session.dispatchRecord({
      type: "acknowledge",
      candidate: owner,
      presentation: closed,
    });
    expect(ready.stage).toBe("idle");
    expect(ready.candidate).toBeNull();
    expect(session.record?.progress.unwrapped.has(date)).toBe(true);
    const returned = session.dispatchRecord({ type: "put-back" });
    expect(returned).toBe(session.record?.handling);
    expect(returned.pose).toEqual({ kind: "collection", date });
    expect(navigation.getRoute()).toEqual({ kind: "calendar" });
    const cold = session.dispatchRecord({ type: "navigate", date });
    expect(cold.pose).toEqual({ kind: "date-preview", date });
  });
  expect(onUnwrapped).toHaveBeenCalledTimes(1);
});

test("pickup rereads release permission and cannot turn recovery of pending work into live intent", async () => {
  const { session, local, navigation, storage } = await start();
  const push = vi.spyOn(window.history, "pushState");
  local.setLocal({ year: 2026, month: 12, day: 9 });
  act(() => session.pickup(date));
  expect(navigation.getRoute()).toEqual({ kind: "calendar" });
  expect(push).not.toHaveBeenCalled();
  local.setLocal({ year: 2026, month: 12, day: 10 });
  act(() => {
    session.pickup(date);
    session.unwrap();
  });
  const pending = candidate(session);
  local.setLocal({ year: 2026, month: 12, day: 9 });
  act(() => session.pickup(date));
  expect(session.record?.handling.candidate).toBeNull();
  expect(session.record?.handling.pose.kind).toBe("collection");
  expect(push).toHaveBeenCalledTimes(1);
  expect(session.authorize(pending)).toBe(false);
  expect(storage.calls.writes).toHaveLength(0);
});
