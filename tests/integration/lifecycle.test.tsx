import { StrictMode, useLayoutEffect } from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { CalendarApp, type CalendarAppProps } from "../../src/app/CalendarApp";
import { createEditionLoader } from "../../src/browser/edition-loader";
import { createNavigation } from "../../src/browser/navigation";
import { createClock } from "../../src/browser/clock";
import { RecordInsidePanel } from "../../src/components/RecordInside";
import {
  createDeferred,
  createJsonResponse,
  createLocalClock,
  installVisibility,
} from "../fixtures/browser";
import { createEdition } from "../fixtures/editions";

let visibility: ReturnType<typeof installVisibility>;
const memoryOnly = () => undefined;

beforeEach(() => {
  vi.useFakeTimers();
  visibility = installVisibility(document);
  window.history.replaceState(null, "", "/#calendar");
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  cleanup();
  visibility.restore();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

async function start(overrides: CalendarAppProps = {}, fragment = "#calendar") {
  window.history.replaceState(null, "", `/${fragment}`);
  const local = createLocalClock({
    year: 2026,
    month: 12,
    day: 10,
    hour: 23,
    minute: 59,
    second: 59,
  });
  const now = vi.fn(local.now);
  const onOpened = vi.fn();
  const onUnwrapped = vi.fn();
  const loader = createEditionLoader({ fetch: async () => createJsonResponse(createEdition()) });
  const navigation = createNavigation();
  let mounted!: ReturnType<typeof render>;
  await act(async () => {
    mounted = render(
      <StrictMode>
        <CalendarApp
          loader={loader}
          now={now}
          navigation={navigation}
          onOpened={onOpened}
          onUnwrapped={onUnwrapped}
          reducedMotion
          getProgressStorage={memoryOnly}
          {...overrides}
        />
      </StrictMode>,
    );
  });
  return { ...mounted, local, now, onOpened, onUnwrapped, navigation };
}

function door(day: number, state: string) {
  const button = screen.getByRole("button", { name: new RegExp(`December ${day}, 2026`) });
  const available = state.startsWith("Available") || state === "Opened" || state === "Unavailable";
  expect(button.getAttribute("aria-disabled")).toBe(String(!available));
  if (!available) expect(button.getAttribute("aria-label")).toContain(state);
  if (state === "Opened") {
    expect(button.querySelector(".record-jacket")?.getAttribute("data-wrapped")).toBe("false");
    expect(button.closest("[data-record-slot]")?.getAttribute("data-opened")).toBe("true");
  }
  return button;
}

async function unwrap(day = 10) {
  fireEvent.click(
    screen.getByRole("button", { name: new RegExp(`Pick up record.*December ${day}, 2026`) }),
  );
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Unwrap gift" })));
  expect(document.querySelector(".record-scene")?.getAttribute("data-stage")).toBe("idle");
  expect(screen.queryByRole("link", { name: "Listen on YouTube" })).toBeNull();
}

async function open() {
  await unwrap();
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Open sleeve" })));
}

function prepareOpen(pending: Promise<void>): NonNullable<CalendarAppProps["preparePresentation"]> {
  return (candidate) => (candidate.operation === "open" ? pending : undefined);
}

function putBack() {
  fireEvent.click(screen.getByRole("button", { name: "Put back" }));
  if (document.querySelector('.record-scene[data-pose="returning"]')) {
    fireEvent.click(screen.getByRole("button", { name: "Put back" }));
  }
  expect(document.querySelector(".record-scene__held")).toBeNull();
}

function expectNoDiscovery() {
  expect(document.querySelector("[data-readable], img, audio, video, iframe")).toBeNull();
  expect(screen.queryByRole("link", { name: "Listen on YouTube" })).toBeNull();
}

function resume(event: "focus" | "pageshow" | "visibility") {
  if (event === "visibility") {
    visibility.set("hidden");
    visibility.set("visible");
  } else if (event === "pageshow") {
    window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true }));
  } else window.dispatchEvent(new Event(event));
}

