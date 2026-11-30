import { StrictMode, useRef, type ReactNode } from "react";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import type { PresentationCandidate } from "../../src/app/record-handling";
import type { ReadableCandidate } from "../../src/app/useCalendarSession";
import {
  ReadableRecordPresentation,
  type PrepareRecordPresentation,
} from "../../src/app/ReadableDiscovery";
import { RecordScene, type RecordSceneProps } from "../../src/components/RecordScene";
import { RecordJacket } from "../../src/components/RecordJacket";
import calendarStyles from "../../src/styles/calendar.css?raw";
import {
  RecordInside,
  RecordInsideActions,
  RecordInsidePanel,
  type RecordInsidePanelProps,
} from "../../src/components/RecordInside";
import { validateEdition, type ListeningSources } from "../../src/domain/edition";
import { createRecordOpeningFixture, createRecordProgress } from "../fixtures/record-opening";
import {
  createRecordOpeningBrowser,
  createRecordWaapiDouble,
  createRecordReadinessDouble,
  type RecordPanelPresentation,
} from "../fixtures/record-opening-browser";

// These tests exercise committed renderer output, never fabricate a reducer
// acknowledgement. Data-model §6 and interaction-contract §§4–6 define success.

function renderPanelWithInstruction(
  props: RecordInsidePanelProps,
  instruction: RecordPanelPresentation,
) {
  return (
    <RecordInsidePanel
      {...props}
      ref={(element) => {
        if (!element || instruction.state === "complete") return;
        const selector =
          instruction.field === "trivia"
            ? `[data-readable="trivia"][data-trivia-index="${instruction.index ?? 0}"]`
            : `[data-readable="${instruction.field}"]`;
        const field = element.querySelector<HTMLElement>(selector);
        if (!field) return;
        if (instruction.state === "omitted") field.remove();
        else field.hidden = true;
      }}
    />
  );
}

function requiredElement(selector: string): HTMLElement {
  const element = document.querySelector<HTMLElement>(selector);
  if (!element) throw new Error("Missing synthetic scene element");
  return element;
}

function activePanel() {
  return requiredElement('[data-record-panel][data-active="true"]');
}

function swipeLeft() {
  const target = activePanel();
  const point = (clientX: number) => ({
    pointerId: 1,
    pointerType: "touch",
    isPrimary: true,
    clientX,
    clientY: 300,
  });
  fireEvent.pointerDown(target, point(260));
  fireEvent.pointerMove(target, point(110));
  fireEvent.pointerUp(target, point(110));
}
beforeEach(() => {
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
  vi.stubGlobal("PointerEvent", SyntheticPointerEvent);
  window.history.replaceState(null, "", "/#calendar");
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(() => ({
    x: 35,
    y: 170,
    width: 305,
    height: 305,
    top: 170,
    right: 340,
    bottom: 475,
    left: 35,
    toJSON: () => ({}),
  }));
});

function setup({
  date,
  left = { state: "complete" },
  right = { state: "complete", inactive: true },
  closedUsable = true,
  throwPanel,
  ...overrides
}: Partial<RecordSceneProps> & {
  date?: string;
  left?: RecordPanelPresentation;
  right?: RecordPanelPresentation;
  closedUsable?: boolean;
  throwPanel?: "left" | "right";
} = {}) {
  const fixture = createRecordOpeningFixture();
  const validated = validateEdition(fixture.edition);
  if (!validated.ok) throw new Error("Invalid synthetic edition");
  const { edition } = validated;
  const selectedDate = date ?? fixture.dates.artworkAbsent;
  const controller = createRecordReadinessDouble<PresentationCandidate>();
  const browser = createRecordOpeningBrowser();
  const onMilestone = vi.fn();
  const artworkUrl = vi.fn(() => "/synthetic-image.svg");
  const preparePresentation: NonNullable<RecordSceneProps["preparePresentation"]> = (
    candidate,
    signal,
  ) => {
    const request = controller.prepare(candidate);
    signal.addEventListener("abort", () => request.cancel(), { once: true });
    return candidate.operation === "unwrap"
      ? request.closed.promise.then(() => {})
      : Promise.all([request.left.promise, request.right.promise]).then(() => {});
  };
  const props: RecordSceneProps = {
    edition,
    today: "2026-12-16",
    progress: createRecordProgress({ editionId: edition.id }),
    artworkUrl,
    onMilestone,
    preparePresentation,
    reducedMotion: true,
    renderPanel: (panelProps) => {
      if (throwPanel === panelProps.panel) throw new Error("Synthetic panel render failure");
      return renderPanelWithInstruction(panelProps, panelProps.panel === "left" ? left : right);
    },
    renderJacket: (jacketProps) =>
      closedUsable ? <RecordJacket {...jacketProps} /> : <div>Preparing synthetic cover</div>,
    ...overrides,
  };
  const rendered = render(
    <StrictMode>
      <RecordScene {...props} />
    </StrictMode>,
  );
  const request = (operation: "unwrap" | "open") => {
    const value = [...controller.requests]
      .reverse()
      .find((item) => item.candidate.operation === operation && !item.cancelled);
    if (!value) throw new Error("Missing current synthetic preparation");
    return value;
  };
  const pickup = async () => {
    await act(async () => {
      fireEvent.click(
        within(requiredElement(`[data-record-slot="${selectedDate}"]`)).getByRole("button"),
      );
    });
  };
  const unwrap = async () => {
    fireEvent.click(requiredElement("[data-record-object]"));
    const current = request("unwrap");
    await act(async () => {
      current.closed.resolve({ state: "usable", cover: "fallback" });
    });
    return current;
  };
  const open = () => {
    fireEvent.click(requiredElement("[data-record-object]"));
    return request("open");
  };
  return {
    ...rendered,
    ...fixture,
    edition,
    date: selectedDate,
    controller,
    browser,
    onMilestone,
    artworkUrl,
    props,
    request,
    pickup,
    unwrap,
    open,
  };
}

type Preparation = ReturnType<ReturnType<typeof setup>["request"]>;

async function completeInside(request: Preparation) {
  await act(async () => {
    request.left.resolve({ state: "complete" });
    request.right.resolve({ state: "complete", inactive: true });
  });
}

async function putBack() {
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Put back" }));
  });
  const outside = screen.queryByRole("button", { name: "Put back" });
  if (outside)
    await act(async () => {
      fireEvent.click(outside);
    });
}

