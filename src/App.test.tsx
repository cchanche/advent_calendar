import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { createJsonResponse } from "../tests/fixtures/browser";
import { createEdition } from "../tests/fixtures/editions";
import App from "./App";
import * as artwork from "./content/artwork";

let scrollIntoViewDescriptor: PropertyDescriptor | undefined;

beforeEach(() => {
  scrollIntoViewDescriptor = Object.getOwnPropertyDescriptor(Element.prototype, "scrollIntoView");
  Object.defineProperty(Element.prototype, "scrollIntoView", {
    configurable: true,
    writable: true,
    value: vi.fn(),
  });
});

afterEach(() => {
  cleanup();
  if (scrollIntoViewDescriptor) {
    Object.defineProperty(Element.prototype, "scrollIntoView", scrollIntoViewDescriptor);
  } else {
    Reflect.deleteProperty(Element.prototype, "scrollIntoView");
  }
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test.each(["", "?mode=normal", "?mode=TEST", "?mode=", "?test", "?other=test"])(
  "loads the normal calendar without automatically revealing for query %s",
  async (query) => {
    window.history.replaceState(null, "", `/${query}#calendar`);
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 10, 12));
    vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    vi.spyOn(Storage.prototype, "getItem").mockReturnValue(null);
    const saveProgress = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {});
    const fetch = vi.fn(async () => createJsonResponse(createEdition()));
    vi.stubGlobal("fetch", fetch);
    render(<App />);
    expect(screen.getByText("Loading your calendar…")).toBeTruthy();
    await screen.findByRole("heading", { name: "Synthetic Music Calendar" });
    const collection = screen.getByRole("list", { name: "December doors" });
    const slots = within(collection).getAllByRole("listitem");
    expect(slots).toHaveLength(25);
    expect(within(collection).getAllByRole("button")).toHaveLength(25);
    for (const [index, slot] of slots.entries()) {
      const day = index + 1;
      const available = day <= 10;
      expect(slot.getAttribute("data-record-slot")).toBe(`2026-12-${String(day).padStart(2, "0")}`);
      expect(slot.getAttribute("data-available")).toBe(String(available));
      expect(slot.getAttribute("data-opened")).toBe("false");
      expect(slot.getAttribute("data-gap")).toBe("false");
      const button = within(slot).getByRole("button", {
        name: `${available ? "Pick up record" : "Locked"} — December ${day}, 2026`,
      });
      expect(button.getAttribute("aria-disabled")).toBe(String(!available));
    }
    expect(document.body.textContent).not.toMatch(
      /Synthetic Selection|Synthetic Creator|Synthetic trivia|Synthetic note/,
    );
    expect(screen.queryByRole("link", { name: "Listen on YouTube" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Unwrap gift" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Open sleeve" })).toBeNull();
    expect(saveProgress).not.toHaveBeenCalled();
    expect(fetch).toHaveBeenCalledOnce();
  },
);

test("the exact test query uses the production loader with all future supplied dates eligible", async () => {
  window.history.replaceState(null, "", "/?mode=test#day/2042-12-25");
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 10, 30, 12));
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  const read = vi.spyOn(Storage.prototype, "getItem");
  const write = vi.spyOn(Storage.prototype, "setItem");
  const remove = vi.spyOn(Storage.prototype, "removeItem");
  const fetch = vi.fn(async () =>
    createJsonResponse(createEdition({ year: 2042, emptyDays: [7] })),
  );
  vi.stubGlobal("fetch", fetch);
  const mounted = render(<App />);
  await screen.findByRole("heading", { name: "Synthetic Music Calendar" });
  const slots = within(screen.getByRole("list", { name: "December doors" })).getAllByRole(
    "listitem",
  );
  expect(slots).toHaveLength(25);
  for (const slot of slots) {
    expect(slot.getAttribute("data-available")).toBe("true");
    expect(slot.getAttribute("data-opened")).toBe("false");
    expect(slot.querySelector('.record-jacket[data-wrapped="true"]')).toBeTruthy();
  }
  expect(document.querySelector("[data-readable]")).toBeNull();
  expect(screen.queryByRole("link", { name: "Listen on YouTube" })).toBeNull();
  expect(fetch).toHaveBeenCalledOnce();
  expect(fetch).toHaveBeenCalledWith(expect.any(String), {
    method: "GET",
    mode: "same-origin",
    credentials: "same-origin",
  });
  mounted.unmount();
  expect(read).not.toHaveBeenCalled();
  expect(write).not.toHaveBeenCalled();
  expect(remove).not.toHaveBeenCalled();
});

