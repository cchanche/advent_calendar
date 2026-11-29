import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { CalendarApp } from "../../src/app/CalendarApp";
import { createEditionLoader } from "../../src/browser/edition-loader";
import { dateLabel } from "../../src/domain/calendar";
import { createJsonResponse, createLocalClock, createStorageDouble } from "../fixtures/browser";
import { createRecordOpeningFixture } from "../fixtures/record-opening";

class SyntheticPointerEvent extends MouseEvent {
  readonly pointerId: number;
  readonly pointerType: string;
  readonly isPrimary: boolean;

  constructor(type: string, init: PointerEventInit = {}) {
    super(type, init);
    this.pointerId = init.pointerId ?? 1;
    this.pointerType = init.pointerType ?? "touch";
    this.isPrimary = init.isPrimary ?? true;
  }
}

beforeEach(() => {
  window.history.replaceState(null, "", "/#calendar");
  vi.stubGlobal("PointerEvent", SyntheticPointerEvent);
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function required<T extends Element = HTMLElement>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error("Missing synthetic reading element");
  return element;
}

function panel(side: "left" | "right") {
  return required(`[data-record-panel="${side}"]`);
}

async function tap(name: string) {
  await act(async () => {
    const target = screen.getByRole("button", { name });
    const point = {
      pointerId: 2,
      pointerType: "touch",
      isPrimary: true,
      clientX: 180,
      clientY: 280,
    };
    // A fresh contact is required after a swipe; a bare click can be its
    // compatibility click and must not accidentally put the record back.
    fireEvent.pointerDown(target, point);
    fireEvent.pointerUp(target, point);
    fireEvent.click(target, { detail: 1, clientX: 180, clientY: 280 });
  });
}

async function swipeTo(side: "left" | "right") {
  const target = panel(side === "right" ? "left" : "right");
  const point = (clientX: number) => ({
    pointerId: 1,
    pointerType: "touch",
    isPrimary: true,
    clientX,
    clientY: 300,
  });
  await act(async () => {
    fireEvent.pointerDown(target, point(side === "right" ? 260 : 110));
    fireEvent.pointerMove(target, point(side === "right" ? 110 : 260));
    fireEvent.pointerUp(target, point(side === "right" ? 110 : 260));
  });
  expect(panel(side).dataset.active).toBe("true");
}

async function start(day: number) {
  const fixture = createRecordOpeningFixture();
  const entry = fixture.edition.doors[day - 1];
  if (!entry.discovery) throw new Error("Missing synthetic reading discovery");
  const discovery = entry.discovery;
  const clock = createLocalClock({ year: 2026, month: 12, day: 16 });
  const storage = createStorageDouble();
  const onOpened = vi.fn();
  const onUnwrapped = vi.fn();
  const onListen = vi.fn<() => void>();
  const artworkUrl = vi.fn((file: string) => `/synthetic-artwork/${file}`);
  // The edition loader has its own local response; all other programmatic
  // network/media entry points are observable without contacting a service.
  const fetch = vi.fn(() => Promise.reject(new Error("Unexpected synthetic request")));
  vi.stubGlobal("fetch", fetch);
  const xhr = vi.spyOn(XMLHttpRequest.prototype, "open");
  const open = vi.spyOn(window, "open").mockReturnValue(null);
  const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
  const view = render(
    <CalendarApp
      loader={createEditionLoader({ fetch: async () => createJsonResponse(fixture.edition) })}
      now={clock.now}
      artworkUrl={artworkUrl}
      getProgressStorage={() => storage.storage}
      onOpened={onOpened}
      onUnwrapped={onUnwrapped}
      onListen={onListen}
      reducedMotion
    />,
  );
  await screen.findByRole("button", { name: `Pick up record — ${dateLabel(entry.date)}` });
  function noServiceContact() {
    expect(fetch).not.toHaveBeenCalled();
    expect(xhr).not.toHaveBeenCalled();
    expect(open).not.toHaveBeenCalled();
    expect(play).not.toHaveBeenCalled();
    expect(document.querySelector("audio, video, iframe")).toBeNull();
    const service = new URL(discovery.listeningUrl).origin;
    for (const resource of document.querySelectorAll("[src], link[href]")) {
      const url = resource.getAttribute("src") ?? resource.getAttribute("href");
      expect(new URL(url ?? "", window.location.href).origin).not.toBe(service);
    }
  }
  return {
    ...view,
    date: entry.date,
    discovery,
    artworkUrl,
    onListen,
    onOpened,
    onUnwrapped,
    storage,
    noServiceContact,
    pickup: () => tap(`Pick up record — ${dateLabel(entry.date)}`),
  };
}

function completeContent(discovery: Awaited<ReturnType<typeof start>>["discovery"], label: string) {
  expect(panel("left").querySelector('[data-readable="title"]')?.textContent).toBe(discovery.title);
  expect(panel("left").querySelector('[data-readable="creator"]')?.textContent).toBe(
    discovery.creator,
  );
  expect(panel("left").querySelector('[data-readable="type"]')?.textContent).toBe(label);
  expect(
    Array.from(
      panel("right").querySelectorAll('[data-readable="trivia"]'),
      (item) => item.textContent,
    ),
  ).toEqual(discovery.trivia ?? []);
  expect(panel("right").querySelector('[data-readable="note"]')?.textContent).toBe(discovery.note);
  expect(within(panel("right")).queryByRole("heading", { name: "Trivia" }) !== null).toBe(
    Boolean(discovery.trivia?.length),
  );
  expect(within(panel("right")).queryByRole("heading", { name: "A note for you" }) !== null).toBe(
    Boolean(discovery.note),
  );
  expect(panel("right").querySelector("strong")).toBeNull();
}

// Unlike the inherited standalone projection matrix, every case crosses the
// application's real U/O boundaries and both swipe directions before returning.
test.each([
  [5, "note-only", "Song"],
  [6, "trivia-only", "Album"],
  [7, "long paragraphs", "Song"],
  [8, "unbroken text", "SyntheticUnbrokenTypeLabel".repeat(8)],
  [9, "song", "Song"],
  [10, "album", "Album"],
  [11, "live performance", "Live performance"],
  [12, "custom type", "Synthetic session"],
] as const)("full reading journey: day %s (%s)", async (day, _name, label) => {
  const scene = await start(day);
  scene.noServiceContact();
  await scene.pickup();
  expect(scene.artworkUrl).not.toHaveBeenCalled();
  await tap("Unwrap gift");
  expect(scene.onUnwrapped).toHaveBeenCalledOnce();
  expect(scene.onOpened).not.toHaveBeenCalled();
  await tap("Open sleeve");
  expect(scene.onOpened).toHaveBeenCalledOnce();
  expect(panel("left").dataset.active).toBe("true");
  completeContent(scene.discovery, label);
  await swipeTo("right");
  completeContent(scene.discovery, label);
  expect(screen.getByRole("link", { name: "Listen" })).toBeTruthy();
  await swipeTo("left");
  await tap("Put back");
  expect(document.querySelector("[data-record-panel]")).toBeNull();
  expect(scene.onListen).not.toHaveBeenCalled();
  scene.noServiceContact();
  expect(scene.storage.calls.writes).toHaveLength(2);
});

test.each([
  [13, "absent"],
  [14, "delayed"],
  [15, "failed"],
  [16, "non-square"],
] as const)("artwork %s (%s) never gates reading or return", async (day, outcome) => {
  const scene = await start(day);
  await scene.pickup();
  expect(scene.artworkUrl).not.toHaveBeenCalled();
  await tap("Unwrap gift");
  const cover = required(".record-scene__held .record-cover");
  expect(cover.querySelector(".record-cover__print")).toBeTruthy();
  const image = cover.querySelector("img");
  if (outcome === "absent") {
    expect(image).toBeNull();
    expect(scene.artworkUrl).not.toHaveBeenCalled();
  } else {
    if (!image || !scene.discovery.artwork) throw new Error("Missing synthetic artwork");
    expect(image.getAttribute("loading")).toBe("lazy");
    expect(image.getAttribute("width")).toBe(String(scene.discovery.artwork.width));
    expect(image.getAttribute("height")).toBe(String(scene.discovery.artwork.height));
    if (outcome === "failed") fireEvent.error(image);
  }
  expect(scene.onUnwrapped).toHaveBeenCalledOnce();
  await tap("Open sleeve");
  expect(scene.onOpened).toHaveBeenCalledOnce();
  const left = panel("left");
  const right = panel("right");
  await swipeTo("right");
  if (image && outcome !== "failed") {
    // Neither successful late decode nor an image failure may replace reading.
    fireEvent.load(image);
    expect(panel("right")).toBe(right);
    fireEvent.error(image);
  }
  expect(panel("left")).toBe(left);
  expect(panel("right")).toBe(right);
  expect(right.dataset.active).toBe("true");
  expect(cover.querySelector("img")).toBeNull();
  expect(screen.getByRole("link", { name: "Listen" })).toBeTruthy();
  await tap("Put back");
  if (image) {
    fireEvent.load(image);
    fireEvent.error(image);
  }
  expect(document.querySelector(".record-scene__held")).toBeNull();
  expect(scene.onOpened).toHaveBeenCalledOnce();
  expect(scene.onUnwrapped).toHaveBeenCalledOnce();
  expect(scene.onListen).not.toHaveBeenCalled();
  scene.noServiceContact();
});

test.each(["left", "right"] as const)(
  "explicit Listen failure and retry on %s preserve reading and outside return",
  async (side) => {
    const scene = await start(7);
    await scene.pickup();
    await tap("Unwrap gift");
    await tap("Open sleeve");
    if (side === "right") await swipeTo("right");
    const current = panel(side);
    nativeScrollMetrics(current, side === "left" ? 1100 : 2400, 260);
    current.scrollTop = 173;
    fireEvent.scroll(current);
    expect(scene.onListen).not.toHaveBeenCalled();
    scene.noServiceContact();
    const link = screen.getByRole("link", { name: "Listen" });
    expect(link.getAttribute("href")).toBe(scene.discovery.listeningUrl);
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")?.split(" ")).toEqual(
      expect.arrayContaining(["noopener", "noreferrer"]),
    );
    scene.onListen.mockImplementationOnce(() => {
      throw new Error("Synthetic observable listening failure");
    });
    let failedDefaultPrevented = false;
    const failedClick = (event: MouseEvent) => {
      failedDefaultPrevented = event.defaultPrevented;
    };
    document.addEventListener("click", failedClick, { once: true });
    fireEvent.click(link);
    expect(failedDefaultPrevented).toBe(true);
    expect(screen.getByRole("status").textContent).toMatch(/listening link could not open/);
    expect(scene.onListen).toHaveBeenCalledOnce();
    expect(panel(side)).toBe(current);
    expect(current.dataset.active).toBe("true");
    expect(current.scrollTop).toBe(173);
    let successDefaultPrevented = true;
    document.addEventListener(
      "click",
      (event) => {
        successDefaultPrevented = event.defaultPrevented;
        // Observe the app's ordinary external-link default, then suppress only the
        // test environment's unsupported navigation. No real service is contacted.
        event.preventDefault();
      },
      { once: true },
    );
    fireEvent.click(link);
    expect(successDefaultPrevented).toBe(false);
    expect(scene.onListen).toHaveBeenCalledTimes(2);
    expect(screen.queryByText(/listening link could not open/)).toBeNull();
    expect(panel(side)).toBe(current);
    expect(current.dataset.active).toBe("true");
    expect(current.scrollTop).toBe(173);
    completeContent(scene.discovery, "Song");
    await tap("Put back");
    expect(document.querySelector(".record-scene__held")).toBeNull();
    expect(scene.onOpened).toHaveBeenCalledOnce();
    expect(scene.onListen).toHaveBeenCalledTimes(2);
    scene.noServiceContact();
  },
);

