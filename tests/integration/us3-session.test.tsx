import { StrictMode, type ReactNode } from "react";
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { useCalendarSession } from "../../src/app/useCalendarSession";
import { createEditionLoader } from "../../src/browser/edition-loader";
import { createNavigation } from "../../src/browser/navigation";
import { createMaintenanceSnapshots } from "../fixtures/editions";
import {
  createDeferredFetch,
  createJsonResponse,
  createLocalClock,
  createStorageDouble,
  installVisibility,
} from "../fixtures/browser";

let visibility: ReturnType<typeof installVisibility>;

beforeEach(() => {
  vi.useFakeTimers();
  visibility = installVisibility(document);
});

afterEach(() => {
  cleanup();
  visibility.restore();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

test.each(["visible", "hidden", "departed"] as const)(
  "same-date content replacement retains only uninterrupted readable selection (%s)",
  async (lifecycle) => {
    const { date, added, edited } = createMaintenanceSnapshots(10);
    window.history.replaceState(null, "", `/#day/${date}`);
    const storage = createStorageDouble({
      [`music-advent:progress:v2:${added.id}`]: JSON.stringify({
        schemaVersion: 2,
        editionId: added.id,
        unwrappedDates: [date],
        openedDates: [date],
      }),
    });
    const clock = createLocalClock();
    const navigation = createNavigation();
    const onOpened = vi.fn();
    const onUnwrapped = vi.fn();
    const options = {
      now: clock.now,
      navigation,
      onOpened,
      onUnwrapped,
      getProgressStorage: () => storage.storage,
    };
    const { result, rerender } = renderHook(
      ({ loader }) => useCalendarSession({ ...options, loader }),
      {
        initialProps: {
          loader: createEditionLoader({ fetch: async () => createJsonResponse(added) }),
        },
        wrapper: ({ children }: { children: ReactNode }) => <StrictMode>{children}</StrictMode>,
      },
    );
    await act(async () => {});
    act(() => result.current.session.viewPanel("right", true));
    expect(result.current.record?.handling.pose).toEqual({ kind: "inside", date, panel: "right" });
    const oldSession = result.current.session;
    const oldView = result.current.view;
    if (oldView.kind !== "readable") throw new Error("Expected synthetic readable view");
    const oldCandidate = oldView.candidate;
    expect(oldSession.authorize(oldCandidate)).toBe(true);

    // Retained permission must come from canonical session memory even after storage fails
    // and the date rolls back; replacement must not earn either milestone again.
    storage.failures.read = true;
    clock.setLocal({ year: 2026, month: 12, day: 9 });
    if (lifecycle === "hidden") act(() => visibility.set("hidden"));
    const replacement = createDeferredFetch();
    act(() => rerender({ loader: createEditionLoader({ fetch: replacement.fetch }) }));
    expect(oldSession.authorize(oldCandidate)).toBe(false);
    expect(result.current.session.authorize(oldCandidate)).toBe(false);
    if (lifecycle === "departed") {
      act(() => {
        result.current.session.putBack();
        navigation.toDay(date);
      });
    }
    await act(async () => {
      replacement.requests[0].response.resolve(createJsonResponse(edited));
    });

    const current = result.current;
    expect(current.view.kind).toBe("readable");
    expect(current.record?.edition.doors.find((entry) => entry.date === date)?.discovery).toEqual(
      edited.doors[9].discovery,
    );
    expect(current.record?.progress.unwrapped.has(date)).toBe(true);
    expect(current.record?.progress.opened.has(date)).toBe(true);
    expect(current.record?.handling.candidate).toBeNull();
    expect(current.record?.handling.pose).toEqual({
      kind: "inside",
      date,
      panel: lifecycle === "departed" ? "left" : "right",
    });
    if (current.view.kind !== "readable") throw new Error("Expected synthetic replacement view");
    if (lifecycle === "hidden") {
      expect(current.session.authorize(current.view.candidate)).toBe(false);
      expect(current.session.acknowledge(current.view.candidate)).toBe(false);
      act(() => visibility.set("visible"));
      expect(result.current.record?.handling.pose).toEqual({
        kind: "inside",
        date,
        panel: "right",
      });
    }
    expect(current.session.authorize(current.view.candidate)).toBe(true);
    expect(current.session.authorize(oldCandidate)).toBe(false);
    expect(oldSession.acknowledge(oldCandidate)).toBe(false);
    expect(onOpened).not.toHaveBeenCalled();
    expect(onUnwrapped).not.toHaveBeenCalled();
    expect(storage.calls.writes).toHaveLength(0);

    act(() => current.session.putBack());
    expect(navigation.getRoute()).toEqual({ kind: "calendar" });
    expect(result.current.record?.handling.pose).toEqual({ kind: "collection", date });
    expect(current.session.authorize(current.view.candidate)).toBe(false);
  },
);
