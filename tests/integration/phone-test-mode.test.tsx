import { StrictMode } from "react";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { CalendarApp, type CalendarAppProps } from "../../src/app/CalendarApp";
import { createPhoneTestMode } from "../../src/app/phone-test-mode";
import { createEditionLoader } from "../../src/browser/edition-loader";
import {
  createDeferred,
  createJsonResponse,
  createStorageDouble,
  installVisibility,
} from "../fixtures/browser";
import { createEdition } from "../fixtures/editions";

const edition = createEdition({ year: 2042, id: "synthetic-phone-test-2042" });
const selectedDate = "2042-12-25";
let visibility: ReturnType<typeof installVisibility>;
let scrollIntoViewDescriptor: PropertyDescriptor | undefined;

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 10, 30, 12));
  window.history.replaceState(null, "", "/?mode=test#calendar");
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  scrollIntoViewDescriptor = Object.getOwnPropertyDescriptor(Element.prototype, "scrollIntoView");
  Object.defineProperty(Element.prototype, "scrollIntoView", {
    configurable: true,
    writable: true,
    value: vi.fn(),
  });
  visibility = installVisibility(document);
});

afterEach(() => {
  cleanup();
  visibility.restore();
  if (scrollIntoViewDescriptor) {
    Object.defineProperty(Element.prototype, "scrollIntoView", scrollIntoViewDescriptor);
  } else {
    Reflect.deleteProperty(Element.prototype, "scrollIntoView");
  }
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

function guardOrdinaryStorage() {
  const v1 = `music-advent:progress:v1:${edition.id}`;
  const v2 = `music-advent:progress:v2:${edition.id}`;
  const initial = {
    [v1]: JSON.stringify({ schemaVersion: 1, editionId: edition.id, openedDates: [selectedDate] }),
    [v2]: JSON.stringify({
      schemaVersion: 2,
      editionId: edition.id,
      unwrappedDates: [selectedDate],
      openedDates: [selectedDate],
    }),
  };
  const { storage } = createStorageDouble(initial);
  const storedValue = storage.getItem.bind(storage);
  const getter = vi.spyOn(window, "localStorage", "get").mockReturnValue(storage);
  const read = vi.spyOn(storage, "getItem");
  const write = vi.spyOn(storage, "setItem");
  const remove = vi.spyOn(storage, "removeItem");
  const clear = vi.spyOn(storage, "clear");
  return () => {
    expect(getter).not.toHaveBeenCalled();
    expect(read).not.toHaveBeenCalled();
    expect(write).not.toHaveBeenCalled();
    expect(remove).not.toHaveBeenCalled();
    expect(clear).not.toHaveBeenCalled();
    // Read through the original double only after asserting zero app accesses.
    expect(storedValue(v1)).toBe(initial[v1]);
    expect(storedValue(v2)).toBe(initial[v2]);
  };
}

async function start(overrides: CalendarAppProps = {}) {
  const fetch = vi.fn(async () => createJsonResponse(edition));
  const source = createEditionLoader({ fetch });
  const mode = createPhoneTestMode(source);
  const onUnwrapped = vi.fn();
  const onOpened = vi.fn();
  let mounted!: ReturnType<typeof render>;
  await act(async () => {
    mounted = render(
      <StrictMode>
        <CalendarApp
          {...mode}
          reducedMotion
          onUnwrapped={onUnwrapped}
          onOpened={onOpened}
          {...overrides}
        />
      </StrictMode>,
    );
  });
  return { ...mounted, mode, source, fetch, onUnwrapped, onOpened };
}

function slot(date = selectedDate) {
  const element = document.querySelector<HTMLElement>(`[data-record-slot="${date}"]`);
  if (!element) throw new Error("Missing synthetic dated holder");
  return element;
}

function expectWrapped(date = selectedDate) {
  expect(slot(date).dataset.opened).toBe("false");
  expect(slot(date).querySelector('.record-jacket[data-wrapped="true"]')).toBeTruthy();
}

async function click(label: string) {
  await act(async () => fireEvent.click(screen.getByRole("button", { name: label })));
}

async function pick(date = selectedDate) {
  await act(async () => fireEvent.click(within(slot(date)).getByRole("button")));
}

test.each(["America/Los_Angeles", "Pacific/Kiritimati"])(
  "the loaded edition's latest date stays local and eligible in %s",
  async (timezone) => {
    vi.unstubAllEnvs();
    vi.stubEnv("TZ", timezone);
    const { mode, source, fetch, onUnwrapped, onOpened } = await start();
    expect(mode.loader.getState()).toBe(source.getState());
    expect([
      mode.now().getFullYear(),
      mode.now().getMonth(),
      mode.now().getDate(),
      mode.now().getHours(),
    ]).toEqual([2042, 11, 25, 12]);
    for (const date of edition.doors.map((door) => door.date)) {
      expect(slot(date).dataset.available).toBe("true");
      expectWrapped(date);
    }
    await act(async () => {
      vi.stubEnv(
        "TZ",
        timezone === "America/Los_Angeles" ? "Pacific/Kiritimati" : "America/Los_Angeles",
      );
      vi.setSystemTime(new Date(2025, 0, 1));
      fireEvent.focus(window);
      vi.advanceTimersByTime(30_000);
    });
    expect(slot().dataset.available).toBe("true");
    expect([
      mode.now().getFullYear(),
      mode.now().getMonth(),
      mode.now().getDate(),
      mode.now().getHours(),
    ]).toEqual([2042, 11, 25, 12]);
    expect(onUnwrapped).not.toHaveBeenCalled();
    expect(onOpened).not.toHaveBeenCalled();
    await mode.loader.load();
    expect(fetch).toHaveBeenCalledOnce();
  },
);

test("the test loader preserves unavailable/retry handling and pins the validated source snapshot", async () => {
  const reordered = { ...edition, doors: [...edition.doors].reverse() };
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(createJsonResponse({}, 503))
    .mockResolvedValueOnce(createJsonResponse(reordered));
  const source = createEditionLoader({ fetch });
  const mode = createPhoneTestMode(source);
  expect(mode.loader.getState().status).toBe("idle");
  expect(await mode.loader.load()).toEqual({ status: "unavailable" });
  expect(mode.loader.getState()).toBe(source.getState());
  const ready = await mode.loader.load();
  expect(ready.status).toBe("ready");
  expect(ready).toBe(source.getState());
  expect(await mode.loader.load()).toBe(ready);
  expect(fetch).toHaveBeenCalledTimes(2);
  expect([mode.now().getFullYear(), mode.now().getMonth(), mode.now().getDate()]).toEqual([
    2042, 11, 25,
  ]);
});

test("test mode keeps pickup, unwrap and acknowledged opening separate and retains memory across resume", async () => {
  const assertStorageUntouched = guardOrdinaryStorage();
  const ready = createDeferred<void>();
  const { onUnwrapped, onOpened, unmount } = await start({
    preparePresentation: (candidate) =>
      candidate.operation === "open" ? ready.promise : undefined,
  });
  expectWrapped();
  expect(document.querySelectorAll('[data-record-slot][data-opened="true"]')).toHaveLength(0);
  await pick();
  expect(document.querySelector('[data-pose="held-wrapped"]')).toBeTruthy();
  expect(onUnwrapped).not.toHaveBeenCalled();
  expect(onOpened).not.toHaveBeenCalled();
  await act(async () => {
    vi.advanceTimersByTime(30_000);
  });
  expect(onUnwrapped).not.toHaveBeenCalled();
  await click("Unwrap gift");
  expect(onUnwrapped).toHaveBeenCalledExactlyOnceWith(edition.id, selectedDate);
  expect(onOpened).not.toHaveBeenCalled();
  expect(document.querySelector("[data-readable]")).toBeNull();
  expect(screen.queryByRole("link", { name: "Listen on YouTube" })).toBeNull();
  await click("Put back");
  expect(slot().querySelector('.record-jacket[data-wrapped="false"]')).toBeTruthy();
  expect(slot().dataset.opened).toBe("false");
  await pick();
  expect(document.querySelector('[data-pose="held-closed"]')).toBeTruthy();
  await click("Open sleeve");
  expect(onOpened).not.toHaveBeenCalled();
  expect(slot().dataset.opened).toBe("false");
  await act(async () => ready.resolve());
  expect(onOpened).toHaveBeenCalledExactlyOnceWith(edition.id, selectedDate);
  expect(screen.getByRole("heading", { name: "Synthetic Selection 25" })).toBeTruthy();
  expect(screen.getByRole("link", { name: "Listen on YouTube" }).getAttribute("href")).toBe(
    "https://www.youtube.com/watch?v=synthetic25",
  );
  expect(document.querySelectorAll('[data-record-slot][data-opened="true"]')).toHaveLength(1);
  expect(slot().dataset.opened).toBe("true");
  await act(async () => {
    visibility.set("hidden");
    window.dispatchEvent(new PageTransitionEvent("pagehide", { persisted: true }));
    vi.setSystemTime(new Date(2025, 0, 1));
    vi.advanceTimersByTime(60_000);
    visibility.set("visible");
    window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true }));
    fireEvent.focus(window);
  });
  expect(slot().dataset.opened).toBe("true");
  expect(slot().dataset.available).toBe("true");
  await click("Put back");
  await pick();
  expect(document.querySelector('[data-pose="held-closed"]')).toBeTruthy();
  await click("Open sleeve");
  expect(screen.getByRole("heading", { name: "Synthetic Selection 25" })).toBeTruthy();
  expect(onUnwrapped).toHaveBeenCalledOnce();
  expect(onOpened).toHaveBeenCalledOnce();
  unmount();
  assertStorageUntouched();
});

