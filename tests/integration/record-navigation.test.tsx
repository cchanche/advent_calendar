import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { CalendarApp } from "../../src/app/CalendarApp";
import type { RecordPresentation } from "../../src/app/record-handling";
import { useCalendarSession, type CalendarSession } from "../../src/app/useCalendarSession";
import { createEditionLoader } from "../../src/browser/edition-loader";
import { createNavigation } from "../../src/browser/navigation";
import {
  createDeferred,
  createJsonResponse,
  createLocalClock,
  createStorageDouble,
  installVisibility,
} from "../fixtures/browser";
import { createEdition } from "../fixtures/editions";

const date = "2026-12-10";
type Saved = "wrapped" | "unwrapped" | "opened";
let visibility: ReturnType<typeof installVisibility>;
let scrollIntoViewDescriptor: PropertyDescriptor | undefined;

beforeEach(() => {
  vi.useFakeTimers();
  visibility = installVisibility(document);
  window.history.replaceState(null, "", "/#calendar");
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  scrollIntoViewDescriptor = Object.getOwnPropertyDescriptor(Element.prototype, "scrollIntoView");
  Object.defineProperty(Element.prototype, "scrollIntoView", {
    configurable: true,
    writable: true,
    value: vi.fn(),
  });
});

afterEach(() => {
  cleanup();
  visibility.restore();
  if (scrollIntoViewDescriptor) {
    Object.defineProperty(Element.prototype, "scrollIntoView", scrollIntoViewDescriptor);
  } else {
    Reflect.deleteProperty(Element.prototype, "scrollIntoView");
  }
  vi.restoreAllMocks();
  vi.useRealTimers();
});

function fixture({
  saved = "wrapped",
  future = false,
  empty = false,
}: { saved?: Saved; future?: boolean; empty?: boolean } = {}) {
  const edition = createEdition({ artworkDays: [10], emptyDays: empty ? [10] : [] });
  const key = `music-advent:progress:v2:${edition.id}`;
  const envelope = JSON.stringify({
    schemaVersion: 2,
    editionId: edition.id,
    unwrappedDates: saved === "wrapped" ? [] : [date],
    openedDates: saved === "opened" ? [date] : [],
  });
  const storage = createStorageDouble({ [key]: envelope });
  const local = createLocalClock({ year: 2026, month: 12, day: future ? 9 : 10 });
  const onOpened = vi.fn();
  const onUnwrapped = vi.fn();
  const artworkUrl = vi.fn(() => "/synthetic-artwork.svg");
  return {
    storage,
    key,
    envelope,
    onOpened,
    onUnwrapped,
    artworkUrl,
    options: () => ({
      loader: createEditionLoader({ fetch: async () => createJsonResponse(edition) }),
      navigation: createNavigation(),
      now: local.now,
      getProgressStorage: () => storage.storage,
      onOpened,
      onUnwrapped,
      artworkUrl,
    }),
  };
}

function expectNoMilestone(setup: ReturnType<typeof fixture>) {
  expect(setup.onOpened).not.toHaveBeenCalled();
  expect(setup.onUnwrapped).not.toHaveBeenCalled();
  expect(setup.storage.calls.writes).toHaveLength(0);
  expect(setup.storage.storage.getItem(setup.key)).toBe(setup.envelope);
}

async function mountScene(setup: ReturnType<typeof fixture>) {
  const options = setup.options();
  const view = render(<CalendarApp {...options} reducedMotion />);
  await act(async () => {});
  return { ...view, ...options };
}

async function mountSession(setup: ReturnType<typeof fixture>) {
  const options = setup.options();
  const hook = renderHook(() => useCalendarSession(options));
  await act(async () => {});
  return { ...hook, ...options, session: hook.result.current.session };
}

function scenePose() {
  return document.querySelector(".record-scene")?.getAttribute("data-pose");
}

function slot() {
  const element = document.querySelector<HTMLElement>(`[data-record-slot="${date}"]`);
  if (!element) throw new Error("Missing synthetic date slot");
  return element;
}

function panel(side: "left" | "right") {
  const element = document.querySelector<HTMLElement>(
    `.record-scene__held [data-record-panel="${side}"]`,
  );
  if (!element) throw new Error("Missing synthetic readable panel");
  return element;
}