function milestones(onMilestone: ReturnType<typeof vi.fn>) {
  return onMilestone.mock.calls.map(([event]) => event.operation);
}

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test.each([
  [5, "note-only", "Song"],
  [6, "trivia-only", "Album"],
  [7, "long paragraphs", "Song"],
  [8, "unbroken text", "SyntheticUnbrokenTypeLabel".repeat(8)],
  [9, "song", "Song"],
  [10, "album", "Album"],
  [11, "live performance", "Live performance"],
  [12, "custom type", "Synthetic session"],
] as const)("both real panels preserve all supplied content: day %s (%s)", (day, _name, label) => {
  const fixture = createRecordOpeningFixture();
  const result = validateEdition(fixture.edition);
  if (!result.ok) throw new Error("Invalid synthetic record fixture");
  const entry = result.edition.doors[day - 1];
  if (!entry.discovery) throw new Error("Missing synthetic discovery");
  render(<RecordInside date={entry.date} discovery={entry.discovery} />);
  const left = requiredElement('[data-record-panel="left"]');
  const right = requiredElement('[data-record-panel="right"]');
  expect(left.querySelector('[data-readable="title"]')?.textContent).toBe(entry.discovery.title);
  expect(left.querySelector('[data-readable="creator"]')?.textContent).toBe(
    entry.discovery.creator,
  );
  expect(left.querySelector('[data-readable="type"]')?.textContent).toBe(label);
  expect(
    Array.from(right.querySelectorAll('[data-readable="trivia"]'), (item) => item.textContent),
  ).toEqual(entry.discovery.trivia ?? []);
  expect(right.querySelector('[data-readable="note"]')?.textContent).toBe(entry.discovery.note);
  expect(within(right).queryByRole("heading", { name: "Trivia" }) !== null).toBe(
    Boolean(entry.discovery.trivia?.length),
  );
  expect(within(right).queryByRole("heading", { name: "A note for you" }) !== null).toBe(
    Boolean(entry.discovery.note),
  );
  const listen = screen.getByRole("link", { name: "Listen on YouTube" });
  expect(listen.getAttribute("href")).toBe(entry.discovery.sources.youtube);
  expect(listen.getAttribute("target")).toBeNull();
  expect(right.querySelector("strong")).toBeNull();
});

test("§§4–6: usable fallback earns only U; complete unvisited right earns O and swipes without preparation", async () => {
  const scene = setup();
  await scene.pickup();
  await scene.unwrap();
  expect(milestones(scene.onMilestone)).toEqual(["unwrap"]);
  expect(document.querySelector(".record-scene__held .record-cover")).toBeTruthy();
  expect(document.querySelector(".record-scene__held img")).toBeNull();
  expect(screen.queryByRole("link", { name: "Listen on YouTube" })).toBeNull();
  const opening = scene.open();
  expect(scene.onMilestone).toHaveBeenCalledOnce();
  await completeInside(opening);
  expect(milestones(scene.onMilestone)).toEqual(["unwrap", "open"]);
  expect(activePanel().dataset.recordPanel).toBe("left");
  expect(requiredElement('[data-record-panel="right"]').dataset.active).toBe("false");
  const preparations = scene.controller.requests.length;
  swipeLeft();
  expect(activePanel().dataset.recordPanel).toBe("right");
  expect(screen.getByRole("link", { name: "Listen on YouTube" })).toBeTruthy();
  expect(scene.controller.requests).toHaveLength(preparations);
  expect(scene.onMilestone).toHaveBeenCalledTimes(2);
  await putBack();
  expect(screen.getByText("1 of 25 opened")).toBeTruthy();
});

test("§5: returning after complete presentation retains O without ever visiting right", async () => {
  const scene = setup();
  await scene.pickup();
  await scene.unwrap();
  await completeInside(scene.open());
  expect(activePanel().dataset.recordPanel).toBe("left");
  await putBack();
  expect(screen.getByText("1 of 25 opened")).toBeTruthy();
  await scene.pickup();
  expect(requiredElement("[data-pose]").dataset.pose).toBe("held-closed");
  fireEvent.click(requiredElement("[data-record-object]"));
  expect(activePanel().dataset.recordPanel).toBe("left");
  expect(milestones(scene.onMilestone)).toEqual(["unwrap", "open"]);
});

test("§6: an unusable closed rendering cannot earn U even when preparation resolves", async () => {
  const scene = setup({ closedUsable: false });
  await scene.pickup();
  await scene.unwrap();
  expect(scene.onMilestone).not.toHaveBeenCalled();
  expect(screen.getByRole("button", { name: "Put back" })).toBeTruthy();
  await putBack();
  expect(requiredElement(`[data-record-slot="${scene.date}"] .record-jacket`).dataset.wrapped).toBe(
    "true",
  );
  expect(screen.getByText("0 of 25 opened")).toBeTruthy();
});

const requiredFields = [
  { panel: "left", field: "title" },
  { panel: "left", field: "creator" },
  { panel: "left", field: "type" },
  { panel: "right", field: "trivia", index: 0 },
  { panel: "right", field: "trivia", index: 1 },
  { panel: "right", field: "note" },
] as const;