test.each(["unwrapped", "opened"])(
  "a fresh app session with the selected hash clears %s memory and reading state",
  async (milestone) => {
    const assertStorageUntouched = guardOrdinaryStorage();
    const first = await start();
    await pick();
    await click("Unwrap gift");
    if (milestone === "opened") {
      await click("Open sleeve");
      expect(first.onOpened).toHaveBeenCalledOnce();
      const panel = document.querySelector<HTMLElement>('[data-record-panel="left"]');
      if (!panel) throw new Error("Missing synthetic reading panel");
      panel.scrollTop = 120;
    }
    expect(first.onUnwrapped).toHaveBeenCalledOnce();
    first.unmount();
    window.history.replaceState(null, "", `/?mode=test#day/${selectedDate}`);
    const second = await start();
    expectWrapped();
    expect(document.querySelectorAll('[data-record-slot][data-opened="true"]')).toHaveLength(0);
    expect(document.querySelector("[data-readable], .record-scene__held")).toBeNull();
    expect(screen.queryByRole("link", { name: "Listen on YouTube" })).toBeNull();
    expect(second.onUnwrapped).not.toHaveBeenCalled();
    expect(second.onOpened).not.toHaveBeenCalled();
    await pick();
    expect(document.querySelector('[data-pose="held-wrapped"]')).toBeTruthy();
    await click("Unwrap gift");
    expect(second.onOpened).not.toHaveBeenCalled();
    await click("Open sleeve");
    expect(second.onOpened).toHaveBeenCalledOnce();
    expect(document.querySelector<HTMLElement>('[data-record-panel="left"]')?.scrollTop).toBe(0);
    expect(document.querySelector('[data-record-panel="left"]')?.getAttribute("data-active")).toBe(
      "true",
    );
    second.unmount();
    assertStorageUntouched();
  },
);