test.each([false, true])("visible midnight refresh within 30 seconds (empty=%s)", async (empty) => {
  const loader = createEditionLoader({
    fetch: async () => createJsonResponse(createEdition({ emptyDays: empty ? [11] : [] })),
  });
  const { local, onOpened } = await start({ loader });
  expect(door(11, "Locked")).toBeTruthy();
  local.advance(1_000);
  act(() => {
    vi.advanceTimersByTime(29_999);
  });
  expect(door(11, "Locked")).toBeTruthy();
  await act(async () => {
    vi.advanceTimersByTime(1);
  });
  expect(door(11, empty ? "Unavailable" : "Available today")).toBeTruthy();
  expect(door(10, "Available · catch up")).toBeTruthy();
  expect(screen.getByText(/Next opening: 12 Dec · midnight/)).toBeTruthy();
  expect(onOpened).not.toHaveBeenCalled();
  expectNoDiscovery();
});

test("hidden pages suspend reads and resume immediately with the current date", async () => {
  const { local, now, onOpened } = await start();
  act(() => visibility.set("hidden"));
  now.mockClear();
  local.setLocal({ year: 2026, month: 12, day: 23 });
  act(() => {
    vi.advanceTimersByTime(3_600_000);
    window.dispatchEvent(new Event("focus"));
    window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true }));
  });
  expect(now).not.toHaveBeenCalled();
  expect(door(23, "Locked")).toBeTruthy();
  act(() => visibility.set("visible"));
  expect(door(23, "Available today")).toBeTruthy();
  expect(onOpened).not.toHaveBeenCalled();
  local.setLocal({ year: 2026, month: 12, day: 24 });
  act(() => {
    vi.advanceTimersByTime(30_000);
  });
  expect(door(24, "Available today")).toBeTruthy();
});

test.each([
  [11, 30, 12, 1, /Next opening: 2 Dec · midnight/],
  [12, 23, 12, 24, /Next opening: 25 Dec · midnight/],
  [12, 24, 12, 25, /25 Dec 2026 · Last opening/],
  [12, 25, 12, 26, /All opening dates have passed/],
])(
  "visible schedule crosses %s/%s into %s/%s without reload",
  async (month, day, nextMonth, nextDay, message) => {
    const local = createLocalClock({ year: 2026, month, day, hour: 23, minute: 59, second: 59 });
    const { onOpened } = await start({ now: local.now });
    local.setLocal({ year: 2026, month: nextMonth, day: nextDay, hour: 0 });
    act(() => {
      vi.advanceTimersByTime(30_000);
    });
    expect(screen.getByText(message)).toBeTruthy();
    expect(
      door(Math.min(nextDay, 25), nextDay <= 25 ? "Available today" : "Available · catch up"),
    ).toBeTruthy();
    expect(onOpened).not.toHaveBeenCalled();
  },
);

test.each(["focus", "visibility", "pageshow"] as const)(
  "%s refreshes forward and backward without retaining observed releases",
  async (event) => {
    const { local, onOpened } = await start();
    local.setLocal({ year: 2027, month: 1, day: 1 });
    act(() => resume(event));
    expect(door(24, "Available · catch up")).toBeTruthy();
    expect(screen.getByText(/All opening dates have passed/)).toBeTruthy();
    local.setLocal({ year: 2026, month: 11, day: 30 });
    act(() => resume(event));
    expect(screen.getAllByRole("button", { name: /Locked/ })).toHaveLength(25);
    expect(onOpened).not.toHaveBeenCalled();
  },
);

test("time-zone correction rereads local components at the same instant", async () => {
  let localDay = 10;
  const now = () => {
    const instant = new Date("2026-12-10T23:30:00Z");
    instant.getFullYear = () => 2026;
    instant.getMonth = () => 11;
    instant.getDate = () => localDay;
    return instant;
  };
  const { onOpened } = await start({ now });
  localDay = 11;
  act(() => resume("focus"));
  expect(door(11, "Available today")).toBeTruthy();
  localDay = 10;
  act(() => {
    vi.advanceTimersByTime(30_000);
  });
  expect(door(11, "Locked")).toBeTruthy();
  expect(onOpened).not.toHaveBeenCalled();
});