function swipeRight() {
  const left = panel("left");
  for (const [type, x] of [
    ["pointerdown", 220],
    ["pointerup", 100],
  ] as const) {
    const event = new Event(type, { bubbles: true });
    Object.assign(event, { pointerId: 1, isPrimary: true, button: 0, clientX: x, clientY: 150 });
    fireEvent(left, event);
  }
  expect(panel("right").dataset.active).toBe("true");
}

function pickup() {
  fireEvent.click(screen.getByRole("button", { name: "Pick up record — December 10, 2026" }));
}

function expectRestoredReading() {
  expect(scenePose()).toBe("inside");
  expect(panel("left").dataset.active).toBe("true");
  expect(panel("left").querySelector('[data-readable="title"]')?.textContent).toBe(
    "Synthetic Selection 10",
  );
  expect(panel("left").querySelector('[data-readable="creator"]')?.textContent).toBe(
    "Synthetic Creator 10",
  );
  expect(panel("left").querySelector('[data-readable="type"]')?.textContent).toBe("Album");
  expect(screen.getByRole("link", { name: "Listen on YouTube" }).getAttribute("href")).toBe(
    "https://www.youtube.com/watch?v=synthetic10",
  );
  swipeRight();
  expect(
    [...panel("right").querySelectorAll('[data-readable="trivia"]')].map(
      (element) => element.textContent,
    ),
  ).toEqual(["Synthetic trivia 10 A.", "Synthetic trivia 10 B."]);
  expect(panel("right").querySelector('[data-readable="note"]')?.textContent).toBe(
    "Synthetic note 10.\n\nAnother synthetic paragraph.",
  );
}

