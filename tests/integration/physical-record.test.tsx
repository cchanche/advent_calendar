import { StrictMode } from "react";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { validateEdition } from "../../src/domain/edition";
import { RecordJacket } from "../../src/components/RecordJacket";
import { RecordScene } from "../../src/components/RecordScene";
import { RecordInsidePanel } from "../../src/components/RecordInside";
import { CalendarApp, type CalendarAppProps } from "../../src/app/CalendarApp";
import type { PresentationCandidate } from "../../src/app/record-handling";
import { createEditionLoader } from "../../src/browser/edition-loader";
import { createNavigation } from "../../src/browser/navigation";
import {
  createDeferred,
  createJsonResponse,
  createLocalClock,
  createStorageDouble,
} from "../fixtures/browser";
import { createEdition } from "../fixtures/editions";
import { createRecordOpeningFixture, createRecordProgress } from "../fixtures/record-opening";
import { createRecordOpeningBrowser } from "../fixtures/record-opening-browser";

// Contract references below are sections of contracts/record-interaction.md.
// Geometry here models a fixed-footprint collection, not painted Safari acceptance.
let pageY = 0;
let holderShift = 0;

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

function rect(x: number, y: number, width: number, height: number): DOMRect {
  return {
    x,
    y,
    width,
    height,
    top: y,
    right: x + width,
    bottom: y + height,
    left: x,
    toJSON: () => ({}),
  };
}

function contact(target: Element, pointerId = 1) {
  fireEvent.pointerDown(target, {
    pointerId,
    pointerType: "touch",
    isPrimary: true,
    button: 0,
    clientX: 180,
    clientY: 280,
  });
  fireEvent.pointerUp(target, {
    pointerId,
    pointerType: "touch",
    isPrimary: true,
    button: 0,
    clientX: 180,
    clientY: 280,
  });
  // A mobile contact includes its compatibility click: it cannot activate the
  // next semantic destination after pointerup has transferred object ownership.
  fireEvent.click(target, { detail: 1, clientX: 180, clientY: 280 });
}

function swipe(target: Element, direction: "left" | "right") {
  const from = direction === "left" ? 260 : 110;
  const to = direction === "left" ? 110 : 260;
  const point = (clientX: number) => ({
    pointerId: 2,
    pointerType: "touch",
    isPrimary: true,
    clientX,
    clientY: 300,
  });
  fireEvent.pointerDown(target, point(from));
  fireEvent.pointerMove(target, point(to));
  fireEvent.pointerUp(target, point(to));
}

function slot(date: string): HTMLElement {
  const element = document.querySelector<HTMLElement>(`[data-record-slot="${date}"]`);
  if (!element) throw new Error("Missing synthetic dated holder");
  return element;
}

function panel(side: "left" | "right"): HTMLElement {
  const element = document.querySelector<HTMLElement>(`[data-record-panel="${side}"]`);
  if (!element) throw new Error("Missing synthetic inside panel");
  return element;
}

function assertCompletePanels(discovery: {
  title: string;
  creator: string;
  trivia?: readonly string[];
  note?: string;
}) {
  expect(within(panel("left")).getByRole("heading", { name: discovery.title })).toBeTruthy();
  expect(panel("left").querySelector('[data-readable="creator"]')?.textContent).toBe(
    discovery.creator,
  );
  expect(
    Array.from(panel("right").querySelectorAll('[data-readable="trivia"]'), (p) => p.textContent),
  ).toEqual(discovery.trivia ?? []);
  expect(panel("right").querySelector('[data-readable="note"]')?.textContent).toBe(discovery.note);
}

