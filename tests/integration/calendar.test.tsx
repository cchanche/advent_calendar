import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { CalendarApp } from "../../src/app/CalendarApp";
import { createEditionLoader } from "../../src/browser/edition-loader";
import { createNavigation } from "../../src/browser/navigation";
import { createJsonResponse, createLocalClock } from "../fixtures/browser";
import { createEdition, type FixtureEdition } from "../fixtures/editions";

const scrollIntoView = vi.fn();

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

function start(source: FixtureEdition = createEdition(), fragment = "") {
  window.history.replaceState(null, "", `/${fragment}`);
  const clock = createLocalClock();
  const loader = createEditionLoader({ fetch: async () => createJsonResponse(source) });
  const reload = vi.fn();
  const navigation = createNavigation({ reload });
  render(<CalendarApp loader={loader} now={clock.now} navigation={navigation} />);
  return { clock, reload, navigation };
}

async function select(day: string) {
  fireEvent.click(
    await screen.findByRole("link", { name: new RegExp(`December ${Number(day)}, 2026`) }),
  );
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
  expect(screen.getAllByRole("link")).toHaveLength(24);
  expect(screen.getByRole("link", { name: "December 10, 2026 · Available today" })).toBeTruthy();
  expect(screen.getByRole("link", { name: "December 11, 2026 · Locked" })).toBeTruthy();
  expectNoSpoilers();
  await select("10");
  expectNoSpoilers();
  fireEvent.click(screen.getByRole("button", { name: "Reveal discovery" }));
  await screen.findByRole("heading", { name: "Synthetic Selection 10" });
  expect(screen.getByText("Synthetic Creator 10")).toBeTruthy();
  expect(screen.getByText("Album")).toBeTruthy();
  expect(screen.getByRole("heading", { name: "Trivia" })).toBeTruthy();
  expect(screen.getByText("Synthetic trivia 10 B.")).toBeTruthy();
  expect(screen.getByRole("heading", { name: "A note for you" })).toBeTruthy();
  const listen = screen.getByRole("link", { name: "Listen" });
  expect(listen.getAttribute("href")).toBe("https://example.com/listen/10");
  expect(listen.getAttribute("target")).toBe("_blank");
  expect(listen.getAttribute("rel")).toBe("noopener noreferrer");
  fireEvent.click(listen);
  expect(screen.getByRole("heading", { name: "Synthetic Selection 10" })).toBeTruthy();
  fireEvent.click(screen.getByRole("link", { name: "Back to calendar" }));
  expect(screen.getByRole("link", { name: "December 10, 2026 · Opened" })).toBeTruthy();
  for (const day of ["03", "08", "01", "10"]) {
    await select(day);
    const reveal = screen.queryByRole("button", { name: "Reveal discovery" });
    if (day === "10") expect(reveal).toBeNull();
    if (reveal) fireEvent.click(reveal);
    await screen.findByRole("heading", { name: `Synthetic Selection ${day}` });
    fireEvent.click(screen.getByRole("link", { name: "Back to calendar" }));
  }
  clock.setLocal({ year: 2026, month: 11, day: 30 });
  await select("10");
  expect(screen.getByRole("heading", { name: "Synthetic Selection 10" })).toBeTruthy();
  fireEvent.click(screen.getByRole("link", { name: "Back to calendar" }));
  await select("09");
  expect(screen.getByText(/Locked/)).toBeTruthy();
  expectNoSpoilers();
});

test.each(["#day/2026-12-11", "#day/2026-12-12"])(
  "guards future direct route %s without disclosing content presence",
  async (fragment) => {
    start(createEdition({ emptyDays: [12] }), fragment);
    await screen.findByText(/Locked/);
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
  fireEvent.click(await screen.findByRole("button", { name: "Reveal discovery" }));
  await screen.findByText(label);
});

test("renders long text literally without concealed paragraphs", async () => {
  const source = createEdition({ longDays: [10] });
  start(source, "#day/2026-12-10");
  fireEvent.click(await screen.findByRole("button", { name: "Reveal discovery" }));
  const heading = await screen.findByRole("heading", {
    level: 1,
    name: source.doors[9].discovery?.title,
  });
  expect(heading.textContent).toBe(source.doors[9].discovery?.title);
  expect(document.querySelector('[data-readable="note"]')?.textContent).toBe(
    source.doors[9].discovery?.note,
  );
  expect(document.querySelector('[data-readable="note"] strong')).toBeNull();
});

test("return restores calendar offset; rotated layout and cold detail return locate the door", async () => {
  start();
  await screen.findByRole("heading", { name: "Synthetic Music Calendar" });
  vi.spyOn(window, "scrollY", "get").mockReturnValue(420);
  await select("10");
  fireEvent.click(screen.getByRole("link", { name: "Back to calendar" }));
  expect(window.scrollTo).toHaveBeenLastCalledWith(0, 420);
  await select("10");
  vi.spyOn(window, "innerWidth", "get").mockReturnValue(667);
  fireEvent.click(screen.getByRole("link", { name: "Back to calendar" }));
  expect(scrollIntoView).toHaveBeenCalled();
  cleanup();
  scrollIntoView.mockClear();
  start(createEdition(), "#day/2026-12-10");
  fireEvent.click(await screen.findByRole("link", { name: "Back to calendar" }));
  expect(scrollIntoView).toHaveBeenCalled();
});

test("browser back and forward guard the date and restore the calendar", async () => {
  const { clock } = start();
  await select("10");
  act(() => {
    window.history.back();
  });
  await screen.findByRole("heading", { name: "Synthetic Music Calendar" });
  clock.setLocal({ year: 2026, month: 11, day: 30 });
  act(() => {
    window.history.forward();
  });
  await waitFor(() => expect(screen.getByText(/Locked/)).toBeTruthy());
  expectNoSpoilers();
});
