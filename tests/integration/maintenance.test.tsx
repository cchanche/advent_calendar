import { StrictMode } from "react";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { CalendarApp, type CalendarAppProps } from "../../src/app/CalendarApp";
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

function start(
  source: FixtureEdition,
  clock = createLocalClock(),
  overrides: CalendarAppProps = {},
) {
  const loader = createEditionLoader({ fetch: async () => createJsonResponse(source) });
  const reload = vi.fn();
  const navigation = createNavigation({ reload });
  const props = { loader, now: clock.now, navigation, reducedMotion: true, ...overrides };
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

function holder(day: number) {
  const date = `2026-12-${String(day).padStart(2, "0")}`;
  const element = document.querySelector<HTMLElement>(`.record-scene [data-record-slot="${date}"]`);
  expect(element).not.toBeNull();
  return element!;
}

function expectNoReading() {
  expect(document.querySelector(".record-scene [data-readable]")).toBeNull();
  expect(screen.queryByRole("link", { name: "Listen on YouTube" })).toBeNull();
}

async function waitForPose(pose: string) {
  await waitFor(() => {
    const scene = document.querySelector(".record-scene");
    expect(scene?.getAttribute("data-pose")).toBe(pose);
    expect(scene?.getAttribute("data-stage")).toBe("idle");
  });
}

async function openRecord(day = 7, fresh = true) {
  const writes = browser.calls.writes.length;
  const pickup = await screen.findByRole("button", {
    name: `Pick up record — December ${day}, 2026`,
  });
  expectNoReading();
  fireEvent.click(pickup);
  await waitForPose(fresh ? "held-wrapped" : "held-closed");
  expectNoReading();
  expect(browser.calls.writes).toHaveLength(writes);
  if (fresh) {
    fireEvent.click(screen.getByRole("button", { name: "Unwrap gift" }));
    await waitForPose("held-closed");
    expectNoReading();
    expect(browser.calls.writes).toHaveLength(writes + 1);
    const progress = JSON.parse(browser.calls.writes[writes].value);
    expect(progress.schemaVersion).toBe(2);
    expect(progress.unwrappedDates).toContain(`2026-12-${String(day).padStart(2, "0")}`);
    expect(progress.openedDates).not.toContain(`2026-12-${String(day).padStart(2, "0")}`);
  } else {
    expect(screen.queryByRole("button", { name: "Unwrap gift" })).toBeNull();
  }
  fireEvent.click(screen.getByRole("button", { name: "Open sleeve" }));
  await waitForPose("inside");
  await screen.findByRole("link", { name: "Listen on YouTube" });
  expect(browser.calls.writes).toHaveLength(writes + (fresh ? 2 : 0));
  if (fresh) {
    const progress = JSON.parse(browser.calls.writes[writes + 1].value);
    expect(progress.schemaVersion).toBe(2);
    expect(progress.unwrappedDates).toContain(`2026-12-${String(day).padStart(2, "0")}`);
    expect(progress.openedDates).toContain(`2026-12-${String(day).padStart(2, "0")}`);
  }
}

async function putBack() {
  fireEvent.click(screen.getByRole("button", { name: "Put back" }));
  await waitForPose("collection");
  expectNoReading();
}

test.each([
  { year: 2026, month: 12, day: 10 },
  { year: 2026, month: 11, day: 30 },
  { year: 2027, month: 1, day: 1 },
])(
  "opened identity survives add/edit/delete/restore and later visits at $year-$month-$day",
  async (date) => {
    const snapshots = createMaintenanceSnapshots();
    let mounted = start(snapshots.beforeAdd);
    fireEvent.click(
      await screen.findByRole("button", { name: "Pick up record — December 7, 2026" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Unwrap gift" }));
    expect(screen.getByText(/Come back later/)).toBeTruthy();
    expectNoReading();
    expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
    expect(mounted.reload).not.toHaveBeenCalled();
    expect(window.location.hash).toBe("#day/2026-12-07");
    expect(browser.calls.writes).toEqual([]);
    mounted.unmount();
    mounted = start(snapshots.added);
    await openRecord();
    await screen.findByRole("heading", { name: "Synthetic Selection 07" });
    await putBack();
    await openRecord(3);
    mounted.unmount();
    const saved = browser.storage.getItem(key);
    expect(JSON.parse(saved!)).toEqual({
      schemaVersion: 2,
      editionId: "synthetic-music-2026",
      unwrappedDates: ["2026-12-03", "2026-12-07"],
      openedDates: ["2026-12-03", "2026-12-07"],
    });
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
        await waitForPose("inside");
        expect(screen.queryByRole("button", { name: "Unwrap gift" })).toBeNull();
        expect(screen.queryByRole("button", { name: "Open sleeve" })).toBeNull();
        expect(screen.getByRole("link", { name: "Listen on YouTube" })).toBeTruthy();
        if (source === snapshots.edited)
          expect(screen.getByText("Synthetic replacement note.")).toBeTruthy();
        await putBack();
      } else {
        await screen.findByRole("link", { name: "Back to calendar" });
        expectNoReading();
        expect(within(holder(7)).getByRole("img", { name: "Opened" })).toBeTruthy();
        expect(
          within(holder(7))
            .getByRole("button", { name: /— December 7, 2026$/ })
            .getAttribute("aria-disabled"),
        ).toBe(String(date.month === 11));
        expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
        expect(mounted.reload).not.toHaveBeenCalled();
        expect(window.location.hash).toBe("#day/2026-12-07");
        fireEvent.click(screen.getByRole("link", { name: "Back to calendar" }));
      }
      expect(document.querySelectorAll(".record-scene [data-record-slot]")).toHaveLength(25);
      expect(within(holder(3)).getByRole("img", { name: "Opened" })).toBeTruthy();
      expect(within(holder(7)).getByRole("img", { name: "Opened" })).toBeTruthy();
      expect(holder(7).getAttribute("data-availability")).toBe(
        title ? "opened" : "opened-unavailable",
      );
      expect(holder(24).getAttribute("data-availability")).toBe(
        date.year === 2027 ? "available" : "locked",
      );
      expect(within(holder(24)).getByRole("button").getAttribute("aria-disabled")).toBe(
        date.year === 2027 ? "false" : "true",
      );
      expect(browser.storage.getItem(key)).toBe(saved);
      mounted.unmount();
    }
    expect(browser.calls.writes).toHaveLength(4);
  },
);

test.each([false, true])(
  "unopened future empty/populated snapshots stay locked; a later visit still requires intention (post-season=%s)",
  async (postSeason) => {
    const snapshots = createMaintenanceSnapshots(25);
    window.history.replaceState(null, "", "/#day/2026-12-25");
    for (const source of [
      snapshots.beforeAdd,
      snapshots.added,
      snapshots.edited,
      snapshots.deleted,
      snapshots.restored,
    ]) {
      const mounted = start(source);
      await screen.findByText("Opens December 25, 2026 at midnight.");
      expect(holder(25).getAttribute("data-availability")).toBe("locked");
      expect(within(holder(25)).getByRole("button").getAttribute("aria-disabled")).toBe("true");
      expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
      expectNoReading();
      expect(browser.calls.writes).toEqual([]);
      mounted.unmount();
    }
    const clock = createLocalClock({
      year: postSeason ? 2027 : 2026,
      month: postSeason ? 1 : 12,
      day: postSeason ? 1 : 25,
    });
    const empty = start(snapshots.deleted, clock);
    fireEvent.click(
      await screen.findByRole("button", { name: "Pick up record — December 25, 2026" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Unwrap gift" }));
    expect(screen.getByText(/Come back later/)).toBeTruthy();
    expectNoReading();
    expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
    expect(empty.reload).not.toHaveBeenCalled();
    expect(window.location.hash).toBe("#day/2026-12-25");
    empty.unmount();
    start(snapshots.restored, clock);
    await screen.findByRole("button", { name: "Pick up record — December 25, 2026" });
    expect(screen.queryByRole("heading", { name: "Synthetic restored selection" })).toBeNull();
    expect(browser.calls.writes).toEqual([]);
    await openRecord(25);
    await screen.findByRole("heading", { name: "Synthetic restored selection" });
    expect(browser.calls.writes).toHaveLength(2);
  },
);

test("same-visit snapshot replacement preserves memory through failed storage and scopes other editions separately", async () => {
  browser.failures.write = true;
  const snapshots = createMaintenanceSnapshots();
  const clock = createLocalClock();
  const mounted = start(snapshots.added, clock);
  await openRecord();
  clock.setLocal({ year: 2026, month: 11, day: 30 });
  browser.failures.read = true;
  for (const [source, expected] of [
    [snapshots.deleted, "opened-unavailable"],
    [createEdition({ id: "another-edition" }), "locked"],
    [snapshots.restored, "opened"],
  ] as const) {
    mounted.rerender(
      <StrictMode>
        <CalendarApp
          {...mounted.props}
          loader={createEditionLoader({ fetch: async () => createJsonResponse(source) })}
        />
      </StrictMode>,
    );
    if (expected === "opened") {
      await screen.findByRole("heading", { name: "Synthetic restored selection" });
      await waitForPose("inside");
      expect(screen.getByRole("link", { name: "Listen on YouTube" })).toBeTruthy();
      expect(screen.queryByRole("button", { name: "Unwrap gift" })).toBeNull();
      await putBack();
    } else {
      await screen.findByText("Opens December 7, 2026 at midnight.");
      expectNoReading();
      expect(
        within(holder(7))
          .getByRole("button", { name: /— December 7, 2026$/ })
          .getAttribute("aria-disabled"),
      ).toBe("true");
      expect(within(holder(7)).queryByRole("button", { name: "Try again" })).toBeNull();
    }
    expect(holder(7).getAttribute("data-availability")).toBe(expected);
    expect(!!within(holder(7)).queryByRole("img", { name: "Opened" })).toBe(expected !== "locked");
  }
  expect(browser.calls.writes).toHaveLength(2);
});

test("a new edition cannot borrow openings and saving it leaves the old edition's record intact", async () => {
  const first = start(createEdition());
  await openRecord();
  first.unmount();
  const original = browser.storage.getItem(key);
  start(createEdition({ id: "another-edition" }));
  await openRecord();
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
    <CalendarApp loader={loader} now={clock.now} navigation={createNavigation()} reducedMotion />,
  );
  await openRecord();
  await screen.findByRole("heading", { name: "Synthetic Selection 07" });
  published = snapshots.edited;
  await putBack();
  await openRecord(7, false);
  expect(screen.getByRole("heading", { name: "Synthetic Selection 07" })).toBeTruthy();
  expect(fetch).toHaveBeenCalledOnce();
  first.unmount();
  start(published, clock);
  await screen.findByRole("heading", { name: "Synthetic edited selection" });
  await waitForPose("inside");
  expect(screen.getByRole("link", { name: "Listen on YouTube" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Unwrap gift" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Open sleeve" })).toBeNull();
  expect(screen.queryByRole("heading", { name: "Synthetic Selection 07" })).toBeNull();
  expect(browser.calls.writes).toHaveLength(2);
});

test.each([false, true])(
  "loaded edits, deletion and restored artwork retain U/O through rollback (opened=%s)",
  async (opened) => {
    const snapshots = createMaintenanceSnapshots();
    for (const [source, file] of [
      [snapshots.added, "synthetic-original.svg"],
      [snapshots.edited, "synthetic-edited.svg"],
      [snapshots.restored, "synthetic-restored.svg"],
    ] as const) {
      source.doors[6].discovery!.artwork = { file, width: 720, height: 480 };
    }
    snapshots.edited.doors[6].discovery!.sources.youtube =
      "https://www.youtube.com/watch?v=edited07";
    snapshots.restored.doors[6].discovery!.sources.youtube =
      "https://www.youtube.com/watch?v=restored07";
    const onUnwrapped = vi.fn();
    const onOpened = vi.fn();
    const artworkUrl = vi.fn((file: string) => `/synthetic-artwork/${file}`);
    const clock = createLocalClock();
    const mounted = start(snapshots.added, clock, { onUnwrapped, onOpened, artworkUrl });
    fireEvent.click(
      await screen.findByRole("button", { name: "Pick up record — December 7, 2026" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Unwrap gift" }));
    await waitForPose("held-closed");
    const originalImage = document.querySelector(
      '.record-scene__held img[src="/synthetic-artwork/synthetic-original.svg"]',
    );
    expect(originalImage).not.toBeNull();
    fireEvent.error(originalImage!);
    expect(document.querySelector(".record-scene__held img")).toBeNull();
    if (opened) {
      fireEvent.click(screen.getByRole("button", { name: "Open sleeve" }));
      await waitForPose("inside");
      expect(screen.getByRole("link", { name: "Listen on YouTube" })).toBeTruthy();
    }
    const saved = browser.storage.getItem(key);
    expect(JSON.parse(saved!)).toEqual({
      schemaVersion: 2,
      editionId: "synthetic-music-2026",
      unwrappedDates: ["2026-12-07"],
      openedDates: opened ? ["2026-12-07"] : [],
    });
    clock.setLocal({ year: 2026, month: 11, day: 30 });
    for (const source of [snapshots.edited, snapshots.deleted, snapshots.restored]) {
      artworkUrl.mockClear();
      mounted.rerender(
        <StrictMode>
          <CalendarApp
            {...mounted.props}
            loader={createEditionLoader({ fetch: async () => createJsonResponse(source) })}
          />
        </StrictMode>,
      );
      const discovery = source.doors[6].discovery;
      if (!discovery) {
        await screen.findByText("Opens December 7, 2026 at midnight.");
        expectNoReading();
        expect(document.querySelector(".record-scene img")).toBeNull();
        expect(screen.queryByRole("button", { name: /Pick up record/ })).toBeNull();
        expect(document.querySelector(".record-scene__held")).toBeNull();
        expect(artworkUrl).not.toHaveBeenCalled();
        expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
        expect(mounted.reload).not.toHaveBeenCalled();
        expect(window.location.hash).toBe("#day/2026-12-07");
        expectNoReading();
      } else {
        if (opened) {
          await screen.findByRole("heading", { name: discovery.title });
          await waitForPose("inside");
          expect(screen.getByRole("link", { name: "Listen on YouTube" }).getAttribute("href")).toBe(
            discovery.sources.youtube,
          );
          expect(document.querySelector('[data-readable="note"]')?.textContent).toBe(
            discovery.note,
          );
          expect(screen.queryByRole("heading", { name: "Synthetic Selection 07" })).toBeNull();
        } else {
          const pickup = await screen.findByRole("button", {
            name: "Pick up record — December 7, 2026",
          });
          expectNoReading();
          expect(document.querySelector(".record-scene__held")).toBeNull();
          fireEvent.click(pickup);
          await waitForPose("held-closed");
          const openSleeve = screen.getByRole("button", { name: "Open sleeve" });
          expect(openSleeve.getAttribute("aria-disabled")).toBe("true");
          fireEvent.click(openSleeve);
          expectNoReading();
        }
        expect(screen.queryByRole("button", { name: "Unwrap gift" })).toBeNull();
        const image = document.querySelector(".record-scene__held img");
        expect(image?.getAttribute("src")).toBe(`/synthetic-artwork/${discovery.artwork!.file}`);
        expect(image?.getAttribute("width")).toBe("720");
        expect(image?.getAttribute("height")).toBe("480");
        expect(window.location.hash).toBe("#day/2026-12-07");
      }
      expect(holder(7).getAttribute("data-opened")).toBe(String(opened));
      // The mounted collection is inert/aria-hidden while a jacket is held.
      // Its retained marking must still exist; verify role discoverability after return below.
      expect(holder(7).querySelector('[role="img"][aria-label="Opened"]') !== null).toBe(opened);
      expect(holder(8).getAttribute("data-availability")).toBe("locked");
      expect(browser.storage.getItem(key)).toBe(saved);
      expect(browser.calls.writes).toHaveLength(opened ? 2 : 1);
      expect(onUnwrapped).toHaveBeenCalledExactlyOnceWith("synthetic-music-2026", "2026-12-07");
      expect(onOpened).toHaveBeenCalledTimes(opened ? 1 : 0);
    }
    if (!opened) {
      clock.setLocal({ year: 2026, month: 12, day: 10 });
      await act(async () => {
        window.dispatchEvent(new Event("focus"));
      });
      fireEvent.click(screen.getByRole("button", { name: "Open sleeve" }));
      await waitForPose("inside");
      expect(screen.getByRole("heading", { name: "Synthetic restored selection" })).toBeTruthy();
      expect(screen.getByRole("link", { name: "Listen on YouTube" }).getAttribute("href")).toBe(
        "https://www.youtube.com/watch?v=restored07",
      );
      expect(onUnwrapped).toHaveBeenCalledOnce();
      expect(onOpened).toHaveBeenCalledExactlyOnceWith("synthetic-music-2026", "2026-12-07");
      expect(browser.calls.writes).toHaveLength(2);
      expect(JSON.parse(browser.storage.getItem(key)!).openedDates).toEqual(["2026-12-07"]);
    }
    await putBack();
    expect(within(holder(7)).getByRole("img", { name: "Opened" })).toBeTruthy();
  },
);