test.each(
  requiredFields.flatMap((field) =>
    (["omitted", "hidden"] as const).map((state) => ({
      ...field,
      state,
      label: `${state} ${field.panel}.${field.field}${"index" in field ? `[${field.index}]` : ""}`,
    })),
  ),
)(
  "§4: $label cannot acknowledge complete discovery",
  async ({ panel, field, state, label: _label, ...rest }) => {
    const instruction: RecordPanelPresentation = { state, field, ...rest };
    const scene = setup({ [panel]: instruction });
    await scene.pickup();
    await scene.unwrap();
    await completeInside(scene.open());
    expect(milestones(scene.onMilestone)).toEqual(["unwrap"]);
    expect(screen.getByText("0 of 25 opened")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Put back" })).toBeTruthy();
    await putBack();
    expect(
      requiredElement(`[data-record-slot="${scene.date}"] .record-jacket`).dataset.wrapped,
    ).toBe("false");
    await scene.pickup();
    expect(requiredElement("[data-pose]").dataset.pose).toBe("held-closed");
    expect(milestones(scene.onMilestone)).toEqual(["unwrap"]);
  },
);

test.each(["left", "right"] as const)(
  "§4: pending %s content prevents O until that exact preparation completes",
  async (pending) => {
    const scene = setup();
    await scene.pickup();
    await scene.unwrap();
    const opening = scene.open();
    const ready = pending === "left" ? "right" : "left";
    await act(async () => {
      opening[ready].resolve({ state: "complete" });
    });
    expect(milestones(scene.onMilestone)).toEqual(["unwrap"]);
    expect(screen.queryByText("Preparing record…")).toBeNull();
    expect(screen.getByRole("button", { name: "Put back" })).toBeTruthy();
    await act(async () => {
      opening[pending].resolve({ state: "complete" });
    });
    expect(milestones(scene.onMilestone)).toEqual(["unwrap", "open"]);
  },
);

test.each(["left", "right"] as const)(
  "§6: rejected %s preparation keeps U and allows return",
  async (failed) => {
    const scene = setup();
    await scene.pickup();
    await scene.unwrap();
    const opening = scene.open();
    await act(async () => {
      opening[failed].reject(new Error("Synthetic preparation failure"));
    });
    expect(milestones(scene.onMilestone)).toEqual(["unwrap"]);
    expect(screen.getByRole("status").textContent).toMatch(/unavailable|could not/i);
    expect(screen.getByRole("button", { name: "Try again" })).toBeTruthy();
    await putBack();
    await completeInside(opening);
    expect(milestones(scene.onMilestone)).toEqual(["unwrap"]);
    expect(
      requiredElement(`[data-record-slot="${scene.date}"] .record-jacket`).dataset.wrapped,
    ).toBe("false");
  },
);

test.each(["left", "right"] as const)(
  "§4: a throwing %s renderer is inside the shared error boundary and cannot earn O",
  async (throwPanel) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const scene = setup({ throwPanel });
    await scene.pickup();
    await scene.unwrap();
    await act(async () => {
      fireEvent.click(requiredElement("[data-record-object]"));
    });
    expect(milestones(scene.onMilestone)).toEqual(["unwrap"]);
    expect(screen.getByRole("button", { name: "Put back" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Try again" })).toBeTruthy();
    await putBack();
    expect(screen.getByText("0 of 25 opened")).toBeTruthy();
  },
);

test.each(["unwrap", "open"] as const)(
  "§5: return before %s acknowledgement rejects late success and same-date stale work",
  async (operation) => {
    const scene = setup();
    await scene.pickup();
    if (operation === "open") await scene.unwrap();
    fireEvent.click(requiredElement("[data-record-object]"));
    const obsolete = scene.request(operation);
    await putBack();
    expect(obsolete.cancelled).toBe(true);
    await scene.pickup();
    fireEvent.click(requiredElement("[data-record-object]"));
    const current = scene.request(operation);
    expect(current.candidate).not.toBe(obsolete.candidate);
    await act(async () => {
      if (operation === "unwrap") obsolete.closed.resolve({ state: "usable", cover: "fallback" });
      else {
        obsolete.left.resolve({ state: "complete" });
        obsolete.right.resolve({ state: "complete" });
      }
    });
    expect(milestones(scene.onMilestone)).toEqual(operation === "open" ? ["unwrap"] : []);
    if (operation === "unwrap") {
      await act(async () => {
        current.closed.resolve({ state: "usable", cover: "fallback" });
      });
      expect(milestones(scene.onMilestone)).toEqual(["unwrap"]);
    } else {
      await completeInside(current);
      expect(milestones(scene.onMilestone)).toEqual(["unwrap", "open"]);
    }
  },
);

test.each(["unwrap", "open"] as const)(
  "§5: return after %s acknowledgement preserves exactly the earned history",
  async (operation) => {
    const scene = setup();
    await scene.pickup();
    await scene.unwrap();
    if (operation === "open") await completeInside(scene.open());
    await putBack();
    expect(milestones(scene.onMilestone)).toEqual(
      operation === "unwrap" ? ["unwrap"] : ["unwrap", "open"],
    );
    expect(screen.getByText(`${operation === "unwrap" ? 0 : 1} of 25 opened`)).toBeTruthy();
    await scene.pickup();
    expect(requiredElement("[data-pose]").dataset.pose).toBe("held-closed");
  },
);

test.each(["unwrap", "open"] as const)(
  "§5: unmount invalidates pending %s and its late failure",
  async (operation) => {
    const scene = setup();
    await scene.pickup();
    if (operation === "open") await scene.unwrap();
    fireEvent.click(requiredElement("[data-record-object]"));
    const pending = scene.request(operation);
    scene.unmount();
    expect(pending.cancelled).toBe(true);
    await act(async () => {
      if (operation === "unwrap") pending.closed.reject(new Error("Synthetic late failure"));
      else pending.right.reject(new Error("Synthetic late failure"));
    });
    expect(milestones(scene.onMilestone)).toEqual(operation === "open" ? ["unwrap"] : []);
  },
);

test.each(["pending", "failed"] as const)(
  "§§5, 8: %s artwork never blocks either acknowledgement",
  async (imageState) => {
    const scene = setup({ date: "2026-12-14" });
    await scene.pickup();
    expect(scene.artworkUrl).not.toHaveBeenCalled();
    await scene.unwrap();
    const image = requiredElement(".record-scene__held img");
    // No load/decode event is dispatched, including for the deliberately pending case.
    if (imageState === "failed") fireEvent.error(image);
    expect(milestones(scene.onMilestone)).toEqual(["unwrap"]);
    await completeInside(scene.open());
    expect(milestones(scene.onMilestone)).toEqual(["unwrap", "open"]);
    expect(screen.getByRole("link", { name: "Listen on YouTube" })).toBeTruthy();
  },
);

test.each(["left", "right"] as const)(
  "§§5, 7: opening and return from %s preserve readiness and the real leaves",
  async (returnPanel) => {
    vi.useFakeTimers();
    // Use the actual jacket fold rules: a nonzero bounding box alone does not
    // establish readability when an inner face points away from the visitor.
    const stylesheet = document.createElement("style");
    stylesheet.textContent = calendarStyles;
    document.head.append(stylesheet);
    class SyntheticMatrix {
      m11 = 1;
      m12 = 0;
      m21 = 0;
      m22 = 1;
      m33 = 1;
      m41 = 0;
      m42 = 0;
      m43 = 0;
      constructor(transform = "") {
        const angle = [...transform.matchAll(/rotateY\((-?[\d.]+)deg\)/g)].reduce(
          (sum, match) => sum + Number(match[1]),
          0,
        );
        this.m11 = this.m33 = Math.cos((angle * Math.PI) / 180);
      }
      multiply(other: SyntheticMatrix) {
        this.m11 *= other.m11;
        this.m22 *= other.m22;
        this.m33 *= other.m33;
        return this;
      }
      toString() {
        return "matrix(1, 0, 0, 1, 0, 0)";
      }
    }
    vi.stubGlobal("DOMMatrix", SyntheticMatrix);
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(305);
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(305);
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(305);
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(305);
    vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockImplementation(function (
      this: HTMLElement,
    ) {
      return this === document.documentElement ? 3000 : 305;
    });
    const motion = createRecordWaapiDouble();
    const captured: {
      element: Element;
      frames: Keyframe[];
      options: KeyframeAnimationOptions;
    }[] = [];
    const original = Object.getOwnPropertyDescriptor(Element.prototype, "animate");
    Object.defineProperty(Element.prototype, "animate", {
      configurable: true,
      value: function (this: Element, frames: Keyframe[], options: KeyframeAnimationOptions) {
        captured.push({ element: this, frames, options });
        return motion.animate(this);
      },
    });
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (
      this: Element,
    ) {
      const scaled =
        this.matches('[data-record-panel="left"]') &&
        !!this.closest(".record-jacket[data-folding]");
      const width = scaled ? 152.5 : 305;
      return {
        x: 35,
        y: 170,
        width,
        height: width,
        top: 170,
        right: 35 + width,
        bottom: 170 + width,
        left: 35,
        toJSON: () => ({}),
      };
    });
    try {
      const scene = setup({ reducedMotion: false });
      await scene.pickup();
      expect(motion.animations.length).toBeGreaterThan(0);
      expect(scene.onMilestone).not.toHaveBeenCalled();
      await scene.unwrap();
      expect(milestones(scene.onMilestone)).toEqual(["unwrap"]);
      expect(
        captured.find(({ element }) => element.matches(".record-jacket__wrapping"))?.options
          .duration,
      ).toBe(1600);
      const jacket = requiredElement(".record-scene__held .record-jacket");
      await completeInside(scene.open());
      expect(requiredElement(".record-scene__held .record-jacket")).toBe(jacket);
      expect(jacket.hasAttribute("data-folding")).toBe(true);
      expect(milestones(scene.onMilestone)).toEqual(["unwrap"]);
      const body = requiredElement(".record-scene__held .record-jacket__body");
      const leaf = requiredElement(".record-scene__held .record-jacket__front-leaf");
      expect(body.contains(leaf)).toBe(true);
      expect(leaf.contains(requiredElement('[data-record-panel="left"]'))).toBe(true);
      expect(body.contains(requiredElement('[data-record-panel="right"]'))).toBe(true);
      const foldParts = [
        jacket,
        body,
        leaf,
        requiredElement(".record-scene__held .record-jacket__back-leaf"),
        requiredElement(".record-scene__held .record-jacket__back-inner"),
      ];
      expect(
        motion.animations.filter(({ cancelled }) => !cancelled).map(({ element }) => element),
      ).toEqual(expect.arrayContaining(foldParts));
      // First fresh reading contact is consumed by settlement, not a panel change.
      await act(async () => swipeLeft());
      expect(activePanel().dataset.recordPanel).toBe("left");
      expect(jacket.hasAttribute("data-folding")).toBe(false);
      expect(milestones(scene.onMilestone)).toEqual(["unwrap", "open"]);
      if (returnPanel === "right") {
        await act(async () => swipeLeft());
        expect(activePanel().dataset.recordPanel).toBe("right");
        expect(captured.filter(({ element }) => element === jacket).at(-1)?.options.duration).toBe(
          520,
        );
      }
      expect(activePanel().dataset.recordPanel).toBe(returnPanel);
      const inner = requiredElement(".record-scene__held .record-jacket__front-inner");
      const rotations = [leaf, inner].flatMap((element) =>
        Array.from(
          getComputedStyle(element).transform.matchAll(/rotateY\((-?[\d.]+)deg\)/g),
          (match) => Number(match[1]),
        ),
      );
      const facing = Math.cos(
        (rotations.reduce((sum, rotation) => sum + rotation, 0) * Math.PI) / 180,
      );
      expect(facing).toBeGreaterThan(0);
      expect(screen.getByRole("link", { name: "Listen on YouTube" })).toBeTruthy();
      const switching = [...motion.animations]
        .reverse()
        .find(({ element, cancelled }) => element === jacket && !cancelled);
      if (returnPanel === "right") expect(switching).toBeDefined();
      const outside = screen.getByRole("button", { name: "Put back" });
      fireEvent.pointerDown(outside, { pointerId: 2, clientX: 10, clientY: 100 });
      fireEvent.pointerUp(outside, { pointerId: 2, clientX: 10, clientY: 100 });
      fireEvent.click(outside);
      expect(requiredElement("[data-pose]").dataset.pose).toBe("returning");
      expect(requiredElement(".record-scene__held .record-jacket")).toBe(jacket);
      if (switching) expect(switching.cancelled).toBe(true);
      const closing = motion.animations.filter(
        ({ element, cancelled }) => !cancelled && foldParts.includes(element as HTMLElement),
      );
      expect(closing.map(({ element }) => element)).toEqual(expect.arrayContaining(foldParts));
      if (returnPanel === "right") {
        await act(async () => closing.forEach((animation) => animation.finish()));
        expect(jacket.style.transform).toBe("none");
        expect(Number(leaf.style.transform.match(/rotateY\((-?[\d.]+)deg\)/)?.[1])).toBe(0);
      }
      expect(milestones(scene.onMilestone)).toEqual(["unwrap", "open"]);
      // Left repeats the outside action while every gathering track is still running.
      await putBack();
      expect(closing.every(({ cancelled }) => cancelled)).toBe(true);
      expect(requiredElement("[data-pose]").dataset.pose).toBe("collection");
      await act(async () => {
        for (const animation of motion.animations) animation.finish();
      });
      expect(requiredElement("[data-pose]").dataset.pose).toBe("collection");
      expect(milestones(scene.onMilestone)).toEqual(["unwrap", "open"]);
    } finally {
      cleanup();
      stylesheet.remove();
      if (original) Object.defineProperty(Element.prototype, "animate", original);
      else Reflect.deleteProperty(Element.prototype, "animate");
    }
  },
);

test.each(["left", "right"] as const)(
  "§4: a permanently hidden %s ancestor cannot masquerade as inactive-panel concealment",
  async (hiddenPanel) => {
    const scene = setup({
      renderJacket: (props) => (
        <RecordJacket
          {...props}
          left={
            hiddenPanel === "left" ? (
              <div style={{ display: "none" }}>{props.left}</div>
            ) : (
              props.left
            )
          }
          right={
            hiddenPanel === "right" ? (
              <div style={{ display: "none" }}>{props.right}</div>
            ) : (
              props.right
            )
          }
        />
      ),
    });
    await scene.pickup();
    await scene.unwrap();
    await completeInside(scene.open());
    expect(milestones(scene.onMilestone)).toEqual(["unwrap"]);
    expect(screen.getByText("0 of 25 opened")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Put back" })).toBeTruthy();
    await putBack();
    expect(
      requiredElement(`[data-record-slot="${scene.date}"] .record-jacket`).dataset.wrapped,
    ).toBe("false");
  },
);

test("§4: deliberate inactive right-root concealment is allowed and becomes reachable on swipe", async () => {
  const scene = setup({
    renderPanel: (props) => (
      <RecordInsidePanel
        {...props}
        hidden={props.panel !== props.activePanel}
        style={{ overflowY: "auto" }}
      />
    ),
  });
  await scene.pickup();
  await scene.unwrap();
  await completeInside(scene.open());
  expect(milestones(scene.onMilestone)).toEqual(["unwrap", "open"]);
  expect(requiredElement('[data-record-panel="right"]').hidden).toBe(true);
  swipeLeft();
  expect(requiredElement('[data-record-panel="right"]').hidden).toBe(false);
  expect(activePanel().dataset.recordPanel).toBe("right");
  expect(screen.getByRole("link", { name: "Listen on YouTube" })).toBeTruthy();
});

test.each(["unwrap", "open"] as const)(
  "§5: hidden %s completion cannot acknowledge before a fresh visible authorization",
  async (operation) => {
    const scene = setup();
    await scene.pickup();
    if (operation === "open") await scene.unwrap();
    fireEvent.click(requiredElement("[data-record-object]"));
    const pending = scene.request(operation);
    scene.rerender(
      <StrictMode>
        <RecordScene {...scene.props} visible={false} />
      </StrictMode>,
    );
    await act(async () => {
      if (operation === "unwrap") pending.closed.resolve({ state: "usable", cover: "fallback" });
      else {
        pending.left.resolve({ state: "complete" });
        pending.right.resolve({ state: "complete" });
      }
    });
    expect(milestones(scene.onMilestone)).toEqual(operation === "open" ? ["unwrap"] : []);
    await putBack();
    expect(milestones(scene.onMilestone)).toEqual(operation === "open" ? ["unwrap"] : []);
  },
);

test.each(["left", "right"] as const)(
  "§4: matching textContent with a hidden descendant on %s is incomplete",
  async (panel) => {
    const scene = setup({
      renderPanel: (props) => (
        <RecordInsidePanel
          {...props}
          ref={(element) => {
            if (!element || props.panel !== panel) return;
            const field = element.querySelector(
              panel === "left" ? '[data-readable="title"]' : '[data-readable="note"]',
            );
            if (!field || field.querySelector("span")) return;
            const concealed = document.createElement("span");
            concealed.style.display = "none";
            concealed.textContent = field.textContent;
            field.replaceChildren(concealed);
          }}
        />
      ),
    });
    await scene.pickup();
    await scene.unwrap();
    await completeInside(scene.open());
    expect(milestones(scene.onMilestone)).toEqual(["unwrap"]);
    expect(screen.getByRole("button", { name: "Put back" })).toBeTruthy();
  },
);

function sharedPresentation({
  operation = "open",
  prepare,
  mutate,
  hidden = false,
  restored = false,
  sources,
}: {
  operation?: "unwrap" | "open";
  prepare?: PrepareRecordPresentation;
  mutate?: (element: HTMLDivElement) => void;
  hidden?: boolean;
  restored?: boolean;
  sources?: ListeningSources;
} = {}) {
  const fixture = createRecordOpeningFixture();
  const result = validateEdition(fixture.edition);
  if (!result.ok) throw new Error("Invalid synthetic edition");
  const { edition } = result;
  const entry = edition.doors.find((door) => door.date === fixture.dates.artworkAbsent);
  if (!entry?.discovery) throw new Error("Missing synthetic discovery");
  const discovery = sources ? { ...entry.discovery, sources } : entry.discovery;
  const date = entry.date;
  const candidate: PresentationCandidate = {
    edition,
    editionId: edition.id,
    discovery,
    date,
    generation: 1,
    ...(operation === "open"
      ? { operation: "open", expectedStage: "preparing-open" }
      : { operation: "unwrap", expectedStage: "preparing-unwrap" }),
  };
  const initialReadable: ReadableCandidate | undefined = restored
    ? { date: candidate.date, discovery, generation: candidate.generation }
    : undefined;
  let authorized = true;
  let currentIdentity: PresentationCandidate | ReadableCandidate = initialReadable ?? candidate;
  const session = {
    authorize: vi.fn(
      (value: PresentationCandidate | ReadableCandidate) => authorized && value === currentIdentity,
    ),
    acknowledge: vi.fn(() => {
      if (!authorized) return false;
      authorized = false;
      return true;
    }),
    fail: vi.fn(),
  };
  const settleReading = vi.fn();
  function Scene({
    children,
    readableCandidate = initialReadable,
  }: {
    children?: ReactNode;
    readableCandidate?: ReadableCandidate;
  }) {
    const root = useRef<HTMLDivElement>(null);
    return (
      <div ref={root} hidden={hidden}>
        <div className="record-scene__held">
          <button data-record-return>Put back</button>
          <ReadableRecordPresentation
            candidate={readableCandidate ? null : candidate}
            readableCandidate={readableCandidate}
            root={root}
            session={session}
            preparePresentation={prepare}
            settleReading={settleReading}
          >
            <div
              data-record-swipe
              ref={(element) => {
                if (element) mutate?.(element);
              }}
            >
              <RecordJacket
                editionId={edition.id}
                date={date}
                wrapped={false}
                open={operation === "open"}
                artworkUrl={() => undefined}
                left={<RecordInsidePanel date={date} discovery={discovery} panel="left" />}
                right={
                  <RecordInsidePanel
                    date={date}
                    discovery={discovery}
                    panel="right"
                    hidden
                    style={{ overflowY: "auto" }}
                  />
                }
              />
              {operation === "unwrap" ? <button data-record-object>Open sleeve</button> : null}
              {operation === "open" ? <RecordInsideActions discovery={discovery} /> : null}
              {children}
            </div>
          </ReadableRecordPresentation>
        </div>
      </div>
    );
  }
  const rendered = render(
    <StrictMode>
      <Scene />
    </StrictMode>,
  );
  return {
    ...rendered,
    Scene,
    candidate,
    retain: (identity: ReadableCandidate) => {
      currentIdentity = identity;
      authorized = true;
    },
    session,
    settleReading,
    invalidate: () => {
      authorized = false;
    },
  };
}

test.each(["unwrap", "open"] as const)(
  "shared production seam acknowledges committed %s once in Strict Mode",
  (operation) => {
    const scene = sharedPresentation({ operation });
    expect(scene.session.acknowledge).toHaveBeenCalledOnce();
    expect(scene.session.acknowledge).toHaveBeenCalledWith(
      scene.candidate,
      operation === "unwrap"
        ? { kind: "closed", coverOrFallbackReady: true, openActionUsable: true, returnUsable: true }
        : {
            kind: "inside",
            leftReadable: true,
            rightComplete: true,
            rightReachable: true,
            listenUsable: true,
            returnUsable: true,
          },
    );
    expect(scene.settleReading).not.toHaveBeenCalled();
  },
);

test.each(["complete", "missing-spotify", "wrong-spotify", "hidden-spotify"] as const)(
  "opening requires every supplied platform source: %s",
  (condition) => {
    const scene = sharedPresentation({
      sources: {
        youtube: "https://www.youtube.com/watch?v=synthetic01",
        spotify: "https://open.spotify.com/album/synthetic01",
      },
      mutate: (element) => {
        const link = element.querySelector<HTMLAnchorElement>('[data-platform="spotify"]');
        if (!link) throw new Error("Missing synthetic Spotify link");
        if (condition === "missing-spotify") link.remove();
        if (condition === "wrong-spotify") link.href = "https://open.spotify.com/album/wrong";
        if (condition === "hidden-spotify") link.hidden = true;
      },
    });
    expect(scene.session.acknowledge).toHaveBeenCalledTimes(condition === "complete" ? 1 : 0);
  },
);

test.each([
  "wrong-link",
  "hidden-source-icon",
  "inactive-left",
  "hidden-right-child",
  "busy-right-child",
] as const)(
  "shared production seam rejects %s despite complete matching authored text",
  (condition) => {
    const scene = sharedPresentation({
      mutate: (element) => {
        const link = element.querySelector<HTMLAnchorElement>('a[data-readable="listen"]');
        const left = element.querySelector<HTMLElement>('[data-record-panel="left"]');
        const note = element.querySelector<HTMLElement>('[data-readable="note"]');
        if (!link || !left || !note) throw new Error("Missing synthetic readiness field");
        if (condition === "wrong-link") link.href = "https://example.com/wrong";
        if (condition === "hidden-source-icon") link.querySelector("svg")!.style.display = "none";
        if (condition === "inactive-left") left.dataset.active = "false";
        if (condition === "hidden-right-child") note.hidden = true;
        if (condition === "busy-right-child") note.setAttribute("aria-busy", "true");
      },
    });
    expect(scene.session.acknowledge).not.toHaveBeenCalled();
  },
);

test.each(["unwrap", "open"] as const)(
  "shared production seam rejects a hidden scene ancestor for %s",
  (operation) => {
    const scene = sharedPresentation({ operation, hidden: true });
    expect(scene.session.acknowledge).not.toHaveBeenCalled();
  },
);

test.each(["success", "failure"] as const)(
  "shared production seam discards stale preparation %s and aborts on unmount",
  async (outcome) => {
    let resolve = () => {};
    let reject = (_error: Error) => {};
    const pending = new Promise<void>((yes, no) => {
      resolve = yes;
      reject = no;
    });
    const signals: AbortSignal[] = [];
    const scene = sharedPresentation({
      prepare: (_candidate, signal) => {
        signals.push(signal);
        return pending;
      },
    });
    scene.invalidate();
    await act(async () => {
      if (outcome === "success") resolve();
      else reject(new Error("Synthetic obsolete preparation"));
    });
    expect(scene.session.acknowledge).not.toHaveBeenCalled();
    expect(scene.session.fail).not.toHaveBeenCalled();
    scene.unmount();
    expect(signals.every((signal) => signal.aborted)).toBe(true);
  },
);

test("shared production boundary catches either-panel render failure before acknowledgement", () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  // Keep preparation pending while replacing the committed subtree with a failing renderer.
  const scene = sharedPresentation({ prepare: () => new Promise<void>(() => {}) });
  function BrokenPanel(): ReactNode {
    throw new Error("Synthetic panel failure");
  }
  scene.rerender(
    <StrictMode>
      <scene.Scene>
        <BrokenPanel />
      </scene.Scene>
    </StrictMode>,
  );
  expect(scene.session.acknowledge).not.toHaveBeenCalled();
  expect(scene.session.fail).toHaveBeenCalledWith(scene.candidate);
  expect(screen.getByRole("button", { name: "Put back" })).toBeTruthy();
});

test.each(["hidden-cover", "wrapped-cover", "disabled-open", "hidden-return"] as const)(
  "shared closed-presentation seam rejects %s",
  (condition) => {
    const scene = sharedPresentation({
      operation: "unwrap",
      mutate: (element) => {
        const jacket = element.querySelector<HTMLElement>(".record-jacket");
        const cover = element.querySelector<HTMLElement>(".record-cover");
        const open = element.querySelector<HTMLButtonElement>("[data-record-object]");
        const outside = element
          .closest(".record-scene__held")
          ?.querySelector<HTMLButtonElement>("[data-record-return]");
        if (!jacket || !cover || !open || !outside)
          throw new Error("Missing synthetic closed presentation");
        if (condition === "hidden-cover") cover.hidden = true;
        if (condition === "wrapped-cover") jacket.dataset.wrapped = "true";
        if (condition === "disabled-open") open.disabled = true;
        if (condition === "hidden-return") outside.hidden = true;
      },
    });
    expect(scene.session.acknowledge).not.toHaveBeenCalled();
  },
);

test("shared production seam aborts background preparation and requires a fresh candidate", async () => {
  let resolve = () => {};
  const pending = new Promise<void>((yes) => {
    resolve = yes;
  });
  const signals: AbortSignal[] = [];
  const scene = sharedPresentation({
    prepare: (_candidate, signal) => {
      signals.push(signal);
      return pending;
    },
  });
  const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(true);
  fireEvent(document, new Event("visibilitychange"));
  await act(async () => {
    resolve();
  });
  hidden.mockReturnValue(false);
  fireEvent(document, new Event("visibilitychange"));
  await act(async () => {});
  expect(signals.every((signal) => signal.aborted)).toBe(true);
  expect(scene.session.acknowledge).not.toHaveBeenCalled();
  expect(scene.session.fail).not.toHaveBeenCalled();
});

test("shared probe preserves a harmless fold cue when the real left remains readable", () => {
  const scene = sharedPresentation({
    mutate: (element) => element.querySelector(".record-jacket")?.setAttribute("data-folding", ""),
  });
  expect(scene.session.acknowledge).toHaveBeenCalledOnce();
  expect(scene.settleReading).not.toHaveBeenCalled();
});

test("shared probe cannot acknowledge matching content on a back-facing left panel", () => {
  class SyntheticMatrix {
    m11 = 1;
    m12 = 0;
    m21 = 0;
    m22 = 1;
    m33: number;
    constructor(transform?: string) {
      this.m33 = transform?.includes("180deg") ? -1 : 1;
    }
    multiply(other: SyntheticMatrix) {
      this.m33 *= other.m33;
      return this;
    }
  }
  vi.stubGlobal("DOMMatrix", SyntheticMatrix);
  const scene = sharedPresentation({
    mutate: (element) => {
      const face = element.querySelector<HTMLElement>('[data-record-panel="left"]');
      if (!face) throw new Error("Missing synthetic left face");
      face.style.backfaceVisibility = "hidden";
      face.style.transform = "rotateY(180deg)";
    },
  });
  expect(scene.session.acknowledge).not.toHaveBeenCalled();
  expect(scene.settleReading).not.toHaveBeenCalled();
});

test.each(["small-spread", "mirrored", "skewed", "individual-scale", "individual-rotate"] as const)(
  "full-size left rejects a %s plane despite an unchanged bounding box",
  (condition) => {
    class SyntheticMatrix {
      m11 = 1;
      m12 = 0;
      m13 = 0;
      m21 = 0;
      m22 = 1;
      m23 = 0;
      m33 = 1;
      constructor(value?: string) {
        if (value?.match(/^scale\(0?\.5\)$/)) this.m11 = this.m22 = 0.5;
        if (value === "scaleX(-1)") this.m11 = -1;
        if (value === "skewX(20deg)") this.m21 = 0.36;
      }
      multiply(other: SyntheticMatrix) {
        this.m21 += other.m21;
        this.m11 *= other.m11;
        this.m22 *= other.m22;
        return this;
      }
    }
    vi.stubGlobal("DOMMatrix", SyntheticMatrix);
    const scene = sharedPresentation({
      mutate: (element) => {
        const left = element.querySelector<HTMLElement>('[data-record-panel="left"]');
        if (!left) throw new Error("Missing synthetic left panel");
        if (condition === "small-spread") left.style.transform = "scale(.5)";
        if (condition === "mirrored") left.style.transform = "scaleX(-1)";
        if (condition === "skewed") left.style.transform = "skewX(20deg)";
        if (condition === "individual-scale") left.style.scale = ".5";
        if (condition === "individual-rotate") left.style.rotate = "y 30deg";
      },
    });
    expect(scene.session.acknowledge).not.toHaveBeenCalled();
    expect(scene.settleReading).not.toHaveBeenCalled();
  },
);

test.each(["viewport", "clipping-ancestor"] as const)(
  "full-size left requires its reading aperture to fit the %s",
  (condition) => {
    const scene = sharedPresentation({
      mutate: (element) => {
        const left = element.querySelector<HTMLElement>('[data-record-panel="left"]');
        if (!left) throw new Error("Missing synthetic left panel");
        const target = condition === "viewport" ? left : element;
        const bounds = target.getBoundingClientRect();
        target.getBoundingClientRect = () => ({
          x: condition === "viewport" ? -100 : bounds.x,
          y: bounds.y,
          left: condition === "viewport" ? -100 : bounds.left,
          right: condition === "viewport" ? 205 : 200,
          top: bounds.top,
          bottom: bounds.bottom,
          width: condition === "viewport" ? bounds.width : 165,
          height: bounds.height,
          toJSON: () => ({}),
        });
        if (condition === "clipping-ancestor") element.style.overflowX = "hidden";
      },
    });
    expect(scene.session.acknowledge).not.toHaveBeenCalled();
  },
);

test("opposing jacket half-turns compose to a full-size frontal reading plane", () => {
  class SyntheticMatrix {
    m11 = 1;
    m12 = 0;
    m13 = 0;
    m21 = 0;
    m22 = 1;
    m23 = 0;
    m33 = 1;
    constructor(value?: string) {
      if (value?.includes("180deg")) this.m11 = this.m33 = -1;
    }
    multiply(other: SyntheticMatrix) {
      this.m11 *= other.m11;
      this.m33 *= other.m33;
      return this;
    }
  }
  vi.stubGlobal("DOMMatrix", SyntheticMatrix);
  const scene = sharedPresentation({
    mutate: (element) => {
      const leaf = element.querySelector<HTMLElement>(".record-jacket__front-leaf");
      const inner = element.querySelector<HTMLElement>(".record-jacket__front-inner");
      if (!leaf || !inner) throw new Error("Missing synthetic folding jacket");
      leaf.style.transform = "rotateY(-180deg)";
      inner.style.transform = "rotateY(180deg)";
      inner.style.backfaceVisibility = "hidden";
    },
  });
  expect(scene.session.acknowledge).toHaveBeenCalledOnce();
  expect(scene.settleReading).not.toHaveBeenCalled();
});

test("clipping uses the client scrollport rather than the larger border box", () => {
  const scene = sharedPresentation({
    mutate: (element) => {
      element.style.overflowX = "auto";
      Object.defineProperties(element, {
        offsetWidth: { configurable: true, value: 305 },
        clientWidth: { configurable: true, value: 285 },
        clientLeft: { configurable: true, value: 2 },
      });
    },
  });
  expect(scene.session.acknowledge).not.toHaveBeenCalled();
});

function movingPresentation({ incompleteRight = false }: { incompleteRight?: boolean } = {}) {
  let fullSize = false;
  let frameId = 0;
  const frames = new Map<number, FrameRequestCallback>();
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    frames.set(++frameId, callback);
    return frameId;
  });
  vi.stubGlobal("cancelAnimationFrame", (id: number) => frames.delete(id));
  const animation = Object.assign(new EventTarget(), {
    pending: false,
    playState: "running",
    playbackRate: 1,
    effect: { getComputedTiming: () => ({ endTime: 900 }) },
  });
  const scene = sharedPresentation({
    mutate: (element) => {
      const root = element.closest(".record-scene__held")?.parentElement;
      const left = element.querySelector<HTMLElement>('[data-record-panel="left"]');
      const note = element.querySelector<HTMLElement>('[data-readable="note"]');
      if (!root || !left || !note) throw new Error("Missing synthetic moving presentation");
      Object.assign(root, { getAnimations: () => [animation] });
      Object.defineProperty(left, "offsetWidth", { configurable: true, value: 305 });
      Object.defineProperty(left, "offsetHeight", { configurable: true, value: 305 });
      left.getBoundingClientRect = () => {
        const size = fullSize ? 305 : 152.5;
        return {
          x: 35,
          y: 170,
          left: 35,
          top: 170,
          right: 35 + size,
          bottom: 170 + size,
          width: size,
          height: size,
          toJSON: () => ({}),
        };
      };
      if (incompleteRight) note.hidden = true;
    },
  });
  const sample = () => {
    const pending = [...frames.values()];
    frames.clear();
    act(() => pending.forEach((callback) => callback(0)));
  };
  return {
    ...scene,
    animation,
    frames,
    sample,
    presentFullSize: () => {
      fullSize = true;
    },
  };
}

