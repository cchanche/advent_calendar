import { StrictMode } from "react";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { CalendarApp, type CalendarAppProps } from "../../src/app/CalendarApp";
import { createEditionLoader } from "../../src/browser/edition-loader";
import { createNavigation } from "../../src/browser/navigation";
import { RecordInsidePanel } from "../../src/components/RecordInside";
import {
  createDeferred,
  createJsonResponse,
  createLocalClock,
  createStorageDouble,
  installVisibility,
} from "../fixtures/browser";
import { createEdition } from "../fixtures/editions";

const key = "music-advent:progress:v2:synthetic-music-2026";
const legacyKey = "music-advent:progress:v1:synthetic-music-2026";
let browser: ReturnType<typeof createStorageDouble>;
let visibility: ReturnType<typeof installVisibility>;

beforeEach(() => {
  browser = createStorageDouble();
  vi.spyOn(window, "localStorage", "get").mockImplementation(() => browser.host.localStorage);
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  Element.prototype.scrollIntoView = vi.fn();
  visibility = installVisibility(document);
  window.history.replaceState(null, "", "/#calendar");
});
afterEach(() => {
  cleanup();
  visibility.restore();
  vi.restoreAllMocks();
});

function start(overrides: CalendarAppProps = {}, clock = createLocalClock()) {
  const loader = createEditionLoader({ fetch: async () => createJsonResponse(createEdition()) });
  const reload = vi.fn();
  const navigation = createNavigation({ reload });
  const onOpened = vi.fn();
  const onUnwrapped = vi.fn();
  const props = {
    loader,
    navigation,
    now: clock.now,
    onOpened,
    onUnwrapped,
    reducedMotion: true,
    ...overrides,
  };
  const mounted = render(
    <StrictMode>
      <CalendarApp {...props} />
    </StrictMode>,
  );
  return { ...mounted, props, navigation, clock, onOpened, onUnwrapped, reload };
}

function expectSilent() {
  expect(document.body.textContent).not.toMatch(
    /sav(?:e|ed|ing)|storage|persist|remember|browser|recover|quota/i,
  );
}

async function pickup(day: number) {
  fireEvent.click(
    await screen.findByRole("button", {
      name: new RegExp(`Pick up record.*December ${day}, 2026`),
    }),
  );
}

async function unwrap() {
  fireEvent.click(screen.getByRole("button", { name: "Unwrap gift" }));
  await waitFor(() =>
    expect(document.querySelector(".record-scene")?.getAttribute("data-stage")).toBe("idle"),
  );
  expect(screen.queryByRole("link", { name: "Listen on YouTube" })).toBeNull();
}

function putBack() {
  fireEvent.click(screen.getByRole("button", { name: "Put back" }));
  if (document.querySelector('.record-scene[data-pose="returning"]')) {
    fireEvent.click(screen.getByRole("button", { name: "Put back" }));
  }
  expect(document.querySelector(".record-scene__held")).toBeNull();
}

function stored() {
  return JSON.parse(browser.storage.getItem(key)!);
}

async function open(day: number) {
  await pickup(day);
  await unwrap();
  fireEvent.click(screen.getByRole("button", { name: "Open sleeve" }));
  await screen.findByRole("link", { name: "Listen on YouTube" });
  await waitFor(() =>
    expect(document.querySelector(".record-scene")?.getAttribute("data-stage")).toBe("idle"),
  );
  putBack();
  expect(
    document
      .querySelector(`[data-record-slot="2026-12-${String(day).padStart(2, "0")}"]`)
      ?.getAttribute("data-opened"),
  ).toBe("true");
  expect(
    document
      .querySelector(`[data-record-slot="2026-12-${String(day).padStart(2, "0")}"] .record-jacket`)
      ?.getAttribute("data-wrapped"),
  ).toBe("false");
}