test("test mode displays automatic artwork after unwrapping and returning a record", async () => {
  window.history.replaceState(null, "", "/?mode=test#calendar");
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  vi.spyOn(artwork, "getArtworkForDate").mockImplementation((date) =>
    date.endsWith("-03") ? { file: "03_cover.png" } : undefined,
  );
  vi.spyOn(artwork, "getArtworkUrl").mockReturnValue("/synthetic-cover.png");
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => createJsonResponse(createEdition())),
  );
  vi.stubGlobal("matchMedia", (media: string) => ({
    media,
    matches: true,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  render(<App />);
  await screen.findByRole("heading", { name: "Synthetic Music Calendar" });
  const slot = document.querySelector('[data-record-slot="2026-12-03"]');
  if (!slot) throw new Error("Missing synthetic dated holder");
  expect(slot.querySelector("img")).toBeNull();
  await act(async () =>
    fireEvent.click(screen.getByRole("button", { name: "Pick up record — December 3, 2026" })),
  );
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Unwrap gift" })));
  const heldImage = document.querySelector<HTMLImageElement>(".record-scene__held img");
  expect(heldImage?.getAttribute("src")).toBe("/synthetic-cover.png");
  if (!heldImage) throw new Error("Missing held artwork");
  await act(async () => fireEvent.load(heldImage));
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Put back" })));
  const image = slot.querySelector("img");
  expect(image?.getAttribute("src")).toBe("/synthetic-cover.png");
  if (!image) throw new Error("Missing returned artwork");
  await act(async () => fireEvent.load(image));
  expect(image.style.visibility).toBe("visible");
});

test.each([1, 2])("ordinary App still restores existing v%s progress", async (version) => {
  window.history.replaceState(null, "", "/#calendar");
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 11, 10, 12));
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  const edition = createEdition();
  const key = `music-advent:progress:v${version}:${edition.id}`;
  const read = vi.spyOn(Storage.prototype, "getItem").mockImplementation((requested) =>
    requested === key
      ? JSON.stringify({
          schemaVersion: version,
          editionId: edition.id,
          openedDates: ["2026-12-09"],
          ...(version === 2 ? { unwrappedDates: ["2026-12-09"] } : {}),
        })
      : null,
  );
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => createJsonResponse(edition)),
  );
  render(<App />);
  await screen.findByRole("heading", { name: "Synthetic Music Calendar" });
  expect(read).toHaveBeenCalledWith(key);
  expect(
    document.querySelector('[data-record-slot="2026-12-09"]')?.getAttribute("data-opened"),
  ).toBe("true");
  expect(
    screen
      .getByRole("button", { name: "Locked — December 24, 2026" })
      .getAttribute("aria-disabled"),
  ).toBe("true");
});

test("a fresh production App mount clears test progress and reading despite a selected hash", async () => {
  window.history.replaceState(null, "", "/?mode=test#calendar");
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 10, 30, 12));
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  vi.stubGlobal("matchMedia", (media: string) => ({
    media,
    matches: true,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  const fetch = vi.fn(async () => createJsonResponse(createEdition()));
  vi.stubGlobal("fetch", fetch);
  const read = vi.spyOn(Storage.prototype, "getItem");
  const write = vi.spyOn(Storage.prototype, "setItem");
  const remove = vi.spyOn(Storage.prototype, "removeItem");
  const first = render(<App />);
  await screen.findByRole("heading", { name: "Synthetic Music Calendar" });
  for (const name of ["Pick up record — December 25, 2026", "Unwrap gift", "Open sleeve"]) {
    await act(async () => fireEvent.click(screen.getByRole("button", { name })));
  }
  expect(screen.getByRole("heading", { name: "Synthetic Selection 25" })).toBeTruthy();
  expect(document.querySelectorAll('[data-record-slot][data-opened="true"]')).toHaveLength(1);
  expect(
    document.querySelector('[data-record-slot="2026-12-25"]')?.getAttribute("data-opened"),
  ).toBe("true");
  first.unmount();
  window.history.replaceState(null, "", "/?mode=test#day/2026-12-25");
  const second = render(<App />);
  await screen.findByRole("heading", { name: "Synthetic Music Calendar" });
  expect(document.querySelectorAll('[data-record-slot][data-opened="true"]')).toHaveLength(0);
  expect(document.querySelector("[data-readable], .record-scene__held")).toBeNull();
  const slot = document.querySelector('[data-record-slot="2026-12-25"]');
  expect(slot?.getAttribute("data-opened")).toBe("false");
  expect(slot?.querySelector('.record-jacket[data-wrapped="true"]')).toBeTruthy();
  expect(fetch).toHaveBeenCalledTimes(2);
  second.unmount();
  expect(read).not.toHaveBeenCalled();
  expect(write).not.toHaveBeenCalled();
  expect(remove).not.toHaveBeenCalled();
});
