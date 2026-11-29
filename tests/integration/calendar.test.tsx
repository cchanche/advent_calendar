import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { CalendarApp } from "../../src/app/CalendarApp";
import { createEditionLoader } from "../../src/browser/edition-loader";
import { createNavigation } from "../../src/browser/navigation";
import { createJsonResponse, createLocalClock } from "../fixtures/browser";
import { createEdition, type FixtureEdition } from "../fixtures/editions";

const scrollIntoView = vi.fn();
const memoryOnly = () => undefined;

beforeEach(() => {
  window.history.replaceState(null, "", "/");
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  scrollIntoView.mockClear();
  Element.prototype.scrollIntoView = scrollIntoView;
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function start(
  source: FixtureEdition = createEdition(),
  fragment = "",
  clock = createLocalClock(),
) {
  window.history.replaceState(null, "", `/${fragment}`);
  const loader = createEditionLoader({ fetch: async () => createJsonResponse(source) });
  const reload = vi.fn();
  const navigation = createNavigation({ reload });
  render(
    <CalendarApp
      loader={loader}
      now={clock.now}
      navigation={navigation}
      getProgressStorage={memoryOnly}
      reducedMotion
    />,
  );
  return { clock, reload, navigation };
}

async function select(day: string) {
  const record = await screen.findByRole("button", {
    name: new RegExp(`December ${Number(day)}, 2026`),
  });
  fireEvent.click(record);
}

async function openHeld() {
  const unwrap = screen.queryByRole("button", { name: "Unwrap gift" });
  if (unwrap) {
    fireEvent.click(unwrap);
    await waitFor(() =>
      expect(document.querySelector(".record-scene")?.getAttribute("data-stage")).toBe("idle"),
    );
    expect(screen.queryByRole("link", { name: "Listen" })).toBeNull();
  }
  fireEvent.click(screen.getByRole("button", { name: "Open sleeve" }));
  await screen.findByRole("link", { name: "Listen" });
}

function putBack() {
  const tapOutside = () => {
    const outside = screen.getByRole("button", { name: "Put back" });
    for (const type of ["pointerdown", "pointerup"]) {
      const event = new Event(type, { bubbles: true });
      Object.assign(event, { pointerId: 2, isPrimary: true, button: 0, clientX: 20, clientY: 40 });
      fireEvent(outside, event);
    }
    fireEvent.click(outside, { detail: 1 });
  };
  tapOutside();
  // A fresh outside contact settles the accepted reverse-return decoration.
  if (document.querySelector('.record-scene[data-pose="returning"]')) {
    tapOutside();
  }
  expect(document.querySelector(".record-scene__held")).toBeNull();
}

function panel(side: "left" | "right") {
  const element = document.querySelector<HTMLElement>(
    `.record-scene__held [data-record-panel="${side}"]`,
  );
  if (!element) throw new Error(`Missing synthetic ${side} panel`);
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

function expectNoSpoilers() {
  expect(document.body.textContent).not.toMatch(
    /Synthetic Selection|Synthetic Creator|Synthetic trivia|Synthetic note/,
  );
  expect(document.querySelector('a[href^="https:"], img, audio, video, iframe')).toBeNull();
}

test("independent reveal/listen/return journey and repeated any-order catch-up", async () => {
  const { clock } = start();
  await screen.findByRole("heading", { name: "Synthetic Music Calendar" });
  expect(screen.getAllByRole("button", { name: /December \d+, 2026/ })).toHaveLength(24);
  expect(
    screen
      .getByRole("button", { name: /Pick up record.*December 10, 2026/ })
      .getAttribute("aria-disabled"),
  ).toBe("false");
  expect(
    screen.getByRole("button", { name: /Locked.*December 11, 2026/ }).getAttribute("aria-disabled"),
  ).toBe("true");
  expectNoSpoilers();
  await select("10");
  expectNoSpoilers();
  expect(window.location.hash).toBe("#day/2026-12-10");
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.queryByRole("button", { name: "Pick up record" })).toBeNull();
  await openHeld();
  await screen.findByRole("heading", { name: "Synthetic Selection 10" });
  expect(screen.getByText("Synthetic Creator 10")).toBeTruthy();
  expect(screen.getByText("Album")).toBeTruthy();
  expect(within(panel("left")).getByText("Album")).toBeTruthy();
  expect(panel("right").dataset.active).toBe("false");
  swipeRight();
  expect(within(panel("right")).getByRole("heading", { name: "Trivia" })).toBeTruthy();
  expect(within(panel("right")).getByText("Synthetic trivia 10 B.")).toBeTruthy();
  expect(within(panel("right")).getByRole("heading", { name: "A note for you" })).toBeTruthy();
  const listen = screen.getByRole("link", { name: "Listen" });
  expect(listen.getAttribute("href")).toBe("https://example.com/listen/10");
  expect(listen.getAttribute("target")).toBe("_blank");
  expect(listen.getAttribute("rel")).toBe("noopener noreferrer");
  fireEvent.click(listen);
  expect(panel("left").querySelector('[data-readable="title"]')?.textContent).toBe(
    "Synthetic Selection 10",
  );
  putBack();
  expect(
    document.querySelector('[data-record-slot="2026-12-10"]')?.getAttribute("data-opened"),
  ).toBe("true");
  expect(
    document
      .querySelector('[data-record-slot="2026-12-10"] .record-jacket')
      ?.getAttribute("data-wrapped"),
  ).toBe("false");
  for (const day of ["03", "08", "01", "10"]) {
    await select(day);
    if (day === "10") expect(screen.queryByRole("button", { name: "Unwrap gift" })).toBeNull();
    await openHeld();
    await screen.findByRole("heading", { name: `Synthetic Selection ${day}` });
    putBack();
  }
  clock.setLocal({ year: 2026, month: 11, day: 30 });
  await select("10");
  await openHeld();
  expect(screen.getByRole("heading", { name: "Synthetic Selection 10" })).toBeTruthy();
  putBack();
  await select("09");
  expect(screen.getByRole("status").textContent).toMatch(/Opens December 9/);
  expectNoSpoilers();
});

test.each([1, 10, 23])(
  "compact schedule and Help explain all three facts after opening December %s",
  async (day) => {
    start(
      createEdition({ emptyDays: [day + 1] }),
      "",
      createLocalClock({ year: 2026, month: 12, day }),
    );
    await select(String(day));
    await openHeld();
    await screen.findByRole("link", { name: "Listen" });
    const next = new RegExp(`Next opening: ${day + 1} Dec · midnight`);
    expect(screen.getByText(next)).toBeTruthy();
    expect(screen.queryByText(/earlier.*any order.*no daily limit/i)).toBeNull();
    putBack();
    expect(screen.getByText(next)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Help" }));
    expect(screen.getByText(/earlier.*any order.*no daily limit/i)).toBeTruthy();
    expect(
      screen.getByText(/supplied discoveries.*catch-up and revisiting after December 24/i),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Back to the box" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.queryByRole("radio")).toBeNull();
    expect(screen.queryByRole("checkbox")).toBeNull();
  },
);

test("empty today's content still explains the next scheduled opening", async () => {
  start(createEdition({ emptyDays: [10, 11] }), "#day/2026-12-10");
  await screen.findByText("This discovery isn't available right now.");
  expect(screen.getByText(/Next opening: 11 Dec · midnight/)).toBeTruthy();
});

test.each([
  [2026, 11, 30, /First opening: 1 Dec · midnight/],
  [2026, 12, 24, /24 Dec 2026 · Last opening/],
  [2026, 12, 25, /All opening dates have passed/],
  [2027, 1, 1, /All opening dates have passed/],
  [2027, 12, 10, /All opening dates have passed/],
])("schedule wording at %s-%s-%s", async (year, month, day, message) => {
  start(createEdition({ emptyDays: [2] }), "", createLocalClock({ year, month, day }));
  await screen.findByRole("heading", { name: "Synthetic Music Calendar" });
  expect(screen.getByText(message)).toBeTruthy();
  expect(screen.queryByText(/Next opening/)).toBeNull();
  expect(screen.queryByText(/all.*doors.*opened/i)).toBeNull();
  if (month === 11) {
    expect(screen.getAllByRole("button", { name: /Locked/ })).toHaveLength(24);
    return;
  }
  expect(screen.getByRole("button", { name: /Unavailable.*December 2, 2026/ })).toBeTruthy();
  for (const date of ["24", "03", "01"]) {
    await select(date);
    await openHeld();
    await screen.findByRole("heading", { name: `Synthetic Selection ${date}` });
    expect(screen.getByText(message)).toBeTruthy();
    putBack();
  }
  await select("24");
  await openHeld();
  expect(screen.getByRole("link", { name: "Listen" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Unwrap gift" })).toBeNull();
});

test.each(["#day/2026-12-11", "#day/2026-12-12"])(
  "guards future direct route %s without disclosing content presence",
  async (fragment) => {
    start(createEdition({ emptyDays: [12] }), fragment);
    await screen.findByText(/Opens December \d+, 2026 at midnight\./);
    const day = fragment.slice(-2);
    expect(
      document
        .querySelector(`[data-record-slot="2026-12-${day}"]`)
        ?.getAttribute("data-availability"),
    ).toBe("locked");
    expectNoSpoilers();
    expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
  },
);

test.each([
  "#wrong",
  "#day/2026-12-25",
  "#day/2027-12-01",
  "#day/2026-12-1",
  "#day/2026-12-01/extra",
  "#day/%32%30%32%36-12-01",
])("invalid route %s offers return only", async (fragment) => {
  start(createEdition(), fragment);
  await screen.findByText("This discovery isn't available right now.");
  expect(screen.getByRole("link", { name: "Back to calendar" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
  expectNoSpoilers();
});

test("known empty door offers document retry at the same date", async () => {
  const { reload } = start(createEdition({ emptyDays: [10] }), "#day/2026-12-10");
  await screen.findByText("This discovery isn't available right now.");
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(reload).toHaveBeenCalledOnce();
  expect(window.location.hash).toBe("#day/2026-12-10");
  expect(screen.getByRole("link", { name: "Back to calendar" })).toBeTruthy();
  expectNoSpoilers();
});

test.each([
  [1, "Song"],
  [2, "Album"],
  [3, "Live performance"],
  [4, "Synthetic session"],
])("renders the complete type for day %s", async (day, label) => {
  start(createEdition(), `#day/2026-12-0${day}`);
  await select(String(day));
  await openHeld();
  await screen.findByText(label);
});

test("renders long text literally without concealed paragraphs", async () => {
  const source = createEdition({ longDays: [10] });
  start(source, "#day/2026-12-10");
  await select("10");
  await openHeld();
  const heading = await screen.findByRole("heading", {
    level: 1,
    name: source.doors[9].discovery?.title,
  });
  expect(heading.textContent).toBe(source.doors[9].discovery?.title);
  swipeRight();
  expect(document.querySelector('[data-readable="note"]')?.textContent).toBe(
    source.doors[9].discovery?.note,
  );
  expect(document.querySelector('[data-readable="note"] strong')).toBeNull();
});

test("scene return preserves native position; rotated and cold routes locate the selected door", async () => {
  const { navigation } = start();
  await screen.findByRole("heading", { name: "Synthetic Music Calendar" });
  vi.spyOn(window, "scrollY", "get").mockReturnValue(420);
  await select("10");
  putBack();
  expect(window.scrollY).toBe(420);
  expect(window.scrollTo).not.toHaveBeenCalledWith(0, 420);
  await select("10");
  vi.spyOn(window, "innerWidth", "get").mockReturnValue(667);
  fireEvent(window, new Event("resize"));
  putBack();
  expect(window.scrollY).toBe(420);
  expect(document.querySelector(".record-scene__held")).toBeNull();
  expect(document.querySelector('[data-record-slot="2026-12-10"]')?.getAttribute("data-gap")).toBe(
    "false",
  );
  expect(screen.getByRole("button", { name: /December 10, 2026/ })).toBeTruthy();
  act(() => navigation.toDay("2026-12-10"));
  cleanup();
  scrollIntoView.mockClear();
  start(createEdition(), "#day/2026-12-10");
  fireEvent.click(await screen.findByRole("link", { name: "Back to calendar" }));
  expect(scrollIntoView).toHaveBeenCalled();
});

test("browser back and forward guard the date and restore the calendar", async () => {
  const { clock, navigation } = start();
  await screen.findByRole("heading", { name: "Synthetic Music Calendar" });
  act(() => navigation.toDay("2026-12-10"));
  act(() => {
    window.history.back();
  });
  await waitFor(() => expect(window.location.hash).toBe(""));
  await screen.findByRole("heading", { name: "Synthetic Music Calendar" });
  clock.setLocal({ year: 2026, month: 11, day: 30 });
  act(() => {
    window.history.forward();
  });
  await waitFor(() =>
    expect(screen.getByText(/Opens December 10, 2026 at midnight\./)).toBeTruthy(),
  );
  expect(
    document.querySelector('[data-record-slot="2026-12-10"]')?.getAttribute("data-availability"),
  ).toBe("locked");
  expectNoSpoilers();
});
