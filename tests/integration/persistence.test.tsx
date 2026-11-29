import { StrictMode } from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { CalendarApp, type CalendarAppProps } from "../../src/app/CalendarApp";
import { createEditionLoader } from "../../src/browser/edition-loader";
import { createNavigation } from "../../src/browser/navigation";
import { DiscoveryView } from "../../src/components/DiscoveryView";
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
  const props = { loader, navigation, now: clock.now, onOpened, ...overrides };
  const mounted = render(
    <StrictMode>
      <CalendarApp {...props} />
    </StrictMode>,
  );
  return { ...mounted, props, navigation, clock, onOpened, reload };
}

function expectSilent() {
  expect(document.body.textContent).not.toMatch(
    /sav(?:e|ed|ing)|storage|persist|remember|browser|recover|quota/i,
  );
}

async function open(day: number) {
  fireEvent.click(await screen.findByRole("link", { name: new RegExp(`December ${day}, 2026`) }));
  fireEvent.click(screen.getByRole("button", { name: "Pick up record" }));
  await screen.findByRole("link", { name: "Listen" });
  fireEvent.click(screen.getByRole("link", { name: "Back to calendar" }));
  expect(screen.getByRole("link", { name: `December ${day}, 2026 · Opened` })).toBeTruthy();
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
    expect(browser.calls.writes).toHaveLength(3);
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
      await screen.findByRole("link", { name: "December 8, 2026 · Opened" });
      expect(screen.getByRole("link", { name: "December 9, 2026 · Locked" })).toBeTruthy();
      for (const day of [3, 8, 1]) {
        fireEvent.click(screen.getByRole("link", { name: `December ${day}, 2026 · Opened` }));
        fireEvent.click(screen.getByRole("button", { name: "Open record" }));
        expect(
          screen.getByRole("heading", {
            name: `Synthetic Selection ${String(day).padStart(2, "0")}`,
          }),
        ).toBeTruthy();
        expect(screen.queryByRole("button", { name: "Reveal discovery" })).toBeNull();
        const listen = screen.getByRole("link", { name: "Listen" });
        expect(listen.getAttribute("target")).toBe("_blank");
        fireEvent.click(listen);
        expectSilent();
        fireEvent.click(screen.getByRole("link", { name: "Back to calendar" }));
      }
      expect(mounted.onOpened).not.toHaveBeenCalled();
      mounted.unmount();
    }
    expect(browser.calls.writes).toHaveLength(3);
  },
  // Nine complete modal journeys across remounted visits exercise the larger record
  // collection DOM; allow headroom when publication tests build in parallel.
  15_000,
);

test("saves only the complete visible committed view, once through Strict Mode and repeated visits", async () => {
  const pending = createDeferred<void>();
  window.history.replaceState(null, "", "/#day/2026-12-10");
  start({ prepareReveal: () => pending.promise });
  const reveal = await screen.findByRole("button", { name: "Reveal discovery" });
  expect(browser.calls.writes).toEqual([]);
  fireEvent.click(reveal);
  fireEvent.click(reveal);
  expect(browser.calls.writes).toEqual([]);
  act(() => visibility.set("hidden"));
  await act(async () => pending.resolve());
  expect(browser.calls.writes).toEqual([]);
  act(() => visibility.set("visible"));
  await screen.findByRole("link", { name: "Listen" });
  expect(browser.calls.writes).toHaveLength(1);
  fireEvent.click(screen.getByRole("link", { name: "Back to calendar" }));
  fireEvent.click(screen.getByRole("link", { name: "December 10, 2026 · Opened" }));
  fireEvent.click(screen.getByRole("button", { name: "Open record" }));
  expect(browser.calls.writes).toHaveLength(1);
});

test.each(["getter", "read", "write"] as const)(
  "%s exceptions are silent and keep reading, listening and memory usable",
  async (failure) => {
    browser.failures[failure] = true;
    const warning = vi.spyOn(console, "warn").mockImplementation(() => {});
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { clock } = start();
    await open(10);
    await open(3);
    clock.setLocal({ year: 2026, month: 11, day: 30 });
    fireEvent.click(screen.getByRole("link", { name: "December 10, 2026 · Opened" }));
    fireEvent.click(screen.getByRole("button", { name: "Open record" }));
    expect(screen.getByRole("heading", { name: "Synthetic Selection 10" })).toBeTruthy();
    fireEvent.click(screen.getByRole("link", { name: "Listen" }));
    expect(screen.getByRole("link", { name: "Back to calendar" })).toBeTruthy();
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
    await screen.findByRole("link", { name: "December 10, 2026 · Available · catch up" });
    expect(screen.getAllByRole("link", { name: /Available/ })).toHaveLength(24);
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
  start(
    {
      loader: createEditionLoader({
        fetch: async () => createJsonResponse(createEdition({ emptyDays: [24] })),
      }),
    },
    createLocalClock({ year: 2026, month: 11, day: 30 }),
  );
  await screen.findByRole("link", { name: "December 10, 2026 · Opened" });
  expect(
    screen.getByRole("link", { name: "December 24, 2026 · Opened · unavailable" }),
  ).toBeTruthy();
  expect(screen.getAllByRole("link", { name: /Locked/ })).toHaveLength(22);
  expect(browser.calls.writes).toEqual([]);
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
  expect(screen.getByRole("link", { name: "December 24, 2026 · Opened" })).toBeTruthy();
  browser.failures.read = true;
  browser.failures.write = true;
  await open(8);
  for (const day of [1, 3, 8, 24]) {
    fireEvent.click(screen.getByRole("link", { name: `December ${day}, 2026 · Opened` }));
    fireEvent.click(screen.getByRole("button", { name: "Open record" }));
    expect(screen.getByRole("link", { name: "Listen" })).toBeTruthy();
    expectSilent();
    fireEvent.click(screen.getByRole("link", { name: "Back to calendar" }));
  }
});

test.each(["rejected", "cancelled", "rollback", "render", "incomplete", "replacement", "unmount"])(
  "%s reveal does not persist progress",
  async (failure) => {
    const pending = createDeferred<void>();
    vi.spyOn(console, "error").mockImplementation(() => {});
    window.history.replaceState(null, "", "/#day/2026-12-10");
    const mounted = start({
      prepareReveal: () => pending.promise,
      Discovery:
        failure === "render"
          ? () => {
              throw new Error("Synthetic render failure");
            }
          : failure === "incomplete"
            ? () => <p>Incomplete synthetic view</p>
            : DiscoveryView,
    });
    fireEvent.click(await screen.findByRole("button", { name: "Reveal discovery" }));
    if (failure === "cancelled")
      fireEvent.click(screen.getByRole("link", { name: "Back to calendar" }));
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
      await screen.findByText("This discovery isn't available right now.");
    }
    await act(async () => {
      if (failure === "rejected") pending.reject(new Error("Synthetic reveal failure"));
      else pending.resolve();
    });
    expect(browser.calls.writes).toEqual([]);
    expect(browser.storage.getItem(key)).toBeNull();
    expect(screen.queryByRole("link", { name: "Listen" })).toBeNull();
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
  fireEvent.click(await screen.findByRole("button", { name: "Reveal discovery" }));
  await screen.findByRole("link", { name: "Listen" });
  const image = screen.getByRole("dialog").querySelector("img");
  if (!image) throw new Error("Missing synthetic image");
  fireEvent.error(image);
  expect(browser.calls.writes).toHaveLength(1);
  expect(screen.getByRole("link", { name: "Listen" })).toBeTruthy();
  expectSilent();
});