beforeEach(() => {
  pageY = 0;
  holderShift = 0;
  vi.stubGlobal("PointerEvent", SyntheticPointerEvent);
  vi.stubGlobal(
    "DOMMatrix",
    class SyntheticMatrix {
      // This reduced-motion fixture models a settled, frontal reading plane.
      // Readiness composes its transforms and requires a full-size identity basis.
      m11 = 1;
      m12 = 0;
      m13 = 0;
      m21 = 0;
      m22 = 1;
      m23 = 0;
      m33 = 1;
      m41 = 0;
      m42 = 0;
      m43 = 0;
      multiply(other: SyntheticMatrix) {
        this.m11 *= other.m11;
        this.m22 *= other.m22;
        this.m33 *= other.m33;
        return this;
      }
      toString() {
        return "matrix(1, 0, 0, 1, 0, 0)";
      }
    },
  );
  window.history.replaceState(null, "", "/#calendar");
  vi.spyOn(window, "scrollY", "get").mockImplementation(() => pageY);
  vi.spyOn(window, "pageYOffset", "get").mockImplementation(() => pageY);
  vi.spyOn(window, "innerWidth", "get").mockReturnValue(375);
  vi.spyOn(window, "innerHeight", "get").mockReturnValue(667);
  vi.spyOn(window, "scrollTo").mockImplementation((value: number | ScrollToOptions, y?: number) => {
    pageY = typeof value === "number" ? (y ?? 0) : (value?.top ?? pageY);
  });
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const date = this.closest<HTMLElement>("[data-record-slot]")?.dataset.recordSlot;
    if (date) return rect(35, Number(date.slice(-2)) * 96 + holderShift - pageY, 305, 96);
    return rect(35, 170, 305, 305);
  });
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(305);
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(305);
  // Borderless reading ancestors expose the same aperture as their bounds.
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(305);
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(305);
  vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockImplementation(function (
    this: HTMLElement,
  ) {
    return this === document.documentElement ? 3000 : 305;
  });
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test("§2: wrapping blocks the artwork resolver even when an artwork input is present", () => {
  const artworkUrl = vi.fn(() => "/synthetic-cover.svg");
  render(
    <RecordJacket
      editionId="synthetic-record-opening-2026"
      date="2026-12-14"
      wrapped
      artwork={{ file: "synthetic-cover.svg", width: 900, height: 600 }}
      artworkAuthorized
      artworkUrl={artworkUrl}
    />,
  );
  expect(artworkUrl).not.toHaveBeenCalled();
  expect(document.querySelector("img, [data-readable], audio, video, iframe")).toBeNull();
  expect(screen.queryByRole("link", { name: "Listen on YouTube" })).toBeNull();
});

function setup() {
  const fixture = createRecordOpeningFixture();
  const validated = validateEdition(fixture.edition);
  if (!validated.ok) throw new Error("Invalid synthetic edition");
  const { edition } = validated;
  const browser = createRecordOpeningBrowser();
  const onMilestone = vi.fn();
  const artworkUrl = vi.fn(() => "/synthetic-cover.svg");
  const push = vi.spyOn(window.history, "pushState");
  const replace = vi.spyOn(window.history, "replaceState");
  const rendered = render(
    <StrictMode>
      <RecordScene
        edition={edition}
        today="2026-12-16"
        progress={createRecordProgress({ editionId: edition.id })}
        artworkUrl={artworkUrl}
        onMilestone={onMilestone}
        reducedMotion
      />
    </StrictMode>,
  );
  return { ...rendered, ...fixture, edition, browser, onMilestone, artworkUrl, push, replace };
}

function object() {
  const element = document.querySelector<HTMLElement>("[data-record-object]");
  if (!element) throw new Error("Missing held object");
  return element;
}

function pose() {
  return document.querySelector("[data-pose]")?.getAttribute("data-pose");
}

async function returnRecord() {
  await act(async () => {
    contact(screen.getByRole("button", { name: "Put back" }), 30);
  });
  expect(pose()).toBe("collection");
}

