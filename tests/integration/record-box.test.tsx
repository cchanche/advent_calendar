import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { CalendarApp, type CalendarAppProps } from "../../src/app/CalendarApp";
import { createEditionLoader } from "../../src/browser/edition-loader";
import { createNavigation } from "../../src/browser/navigation";
import { createJsonResponse, createLocalClock, createStorageDouble } from "../fixtures/browser";
import { createEdition } from "../fixtures/editions";

beforeEach(() => {
  window.history.replaceState(null, "", "/#calendar");
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  Element.prototype.scrollIntoView = vi.fn();
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function start(overrides: CalendarAppProps = {}) {
  const clock = createLocalClock();
  const storage = createStorageDouble();
  const onOpened = vi.fn();
  const onUnwrapped = vi.fn();
  const artworkUrl = vi.fn(() => "/synthetic-artwork.svg");
  const loader = createEditionLoader({
    fetch: async () => createJsonResponse(createEdition({ artworkDays: [10, 11], emptyDays: [9] })),
  });
  const result = render(
    <CalendarApp
      loader={loader}
      now={clock.now}
      onOpened={onOpened}
      onUnwrapped={onUnwrapped}
      artworkUrl={artworkUrl}
      getProgressStorage={() => storage.storage}
      reducedMotion
      {...overrides}
    />,
  );
  return { ...result, clock, storage, onOpened, onUnwrapped, artworkUrl };
}

function holder(date = "2026-12-10") {
  const value = document.querySelector<HTMLElement>(`[data-record-slot="${date}"]`);
  if (!value) throw new Error("Missing synthetic holder");
  return value;
}

async function tap(label: string) {
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: label }));
  });
}

test("native browsing changes inspection with stable DOM slots/order and no navigation or milestones", async () => {
  let nearest = "2026-12-10";
  const position = (date: string) => Number(date.slice(8)) * 184;
  vi.stubGlobal("scrollY", position(nearest));
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const date = this.getAttribute("data-record-slot");
    const top = date ? position(date) - window.scrollY + window.innerHeight * 0.45 - 92 : 2000;
    return {
      x: 0,
      y: top,
      top,
      bottom: top + 184,
      left: 0,
      right: 305,
      width: 305,
      height: 184,
      toJSON: () => ({}),
    };
  });
  const { artworkUrl, onOpened, onUnwrapped, storage } = start({ reducedMotion: false });
  await screen.findByRole("list", { name: "December doors" });
  await waitFor(() => expect(holder().dataset.inspected).toBe("true"));
  const slots = [...document.querySelectorAll("[data-record-slot]")];
  const anchors = slots.map((slot) => slot.querySelector("[data-record-anchor]"));
  const dividers = slots.map((slot) => slot.querySelector("[data-record-divider]"));
  expect(slots).toHaveLength(25);
  for (const element of [...anchors, ...dividers]) expect(element).not.toBeNull();
  const historyLength = window.history.length;
  const push = vi.spyOn(window.history, "pushState");
  const replace = vi.spyOn(window.history, "replaceState");
  for (const date of ["2026-12-08", "2026-12-11", "2026-12-09", "2026-12-10"]) {
    const previous = holder(nearest);
    nearest = date;
    vi.stubGlobal("scrollY", position(date));
    fireEvent.scroll(window);
    await act(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())));
    expect(previous.dataset.inspected).toBe("false");
    expect(holder(date).dataset.inspected).toBe("true");
    expect(document.querySelectorAll('[data-record-slot][data-inspected="true"]')).toHaveLength(1);
    expect([...document.querySelectorAll("[data-record-slot]")]).toEqual(slots);
    expect(slots.map((slot) => slot.querySelector("[data-record-anchor]"))).toEqual(anchors);
    expect(slots.map((slot) => slot.querySelector("[data-record-divider]"))).toEqual(dividers);
    expect(document.querySelectorAll('.record-jacket[data-wrapped="true"]')).toHaveLength(25);
    expect(
      document.querySelector('.record-scene__held, [data-gap="true"], img, [data-readable]'),
    ).toBeNull();
    expect(screen.queryByRole("link", { name: "Listen on YouTube" })).toBeNull();
    expect(window.location.hash).toBe("#calendar");
  }
  expect(within(holder()).queryByRole("status")).toBeNull();
  expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
  expect(window.history.length).toBe(historyLength);
  expect(push).not.toHaveBeenCalled();
  expect(replace).not.toHaveBeenCalled();
  expect(artworkUrl).not.toHaveBeenCalled();
  expect(onOpened).not.toHaveBeenCalled();
  expect(onUnwrapped).not.toHaveBeenCalled();
  expect(storage.calls.writes).toHaveLength(0);
});