// Synthetic traversal destinations, not browser/device proof. Adapter-only coverage lives in
// unit/navigation.test.ts; calendar.test.tsx also exercises jsdom's Back/Forward API.
function traverse(hash: string) {
  window.history.replaceState(null, "", hash);
  window.dispatchEvent(new PopStateEvent("popstate"));
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

test.each(["wrapped", "unwrapped", "opened"] as const)(
  "cold and reloaded %s date resolve saved progress, never the prior live pose",
  async (saved) => {
    const setup = fixture({ saved });
    window.history.replaceState(null, "", `/#day/${date}`);
    const push = vi.spyOn(window.history, "pushState");
    let mounted = await mountScene(setup);
    for (const entry of ["cold", "reload"]) {
      expect(scenePose()).toBe(saved === "opened" ? "inside" : "date-preview");
      expect(slot().dataset.opened).toBe(String(saved === "opened"));
      if (saved === "opened") {
        expectRestoredReading();
      } else {
        expect(document.querySelector(".record-scene__held, [data-readable]")).toBeNull();
        expect(slot().querySelector("img") !== null).toBe(saved === "unwrapped");
        expect(slot().querySelector(".record-jacket")?.getAttribute("data-wrapped")).toBe(
          String(saved === "wrapped"),
        );
        pickup();
        expect(scenePose()).toBe(saved === "wrapped" ? "held-wrapped" : "held-closed");
        expect(
          screen.getByRole("button", { name: saved === "wrapped" ? "Unwrap gift" : "Open sleeve" }),
        ).toBeTruthy();
        expect(screen.queryByRole("link", { name: "Listen on YouTube" })).toBeNull();
        expect(document.querySelector("[data-readable]")).toBeNull();
        // Only this date has fixture artwork, so a call would disclose its wrapped cover.
        if (saved === "wrapped") expect(setup.artworkUrl).not.toHaveBeenCalled();
      }
      expect(push).not.toHaveBeenCalled();
      expect(window.history.state).toBeNull();
      expectNoMilestone(setup);
      if (entry === "cold") {
        mounted.unmount();
        // Fresh loader/navigation/session, same fragment and storage: document reload boundary.
        mounted = await mountScene(setup);
      }
    }
  },
);

test.each([
  { name: "retained O supplied after rollback", saved: "opened", future: true, empty: false },
  { name: "future U-only", saved: "unwrapped", future: true, empty: false },
  { name: "future wrapped supplied", saved: "wrapped", future: true, empty: false },
  { name: "future wrapped empty", saved: "wrapped", future: true, empty: true },
  { name: "released wrapped empty", saved: "wrapped", future: false, empty: true },
  { name: "retained U empty before release", saved: "unwrapped", future: true, empty: true },
  { name: "retained O empty before release", saved: "opened", future: true, empty: true },
] as const)("restored route table: $name", async ({ saved, future, empty }) => {
  const setup = fixture({ saved, future, empty });
  window.history.replaceState(null, "", `/#day/${date}`);
  await mountScene(setup);
  if (!empty && saved === "opened") {
    expectRestoredReading();
    expect(slot().dataset.opened).toBe("true");
    expect(
      document.querySelector(".record-scene__held .record-jacket")?.getAttribute("data-wrapped"),
    ).toBe("false");
    expect(JSON.parse(setup.storage.storage.getItem(setup.key)!)).toMatchObject({
      unwrappedDates: [date],
      openedDates: [date],
    });
    expectNoMilestone(setup);
    return;
  }
  expect(scenePose()).toBe("date-preview");
  expect(screen.getByRole("link", { name: "Back to calendar" })).toBeTruthy();
  expect(slot().dataset.opened).toBe(String(saved === "opened"));
  expect(slot().querySelector(".record-jacket")?.getAttribute("data-wrapped")).toBe(
    String(saved === "wrapped" || empty),
  );
  const button = within(slot()).getByRole("button", { name: /December 10, 2026/ });
  if (!empty && saved === "unwrapped") {
    expect(button.getAttribute("aria-disabled")).toBe("false");
    expect(slot().querySelector("img")).not.toBeNull();
    pickup();
    expect(scenePose()).toBe("held-closed");
    const open = screen.getByRole("button", { name: "Open sleeve" });
    expect(open.getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(open);
    expect(scenePose()).toBe("held-closed");
    expect(screen.queryByRole("button", { name: "Unwrap gift" })).toBeNull();
    expect(screen.getByText("Opens December 10, 2026 at midnight.")).toBeTruthy();
  } else {
    expect(button.getAttribute("aria-disabled")).toBe(String(future));
    expect(slot().querySelector("img")).toBeNull();
    expect(setup.artworkUrl).not.toHaveBeenCalled();
    if (future)
      expect(within(slot()).getByRole("status").textContent).toBe(
        "Opens December 10, 2026 at midnight.",
      );
    else expect(within(slot()).queryByRole("status")).toBeNull();
    expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
    fireEvent.click(button);
    expect(scenePose()).toBe(future ? "date-preview" : "held-wrapped");
    if (future) expect(document.querySelector(".record-scene__held")).toBeNull();
  }
  expect(screen.queryByRole("link", { name: "Listen on YouTube" })).toBeNull();
  expect(document.querySelector("[data-readable]")).toBeNull();
  expectNoMilestone(setup);
});

test.each(["#wrong", "#day/2026-12-25", "#day/2027-12-10"])(
  "invalid or unknown cold date %s returns by pushing calendar without replaying history",
  async (hash) => {
    const setup = fixture({ saved: "opened" });
    window.history.replaceState(null, "", `/${hash}`);
    await mountScene(setup);
    expect(screen.getByText("This discovery isn't available right now.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
    expect(screen.queryByRole("button", { name: /Pick up record/ })).toBeNull();
    expect(screen.queryByRole("link", { name: "Listen on YouTube" })).toBeNull();
    const push = vi.spyOn(window.history, "pushState");
    const back = vi.spyOn(window.history, "back");
    fireEvent.click(screen.getByRole("link", { name: "Back to calendar" }));
    expect(window.location.hash).toBe("#calendar");
    expect(push).toHaveBeenCalledExactlyOnceWith(null, "", "#calendar");
    expect(back).not.toHaveBeenCalled();
    expect(scenePose()).toBe("collection");
    expectNoMilestone(setup);
  },
);

test("live opened pickup is held closed; history restores readable left and duplicate events preserve right", async () => {
  const setup = fixture({ saved: "opened" });
  const { navigation } = await mountScene(setup);
  const push = vi.spyOn(window.history, "pushState");
  pickup();
  expect(scenePose()).toBe("held-closed");
  expect(screen.getByRole("button", { name: "Open sleeve" })).toBeTruthy();
  expect(screen.queryByRole("link", { name: "Listen on YouTube" })).toBeNull();
  expect(push).toHaveBeenCalledExactlyOnceWith(null, "", `#day/${date}`);
  act(() => traverse("#calendar"));
  act(() => traverse(`#day/${date}`));
  expectRestoredReading();
  const right = panel("right");
  act(() => {
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    window.dispatchEvent(new PopStateEvent("popstate"));
    navigation.toDay(date);
  });
  expect(panel("right")).toBe(right);
  expect(right.dataset.active).toBe("true");
  expect(push).toHaveBeenCalledTimes(1);
  expectNoMilestone(setup);
});

test("paired notifications preserve restored panel and generation until a real departure", async () => {
  const setup = fixture({ saved: "opened" });
  const { session, navigation } = await mountSession(setup);
  act(() => traverse(`#day/${date}`));
  act(() => session.viewPanel("right", true));
  const generation = session.record?.handling.generation;
  const readable = session.getSnapshot().view;
  if (readable.kind !== "readable") throw new Error("Missing synthetic readable view");
  act(() => {
    window.dispatchEvent(new PopStateEvent("popstate"));
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    navigation.toDay(date);
  });
  expect(session.record?.handling.generation).toBe(generation);
  expect(session.record?.handling.pose).toEqual({ kind: "inside", date, panel: "right" });
  expect(session.authorize(readable.candidate)).toBe(true);
  act(() => {
    traverse("#calendar");
    traverse(`#day/${date}`);
  });
  expect(session.record?.handling.generation).toBeGreaterThan(generation!);
  expect(session.record?.handling.pose).toEqual({ kind: "inside", date, panel: "left" });
  expect(session.authorize(readable.candidate)).toBe(false);
  expectNoMilestone(setup);
});

function candidate(session: CalendarSession) {
  const pending = session.record?.handling.candidate;
  if (!pending) throw new Error("Missing synthetic navigation candidate");
  return pending;
}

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

test.each(["unwrap", "open"] as const)(
  "synthetic rapid Back/Forward leaves departed %s completion stale after a new same-date operation",
  async (operation) => {
    const setup = fixture({ saved: operation === "unwrap" ? "wrapped" : "unwrapped" });
    const { session, navigation } = await mountSession(setup);
    const push = vi.spyOn(window.history, "pushState");
    act(() => {
      session.pickup(date);
      session[operation]();
    });
    const departed = candidate(session);
    const completion = createDeferred<void>();
    const presentation = operation === "unwrap" ? closed : inside;
    const late = completion.promise.then(() => session.acknowledge(departed, presentation));
    act(() => {
      for (const hash of ["#calendar", `#day/${date}`, "#calendar", `#day/${date}`]) {
        traverse(hash);
        expect(session.authorize(departed)).toBe(false);
        expect(session.record?.handling.candidate).toBeNull();
      }
    });
    expect(session.record?.handling.pose).toEqual({ kind: "date-preview", date });
    act(() => {
      session.pickup(date);
      session[operation]();
    });
    const current = candidate(session);
    expect(current.generation).toBeGreaterThan(departed.generation);
    expect(current).not.toBe(departed);
    act(() => {
      window.dispatchEvent(new PopStateEvent("popstate"));
      window.dispatchEvent(new HashChangeEvent("hashchange"));
      navigation.toDay(date);
    });
    expect(candidate(session)).toBe(current);
    expect(session.record?.handling.generation).toBe(current.generation);
    expect(push).toHaveBeenCalledTimes(1);
    await act(async () => {
      completion.resolve();
      expect(await late).toBe(false);
    });
    act(() => session.fail(departed));
    expect(candidate(session)).toBe(current);
    expect(session.authorize(current)).toBe(true);
    expectNoMilestone(setup);
    act(() => {
      expect(session.acknowledge(current, presentation)).toBe(true);
    });
    act(() => {
      expect(session.acknowledge(current, presentation)).toBe(false);
    });
    expect(setup.storage.calls.writes).toHaveLength(1);
    expect(setup.onUnwrapped).toHaveBeenCalledTimes(operation === "unwrap" ? 1 : 0);
    expect(setup.onOpened).toHaveBeenCalledTimes(operation === "open" ? 1 : 0);
    expect(session.record?.progress.unwrapped.has(date)).toBe(true);
    expect(session.record?.progress.opened.has(date)).toBe(operation === "open");
  },
);