test.each([
  { year: 2026, month: 12, day: 10 },
  { year: 2026, month: 12, day: 25 },
  { year: 2027, month: 12, day: 10 },
])(
  "nonchronological catch-up survives repeated visits and rollback at $year-$month-$day",
  async (date) => {
    const clock = createLocalClock(date);
    const first = start({}, clock);
    for (const day of [8, 3, 1]) await open(day);
    expect(first.onOpened).toHaveBeenCalledTimes(3);
    expect(first.onUnwrapped).toHaveBeenCalledTimes(3);
    expect(browser.calls.writes).toHaveLength(6);
    expect(JSON.parse(browser.storage.getItem(key)!)).toEqual({
      schemaVersion: 2,
      editionId: "synthetic-music-2026",
      unwrappedDates: ["2026-12-01", "2026-12-03", "2026-12-08"],
      openedDates: ["2026-12-01", "2026-12-03", "2026-12-08"],
    });
    first.unmount();
    clock.setLocal({ year: 2026, month: 11, day: 30 });
    for (let visit = 0; visit < 2; visit += 1) {
      const mounted = start({}, clock);
      await screen.findByRole("button", { name: /Pick up record.*December 8, 2026/ });
      expect(stored().openedDates).toEqual(["2026-12-01", "2026-12-03", "2026-12-08"]);
      expect(screen.getByRole("button", { name: /Locked.*December 9, 2026/ })).toBeTruthy();
      for (const day of [3, 8, 1]) {
        await pickup(day);
        expect(screen.queryByRole("button", { name: "Unwrap gift" })).toBeNull();
        fireEvent.click(screen.getByRole("button", { name: "Open sleeve" }));
        expect(
          screen.getByRole("heading", {
            name: `Synthetic Selection ${String(day).padStart(2, "0")}`,
          }),
        ).toBeTruthy();
        expect(screen.queryByRole("button", { name: "Unwrap gift" })).toBeNull();
        const listen = screen.getByRole("link", { name: "Listen on YouTube" });
        expect(listen.getAttribute("target")).toBeNull();
        fireEvent.click(listen);
        expectSilent();
        putBack();
      }
      expect(mounted.onOpened).not.toHaveBeenCalled();
      expect(mounted.onUnwrapped).not.toHaveBeenCalled();
      mounted.unmount();
    }
    expect(browser.calls.writes).toHaveLength(6);
  },
  // Nine complete held-record journeys across remounted visits exercise the larger record
  // collection DOM; allow headroom when publication tests build in parallel.
  15_000,
);

test("writes unwrap and open separately, only after visible commitment, once through Strict Mode", async () => {
  const pending = createDeferred<void>();
  window.history.replaceState(null, "", "/#day/2026-12-10");
  const mounted = start({
    preparePresentation: (candidate) =>
      candidate.operation === "open" ? pending.promise : undefined,
  });
  await pickup(10);
  expect(browser.calls.writes).toEqual([]);
  await unwrap();
  expect(browser.calls.writes).toHaveLength(1);
  expect(stored().unwrappedDates).toEqual(["2026-12-10"]);
  expect(stored().openedDates).toEqual([]);
  const openSleeve = screen.getByRole("button", { name: "Open sleeve" });
  fireEvent.click(openSleeve);
  fireEvent.click(openSleeve);
  expect(browser.calls.writes).toHaveLength(1);
  act(() => visibility.set("hidden"));
  await act(async () => pending.resolve());
  expect(browser.calls.writes).toHaveLength(1);
  act(() => visibility.set("visible"));
  await screen.findByRole("link", { name: "Listen on YouTube" });
  await waitFor(() => expect(browser.calls.writes).toHaveLength(2));
  expect(stored().openedDates).toEqual(["2026-12-10"]);
  expect(mounted.onUnwrapped).toHaveBeenCalledOnce();
  expect(mounted.onOpened).toHaveBeenCalledOnce();
  putBack();
  await pickup(10);
  fireEvent.click(screen.getByRole("button", { name: "Open sleeve" }));
  await screen.findByRole("link", { name: "Listen on YouTube" });
  expect(browser.calls.writes).toHaveLength(2);
});