test("restored U-only rollback permits its cover and pickup but locks the first sleeve opening", async () => {
  const edition = createEdition();
  const key = `music-advent:progress:v2:${edition.id}`;
  const saved = JSON.stringify({
    schemaVersion: 2,
    editionId: edition.id,
    unwrappedDates: ["2026-12-10"],
    openedDates: [],
  });
  const storage = createStorageDouble({ [key]: saved });
  const clock = createLocalClock({ year: 2026, month: 11, day: 30 });
  const { artworkUrl, onOpened, onUnwrapped } = start({
    now: clock.now,
    getProgressStorage: () => storage.storage,
  });
  await screen.findByRole("button", { name: "Pick up record — December 10, 2026" });
  expect(holder().querySelector('.record-jacket[data-wrapped="false"] img')).toBeTruthy();
  expect(holder().querySelector('[aria-label="Opened"]')).toBeNull();
  expect(artworkUrl).toHaveBeenCalled();
  await tap("Pick up record — December 10, 2026");
  expect(screen.queryByRole("button", { name: "Unwrap gift" })).toBeNull();
  expect(screen.getByRole("button", { name: "Open sleeve" }).getAttribute("aria-disabled")).toBe(
    "true",
  );
  expect(screen.getByText("Opens December 10, 2026 at midnight.").getAttribute("role")).toBe(
    "status",
  );
  await tap("Open sleeve");
  expect(document.querySelector("[data-readable]")).toBeNull();
  expect(screen.queryByRole("link", { name: "Listen on YouTube" })).toBeNull();
  expect(
    document.querySelector('.record-scene__held .record-jacket[data-wrapped="false"] img'),
  ).toBeTruthy();
  await tap("Put back");
  expect(document.querySelector(".record-scene__held")).toBeNull();
  expect(holder().querySelector('.record-jacket[data-wrapped="false"] img')).toBeTruthy();
  expect(holder().querySelector('[aria-label="Opened"]')).toBeNull();
  expect(storage.calls.writes).toHaveLength(0);
  expect(storage.storage.getItem(key)).toBe(saved);
  expect(onUnwrapped).not.toHaveBeenCalled();
  expect(onOpened).not.toHaveBeenCalled();
});

test("one persistent collection transfers one jacket and earns unwrap separately from opening", async () => {
  const { storage, onOpened, onUnwrapped, artworkUrl } = start();
  await screen.findByRole("button", { name: "Pick up record — December 10, 2026" });
  const collection = screen.getByRole("list", { name: "December doors" });
  const slot = holder();
  const anchor = slot.querySelector("[data-record-anchor]");
  expect(document.querySelectorAll(".record-jacket")).toHaveLength(25);
  expect(document.querySelector("img, [data-readable]")).toBeNull();
  expect(artworkUrl).not.toHaveBeenCalled();
  await tap("Pick up record — December 10, 2026");
  expect(window.location.hash).toBe("#day/2026-12-10");
  expect(collection.isConnected).toBe(true);
  expect(slot.querySelector("[data-record-anchor]")).toBe(anchor);
  expect(slot.dataset.gap).toBe("true");
  expect(slot.querySelector(".record-jacket")).toBeNull();
  expect(document.querySelectorAll(".record-jacket")).toHaveLength(25);
  expect(document.querySelectorAll(".record-scene")).toHaveLength(1);
  expect(document.querySelectorAll("ol")).toHaveLength(1);
  expect(storage.calls.writes).toHaveLength(0);
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(document.documentElement.style.overflow).toBe("hidden");
  expect(document.body.style.position).toBe("");
  expect(document.querySelector(".record-scene__availability")).toBeNull();
  await tap("Unwrap gift");
  await waitFor(() => expect(onUnwrapped).toHaveBeenCalledOnce());
  expect(onOpened).not.toHaveBeenCalled();
  expect(storage.calls.writes).toHaveLength(1);
  expect(document.querySelector("[data-readable]")).toBeNull();
  expect(document.querySelector(".record-scene__availability")).toBeNull();
  await tap("Put back");
  expect(screen.getByRole("list", { name: "December doors" })).toBe(collection);
  expect(slot.dataset.gap).toBe("false");
  expect(slot.querySelector('.record-jacket[data-wrapped="false"]')).toBeTruthy();
  expect(slot.querySelector('[aria-label="Opened"]')).toBeNull();
  expect(slot.querySelector("img")).toBeTruthy();
  expect(holder("2026-12-11").querySelector("img")).toBeNull();
  expect(document.documentElement.style.overflow).toBe("");
  await tap("Pick up record — December 10, 2026");
  await tap("Open sleeve");
  await waitFor(() => expect(onOpened).toHaveBeenCalledOnce());
  expect(screen.getByRole("heading", { name: "Synthetic Selection 10" })).toBeTruthy();
  expect(screen.getByRole("link", { name: "Listen on YouTube" })).toBeTruthy();
  expect(storage.calls.writes).toHaveLength(2);
  expect(slot.querySelector('[aria-label="Opened"]')).toBeTruthy();
});