test("time-zone correction rereads local components and retained-U permissions at the same instant", async () => {
  let localDay = 10;
  const now = () => {
    const instant = new Date("2026-12-10T23:30:00Z");
    instant.getFullYear = () => 2026;
    instant.getMonth = () => 11;
    instant.getDate = () => localDay;
    return instant;
  };
  const { onOpened, onUnwrapped } = await start({ now });
  localDay = 11;
  act(() => resume("focus"));
  expect(door(11, "Available today")).toBeTruthy();
  await unwrap(11);
  expect(onUnwrapped).toHaveBeenCalledOnce();
  localDay = 10;
  act(() => {
    vi.advanceTimersByTime(30_000);
  });
  expect(
    document.querySelector(".record-scene__held .record-jacket")?.getAttribute("data-wrapped"),
  ).toBe("false");
  const openSleeve = screen.getByRole("button", { name: "Open sleeve" });
  expect(openSleeve.getAttribute("aria-disabled")).toBe("true");
  fireEvent.click(openSleeve);
  expectNoDiscovery();
  expect(onOpened).not.toHaveBeenCalled();
  localDay = 11;
  act(() => resume("focus"));
  expect(screen.getByRole("button", { name: "Open sleeve" }).getAttribute("aria-disabled")).toBe(
    "false",
  );
  expect(onOpened).not.toHaveBeenCalled();
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Open sleeve" })));
  expect(onOpened).toHaveBeenCalledOnce();
  expect(onUnwrapped).toHaveBeenCalledOnce();
});

test("resume refreshes an already visible locked detail and navigation guards before polling", async () => {
  const { local, onOpened } = await start({}, "#day/2026-12-11");
  expect(screen.getByText(/Opens December 11, 2026 at midnight\./)).toBeTruthy();
  expect(door(11, "Locked")).toBeTruthy();
  local.advance(1_000);
  act(() => resume("pageshow"));
  expect(door(11, "Available today")).toBeTruthy();
  expectNoDiscovery();
  const holder = document.querySelector('[data-record-slot="2026-12-11"]');
  if (!holder) throw new Error("Missing synthetic December 11 holder");
  // jsdom has no layout: keep the selected holder nearest the inspection line
  // when revoked pickup returns to collection, rather than tying all 25 at zero.
  vi.spyOn(holder, "getBoundingClientRect").mockReturnValue(
    new DOMRect(0, window.innerHeight * 0.45 - 100, 300, 200),
  );
  fireEvent.click(door(11, "Available today"));
  local.setLocal({ year: 2026, month: 11, day: 30 });
  fireEvent.click(screen.getByRole("button", { name: "Unwrap gift" }));
  expect(screen.getByText(/Opens December 11/)).toBeTruthy();
  expect(door(11, "Locked")).toBeTruthy();
  expectNoDiscovery();
  expect(onOpened).not.toHaveBeenCalled();
});

test("history restoration reauthorizes the selected date with no timer dependency", async () => {
  const { local, onOpened, navigation } = await start();
  act(() => navigation.toDay("2026-12-10"));
  local.setLocal({ year: 2026, month: 11, day: 30 });
  // Model native history traversal deterministically; actual back/forward is also
  // exercised in calendar.test.tsx with real jsdom history dispatch.
  act(() => {
    window.history.replaceState(null, "", "#calendar");
    window.dispatchEvent(new PopStateEvent("popstate"));
  });
  expect(door(10, "Locked")).toBeTruthy();
  act(() => {
    window.history.replaceState(null, "", "#day/2026-12-10");
    window.dispatchEvent(new PopStateEvent("popstate"));
    resume("pageshow");
  });
  expect(screen.getByText(/Opens December 10, 2026 at midnight\./)).toBeTruthy();
  expect(door(10, "Locked")).toBeTruthy();
  expect(onOpened).not.toHaveBeenCalled();
  expectNoDiscovery();
});

test("polling and focus preserve an eligible pending reveal rather than cancelling intention", async () => {
  const pending = createDeferred<void>();
  const { local, onOpened } = await start(
    { preparePresentation: prepareOpen(pending.promise) },
    "#day/2026-12-10",
  );
  await open();
  local.advance(1_000);
  act(() => {
    vi.advanceTimersByTime(30_000);
    resume("focus");
  });
  expect(screen.queryByText("Preparing record…")).toBeNull();
  expect(document.querySelector(".record-scene")?.getAttribute("data-stage")).toBe(
    "preparing-open",
  );
  await act(async () => pending.resolve());
  expect(screen.getByRole("link", { name: "Listen on YouTube" })).toBeTruthy();
  expect(onOpened).toHaveBeenCalledOnce();
});