test.each(["getter", "read", "write"] as const)(
  "%s exceptions are silent and keep reading, listening and memory usable",
  async (failure) => {
    browser.failures[failure] = true;
    const warning = vi.spyOn(console, "warn").mockImplementation(() => {});
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const mounted = start();
    const { clock } = mounted;
    await open(10);
    await open(3);
    await pickup(8);
    await unwrap();
    putBack();
    clock.setLocal({ year: 2026, month: 11, day: 30 });
    await pickup(10);
    fireEvent.click(screen.getByRole("button", { name: "Open sleeve" }));
    expect(screen.getByRole("heading", { name: "Synthetic Selection 10" })).toBeTruthy();
    fireEvent.click(screen.getByRole("link", { name: "Listen on YouTube" }));
    expect(screen.getByRole("button", { name: "Put back" })).toBeTruthy();
    putBack();
    act(() => mounted.navigation.toDay("2026-12-08"));
    const writes = browser.calls.writes.length;
    for (const id of ["synthetic-other-edition", "synthetic-music-2026"]) {
      mounted.rerender(
        <StrictMode>
          <CalendarApp
            {...mounted.props}
            loader={createEditionLoader({
              fetch: async () => createJsonResponse(createEdition({ id })),
            })}
          />
        </StrictMode>,
      );
      if (id === "synthetic-other-edition") {
        await screen.findByRole("button", { name: /Locked.*December 8, 2026/ });
        expect(screen.queryByRole("button", { name: /Pick up record/ })).toBeNull();
      } else {
        await pickup(8);
        expect(screen.queryByRole("button", { name: "Unwrap gift" })).toBeNull();
        const openSleeve = screen.getByRole("button", { name: "Open sleeve" });
        expect(openSleeve.getAttribute("aria-disabled")).toBe("true");
        fireEvent.click(openSleeve);
      }
      expect(screen.queryByRole("link", { name: "Listen on YouTube" })).toBeNull();
      expect(
        document.querySelector('[data-record-slot="2026-12-08"]')?.getAttribute("data-opened"),
      ).toBe("false");
      expect(browser.calls.writes).toHaveLength(writes);
      expect(mounted.onUnwrapped).toHaveBeenCalledTimes(3);
      expect(mounted.onOpened).toHaveBeenCalledTimes(2);
      expectSilent();
    }
    mounted.unmount();
    const reloaded = start({}, clock);
    await screen.findByRole("button", { name: /Locked.*December 8, 2026/ });
    expect(screen.queryByRole("button", { name: /Pick up record/ })).toBeNull();
    expect(reloaded.onUnwrapped).not.toHaveBeenCalled();
    expect(reloaded.onOpened).not.toHaveBeenCalled();
    expect(browser.calls.writes).toHaveLength(writes);
    expectSilent();
    expect(warning).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
  },
);

test.each(["cleared", "invalid", "unavailable", "wrong-edition"])(
  "%s progress starts fresh silently on a later visit",
  async (scenario) => {
    const first = start();
    await open(10);
    first.unmount();
    if (scenario === "cleared") browser.storage.clear();
    if (scenario === "invalid") browser.storage.setItem(key, "{broken");
    if (scenario === "unavailable") browser.failures.getter = true;
    if (scenario === "wrong-edition")
      browser.storage.setItem(
        key,
        JSON.stringify({
          schemaVersion: 2,
          editionId: "other",
          unwrappedDates: ["2026-12-10"],
          openedDates: ["2026-12-10"],
        }),
      );
    start({}, createLocalClock({ year: 2027, month: 1, day: 1 }));
    await screen.findByRole("button", { name: /Pick up record.*December 10, 2026/ });
    expect(screen.getAllByRole("button", { name: /Pick up record/ })).toHaveLength(25);
    expect(
      document
        .querySelector('[data-record-slot="2026-12-10"] .record-jacket')
        ?.getAttribute("data-wrapped"),
    ).toBe("true");
    expectSilent();
    await open(10);
    expectSilent();
  },
);

test("partial salvage restores future and empty opened dates before the first calendar derivation", async () => {
  browser.storage.setItem(
    legacyKey,
    JSON.stringify({
      schemaVersion: 1,
      editionId: "synthetic-music-2026",
      openedDates: ["2026-12-10", "2026-12-24", null, "unknown", "2026-12-10"],
    }),
  );
  browser.calls.writes.length = 0;
  const restored = start(
    {
      loader: createEditionLoader({
        fetch: async () => createJsonResponse(createEdition({ emptyDays: [24] })),
      }),
    },
    createLocalClock({ year: 2026, month: 11, day: 30 }),
  );
  await screen.findByRole("button", { name: /Pick up record.*December 10, 2026/ });
  expect(
    screen.getByRole("button", { name: /Opened · unavailable.*December 24, 2026/ }),
  ).toBeTruthy();
  expect(screen.getAllByRole("button", { name: /Locked/ })).toHaveLength(23);
  expect(browser.calls.writes).toEqual([]);
  expect(restored.onUnwrapped).not.toHaveBeenCalled();
  expect(restored.onOpened).not.toHaveBeenCalled();
  expectSilent();
});

