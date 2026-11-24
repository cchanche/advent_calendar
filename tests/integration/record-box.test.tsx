import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { CalendarApp } from "../../src/app/CalendarApp";
import { createEditionLoader } from "../../src/browser/edition-loader";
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
});

function start() {
  const clock = createLocalClock();
  const storage = createStorageDouble();
  const onOpened = vi.fn();
  const artworkUrl = vi.fn(() => "/synthetic-artwork.svg");
  const loader = createEditionLoader({
    fetch: async () => createJsonResponse(createEdition({ artworkDays: [10, 11], emptyDays: [9] })),
  });
  render(
    <CalendarApp
      loader={loader}
      now={clock.now}
      onOpened={onOpened}
      artworkUrl={artworkUrl}
      getProgressStorage={() => storage.storage}
    />,
  );
  return { clock, storage, onOpened, artworkUrl };
}

test("inspection is reversible and spoiler-free; only pickup saves and exposes opened artwork", async () => {
  const { storage, onOpened, artworkUrl } = start();
  const divider = await screen.findByRole("link", { name: "December 10, 2026 · Available today" });
  const collection = screen.getByRole("list", { name: "December doors" });
  fireEvent.click(divider);
  expect(divider.getAttribute("aria-expanded")).toBe("true");
  expect(window.location.hash).toBe("#calendar");
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(document.querySelector("img, [data-readable]")).toBeNull();
  expect(artworkUrl).not.toHaveBeenCalled();
  expect(storage.calls.writes).toHaveLength(0);
  fireEvent.click(screen.getByRole("button", { name: "Put back" }));
  expect(divider.getAttribute("aria-expanded")).toBe("false");
  fireEvent.click(divider);
  fireEvent.click(screen.getByRole("button", { name: "Pick up record" }));
  const dialog = await screen.findByRole("dialog", { name: "Record discovery" });
  await within(dialog).findByRole("link", { name: "Listen" });
  expect(collection.isConnected).toBe(true);
  expect(onOpened).toHaveBeenCalledOnce();
  expect(storage.calls.writes).toHaveLength(1);
  expect(within(dialog).getByRole("heading", { name: "Synthetic Selection 10" })).toBeTruthy();
  expect(dialog.querySelector("img")?.getAttribute("src")).toBe("/synthetic-artwork.svg");
  expect(document.body.style.position).toBe("fixed");
  fireEvent.click(within(dialog).getByRole("button", { name: "Close record" }));
  expect(document.body.style.position).toBe("");
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.getByRole("list", { name: "December doors" })).toBe(collection);
  expect(divider.getAttribute("aria-expanded")).toBe("true");
  expect(divider.querySelector("img")).toBeTruthy();
  expect(
    screen.getByRole("link", { name: "December 11, 2026 · Locked" }).querySelector("img"),
  ).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Open record" }));
  expect(screen.getByRole("link", { name: "Listen" })).toBeTruthy();
  expect(storage.calls.writes).toHaveLength(1);
});

test("locked and unavailable inspections never offer pickup or request artwork", async () => {
  const { artworkUrl, onOpened } = start();
  fireEvent.click(await screen.findByRole("link", { name: "December 11, 2026 · Locked" }));
  expect(screen.getByRole("status").textContent).toMatch(/December 11, 2026 at midnight/);
  expect(screen.queryByRole("button", { name: /Pick up|Open record/ })).toBeNull();
  expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
  fireEvent.click(screen.getByRole("link", { name: "December 9, 2026 · Unavailable" }));
  expect(screen.getByRole("button", { name: "Try again" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: /Pick up|Open record/ })).toBeNull();
  expect(document.querySelector("img, [data-readable]")).toBeNull();
  expect(artworkUrl).not.toHaveBeenCalled();
  expect(onOpened).not.toHaveBeenCalled();
});

test("pickup rechecks the clock after inspection, before revealing or saving", async () => {
  const { clock, onOpened, storage } = start();
  fireEvent.click(await screen.findByRole("link", { name: "December 10, 2026 · Available today" }));
  clock.setLocal({ year: 2026, month: 11, day: 30 });
  fireEvent.click(screen.getByRole("button", { name: "Pick up record" }));
  expect(within(screen.getByRole("dialog")).getByRole("status").textContent).toMatch(/Locked/);
  expect(document.querySelector("img, [data-readable]")).toBeNull();
  expect(storage.calls.writes).toHaveLength(0);
  expect(onOpened).not.toHaveBeenCalled();
  act(() => {
    window.dispatchEvent(new Event("focus"));
  });
  expect(screen.queryByRole("button", { name: /Pick up|Reveal discovery/ })).toBeNull();
});