test("§§1–3: native browsing lifts only one fixed slot without pickup, progress or history", async () => {
  const { dates, onMilestone, artworkUrl, push, replace } = setup();
  const before = slot(dates.wrapped);
  const after = slot(dates.unwrapped);
  const spacing = after.getBoundingClientRect().top - before.getBoundingClientRect().top;
  expect(document.querySelectorAll('[data-inspected="true"]')).toHaveLength(1);
  const initial = document.querySelector('[data-inspected="true"]');
  act(() => {
    pageY = 600;
    fireEvent.scroll(window);
  });
  await act(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())));
  expect(document.querySelectorAll('[data-inspected="true"]')).toHaveLength(1);
  expect(document.querySelector('[data-inspected="true"]')).not.toBe(initial);
  expect(after.getBoundingClientRect().top - before.getBoundingClientRect().top).toBe(spacing);
  expect(pose()).toBe("collection");
  expect(document.querySelector('[data-gap="true"]')).toBeNull();
  expect(document.querySelector("img, [data-readable], audio, video, iframe")).toBeNull();
  expect(artworkUrl).not.toHaveBeenCalled();
  expect(onMilestone).not.toHaveBeenCalled();
  expect(push).not.toHaveBeenCalled();
  expect(replace).not.toHaveBeenCalled();
  expect(window.location.hash).toBe("#calendar");
});

test("§§1, 4–5: separate contacts and indefinite held pauses earn exactly U then O in StrictMode", async () => {
  const { edition, dates, onMilestone, artworkUrl } = setup();
  const date = dates.artworkPending;
  const discovery = edition.doors[13].discovery;
  if (!discovery) throw new Error("Missing synthetic discovery");
  const collection = screen.getByRole("list", { name: "December records" });
  await act(async () => contact(within(slot(date)).getByRole("button")));
  expect(pose()).toBe("held-wrapped");
  expect(slot(date).dataset.gap).toBe("true");
  expect(slot(date).querySelector(".record-jacket")).toBeNull();
  expect(document.querySelectorAll(".record-scene__held .record-jacket")).toHaveLength(1);
  expect(artworkUrl).not.toHaveBeenCalled();
  expect(document.querySelector("img, [data-readable], audio, video, iframe")).toBeNull();
  expect(onMilestone).not.toHaveBeenCalled();
  vi.useFakeTimers();
  await act(async () => {
    vi.advanceTimersByTime(10_000);
  });
  expect(pose()).toBe("held-wrapped");
  await act(async () => contact(object()));
  expect(pose()).toBe("held-closed");
  const heldJacket = document.querySelector(".record-scene__held .record-jacket");
  expect(heldJacket).toBeTruthy();
  expect(onMilestone).toHaveBeenCalledExactlyOnceWith({
    editionId: edition.id,
    date,
    operation: "unwrap",
  });
  expect(screen.getByText("0 of 24 opened")).toBeTruthy();
  expect(document.querySelector("[data-readable]")).toBeNull();
  expect(screen.queryByRole("link", { name: "Listen on YouTube" })).toBeNull();
  await act(async () => {
    vi.advanceTimersByTime(10_000);
  });
  expect(pose()).toBe("held-closed");
  expect(onMilestone).toHaveBeenCalledOnce();
  await act(async () => contact(object()));
  expect(pose()).toBe("inside");
  expect(document.querySelector(".record-scene__held .record-jacket")).toBe(heldJacket);
  expect(panel("left").dataset.active).toBe("true");
  expect(panel("right").dataset.active).toBe("false");
  assertCompletePanels(discovery);
  expect(onMilestone.mock.calls.map(([event]) => event.operation)).toEqual(["unwrap", "open"]);
  expect(screen.getByText("1 of 24 opened")).toBeTruthy();
  expect(screen.getByRole("link", { name: "Listen on YouTube" }).getAttribute("href")).toBe(
    discovery.sources.youtube,
  );
  await act(async () => {
    vi.advanceTimersByTime(10_000);
  });
  expect(panel("left").dataset.active).toBe("true");
  swipe(panel("left"), "left");
  expect(panel("right").dataset.active).toBe("true");
  expect(screen.getByRole("link", { name: "Listen on YouTube" })).toBeTruthy();
  swipe(panel("right"), "right");
  expect(panel("left").dataset.active).toBe("true");
  swipe(panel("left"), "left");
  await returnRecord();
  expect(pose()).toBe("collection");
  expect(slot(date).dataset.gap).toBe("false");
  expect(slot(date).querySelector('.record-jacket[data-wrapped="false"]')).toBeTruthy();
  expect(screen.getByRole("list", { name: "December records" })).toBe(collection);
  await act(async () => contact(within(slot(date)).getByRole("button")));
  expect(pose()).toBe("held-closed");
  await act(async () => contact(object()));
  expect(panel("left").dataset.active).toBe("true");
  expect(panel("left").scrollTop).toBe(0);
  expect(panel("right").scrollTop).toBe(0);
  expect(onMilestone).toHaveBeenCalledTimes(2);
  expect(
    screen.queryByRole("button", {
      name: /View (left|right)|See both|Close sleeve|See cover now|Read .* now/,
    }),
  ).toBeNull();
});