function nativeScrollMetrics(element: HTMLElement, contentHeight: number, viewportHeight: number) {
  // jsdom does not load the app stylesheet. Supply the real scroll-container
  // capability alongside its injected dimensions, so readiness sees overflow
  // that is reachable rather than an overflowing non-scrollable face.
  element.style.overflowY = "auto";
  let height = viewportHeight;
  let offset = 0;
  const clamp = (value: number) =>
    Math.min(Math.max(0, value), Math.max(0, contentHeight - height));
  Object.defineProperties(element, {
    scrollHeight: { configurable: true, get: () => contentHeight },
    clientHeight: { configurable: true, get: () => height },
    scrollTop: {
      configurable: true,
      get: () => offset,
      set: (value: number) => {
        offset = clamp(value);
      },
    },
  });
  return {
    resize(nextHeight: number) {
      height = nextHeight;
      // jsdom has no layout. Model the browser's native overflow clamp explicitly;
      // the assertion below checks app continuity, not whether Safari clamps.
      offset = clamp(offset);
    },
  };
}

test("nonzero per-panel offsets preserve continuity after modeled native clamp, then reset on fresh open", async () => {
  const scene = await start(7);
  await scene.pickup();
  await tap("Unwrap gift");
  await tap("Open sleeve");
  const left = panel("left");
  const right = panel("right");
  const leftMetrics = nativeScrollMetrics(left, 1100, 260);
  const rightMetrics = nativeScrollMetrics(right, 2400, 260);
  left.scrollTop = 780;
  fireEvent.scroll(left);
  await swipeTo("right");
  right.scrollTop = 1930;
  fireEvent.scroll(right);
  await swipeTo("left");
  expect(panel("left")).toBe(left);
  expect(left.scrollTop).toBe(780);
  expect(right.scrollTop).toBe(1930);
  leftMetrics.resize(400);
  rightMetrics.resize(600);
  fireEvent.resize(window);
  await swipeTo("right");
  await swipeTo("left");
  expect(left.scrollTop).toBe(700);
  expect(right.scrollTop).toBe(1800);
  expect(panel("right")).toBe(right);
  await tap("Put back");
  await scene.pickup();
  await tap("Open sleeve");
  expect(panel("left")).not.toBe(left);
  expect(panel("right")).not.toBe(right);
  expect(panel("left").dataset.active).toBe("true");
  expect(panel("left").scrollTop).toBe(0);
  expect(panel("right").scrollTop).toBe(0);
  expect(scene.onOpened).toHaveBeenCalledOnce();
  expect(scene.onUnwrapped).toHaveBeenCalledOnce();
  expect(scene.onListen).not.toHaveBeenCalled();
  scene.noServiceContact();
});