test("natural layout settlement grants O from a sampled full-size presentation without an animation completion", () => {
  const scene = movingPresentation();
  expect(scene.session.acknowledge).not.toHaveBeenCalled();
  scene.sample();
  expect(scene.session.acknowledge).not.toHaveBeenCalled();
  expect(scene.settleReading).not.toHaveBeenCalled();
  scene.presentFullSize();
  scene.sample();
  expect(scene.animation.playState).toBe("running");
  expect(scene.session.acknowledge).toHaveBeenCalledOnce();
  expect(scene.frames.size).toBe(0);
});

test("bounded geometry sampling keeps late natural settlement observable without treating completion as truth", async () => {
  const scene = movingPresentation();
  for (let index = 0; index < 300; index++) scene.sample();
  expect(scene.frames.size).toBe(0);
  expect(scene.session.acknowledge).not.toHaveBeenCalled();
  scene.animation.playState = "finished";
  await act(async () => {
    scene.animation.dispatchEvent(new Event("finish"));
  });
  expect(scene.session.acknowledge).not.toHaveBeenCalled();
  scene.presentFullSize();
  await act(async () => {
    scene.animation.dispatchEvent(new Event("cancel"));
  });
  expect(scene.session.acknowledge).toHaveBeenCalledOnce();
});

