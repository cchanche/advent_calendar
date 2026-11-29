import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { RecordScene, type RecordSceneProps } from "../../src/components/RecordScene";
import { validateEdition } from "../../src/domain/edition";
import { createDeferred } from "../fixtures/browser";
import { createRecordOpeningFixture, createRecordProgress } from "../fixtures/record-opening";
import { createRecordWaapiDouble } from "../fixtures/record-opening-browser";

// T037 complements record-readiness's pending U/O return, hidden acknowledgement,
// unmount and same-date stale preparation cases. These are synthetic geometry and
// event-order checks, not evidence of painted iPhone Safari behavior.
let motion: ReturnType<typeof createRecordWaapiDouble>;
let preference: EventTarget & { matches: boolean };
let restoreAnimate: () => void;
let readable: boolean;

class SyntheticPointerEvent extends MouseEvent {
  readonly pointerId: number;
  readonly isPrimary: boolean;
  constructor(type: string, init: PointerEventInit = {}) {
    super(type, init);
    this.pointerId = init.pointerId ?? 1;
    this.isPrimary = init.isPrimary ?? true;
  }
}

function required(selector: string): HTMLElement {
  const element = document.querySelector<HTMLElement>(selector);
  if (!element) throw new Error("Missing synthetic interruption target");
  return element;
}

function panel(side: "left" | "right") {
  return required(`[data-record-panel="${side}"]`);
}

function operations(scene: ReturnType<typeof setup>) {
  return scene.onMilestone.mock.calls.map(([milestone]) => milestone.operation);
}

function swipe(side: "left" | "right") {
  const target = required('[data-record-panel][data-active="true"]');
  const start = side === "right" ? 250 : 100;
  const end = side === "right" ? 100 : 250;
  fireEvent.pointerDown(target, { pointerId: 2, clientX: start, clientY: 250 });
  fireEvent.pointerMove(target, { pointerId: 2, clientX: end, clientY: 250 });
  fireEvent.pointerUp(target, { pointerId: 2, clientX: end, clientY: 250 });
}

function outsideContact(target: Element) {
  const point = { pointerId: 4, clientX: 12, clientY: 80 };
  fireEvent.pointerDown(target, point);
  fireEvent.pointerUp(target, point);
  fireEvent.click(target, { ...point, detail: 1 });
}

beforeEach(() => {
  vi.useFakeTimers();
  readable = true;
  motion = createRecordWaapiDouble();
  preference = Object.assign(new EventTarget(), { matches: false });
  vi.stubGlobal("PointerEvent", SyntheticPointerEvent);
  vi.stubGlobal("matchMedia", () => preference);
  vi.spyOn(document, "hidden", "get").mockReturnValue(false);
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  vi.spyOn(window, "innerWidth", "get").mockReturnValue(375);
  vi.spyOn(window, "innerHeight", "get").mockReturnValue(667);
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    // A folded/scaled reading plane is not a usable full-sized panel. Keeping
    // readability independently switchable proves cancellation alone grants no O.
    const scaled =
      this.matches('[data-record-panel][data-active="true"]') &&
      (!readable || !!this.closest("[data-folding]"));
    return new DOMRect(35, 170, scaled ? 152.5 : 305, scaled ? 152.5 : 305);
  });
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(305);
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(305);
  const original = Object.getOwnPropertyDescriptor(Element.prototype, "animate");
  Object.defineProperty(Element.prototype, "animate", {
    configurable: true,
    value: function (this: Element) {
      return motion.animate(this);
    },
  });
  restoreAnimate = () => {
    if (original) Object.defineProperty(Element.prototype, "animate", original);
    else Reflect.deleteProperty(Element.prototype, "animate");
  };
});

