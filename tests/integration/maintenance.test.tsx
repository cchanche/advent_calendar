import { StrictMode } from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { CalendarApp } from "../../src/app/CalendarApp";
import { createEditionLoader } from "../../src/browser/edition-loader";
import { createNavigation } from "../../src/browser/navigation";
import { createJsonResponse, createLocalClock, createStorageDouble } from "../fixtures/browser";
import {
  createEdition,
  createMaintenanceSnapshots,
  type FixtureEdition,
} from "../fixtures/editions";

let browser: ReturnType<typeof createStorageDouble>;
const key = "music-advent:progress:v2:synthetic-music-2026";
beforeEach(() => {
  browser = createStorageDouble();
  vi.spyOn(window, "localStorage", "get").mockImplementation(() => browser.host.localStorage);
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  Element.prototype.scrollIntoView = vi.fn();
  window.history.replaceState(null, "", "/#day/2026-12-07");
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function start(source: FixtureEdition, clock = createLocalClock()) {
  const loader = createEditionLoader({ fetch: async () => createJsonResponse(source) });
  const reload = vi.fn();
  const navigation = createNavigation({ reload });
  const props = { loader, now: clock.now, navigation };
  return {
    ...render(
      <StrictMode>
        <CalendarApp {...props} />
      </StrictMode>,
    ),
    props,
    reload,
  };
}

test.each([
  { year: 2026, month: 12, day: 10 },
  { year: 2026, month: 11, day: 30 },
  { year: 2027, month: 1, day: 1 },
])(
  "opened identity survives add/edit/delete/restore and same-date retry at $year-$month-$day",
  async (date) => {
    const snapshots = createMaintenanceSnapshots();
    let mounted = start(snapshots.beforeAdd);
    await screen.findByText("This discovery isn't available right now.");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(mounted.reload).toHaveBeenCalledOnce();
    expect(window.location.hash).toBe("#day/2026-12-07");
    expect(browser.calls.writes).toEqual([]);
    mounted.unmount();
    mounted = start(snapshots.added);
    fireEvent.click(await screen.findByRole("button", { name: "Reveal discovery" }));
    await screen.findByRole("heading", { name: "Synthetic Selection 07" });
    fireEvent.click(screen.getByRole("link", { name: "Back to calendar" }));
    fireEvent.click(screen.getByRole("link", { name: "December 3, 2026 · Available · catch up" }));
    fireEvent.click(screen.getByRole("button", { name: "Pick up record" }));
    await screen.findByRole("link", { name: "Listen" });
    mounted.unmount();
    const saved = browser.storage.getItem(key);
    const clock = createLocalClock(date);
    for (const [source, title] of [
      [snapshots.edited, "Synthetic edited selection"],
      [snapshots.deleted, null],
      [snapshots.deleted, null],
      [snapshots.restored, "Synthetic restored selection"],
    ] as const) {
      window.history.replaceState(null, "", "/#day/2026-12-07");
      mounted = start(source, clock);
      if (title) {
        await screen.findByRole("heading", { name: title });
        expect(screen.getByRole("link", { name: "Listen" })).toBeTruthy();
        if (source === snapshots.edited)
          expect(screen.getByText("Synthetic replacement note.")).toBeTruthy();
      } else {
        await within(await screen.findByRole("dialog")).findByText("Opened · unavailable");
        fireEvent.click(screen.getByRole("button", { name: "Try again" }));
        expect(mounted.reload).toHaveBeenCalledOnce();
        expect(window.location.hash).toBe("#day/2026-12-07");
      }
      expect(screen.queryByRole("button", { name: "Reveal discovery" })).toBeNull();
      fireEvent.click(screen.getByRole("link", { name: "Back to calendar" }));
      expect(screen.getAllByRole("link")).toHaveLength(24);
      expect(screen.getByRole("link", { name: "December 3, 2026 · Opened" })).toBeTruthy();
      expect(
        screen.getByRole("link", {
          name: `December 7, 2026 · ${title ? "Opened" : "Opened · unavailable"}`,
        }),
      ).toBeTruthy();
      expect(
        screen.getByRole("link", {
          name: `December 24, 2026 · ${date.year === 2027 ? "Available · catch up" : "Locked"}`,
        }),
      ).toBeTruthy();
      expect(browser.storage.getItem(key)).toBe(saved);
      mounted.unmount();
    }
    expect(browser.calls.writes).toHaveLength(2);
  },
);

test.each([false, true])(
  "unopened future empty/populated snapshots stay locked; later retry still requires intention (post-season=%s)",
  async (postSeason) => {
    const snapshots = createMaintenanceSnapshots(24);
    window.history.replaceState(null, "", "/#day/2026-12-24");
    for (const source of [
      snapshots.beforeAdd,
      snapshots.added,
      snapshots.edited,
      snapshots.deleted,
      snapshots.restored,
    ]) {
      const mounted = start(source);
      await screen.findByText(/Locked · Opens/);
      expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
      expect(document.querySelector("[data-readable]")).toBeNull();
      mounted.unmount();
    }
    const clock = createLocalClock({
      year: postSeason ? 2027 : 2026,
      month: postSeason ? 1 : 12,
      day: postSeason ? 1 : 24,
    });
    const empty = start(snapshots.deleted, clock);
    await screen.findByText("This discovery isn't available right now.");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(empty.reload).toHaveBeenCalledOnce();
    empty.unmount();
    start(snapshots.restored, clock);
    const reveal = await screen.findByRole("button", { name: "Reveal discovery" });
    expect(screen.queryByRole("heading", { name: "Synthetic restored selection" })).toBeNull();
    expect(browser.calls.writes).toEqual([]);
    fireEvent.click(reveal);
    await screen.findByRole("heading", { name: "Synthetic restored selection" });
    expect(browser.calls.writes).toHaveLength(1);
  },
);

test("same-visit snapshot replacement preserves memory through failed storage and scopes other editions separately", async () => {
  browser.failures.write = true;
  const snapshots = createMaintenanceSnapshots();
  const clock = createLocalClock();
  const mounted = start(snapshots.added, clock);
  fireEvent.click(await screen.findByRole("button", { name: "Reveal discovery" }));
  await screen.findByRole("link", { name: "Listen" });
  clock.setLocal({ year: 2026, month: 11, day: 30 });
  browser.failures.read = true;
  for (const [source, expected] of [
    [snapshots.deleted, "Opened · unavailable"],
    [createEdition({ id: "another-edition" }), "Locked · Opens December 7, 2026."],
    [snapshots.restored, "Synthetic restored selection"],
  ] as const) {
    mounted.rerender(
      <StrictMode>
        <CalendarApp
          {...mounted.props}
          loader={createEditionLoader({ fetch: async () => createJsonResponse(source) })}
        />
      </StrictMode>,
    );
    await within(await screen.findByRole("dialog")).findByText(expected);
    expect(screen.queryByRole("button", { name: "Reveal discovery" })).toBeNull();
  }
  expect(browser.calls.writes).toHaveLength(1);
});

test("a new edition cannot borrow openings and saving it leaves the old edition's record intact", async () => {
  const first = start(createEdition());
  fireEvent.click(await screen.findByRole("button", { name: "Reveal discovery" }));
  await screen.findByRole("link", { name: "Listen" });
  first.unmount();
  const original = browser.storage.getItem(key);
  start(createEdition({ id: "another-edition" }));
  fireEvent.click(await screen.findByRole("button", { name: "Reveal discovery" }));
  await screen.findByRole("link", { name: "Listen" });
  expect(browser.storage.getItem(key)).toBe(original);
  expect(JSON.parse(browser.storage.getItem("music-advent:progress:v2:another-edition")!)).toEqual({
    schemaVersion: 2,
    editionId: "another-edition",
    unwrappedDates: ["2026-12-07"],
    openedDates: ["2026-12-07"],
  });
});

test("the visit keeps its build-pinned content until a new document loads the edited snapshot", async () => {
  const snapshots = createMaintenanceSnapshots();
  let published = snapshots.added;
  const fetch = vi.fn(async () => createJsonResponse(published));
  const loader = createEditionLoader({ fetch });
  const clock = createLocalClock();
  const first = render(
    <CalendarApp loader={loader} now={clock.now} navigation={createNavigation()} />,
  );
  fireEvent.click(await screen.findByRole("button", { name: "Reveal discovery" }));
  await screen.findByRole("heading", { name: "Synthetic Selection 07" });
  published = snapshots.edited;
  fireEvent.click(screen.getByRole("link", { name: "Back to calendar" }));
  fireEvent.click(screen.getByRole("link", { name: "December 7, 2026 · Opened" }));
  fireEvent.click(screen.getByRole("button", { name: "Open record" }));
  expect(screen.getByRole("heading", { name: "Synthetic Selection 07" })).toBeTruthy();
  expect(fetch).toHaveBeenCalledOnce();
  first.unmount();
  start(published, clock);
  await screen.findByRole("heading", { name: "Synthetic edited selection" });
  expect(screen.queryByRole("button", { name: "Reveal discovery" })).toBeNull();
  expect(browser.calls.writes).toHaveLength(1);
});