test("full-size natural settlement still rejects incomplete right content and rechecks its repair", async () => {
  const scene = movingPresentation({ incompleteRight: true });
  scene.presentFullSize();
  scene.sample();
  expect(scene.session.acknowledge).not.toHaveBeenCalled();
  scene.animation.playState = "finished";
  scene.sample();
  expect(scene.frames.size).toBe(0);
  await act(async () => {
    requiredElement('[data-readable="note"]').hidden = false;
  });
  expect(scene.session.acknowledge).toHaveBeenCalledOnce();
});

test.each(["viewport-resize", "viewport-scroll", "scroll", "resize"] as const)(
  "%s rechecks actual geometry after motion sampling has stopped",
  (event) => {
    const viewport = Object.assign(new EventTarget(), {
      offsetLeft: 0,
      offsetTop: 0,
      width: 375,
      height: 667,
      scale: 1,
    });
    vi.stubGlobal("visualViewport", viewport);
    const scene = movingPresentation();
    scene.animation.playState = "finished";
    scene.sample();
    expect(scene.frames.size).toBe(0);
    expect(scene.session.acknowledge).not.toHaveBeenCalled();
    scene.presentFullSize();
    act(() => {
      if (event.startsWith("viewport-")) viewport.dispatchEvent(new Event(event.slice(9)));
      else if (event === "scroll")
        requiredElement('[data-record-panel="left"]').dispatchEvent(new Event("scroll"));
      else window.dispatchEvent(new Event("resize"));
    });
    expect(scene.session.acknowledge).toHaveBeenCalledOnce();
    scene.session.authorize.mockClear();
    act(() => {
      viewport.dispatchEvent(new Event("resize"));
      viewport.dispatchEvent(new Event("scroll"));
      window.dispatchEvent(new Event("resize"));
      document.dispatchEvent(new Event("scroll"));
      document.dispatchEvent(new Event("visibilitychange"));
      requiredElement(".record-scene__held").dispatchEvent(
        new Event("animationend", { bubbles: true }),
      );
    });
    expect(scene.session.authorize).not.toHaveBeenCalled();
  },
);