test("cold later-date inspection locates its current holder once without return-offset restoration", async () => {
  const scrollIntoView = vi.fn();
  Element.prototype.scrollIntoView = scrollIntoView;
  window.history.replaceState(null, "", "/#day/2026-12-24");
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const top = this.getAttribute("data-record-slot") === "2026-12-24" ? 2400 : 0;
    return {
      x: 0,
      y: top,
      top,
      bottom: top + 184,
      left: 0,
      right: 305,
      width: 305,
      height: 184,
      toJSON: () => ({}),
    };
  });
  start();
  await screen.findByRole("button", { name: "Locked — December 24, 2026" });
  expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({
    block: "center",
    behavior: "instant",
  });
  expect(scrollIntoView.mock.contexts[0]).toBe(holder("2026-12-24"));
  expect(within(holder("2026-12-24")).getByRole("status").textContent).toMatch(/December 24/);
  await tap("Help");
  await tap("Back to the box");
  expect(scrollIntoView).toHaveBeenCalledOnce();
  fireEvent.click(screen.getByRole("link", { name: "Back to calendar" }));
  expect(window.scrollTo).not.toHaveBeenCalled();
  expect(scrollIntoView).toHaveBeenCalledOnce();
});

test("empty records can be held and gently defer unwrapping, while future dates stay locked", async () => {
  const { artworkUrl, onOpened, onUnwrapped, storage } = start();
  await screen.findByRole("button", { name: "Locked — December 11, 2026" });
  await tap("Locked — December 11, 2026");
  expect(within(holder("2026-12-11")).getByRole("status").textContent).toMatch(
    /December 11, 2026 at midnight/,
  );
  expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
  await tap("Pick up record — December 9, 2026");
  expect(window.location.hash).toBe("#day/2026-12-09");
  expect(document.querySelector(".record-scene")?.getAttribute("data-pose")).toBe("held-wrapped");
  expect(screen.queryByText(/Come back later/)).toBeNull();
  await tap("Unwrap gift");
  expect(screen.getByRole("status").textContent).toBe(
    "A little more time for this one. Come back later.",
  );
  expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
  expect(document.querySelector(".record-scene")?.getAttribute("data-pose")).toBe("held-wrapped");
  expect(document.querySelector("img, [data-readable]")).toBeNull();
  await tap("Unwrap gift");
  await tap("Put back");
  expect(window.location.hash).toBe("#calendar");
  await tap("Pick up record — December 9, 2026");
  expect(screen.queryByText(/Come back later/)).toBeNull();
  expect(artworkUrl).not.toHaveBeenCalled();
  expect(onOpened).not.toHaveBeenCalled();
  expect(onUnwrapped).not.toHaveBeenCalled();
  expect(storage.calls.writes).toHaveLength(0);
});

test("pickup rechecks the live clock before route entry or disclosure", async () => {
  const { clock, onOpened, storage } = start();
  await screen.findByRole("button", { name: "Pick up record — December 10, 2026" });
  clock.setLocal({ year: 2026, month: 11, day: 30 });
  await tap("Pick up record — December 10, 2026");
  expect(window.location.hash).toBe("#calendar");
  expect(document.querySelector(".record-scene__held, img, [data-readable]")).toBeNull();
  expect(storage.calls.writes).toHaveLength(0);
  expect(onOpened).not.toHaveBeenCalled();
  await act(async () => {
    window.dispatchEvent(new Event("focus"));
  });
  expect(screen.queryByRole("button", { name: /^Pick up record/ })).toBeNull();
});

test("Help shares the scene lock and never restores a departure scroll offset", async () => {
  start();
  await screen.findByRole("button", { name: "Help" });
  const collection = screen.getByRole("list", { name: "December doors" });
  vi.mocked(window.scrollTo).mockClear();
  await tap("Help");
  const dialog = screen.getByRole("dialog", { name: "Inside the record box" });
  expect(within(dialog).getByText(/Scroll to browse/)).toBeTruthy();
  expect(document.documentElement.style.overflow).toBe("hidden");
  expect(document.body.style.position).toBe("");
  expect(collection.closest("[inert]")).toBeTruthy();
  expect(document.querySelector(".record-scene__held")).toBeNull();
  await tap("Back to the box");
  expect(document.documentElement.style.overflow).toBe("");
  expect(window.scrollTo).not.toHaveBeenCalled();
  expect(screen.getByRole("list", { name: "December doors" })).toBe(collection);
});

test("Help and a restored opened route are mutually exclusive", async () => {
  const edition = createEdition();
  const storage = createStorageDouble({
    [`music-advent:progress:v2:${edition.id}`]: JSON.stringify({
      schemaVersion: 2,
      editionId: edition.id,
      unwrappedDates: ["2026-12-10"],
      openedDates: ["2026-12-10"],
    }),
  });
  const navigation = createNavigation();
  start({ navigation, getProgressStorage: () => storage.storage });
  await screen.findByRole("button", { name: "Help" });
  await tap("Help");
  act(() => navigation.toDay("2026-12-10"));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(await screen.findByRole("link", { name: "Listen on YouTube" })).toBeTruthy();
  await tap("Put back");
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(document.documentElement.style.overflow).toBe("");
  expect(storage.calls.writes).toHaveLength(0);
});