afterEach(() => {
  cleanup();
  restoreAnimate();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

function setup(overrides: Partial<RecordSceneProps> = {}) {
  const fixture = createRecordOpeningFixture();
  const validated = validateEdition(fixture.edition);
  if (!validated.ok) throw new Error("Invalid synthetic interruption fixture");
  const onMilestone = vi.fn();
  let props: RecordSceneProps = {
    edition: validated.edition,
    today: "2026-12-16",
    progress: createRecordProgress({ editionId: validated.edition.id }),
    artworkUrl: () => undefined,
    onMilestone,
    reducedMotion: false,
    ...overrides,
  };
  const rendered = render(<RecordScene {...props} />);
  const click = async (selector: string) => {
    await act(async () => {
      fireEvent.click(required(selector));
    });
  };
  return {
    ...rendered,
    onMilestone,
    pickup: () => click(`[data-record-slot="${fixture.dates.artworkAbsent}"] button`),
    activate: () => click("[data-record-object]"),
    update(next: Partial<RecordSceneProps>) {
      props = { ...props, ...next };
      rendered.rerender(<RecordScene {...props} />);
    },
  };
}

async function opening(scene: ReturnType<typeof setup>) {
  await scene.pickup();
  await scene.activate();
  expect(operations(scene)).toEqual(["unwrap"]);
  await scene.activate();
  expect(required("[data-pose]").dataset.pose).toBe("inside");
  expect(required(".record-scene__held .record-jacket").hasAttribute("data-folding")).toBe(true);
  expect(operations(scene)).toEqual(["unwrap"]);
}

function switchPreference(scene: ReturnType<typeof setup>, source: "controlled" | "native") {
  if (source === "controlled") scene.update({ reducedMotion: true });
  else {
    preference.matches = true;
    preference.dispatchEvent(new Event("change"));
  }
}

test.each(["controlled", "native"] as const)(
  "%s reduced motion settles the same fold pose but waits for actual readable geometry",
  async (source) => {
    const scene = setup();
    await opening(scene);
    const jacket = required(".record-scene__held .record-jacket");
    const fold = motion.animations.filter(
      ({ element, cancelled }) =>
        !cancelled && element.matches(".record-jacket__front-leaf, .record-jacket__body"),
    );
    expect(fold).toHaveLength(2);
    readable = false;
    await act(async () => switchPreference(scene, source));
    expect(fold.every(({ cancelled }) => cancelled)).toBe(true);
    expect(jacket.hasAttribute("data-folding")).toBe(false);
    expect(panel("left").dataset.active).toBe("true");
    expect(operations(scene)).toEqual(["unwrap"]);
    await act(async () => {
      readable = true;
      fireEvent.resize(window);
    });
    expect(operations(scene)).toEqual(["unwrap", "open"]);
    expect(required(".record-scene__held .record-jacket")).toBe(jacket);
    await act(async () => swipe("right"));
    expect(panel("right").dataset.active).toBe("true");
    expect(operations(scene)).toEqual(["unwrap", "open"]);
  },
);

test.each(["controlled", "native"] as const)(
  "%s preference preserves selected right and consumes a contact begun during panel travel",
  async (source) => {
    const scene = setup();
    await opening(scene);
    // First reading contact settles the opening and cannot also switch panels.
    await act(async () => swipe("right"));
    expect(panel("left").dataset.active).toBe("true");
    expect(operations(scene)).toEqual(["unwrap", "open"]);
    await act(async () => swipe("right"));
    const right = panel("right");
    expect(right.dataset.active).toBe("true");
    const travel = [...motion.animations]
      .reverse()
      .find(({ element, cancelled }) => !cancelled && element.matches(".record-jacket__body"));
    expect(travel).toBeDefined();
    // Preference first cancels the same-pose travel. The already-started contact
    // settled that cue, so its later pointerup must not become a left swipe.
    fireEvent.pointerDown(right, { pointerId: 3, clientX: 100, clientY: 250 });
    await act(async () => switchPreference(scene, source));
    expect(travel?.cancelled).toBe(true);
    fireEvent.pointerUp(right, { pointerId: 3, clientX: 250, clientY: 250 });
    expect(right.dataset.active).toBe("true");
    await act(async () => swipe("left"));
    expect(panel("left").dataset.active).toBe("true");
    expect(operations(scene)).toEqual(["unwrap", "open"]);
  },
);

test.each(["controlled", "native"] as const)(
  "%s preference cancels selected-right travel without needing another contact",
  async (source) => {
    const scene = setup();
    await opening(scene);
    await act(async () => swipe("right"));
    await act(async () => swipe("right"));
    const right = panel("right");
    const travel = [...motion.animations]
      .reverse()
      .find(({ element, cancelled }) => !cancelled && element.matches(".record-jacket__body"));
    expect(travel).toBeDefined();
    await act(async () => switchPreference(scene, source));
    expect(travel?.cancelled).toBe(true);
    expect(right.dataset.active).toBe("true");
    expect(operations(scene)).toEqual(["unwrap", "open"]);
  },
);

test.each(["unwrap", "fold", "panel"] as const)(
  "fresh outside return during %s decoration wins over stale finish and repeated input",
  async (phase) => {
    const scene = setup();
    await scene.pickup();
    await scene.activate();
    if (phase !== "unwrap") await scene.activate();
    if (phase === "panel") {
      await act(async () => swipe("right"));
      await act(async () => swipe("right"));
    }
    const expected = phase === "panel" ? ["unwrap", "open"] : ["unwrap"];
    const stale = motion.animations
      .filter(({ cancelled }) => !cancelled)
      .map(({ animation }) => ({
        animation,
        finish: animation.onfinish,
      }));
    expect(stale.length).toBeGreaterThan(0);
    await act(async () => outsideContact(screen.getByRole("button", { name: "Put back" })));
    expect(operations(scene)).toEqual(expected);
    const outside = screen.queryByRole("button", { name: "Put back" });
    if (outside) await act(async () => outsideContact(outside));
    expect(required("[data-pose]").dataset.pose).toBe("collection");
    await scene.pickup();
    await act(async () => {
      for (const { animation, finish } of stale)
        finish?.call(animation, new Event("finish") as AnimationPlaybackEvent);
    });
    expect(required("[data-pose]").dataset.pose).toBe("held-closed");
    expect(operations(scene)).toEqual(expected);
    expect(document.querySelectorAll(".record-scene__held .record-jacket")).toHaveLength(1);
  },
);

test.each(["unwrap", "open"] as const)(
  "rapid fresh actions and decoration deadlines cannot promote pending %s readiness",
  async (operation) => {
    const pending = createDeferred<void>();
    const prepare = vi.fn<NonNullable<RecordSceneProps["preparePresentation"]>>((candidate) =>
      candidate.operation === operation ? pending.promise : undefined,
    );
    const scene = setup({ preparePresentation: prepare });
    await scene.pickup();
    await scene.activate();
    if (operation === "open") await scene.activate();
    const count = prepare.mock.calls.length;
    const expected = operation === "unwrap" ? [] : ["unwrap"];
    if (operation === "unwrap") {
      await scene.activate();
      await scene.activate();
      expect(required("[data-pose]").dataset.pose).toBe("held-closed");
    } else {
      await act(async () => swipe("right"));
      await act(async () => swipe("right"));
      expect(panel("left").dataset.active).toBe("true");
    }
    await act(async () => {
      vi.advanceTimersByTime(10_000);
    });
    expect(prepare).toHaveBeenCalledTimes(count);
    expect(operations(scene)).toEqual(expected);
    await act(async () => pending.resolve(undefined));
    expect(operations(scene)).toEqual(operation === "unwrap" ? ["unwrap"] : ["unwrap", "open"]);
  },
);

test.each([
  "missing",
  "throwing",
  "throwing finished getter",
  "cancellation event",
  "eager cancellation rejection",
  "eager eventless rejection",
] as const)(
  "%s animation API leaves readiness and immediate return usable without unhandled rejection",
  async (failure) => {
    if (failure === "missing") Reflect.deleteProperty(Element.prototype, "animate");
    if (failure === "throwing")
      Object.defineProperty(Element.prototype, "animate", {
        configurable: true,
        value: () => {
          throw new Error("Synthetic animate failure");
        },
      });
    if (failure === "throwing finished getter")
      Object.defineProperty(Element.prototype, "animate", {
        configurable: true,
        value: function (this: Element) {
          const animation = motion.animate(this);
          // The double's nonconfigurable finished property stays untouched;
          // expose this adapter failure through a wrapper around its owned handle.
          return Object.create(animation, {
            finished: {
              get() {
                throw new Error("Synthetic finished getter failure");
              },
            },
          }) as Animation;
        },
      });
    if (failure.startsWith("eager")) motion = createRecordWaapiDouble({ eagerFinished: true });
    const prepared = createDeferred<void>();
    const scene = setup({
      preparePresentation: (candidate) =>
        candidate.operation === "open" ? prepared.promise : undefined,
    });
    await scene.pickup();
    await scene.activate();
    await scene.activate();
    if (failure === "throwing finished getter") {
      const created = motion.animations.filter(({ element }) =>
        element.matches(
          ".record-jacket__wrapping, .record-jacket__front-leaf, .record-jacket__body",
        ),
      );
      expect(created.length).toBeGreaterThan(0);
      expect(created.every(({ cancelled }) => cancelled)).toBe(true);
      expect(required(".record-scene__held .record-jacket").hasAttribute("data-folding")).toBe(
        false,
      );
    }
    if (failure === "cancellation event" || failure === "eager cancellation rejection") {
      const active = motion.animations.filter(({ cancelled }) => !cancelled);
      expect(active.length).toBeGreaterThan(0);
      await act(async () => {
        for (const animation of active) animation.fail();
      });
      expect(active.every(({ cancelled }) => cancelled)).toBe(true);
    }
    if (failure === "eager eventless rejection") {
      const active = motion.animations.filter(({ cancelled }) => !cancelled);
      expect(active.length).toBeGreaterThan(0);
      await act(async () => {
        for (const animation of active) animation.rejectFinished();
      });
      expect(active.every(({ cancelled }) => !cancelled)).toBe(true);
      expect(operations(scene)).toEqual(["unwrap"]);
      // Neither finish nor cancel fires. The bounded decorative deadline still
      // releases handles, without substituting for the pending presentation.
      await act(async () => {
        vi.advanceTimersByTime(2_000);
      });
      expect(active.every(({ cancelled }) => cancelled)).toBe(true);
    }
    expect(operations(scene)).toEqual(["unwrap"]);
    await act(async () => prepared.resolve(undefined));
    expect(operations(scene)).toEqual(["unwrap", "open"]);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Put back" })));
    const outside = screen.queryByRole("button", { name: "Put back" });
    if (outside) await act(async () => fireEvent.click(outside));
    expect(required("[data-pose]").dataset.pose).toBe("collection");
    expect(operations(scene)).toEqual(["unwrap", "open"]);
    // Vitest itself observes uncaught promise rejection; no test-owned catch or
    // global suppression masks the eager adapter's cancellation failure.
  },
);