test.each(["invalidated", "hidden", "unmounted"] as const)(
  "%s moving presentation cannot gain O from late geometry or completion",
  async (condition) => {
    const scene = movingPresentation();
    if (condition === "invalidated") scene.invalidate();
    if (condition === "hidden") {
      vi.spyOn(document, "hidden", "get").mockReturnValue(true);
      fireEvent(document, new Event("visibilitychange"));
    }
    if (condition === "unmounted") scene.unmount();
    scene.presentFullSize();
    scene.sample();
    scene.animation.playState = "finished";
    await act(async () => {
      scene.animation.dispatchEvent(new Event("finish"));
    });
    expect(scene.frames.size).toBe(0);
    expect(scene.session.acknowledge).not.toHaveBeenCalled();
  },
);

test.each(["after-acknowledgement", "restored"] as const)(
  "retained %s rendering failure reports its fresh readable identity without another milestone",
  (origin) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const scene = sharedPresentation({ restored: origin === "restored" });
    const earned = scene.session.acknowledge.mock.calls.length;
    expect(earned).toBe(origin === "restored" ? 0 : 1);
    const readable: ReadableCandidate = {
      date: scene.candidate.date,
      discovery: scene.candidate.discovery,
      generation: scene.candidate.generation,
    };
    scene.retain(readable);
    function BrokenPanel(): ReactNode {
      throw new Error("Synthetic retained renderer failure");
    }
    scene.rerender(
      <StrictMode>
        <scene.Scene readableCandidate={readable}>
          <BrokenPanel />
        </scene.Scene>
      </StrictMode>,
    );
    expect(scene.session.fail).toHaveBeenCalledOnce();
    expect(scene.session.fail).toHaveBeenCalledWith(readable);
    expect(scene.session.fail).not.toHaveBeenCalledWith(scene.candidate);
    expect(scene.session.acknowledge).toHaveBeenCalledTimes(earned);
    expect(screen.getByRole("button", { name: "Put back" })).toBeTruthy();
    expect(screen.getByText("This record could not be presented.")).toBeTruthy();

    // The same generation does not identify a new retained view; object identity does.
    const refreshed: ReadableCandidate = { ...readable };
    scene.retain(refreshed);
    scene.rerender(
      <StrictMode>
        <scene.Scene readableCandidate={refreshed} />
      </StrictMode>,
    );
    expect(screen.queryByText("This record could not be presented.")).toBeNull();
    expect(requiredElement('[data-record-panel="left"]')).toBeTruthy();
    expect(scene.session.acknowledge).toHaveBeenCalledTimes(earned);
    expect(scene.session.fail).toHaveBeenCalledOnce();
  },
);