test("§§3, 7: return uses the current same-date holder after layout and scroll changes", async () => {
  const { dates, onMilestone } = setup();
  const date = dates.wrapped;
  await act(async () => contact(within(slot(date)).getByRole("button")));
  const neighbor = slot(dates.unwrapped);
  const spacing = neighbor.getBoundingClientRect().top - slot(date).getBoundingClientRect().top;
  act(() => {
    holderShift = 850;
    pageY = 700;
    fireEvent.resize(window);
  });
  await returnRecord();
  expect(pose()).toBe("collection");
  expect(slot(date).querySelector('.record-jacket[data-wrapped="true"]')).toBeTruthy();
  expect(document.querySelectorAll(".record-jacket")).toHaveLength(24);
  expect(neighbor.getBoundingClientRect().top - slot(date).getBoundingClientRect().top).toBe(
    spacing,
  );
  expect(pageY).not.toBe(0);
  expect(onMilestone).not.toHaveBeenCalled();
});

test.each(["drag", "scroll", "cancel", "pinch"] as const)(
  "§1: a %s contact and its synthesized click cannot pick up",
  (kind) => {
    const { dates, onMilestone } = setup();
    const target = within(slot(dates.wrapped)).getByRole("button");
    const point = {
      pointerId: 1,
      pointerType: "touch",
      isPrimary: true,
      clientX: 180,
      clientY: 280,
    };
    fireEvent.pointerDown(target, point);
    if (kind === "drag") fireEvent.pointerMove(target, { ...point, clientY: 340 });
    if (kind === "scroll")
      act(() => {
        pageY = 80;
        fireEvent.scroll(window);
      });
    if (kind === "cancel") fireEvent.pointerCancel(target, point);
    if (kind === "pinch")
      fireEvent.pointerDown(target, { ...point, pointerId: 2, isPrimary: false });
    fireEvent.pointerUp(target, point);
    fireEvent.click(target, { detail: 1 });
    expect(pose()).toBe("collection");
    expect(document.querySelector('[data-gap="true"]')).toBeNull();
    expect(onMilestone).not.toHaveBeenCalled();
  },
);

test("§1: compatibility clicks retargeted onto the next held pose cannot become another command", async () => {
  const { dates, onMilestone } = setup();
  await act(async () => contact(within(slot(dates.wrapped)).getByRole("button")));
  fireEvent.click(object(), { detail: 1 });
  expect(pose()).toBe("held-wrapped");
  expect(onMilestone).not.toHaveBeenCalled();
  await act(async () => contact(object()));
  fireEvent.click(object(), { detail: 1 });
  expect(pose()).toBe("held-closed");
  expect(onMilestone).toHaveBeenCalledOnce();
});