test("rollback cancels a pending reveal immediately and a late completion cannot resurrect it", async () => {
  const pending = createDeferred<void>();
  const { local, onOpened } = await start(
    { preparePresentation: prepareOpen(pending.promise) },
    "#day/2026-12-10",
  );
  await open();
  local.setLocal({ year: 2026, month: 11, day: 30 });
  act(() => resume("focus"));
  expect(screen.getByText(/Opens December 10/)).toBeTruthy();
  local.setLocal({ year: 2026, month: 12, day: 10 });
  act(() => resume("focus"));
  await act(async () => pending.resolve());
  expect(screen.getByRole("button", { name: "Open sleeve" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Unwrap gift" })).toBeNull();
  expect(onOpened).not.toHaveBeenCalled();
  expectNoDiscovery();
});

test("rollback after candidate rendering is rejected by the pre-paint layout guard", async () => {
  const local = createLocalClock();
  function RollbackDiscovery(props: Parameters<typeof RecordInsidePanel>[0]) {
    useLayoutEffect(() => local.setLocal({ year: 2026, month: 11, day: 30 }), []);
    return <RecordInsidePanel {...props} />;
  }
  const { onOpened } = await start(
    { now: local.now, renderPanel: (props) => <RollbackDiscovery {...props} /> },
    "#day/2026-12-10",
  );
  await open();
  expect(screen.getByText(/Opens December 10/)).toBeTruthy();
  expect(onOpened).not.toHaveBeenCalled();
  expectNoDiscovery();
});

test.each([false, true])(
  "deferred U completion waits for visible fresh authorization (rollback=%s)",
  async (rollback) => {
    const pending = createDeferred<void>();
    const { local, onOpened, onUnwrapped } = await start({
      preparePresentation: (candidate) =>
        candidate.operation === "unwrap" ? pending.promise : undefined,
    });
    fireEvent.click(screen.getByRole("button", { name: /Pick up record.*December 10, 2026/ }));
    fireEvent.click(screen.getByRole("button", { name: "Unwrap gift" }));
    expect(document.querySelector(".record-scene")?.getAttribute("data-stage")).toBe(
      "preparing-unwrap",
    );
    act(() => visibility.set("hidden"));
    await act(async () => pending.resolve());
    expect(onUnwrapped).not.toHaveBeenCalled();
    expect(onOpened).not.toHaveBeenCalled();
    expectNoDiscovery();
    local.setLocal({ year: 2026, month: rollback ? 11 : 12, day: rollback ? 30 : 11 });
    await act(async () => visibility.set("visible"));
    if (rollback) {
      expect(document.querySelector(".record-scene__held")).toBeNull();
      expect(door(10, "Locked").querySelector(".record-jacket")?.getAttribute("data-wrapped")).toBe(
        "true",
      );
      expect(onUnwrapped).not.toHaveBeenCalled();
      local.setLocal({ year: 2026, month: 12, day: 10 });
      await act(async () => resume("focus"));
      expect(onUnwrapped).not.toHaveBeenCalled();
      // Returning eligibility cannot revive the completed, revoked preparation.
      await unwrap();
    } else {
      expect(screen.getByRole("button", { name: "Open sleeve" })).toBeTruthy();
    }
    expect(onUnwrapped).toHaveBeenCalledOnce();
    expect(onOpened).not.toHaveBeenCalled();
    expectNoDiscovery();
  },
);

test.each([false, true])(
  "hidden completion resumes through fresh authorization (rollback=%s)",
  async (rollback) => {
    const pending = createDeferred<void>();
    const { local, onOpened } = await start(
      { preparePresentation: prepareOpen(pending.promise) },
      "#day/2026-12-10",
    );
    await open();
    act(() => visibility.set("hidden"));
    await act(async () => pending.resolve());
    expectNoDiscovery();
    expect(onOpened).not.toHaveBeenCalled();
    local.setLocal({ year: 2026, month: rollback ? 11 : 12, day: rollback ? 30 : 11 });
    await act(async () => visibility.set("visible"));
    if (rollback) {
      expect(screen.getByText(/Opens December 10/)).toBeTruthy();
      expectNoDiscovery();
      expect(onOpened).not.toHaveBeenCalled();
    } else {
      expect(screen.getByRole("link", { name: "Listen on YouTube" })).toBeTruthy();
      expect(onOpened).toHaveBeenCalledOnce();
    }
  },
);

test("successful readable content and image failure survive refresh, resume, and rollback", async () => {
  const loader = createEditionLoader({
    fetch: async () => createJsonResponse(createEdition({ artworkDays: [10] })),
  });
  const { local, onOpened } = await start(
    { loader, artworkUrl: () => "/synthetic.svg" },
    "#day/2026-12-10",
  );
  await open();
  const listen = screen.getByRole("link", { name: "Listen on YouTube" });
  const image = document.querySelector(".record-scene__held img");
  if (!image) throw new Error("Missing synthetic image");
  fireEvent.error(image);
  local.setLocal({ year: 2026, month: 11, day: 30 });
  act(() => {
    vi.advanceTimersByTime(30_000);
    resume("visibility");
    resume("pageshow");
  });
  expect(screen.getByRole("link", { name: "Listen on YouTube" })).toBe(listen);
  expect(document.querySelector(".record-scene__held img")).toBeNull();
  expect(onOpened).toHaveBeenCalledOnce();
  putBack();
  expect(door(10, "Opened")).toBeTruthy();
  expect(door(9, "Locked")).toBeTruthy();
});

test("Strict Mode replay leaves one visible timer and unmount removes clock listeners", async () => {
  const { unmount, now, onOpened } = await start();
  expect(vi.getTimerCount()).toBe(1);
  act(() => {
    resume("focus");
    resume("pageshow");
    resume("visibility");
  });
  act(() => {
    vi.advanceTimersToNextFrame();
  });
  expect(vi.getTimerCount()).toBe(1);
  unmount();
  expect(vi.getTimerCount()).toBe(0);
  now.mockClear();
  act(() => {
    resume("visibility");
    resume("focus");
    resume("pageshow");
    vi.advanceTimersByTime(60_000);
  });
  expect(now).not.toHaveBeenCalled();
  expect(onOpened).not.toHaveBeenCalled();
});

test.each(["focus", "visibility", "pageshow", "poll"] as const)(
  "%s rollback preserves U's cover but withholds its first O",
  async (event) => {
    const refresh = () => (event === "poll" ? vi.advanceTimersByTime(30_000) : resume(event));
    const { local, onUnwrapped, onOpened } = await start();
    await unwrap();
    expect(onUnwrapped).toHaveBeenCalledOnce();
    expect(onOpened).not.toHaveBeenCalled();
    local.setLocal({ year: 2026, month: 11, day: 30 });
    await act(async () => {
      refresh();
    });
    expect(
      document.querySelector(".record-scene__held .record-jacket")?.getAttribute("data-wrapped"),
    ).toBe("false");
    const openSleeve = screen.getByRole("button", { name: "Open sleeve" });
    expect(openSleeve.getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(openSleeve);
    expectNoDiscovery();
    expect(onUnwrapped).toHaveBeenCalledOnce();
    expect(onOpened).not.toHaveBeenCalled();
    putBack();
    const pickup = screen.getByRole("button", { name: /Pick up record.*December 10, 2026/ });
    expect(pickup.getAttribute("aria-disabled")).toBe("false");
    fireEvent.click(pickup);
    expect(screen.queryByRole("button", { name: "Unwrap gift" })).toBeNull();
    expect(screen.getByRole("button", { name: "Open sleeve" }).getAttribute("aria-disabled")).toBe(
      "true",
    );
    local.setLocal({ year: 2026, month: 12, day: 10 });
    await act(async () => {
      refresh();
    });
    expect(screen.getByRole("button", { name: "Open sleeve" }).getAttribute("aria-disabled")).toBe(
      "false",
    );
    expect(onOpened).not.toHaveBeenCalled();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Open sleeve" })));
    expect(onOpened).toHaveBeenCalledOnce();
    expect(onUnwrapped).toHaveBeenCalledOnce();
  },
);

test("injectable clock starts hidden without polling and cleanup removes every subscription", () => {
  visibility.set("hidden");
  const local = createLocalClock();
  const clock = createClock({ now: local.now, host: window, page: document });
  const read = vi.fn(clock.today);
  const unsubscribe = clock.subscribe(read);
  try {
    expect(vi.getTimerCount()).toBe(0);
    expect(read).not.toHaveBeenCalled();
    local.setLocal({ year: 2027, month: 1, day: 1 });
    visibility.set("visible");
    expect(read).toHaveLastReturnedWith("2027-01-01");
    expect(vi.getTimerCount()).toBe(1);
    unsubscribe();
    read.mockClear();
    resume("visibility");
    resume("focus");
    resume("pageshow");
    vi.advanceTimersByTime(60_000);
    expect(read).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  } finally {
    unsubscribe();
  }
});