test.each(
  (["title", "nested-title", "right-note"] as const).flatMap((field) =>
    (["collapsed", "back-facing"] as const).map((transform) => ({ field, transform })),
  ),
)("required $field cannot acknowledge with a $transform text plane", ({ field, transform }) => {
  class SyntheticTextMatrix {
    m11 = 1;
    m12 = 0;
    m21 = 0;
    m22 = 1;
    m33 = 1;
    constructor(value?: string) {
      if (value === "scale(0)") this.m11 = this.m22 = 0;
      if (value === "rotateY(180deg)") this.m11 = this.m33 = -1;
    }
    multiply(other: SyntheticTextMatrix) {
      this.m11 *= other.m11;
      this.m22 *= other.m22;
      this.m33 *= other.m33;
      return this;
    }
  }
  vi.stubGlobal("DOMMatrix", SyntheticTextMatrix);
  const scene = sharedPresentation({
    mutate: (element) => {
      const target = element.querySelector<HTMLElement>(
        field === "right-note" ? '[data-readable="note"]' : '[data-readable="title"]',
      );
      if (!target) throw new Error("Missing synthetic required field");
      let surface = target;
      if (field === "nested-title") {
        surface = document.createElement("span");
        surface.textContent = target.textContent;
        target.replaceChildren(surface);
      }
      surface.style.transform = transform === "collapsed" ? "scale(0)" : "rotateY(180deg)";
      surface.style.backfaceVisibility = "hidden";
    },
  });
  expect(scene.session.acknowledge).not.toHaveBeenCalled();
});