test.each(["horizontal", "vertical", "short", "cancelled"] as const)(
  "§7: one fresh outside touch returns immediately after a %s reading gesture",
  async (gesture) => {
    const { dates, onMilestone } = setup();
    await act(async () => contact(within(slot(dates.wrapped)).getByRole("button"), 10));
    await act(async () => contact(object(), 11));
    await act(async () => contact(object(), 12));
    expect(panel("left").dataset.active).toBe("true");
    const target = panel("left");
    const start = {
      pointerId: 20,
      pointerType: "touch",
      isPrimary: true,
      clientX: 260,
      clientY: 300,
    };
    const end = {
      ...start,
      clientX: gesture === "short" ? 245 : gesture === "vertical" ? 250 : 110,
      clientY: gesture === "vertical" ? 420 : 300,
    };
    fireEvent.pointerDown(target, start);
    fireEvent.pointerMove(target, end);
    if (gesture === "cancelled") fireEvent.pointerCancel(target, end);
    else fireEvent.pointerUp(target, end);
    expect(panel(gesture === "horizontal" ? "right" : "left").dataset.active).toBe("true");
    // Swipes need not synthesize a click. A new pointer identity must still get
    // its own outside contact, with no retry to clear an obsolete gesture.
    await returnRecord();
    expect(screen.queryByRole("button", { name: "Put back" })).toBeNull();
    expect(slot(dates.wrapped).dataset.gap).toBe("false");
    expect(onMilestone.mock.calls.map(([event]) => event.operation)).toEqual(["unwrap", "open"]);
  },
);

function production(overrides: CalendarAppProps = {}) {
  const edition = createEdition({ artworkDays: [10] });
  const storage = createStorageDouble();
  const onOpened = vi.fn();
  const onUnwrapped = vi.fn();
  const navigation = createNavigation();
  const props: CalendarAppProps = {
    loader: createEditionLoader({ fetch: async () => createJsonResponse(edition) }),
    now: createLocalClock().now,
    navigation,
    getProgressStorage: () => storage.storage,
    artworkUrl: () => "/synthetic-cover.svg",
    onOpened,
    onUnwrapped,
    reducedMotion: true,
    ...overrides,
  };
  const result = render(
    <StrictMode>
      <CalendarApp {...props} />
    </StrictMode>,
  );
  return { ...result, props, edition, storage, navigation, onOpened, onUnwrapped };
}

async function productionPickup() {
  const target = await screen.findByRole("button", { name: "Pick up record — December 10, 2026" });
  await act(async () => contact(target));
}

test("production: v2 unwrap survives reload without opening; opened route restores left without another write", async () => {
  const app = production();
  await productionPickup();
  await act(async () => contact(object(), 2));
  expect(app.onUnwrapped).toHaveBeenCalledOnce();
  expect(app.onOpened).not.toHaveBeenCalled();
  expect(app.storage.calls.writes).toHaveLength(1);
  expect(JSON.parse(app.storage.calls.writes[0].value)).toMatchObject({
    schemaVersion: 2,
    unwrappedDates: ["2026-12-10"],
    openedDates: [],
  });
  app.unmount();
  const restored = render(<CalendarApp {...app.props} />);
  await productionPickup();
  expect(pose()).toBe("held-closed");
  expect(screen.queryByRole("link", { name: "Listen on YouTube" })).toBeNull();
  await act(async () => contact(object(), 3));
  expect(app.onOpened).toHaveBeenCalledOnce();
  expect(app.storage.calls.writes).toHaveLength(2);
  expect(JSON.parse(app.storage.calls.writes[1].value)).toMatchObject({
    unwrappedDates: ["2026-12-10"],
    openedDates: ["2026-12-10"],
  });
  restored.unmount();
  render(<CalendarApp {...app.props} />);
  await screen.findByRole("link", { name: "Listen on YouTube" });
  expect(pose()).toBe("inside");
  expect(panel("left").dataset.active).toBe("true");
  expect(app.onOpened).toHaveBeenCalledOnce();
  expect(app.onUnwrapped).toHaveBeenCalledOnce();
  expect(app.storage.calls.writes).toHaveLength(2);
});