test("progress observed before a new save updates the calendar and remains usable after later storage failure", async () => {
  start();
  await open(1);
  browser.storage.setItem(
    legacyKey,
    JSON.stringify({
      schemaVersion: 1,
      editionId: "synthetic-music-2026",
      openedDates: ["2026-12-24"],
    }),
  );
  await open(3);
  expect(stored().openedDates).toEqual(["2026-12-01", "2026-12-03", "2026-12-24"]);
  browser.failures.read = true;
  browser.failures.write = true;
  await open(8);
  for (const day of [1, 3, 8, 24]) {
    await pickup(day);
    expect(screen.queryByRole("button", { name: "Unwrap gift" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Open sleeve" }));
    expect(screen.getByRole("link", { name: "Listen on YouTube" })).toBeTruthy();
    expectSilent();
    putBack();
  }
});

test.each(["rejected", "cancelled", "rollback", "render", "incomplete", "replacement", "unmount"])(
  "%s open does not persist O or erase an already committed U",
  async (failure) => {
    const pending = createDeferred<void>();
    vi.spyOn(console, "error").mockImplementation(() => {});
    window.history.replaceState(null, "", "/#day/2026-12-10");
    const mounted = start({
      preparePresentation: (candidate) =>
        candidate.operation === "open" ? pending.promise : undefined,
      renderPanel:
        failure === "render"
          ? () => {
              throw new Error("Synthetic render failure");
            }
          : failure === "incomplete"
            ? () => <p>Incomplete synthetic view</p>
            : (props) => <RecordInsidePanel {...props} />,
    });
    await pickup(10);
    await unwrap();
    expect(browser.calls.writes).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Open sleeve" }));
    if (failure === "cancelled") putBack();
    if (failure === "rollback") mounted.clock.setLocal({ year: 2026, month: 11, day: 30 });
    if (failure === "unmount") mounted.unmount();
    if (failure === "replacement") {
      mounted.rerender(
        <StrictMode>
          <CalendarApp
            {...mounted.props}
            loader={createEditionLoader({
              fetch: async () =>
                createJsonResponse(createEdition({ id: "another-edition", emptyDays: [10] })),
            })}
          />
        </StrictMode>,
      );
      await screen.findByRole("button", { name: "Pick up record — December 10, 2026" });
    }
    await act(async () => {
      if (failure === "rejected") pending.reject(new Error("Synthetic reveal failure"));
      else pending.resolve();
    });
    expect(browser.calls.writes).toHaveLength(1);
    expect(stored().unwrappedDates).toEqual(["2026-12-10"]);
    expect(stored().openedDates).toEqual([]);
    expect(mounted.onUnwrapped).toHaveBeenCalledOnce();
    expect(mounted.onOpened).not.toHaveBeenCalled();
  },
);

test("artwork failure preserves saved success independently of listening", async () => {
  window.history.replaceState(null, "", "/#day/2026-12-10");
  start({
    loader: createEditionLoader({
      fetch: async () => createJsonResponse(createEdition({ artworkDays: [10] })),
    }),
    artworkUrl: () => "/synthetic.svg",
  });
  await pickup(10);
  await unwrap();
  fireEvent.click(screen.getByRole("button", { name: "Open sleeve" }));
  await screen.findByRole("link", { name: "Listen on YouTube" });
  const image = document.querySelector(".record-scene__held img");
  if (!image) throw new Error("Missing synthetic image");
  fireEvent.error(image);
  expect(browser.calls.writes).toHaveLength(2);
  expect(screen.getByRole("link", { name: "Listen on YouTube" })).toBeTruthy();
  expectSilent();
});

test("U-only remount restores the closed cover without O or restore events, including rollback", async () => {
  const first = start();
  await pickup(10);
  expect(browser.calls.writes).toHaveLength(0);
  await unwrap();
  expect(first.onUnwrapped).toHaveBeenCalledExactlyOnceWith("synthetic-music-2026", "2026-12-10");
  expect(first.onOpened).not.toHaveBeenCalled();
  first.unmount();
  window.history.replaceState(null, "", "/#calendar");
  const second = start({}, createLocalClock({ year: 2026, month: 11, day: 30 }));
  await pickup(10);
  expect(screen.queryByRole("button", { name: "Unwrap gift" })).toBeNull();
  const openSleeve = screen.getByRole("button", { name: "Open sleeve" });
  expect(openSleeve.getAttribute("aria-disabled")).toBe("true");
  fireEvent.click(openSleeve);
  expect(screen.queryByRole("link", { name: "Listen on YouTube" })).toBeNull();
  expect(document.querySelector(".record-scene__held [data-readable]")).toBeNull();
  expect(browser.calls.writes).toHaveLength(1);
  expect(second.onUnwrapped).not.toHaveBeenCalled();
  expect(second.onOpened).not.toHaveBeenCalled();
  second.unmount();
  const third = start();
  await pickup(10);
  fireEvent.click(screen.getByRole("button", { name: "Open sleeve" }));
  await waitFor(() => expect(third.onOpened).toHaveBeenCalledOnce());
  expect(third.onUnwrapped).not.toHaveBeenCalled();
  expect(browser.calls.writes).toHaveLength(2);
});

test("cold O restore is readable immediately and emits neither milestone nor write", async () => {
  const first = start();
  await open(10);
  first.unmount();
  window.history.replaceState(null, "", "/#day/2026-12-10");
  const restored = start({}, createLocalClock({ year: 2026, month: 11, day: 30 }));
  await screen.findByRole("link", { name: "Listen on YouTube" });
  expect(screen.getByRole("heading", { name: "Synthetic Selection 10" })).toBeTruthy();
  expect(restored.onUnwrapped).not.toHaveBeenCalled();
  expect(restored.onOpened).not.toHaveBeenCalled();
  expect(browser.calls.writes).toHaveLength(2);
});

test.each([1, 2] as const)(
  "cold v%s O restore provides both panels without milestones or migration writes",
  async (version) => {
    const saved = JSON.stringify({
      schemaVersion: version,
      editionId: "synthetic-music-2026",
      ...(version === 2 ? { unwrappedDates: [] } : {}),
      openedDates: ["2026-12-10"],
    });
    browser.storage.setItem(version === 1 ? legacyKey : key, saved);
    browser.calls.writes.length = 0;
    window.history.replaceState(null, "", "/#day/2026-12-10");
    const restored = start({}, createLocalClock({ year: 2026, month: 11, day: 30 }));
    await screen.findByRole("link", { name: "Listen on YouTube" });
    expect(screen.getByRole("heading", { name: "Synthetic Selection 10" })).toBeTruthy();
    await waitFor(() =>
      expect(document.querySelector(".record-scene")?.getAttribute("data-stage")).toBe("idle"),
    );
    const left = screen.getByRole("region", { name: "Left inside" });
    expect(left.getAttribute("data-active")).toBe("true");
    // Supply touch-pointer fields without changing the suite's global browser double.
    for (const [type, clientX] of [
      ["pointerdown", 260],
      ["pointermove", 110],
      ["pointerup", 110],
    ] as const) {
      const event = new MouseEvent(type, { bubbles: true, clientX, clientY: 300 });
      Object.defineProperties(event, {
        pointerId: { value: 1 },
        pointerType: { value: "touch" },
        isPrimary: { value: true },
      });
      fireEvent(left, event);
    }
    await waitFor(() =>
      expect(screen.getByRole("region", { name: "Right inside" }).getAttribute("data-active")).toBe(
        "true",
      ),
    );
    expect(screen.getByText("Synthetic trivia 10 A.")).toBeTruthy();
    expect(screen.getByText("Synthetic trivia 10 B.")).toBeTruthy();
    expect(screen.getByText(/Synthetic note 10\./).textContent).toBe(
      "Synthetic note 10.\n\nAnother synthetic paragraph.",
    );
    expect(screen.getByRole("link", { name: "Listen on YouTube" }).getAttribute("href")).toBe(
      "https://www.youtube.com/watch?v=synthetic10",
    );
    expect(screen.queryByRole("button", { name: "Unwrap gift" })).toBeNull();
    expect(
      document.querySelector(".record-scene__held .record-jacket")?.getAttribute("data-wrapped"),
    ).toBe("false");
    expect(
      document.querySelector('[data-record-slot="2026-12-10"]')?.getAttribute("data-opened"),
    ).toBe("true");
    expect(restored.onUnwrapped).not.toHaveBeenCalled();
    expect(restored.onOpened).not.toHaveBeenCalled();
    expect(browser.calls.writes).toEqual([]);
    expect(browser.storage.getItem(version === 1 ? legacyKey : key)).toBe(saved);
    expect(browser.storage.getItem(version === 1 ? key : legacyKey)).toBeNull();
  },
);

test.each(["cancelled", "rejected", "unmount"])(
  "%s unwrap writes neither U nor O",
  async (failure) => {
    const pending = createDeferred<void>();
    const mounted = start({ preparePresentation: () => pending.promise });
    await pickup(10);
    fireEvent.click(screen.getByRole("button", { name: "Unwrap gift" }));
    if (failure === "cancelled") putBack();
    if (failure === "unmount") mounted.unmount();
    await act(async () => {
      if (failure === "rejected") pending.reject(new Error("Synthetic unwrap failure"));
      else pending.resolve();
    });
    expect(browser.calls.writes).toEqual([]);
    expect(browser.storage.getItem(key)).toBeNull();
    expect(mounted.onUnwrapped).not.toHaveBeenCalled();
    expect(mounted.onOpened).not.toHaveBeenCalled();
  },
);