test.each(["hidden", "clip", "auto", "scroll"] as const)(
  "inactive right content with overflow-y:%s is acknowledged only when fully scroll-reachable",
  (overflowY) => {
    const scene = sharedPresentation({
      mutate: (element) => {
        const right = element.querySelector<HTMLElement>('[data-record-panel="right"]');
        if (!right) throw new Error("Missing synthetic right panel");
        right.style.overflowY = overflowY;
        Object.defineProperty(right, "clientHeight", { configurable: true, value: 305 });
        Object.defineProperty(right, "scrollHeight", { configurable: true, value: 900 });
      },
    });
    expect(scene.session.acknowledge).toHaveBeenCalledTimes(
      overflowY === "auto" || overflowY === "scroll" ? 1 : 0,
    );
  },
);

test.each(["hidden", "auto"] as const)(
  "zero-metric concealed right with overflow-y:%s requires scroll-capable styling",
  (overflowY) => {
    const scene = sharedPresentation({
      mutate: (element) => {
        const right = element.querySelector<HTMLElement>('[data-record-panel="right"]');
        if (!right) throw new Error("Missing synthetic right panel");
        right.hidden = true;
        right.style.overflowY = overflowY;
        Object.defineProperty(right, "clientHeight", { configurable: true, value: 0 });
        Object.defineProperty(right, "scrollHeight", { configurable: true, value: 0 });
      },
    });
    expect(scene.session.acknowledge).toHaveBeenCalledTimes(overflowY === "auto" ? 1 : 0);
  },
);