test("production: failed right rendering retains U and leaves retry and return usable without O", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  const app = production({
    renderPanel: (props) => {
      if (props.panel === "right") throw new Error("Synthetic right-panel render failure");
      return <RecordInsidePanel {...props} />;
    },
  });
  await productionPickup();
  await act(async () => contact(object(), 2));
  expect(app.onUnwrapped).toHaveBeenCalledOnce();
  await act(async () => contact(object(), 3));
  expect(app.onOpened).not.toHaveBeenCalled();
  expect(app.storage.calls.writes).toHaveLength(1);
  expect(screen.getByRole("button", { name: "Try again" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Put back" })).toBeTruthy();
  await returnRecord();
  expect(slot("2026-12-10").querySelector('.record-jacket[data-wrapped="false"]')).toBeTruthy();
});

test("production: incomplete hidden right prose cannot earn O despite readable left and live Listen", async () => {
  const app = production({
    renderPanel: (props) => (
      <RecordInsidePanel
        {...props}
        discovery={
          props.panel === "right"
            ? { ...props.discovery, note: "Synthetic incomplete note" }
            : props.discovery
        }
      />
    ),
  });
  await productionPickup();
  await act(async () => contact(object(), 2));
  await act(async () => contact(object(), 3));
  expect(screen.getByRole("heading", { name: "Synthetic Selection 10" })).toBeTruthy();
  expect(screen.getByRole("link", { name: "Listen on YouTube" })).toBeTruthy();
  expect(app.onOpened).not.toHaveBeenCalled();
  expect(app.storage.calls.writes).toHaveLength(1);
  await returnRecord();
  expect(app.onOpened).not.toHaveBeenCalled();
});

test("production: departed preparation stays stale after same-date reentry and history notifications", async () => {
  const first = createDeferred<void>();
  const second = createDeferred<void>();
  const preparations = new Map<PresentationCandidate, Promise<void>>();
  const prepare = vi.fn((candidate: PresentationCandidate) => {
    if (!preparations.has(candidate))
      preparations.set(candidate, preparations.size === 0 ? first.promise : second.promise);
    return preparations.get(candidate);
  });
  const app = production({ preparePresentation: prepare });
  await productionPickup();
  await act(async () => contact(object(), 2));
  expect(app.storage.calls.writes).toHaveLength(0);
  await returnRecord();
  act(() => {
    window.history.replaceState(null, "", "#day/2026-12-10");
    window.dispatchEvent(new PopStateEvent("popstate"));
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  });
  expect(pose()).toBe("date-preview");
  await productionPickup();
  await act(async () => contact(object(), 3));
  await act(async () => first.resolve());
  expect(app.onUnwrapped).not.toHaveBeenCalled();
  expect(app.storage.calls.writes).toHaveLength(0);
  await act(async () => second.resolve());
  expect(app.onUnwrapped).toHaveBeenCalledOnce();
  expect(app.onOpened).not.toHaveBeenCalled();
  expect(app.storage.calls.writes).toHaveLength(1);
  expect(document.querySelectorAll(".record-scene")).toHaveLength(1);
  expect(document.querySelectorAll(".record-jacket")).toHaveLength(24);
});

test("production: a later renderer failure preserves earned O and retains retry and return", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  const app = production();
  await productionPickup();
  await act(async () => contact(object(), 2));
  await act(async () => contact(object(), 3));
  expect(app.onOpened).toHaveBeenCalledOnce();
  app.rerender(
    <StrictMode>
      <CalendarApp
        {...app.props}
        renderPanel={() => {
          throw new Error("Synthetic retained presentation failure");
        }}
      />
    </StrictMode>,
  );
  expect(screen.getByRole("button", { name: "Try again" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Put back" })).toBeTruthy();
  expect(app.storage.calls.writes).toHaveLength(2);
  await returnRecord();
  expect(app.onOpened).toHaveBeenCalledOnce();
  expect(app.storage.calls.writes).toHaveLength(2);
});
