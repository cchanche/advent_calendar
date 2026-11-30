import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vite-plus/test";
import { recordFoldParts, recordFoldTracks, sampleRecordFold } from "../../src/browser/record-fold";
import {
  useRecordSceneMotion,
  type RecordSceneHolder,
  type RecordSceneMotionPhase,
} from "../../src/browser/useRecordSceneMotion";

interface ControlledAnimation {
  element: HTMLElement;
  frames: Keyframe[];
  options: KeyframeAnimationOptions;
  finish: () => void;
  cancel: ReturnType<typeof vi.fn>;
  captureFinish: () => () => void;
}

let fixture: HTMLDivElement;
let animations: ControlledAnimation[];

beforeEach(() => {
  fixture = document.createElement("div");
  document.body.append(fixture);
  animations = [];
  vi.spyOn(document, "hidden", "get").mockReturnValue(false);
  vi.stubGlobal("visualViewport", {
    offsetLeft: 0,
    offsetTop: 0,
    width: 375,
    height: 667,
    scale: 1,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  });
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  // These regressions exercise endpoint ownership and displacement, not matrix
  // projection. All fixture surfaces have an identity orientation.
  vi.stubGlobal(
    "DOMMatrix",
    class {
      m41 = 0;
      m42 = 0;
      m43 = 0;
      toString() {
        return `matrix(1, 0, 0, 1, ${this.m41}, ${this.m42})`;
      }
    },
  );
});

afterEach(() => {
  cleanup();
  fixture.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function element(rect: () => DOMRect): HTMLDivElement {
  const node = document.createElement("div");
  node.style.transform = "none";
  node.style.transformOrigin = "50px 50px";
  fixture.append(node);
  node.getBoundingClientRect = rect;
  Object.defineProperties(node, {
    offsetWidth: { get: () => rect().width },
    offsetHeight: { get: () => rect().height },
  });
  node.animate = (frames, options) => {
    const cancel = vi.fn();
    const animation = {
      onfinish: null,
      oncancel: null,
      cancel,
    } as unknown as Animation;
    animations.push({
      element: node,
      frames: frames as Keyframe[],
      options: options as KeyframeAnimationOptions,
      cancel,
      captureFinish: () => {
        const callback = animation.onfinish;
        return () => callback?.call(animation, new Event("finish") as AnimationPlaybackEvent);
      },
      finish: () => {
        animation.onfinish?.call(animation, new Event("finish") as AnimationPlaybackEvent);
      },
    });
    return animation;
  };
  return node;
}

describe("study-paced holder positioning", () => {
  function positioningScene(reducedMotion = false) {
    let scrollTop = 0;
    const frames = new Map<number, FrameRequestCallback>();
    let nextFrame = 0;
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
      frames.set(++nextFrame, callback);
      return nextFrame;
    });
    vi.stubGlobal("cancelAnimationFrame", (id: number) => frames.delete(id));
    const source = {
      id: "synthetic-date",
      anchor: element(() => new DOMRect(100, 700 - scrollTop, 100, 100)),
      divider: element(() => new DOMRect(90, 750 - scrollTop, 120, 80)),
    };
    const travel = element(() => new DOMRect(50, 200, 200, 200));
    const tilt = element(() => new DOMRect(50, 200, 200, 200));
    const veil = element(() => new DOMRect(0, 0, 375, 667));
    const onSettled = vi.fn();
    const { result, unmount } = renderHook(() =>
      useRecordSceneMotion({
        travel: { current: travel },
        tilt: { current: tilt },
        hinge: { current: null },
        veil: { current: veil },
        getHolder: () => source,
        collection: {
          getScrollTop: () => scrollTop,
          getMaxScrollTop: () => 1000,
          scrollTo: (top) => {
            scrollTop = top;
          },
        },
        reducedMotion,
        onSettled,
      }),
    );
    act(() => {
      result.current.captureSource(source);
    });
    return {
      motion: result.current,
      travel,
      veil,
      onSettled,
      unmount,
      frames,
      getScroll: () => scrollTop,
      displace: () => {
        scrollTop = 0;
      },
      async frame(now: number) {
        await act(async () => {
          const callbacks = [...frames.values()];
          frames.clear();
          callbacks.forEach((callback) => callback(now));
        });
      },
    };
  }

  test.each(["pickup", "return"])(
    "%s scrolls with the study pacing before record travel",
    async (direction) => {
      const scene = positioningScene();
      if (direction === "return") {
        act(() => {
          void scene.motion.pickUp();
          scene.motion.settle();
        });
        scene.displace();
      }
      act(() => {
        void (direction === "pickup" ? scene.motion.pickUp() : scene.motion.putBack());
      });
      const phase = direction === "pickup" ? "positioning-pickup" : "positioning-return";
      expect(scene.motion.getPhase()).toBe(phase);
      expect(scene.getScroll()).toBe(0);
      const initialPose = scene.travel.style.transform;
      await scene.frame(0);
      await scene.frame(180);
      expect(scene.motion.getPhase()).toBe(phase);
      expect(scene.getScroll()).toBeCloseTo(195.125);
      if (direction === "pickup") {
        expect(scene.travel.style.transform).not.toBe(initialPose);
        expect(scene.veil.style.opacity).toBe("0");
      } else expect(scene.travel.style.transform).toBe(initialPose);
      await scene.frame(360);
      expect(scene.getScroll()).toBe(223);
      expect(scene.motion.getPhase()).toBe(direction === "pickup" ? "extracting" : "approaching");
      expect(scene.frames.size).toBe(0);
    },
  );

  test.each(["settle", "rebase", "dispose"] as const)(
    "%s cancels pending scroll frames",
    async (action) => {
      const scene = positioningScene();
      let pickup: Promise<void> | undefined;
      act(() => {
        pickup = scene.motion.pickUp();
      });
      await scene.frame(0);
      await scene.frame(90);
      const position = scene.getScroll();
      await act(async () => {
        scene.motion[action]();
        await pickup;
      });
      expect(scene.frames.size).toBe(0);
      await scene.frame(360);
      expect(scene.getScroll()).toBe(position);
      expect(scene.motion.getPhase()).toBe(action === "dispose" ? "idle" : "held");
    },
  );

  test("reduced motion positions immediately without scheduling scroll frames", async () => {
    const scene = positioningScene(true);
    await act(async () => {
      await scene.motion.pickUp();
    });
    expect(scene.getScroll()).toBe(223);
    expect(scene.motion.getPhase()).toBe("held");
    scene.displace();
    await act(async () => {
      await scene.motion.putBack();
    });
    expect(scene.getScroll()).toBe(223);
    expect(scene.motion.getPhase()).toBe("idle");
    expect(scene.frames.size).toBe(0);
  });

  test("return supersedes pickup while its holder is still scrolling into view", async () => {
    const scene = positioningScene();
    let pickup: Promise<void> | undefined;
    act(() => {
      pickup = scene.motion.pickUp();
    });
    await scene.frame(0);
    await scene.frame(90);
    await act(async () => {
      void scene.motion.putBack();
      await pickup;
    });
    expect(scene.motion.getPhase()).toBe("positioning-return");
    expect(scene.frames.size).toBe(1);
    await scene.frame(100);
    await scene.frame(460);
    expect(scene.motion.getPhase()).toBe("approaching");
    await finishAnimations();
    await finishAnimations();
    expect(scene.onSettled.mock.calls).toEqual([["collection"]]);
    expect(scene.frames.size).toBe(0);
  });

  test.each(["pickup", "return"])(
    "stalled %s frames settle by the study deadline",
    async (direction) => {
      vi.useFakeTimers();
      try {
        const scene = positioningScene();
        if (direction === "return") {
          act(() => {
            void scene.motion.pickUp();
            scene.motion.settle();
          });
          scene.onSettled.mockClear();
        }
        let handling: Promise<void> | undefined;
        act(() => {
          handling = direction === "pickup" ? scene.motion.pickUp() : scene.motion.putBack();
        });
        await act(async () => {
          await vi.advanceTimersByTimeAsync(900);
          await handling;
        });
        expect(scene.motion.getPhase()).toBe(direction === "pickup" ? "held" : "idle");
        expect(scene.onSettled.mock.calls).toEqual([
          [direction === "pickup" ? "held" : "collection"],
        ]);
        expect(scene.frames.size).toBe(0);
        scene.unmount();
      } finally {
        vi.useRealTimers();
      }
    },
  );
});

async function finishAnimations() {
  const running = animations.splice(0);
  await act(async () => {
    running.forEach((animation) => animation.finish());
  });
  return running;
}

async function inserting(interruptPickup = false) {
  let displacement = 0;
  let scrollTop = 100;
  const makeHolder = (): RecordSceneHolder => ({
    id: "synthetic-date",
    anchor: element(() => new DOMRect(100, 250 + displacement, 100, 100)),
    divider: element(() => new DOMRect(90, 300 + displacement, 120, 80)),
  });
  let current: RecordSceneHolder | null = makeHolder();
  const source = current;
  if (interruptPickup) {
    const style = document.createElement("style");
    style.textContent = ".synthetic-source-anchor { transform: translateY(-12px); }";
    fixture.append(style);
    source.anchor.className = "synthetic-source-anchor";
    source.anchor.style.removeProperty("transform");
  }
  const travel = element(() => new DOMRect(50, 200, 200, 200));
  const tilt = element(() => new DOMRect(50, 200, 200, 200));
  const hinge = element(() => new DOMRect(50, 200, 200, 200));
  const veil = element(() => new DOMRect(0, 0, 375, 667));
  const onSettled = vi.fn();
  const getHolder = vi.fn((id: string) => (id === "synthetic-date" ? current : null));
  const scrollTo = vi.fn((top: number) => {
    scrollTop = top;
  });
  const { result, unmount } = renderHook(() =>
    useRecordSceneMotion({
      travel: { current: travel },
      tilt: { current: tilt },
      hinge: { current: hinge },
      veil: { current: veil },
      getHolder,
      collection: {
        getScrollTop: () => scrollTop,
        getMaxScrollTop: () => 1000,
        scrollTo,
      },
      onSettled,
    }),
  );
  let pickup: Promise<void> | undefined;
  act(() => {
    result.current.captureSource(source);
    pickup = result.current.pickUp();
  });
  if (interruptPickup) {
    expect(result.current.getPhase()).toBe("extracting");
    expect(source.anchor.style.transform).toBe("translateY(-12px)");
  } else {
    await act(async () => {
      result.current.settle();
      await pickup;
    });
    expect(result.current.getPhase()).toBe("held");
  }
  animations = [];
  onSettled.mockClear();
  let returning: Promise<void> | undefined;
  act(() => {
    returning = result.current.putBack();
  });
  await pickup;
  expect(result.current.getPhase()).toBe("approaching");
  await finishAnimations();
  expect(result.current.getPhase()).toBe("inserting");
  expect(animations).toHaveLength(1);
  return {
    motion: result.current,
    source,
    returning,
    onSettled,
    getHolder,
    scrollTo,
    travel,
    tilt,
    unmount,
    shift() {
      displacement = 40;
    },
    replace() {
      current?.anchor.remove();
      current?.divider.remove();
      current = makeHolder();
    },
    disconnect() {
      current?.anchor.remove();
    },
    lose() {
      current = null;
    },
    wrongDate() {
      current = { ...makeHolder(), id: "different-date" };
    },
  };
}

describe("record scene insertion endpoint ownership", () => {
  test("return during extraction releases source lift while preserving the scene endpoint", async () => {
    const scene = await inserting(true);
    const endpoint = scene.travel.style.transform;
    expect(scene.source.anchor.style.transform).toBe("translateY(-12px)");
    await finishAnimations();
    await scene.returning;
    expect(scene.onSettled.mock.calls).toEqual([["collection"]]);
    expect(scene.source.anchor.style.transform).toBe("");
    expect(getComputedStyle(scene.source.anchor).transform).toBe("translateY(-12px)");
    expect(scene.travel.style.transform).toBe(endpoint);
    scene.unmount();
    expect(scene.source.anchor.style.transform).toBe("");
    expect(scene.travel.style.transform).toBe("none");
  });

  test("hands back an unchanged selected holder once after insertion", async () => {
    const scene = await inserting();
    const endpoint = scene.travel.style.transform;
    const orientation = scene.tilt.style.transform;
    expect(endpoint).not.toBe("none");
    const completed = await finishAnimations();
    await scene.returning;
    expect(scene.motion.getPhase()).toBe("idle");
    expect(scene.onSettled.mock.calls).toEqual([["collection"]]);
    completed.forEach((animation) => animation.finish());
    expect(scene.onSettled).toHaveBeenCalledTimes(1);
    // The coordinator may commit unmount on a later frame. Until then the
    // inserted jacket must stay at its endpoint, not flash frontal/centered.
    expect(scene.travel.style.transform).toBe(endpoint);
    expect(scene.tilt.style.transform).toBe(orientation);
    expect(scene.travel.style.opacity).toBe("1");
    scene.unmount();
    expect(scene.travel.style.transform).toBe("none");
    expect(scene.tilt.style.transform).toBe("none");
    expect(scene.travel.style.opacity).toBe("");
  });

  test.each(["shift", "replace", "disconnect", "lose", "wrongDate"] as const)(
    "%s during insertion recovers before handing back the selected date",
    async (change) => {
      const scene = await inserting();
      scene.scrollTo.mockClear();
      scene[change]();
      const obsolete = await finishAnimations();
      expect(scene.motion.getPhase()).toBe("recovery");
      expect(scene.onSettled).not.toHaveBeenCalled();
      expect(
        animations.find((animation) => animation.element === scene.travel)?.frames.at(-1),
      ).toEqual({ opacity: "0" });
      expect(scene.getHolder.mock.calls.every(([id]) => id === "synthetic-date")).toBe(true);
      await finishAnimations();
      await scene.returning;
      expect(scene.motion.getPhase()).toBe("idle");
      expect(scene.onSettled.mock.calls).toEqual([["collection"]]);
      if (change === "lose" || change === "wrongDate") {
        expect(scene.scrollTo).not.toHaveBeenCalled();
        expect(scene.motion.getGeometry()?.returnTarget).toBeNull();
      }
      obsolete.forEach((animation) => animation.finish());
      expect(scene.onSettled).toHaveBeenCalledTimes(1);
      expect(scene.travel.style.opacity).toBe("0");
      scene.unmount();
      expect(scene.travel.style.opacity).toBe("");
      expect(scene.travel.style.transform).toBe("none");
    },
  );

  test("repeated return settles recovery immediately and rejects stale completion", async () => {
    const scene = await inserting();
    scene.shift();
    await finishAnimations();
    expect(scene.motion.getPhase()).toBe("recovery");
    const obsolete = animations.splice(0);
    await act(async () => {
      await scene.motion.putBack();
    });
    obsolete.forEach((animation) => animation.finish());
    await scene.returning;
    expect(scene.motion.getPhase()).toBe("idle");
    expect(scene.onSettled.mock.calls).toEqual([["collection"]]);
  });

  test("unmount during recovery cancels completion without an ownership handoff", async () => {
    const scene = await inserting();
    scene.replace();
    await finishAnimations();
    scene.unmount();
    await finishAnimations();
    await scene.returning;
    expect(scene.onSettled).not.toHaveBeenCalled();
  });
});

async function interruptiblePhase(phase: RecordSceneMotionPhase) {
  const preference = Object.assign(new EventTarget(), { matches: false });
  vi.stubGlobal("matchMedia", () => preference);
  const holder: RecordSceneHolder = {
    id: "synthetic-date",
    anchor: element(() => new DOMRect(100, 250, 100, 100)),
    divider: element(() => new DOMRect(90, 300, 120, 80)),
  };
  const travel = element(() => new DOMRect(50, 200, 200, 200));
  const tilt = element(() => new DOMRect(50, 200, 200, 200));
  const hinge = element(() => new DOMRect(50, 200, 200, 200));
  const body = element(() => new DOMRect(50, 200, 200, 200));
  const lean = element(() => new DOMRect(50, 200, 200, 200));
  const back = element(() => new DOMRect(50, 200, 200, 200));
  const inner = element(() => new DOMRect(50, 200, 200, 200));
  lean.className = "record-jacket__body";
  back.className = "record-jacket__back-leaf";
  inner.className = "record-jacket__back-inner";
  body.append(lean);
  lean.append(hinge, back);
  back.append(inner);
  const veil = element(() => new DOMRect(0, 0, 375, 667));
  const onSettled = vi.fn();
  const hook = renderHook(
    ({ reducedMotion }) =>
      useRecordSceneMotion({
        travel: { current: travel },
        tilt: { current: tilt },
        hinge: { current: hinge },
        body: { current: body },
        veil: { current: veil },
        getHolder: () => holder,
        collection: { getScrollTop: () => 100, getMaxScrollTop: () => 1000, scrollTo: vi.fn() },
        reducedMotion,
        onSettled,
      }),
    { initialProps: { reducedMotion: false } },
  );
  let pending: Promise<void> | undefined;
  act(() => {
    hook.result.current.captureSource(holder);
    pending = hook.result.current.pickUp();
  });
  if (phase === "centering") await finishAnimations();
  if (phase !== "extracting" && phase !== "centering") {
    await act(async () => {
      hook.result.current.settle();
      await pending;
    });
    animations = [];
    onSettled.mockClear();
    if (phase === "recovery") holder.anchor.remove();
    act(() => {
      pending = hook.result.current.putBack({ inside: phase === "gathering" });
    });
    if (phase === "inserting") await finishAnimations();
  }
  expect(hook.result.current.getPhase()).toBe(phase);
  return { ...hook, pending, onSettled, preference, travel, hinge, body, lean, back, inner };
}

function transformValues(transform: unknown, operation: string) {
  const argumentsText = String(transform).match(new RegExp(`${operation}\\(([^)]+)\\)`))?.[1];
  return argumentsText?.split(/,\s*/).map((value) => Number.parseFloat(value));
}

test("opening preserves the study pace and fitted overview inside an independent lean", async () => {
  const scene = await interruptiblePhase("centering");
  const { tracks, duration } = recordFoldTracks(recordFoldParts(scene.body, scene.hinge), true);
  expect(duration).toBe(900);
  expect(tracks.map(({ element }) => element)).toEqual([
    scene.body,
    scene.lean,
    scene.hinge,
    scene.back,
    scene.inner,
  ]);
  const position = tracks.find(({ element }) => element === scene.body)!;
  const hinge = tracks.find(({ element }) => element === scene.hinge)!;
  expect(position.frames.map(({ offset }) => offset)).toEqual([0, 0.24, 0.6, 0.7, 1]);
  expect(transformValues(position.frames[1].transform, "scale")).toEqual([0.94]);
  expect(transformValues(position.frames[2].transform, "translateX")).toEqual([50]);
  expect(transformValues(position.frames[2].transform, "scale")).toEqual([0.5]);
  expect(position.frames[3].transform).toBe(position.frames[2].transform);
  expect(transformValues(hinge.frames[2].transform, "rotateY")).toEqual([-168]);
  expect(hinge.frames[3].transform).toBe(hinge.frames[2].transform);
  expect(transformValues(position.final, "translateX")).toEqual([200]);
  expect(transformValues(hinge.final, "rotateY")).toEqual([-180]);
  const lean = tracks.find(({ element }) => element === scene.lean)!;
  expect(transformValues(lean.frames[1].transform, "rotateY")).toEqual([-16]);
  expect(transformValues(lean.frames[2].transform, "rotateY")).toEqual([-12]);
});

test.each(["left", "right"] as const)(
  "return from %s gathers all fold tracks concurrently before collection travel",
  async (panel) => {
    const scene = await interruptiblePhase("centering");
    await act(async () => {
      scene.result.current.settle();
      await scene.pending;
    });
    animations = [];
    scene.onSettled.mockClear();
    const readingBody = panel === "left" ? "translateX(200px)" : "none";
    let returning: Promise<void> | undefined;
    act(() => {
      returning = scene.result.current.putBack({
        inside: true,
        fromInside: { body: readingBody, hinge: "rotateY(-180deg)" },
      });
    });
    expect(animations.map(({ element }) => element)).toEqual([
      scene.body,
      scene.lean,
      scene.hinge,
      scene.back,
      scene.inner,
    ]);
    expect(
      animations.every(({ options }) => options.duration === 780 && options.easing === "linear"),
    ).toBe(true);
    const position = animations.find(({ element }) => element === scene.body)!;
    const hinge = animations.find(({ element }) => element === scene.hinge)!;
    expect(position.frames[0].transform).toBe(readingBody);
    expect(position.frames.map(({ offset }) => offset)).toEqual([0, 0.3, 0.38, 0.76, 1]);
    expect(transformValues(position.frames[1].transform, "scale")).toEqual([0.5]);
    expect(position.frames[2].transform).toBe(position.frames[1].transform);
    expect(transformValues(hinge.frames[1].transform, "rotateY")).toEqual([-168]);
    expect(hinge.frames[2].transform).toBe(hinge.frames[1].transform);
    expect(transformValues(hinge.frames[3].transform, "rotateY")).toEqual([-24]);
    expect(scene.travel.style.transform).toBe("none");
    expect(scene.result.current.getPhase()).toBe("gathering");
    expect(scene.onSettled).not.toHaveBeenCalled();

    // Position finishing alone must not start collection travel.
    await act(async () => position.finish());
    expect(scene.travel.style.transform).toBe("none");
    expect(scene.result.current.getPhase()).toBe("gathering");
    await finishAnimations();
    expect(transformValues(scene.hinge.style.transform, "rotateY")).toEqual([0]);
    expect(scene.body.style.transform).toBe("none");
    expect(scene.result.current.getPhase()).toBe("approaching");
    expect(animations.some((animation) => animation.element === scene.travel)).toBe(true);
    expect(scene.onSettled).not.toHaveBeenCalled();
    await finishAnimations();
    expect(scene.result.current.getPhase()).toBe("inserting");
    await finishAnimations();
    await returning;
    expect(scene.onSettled.mock.calls).toEqual([["collection"]]);
  },
);

test("interrupted gathering starts from every sampled transform and rejects stale completion", async () => {
  const scene = await interruptiblePhase("centering");
  await act(async () => {
    scene.result.current.settle();
    await scene.pending;
  });
  animations = [];
  scene.onSettled.mockClear();
  const parts = [scene.body, scene.lean, scene.hinge, scene.back, scene.inner];
  const samples = [
    "translateX(37px) scale(.73)",
    "rotateY(-9deg)",
    "rotateY(-81deg)",
    "translateZ(-1px)",
    "translateZ(.5px)",
  ];
  parts.forEach((part, index) => {
    part.style.transform = samples[index];
  });
  const sampled = parts.map((part) => getComputedStyle(part).transform);
  scene.body.setAttribute("data-folding", "");
  const fromInside = sampleRecordFold(scene.body, scene.hinge);
  let returning: Promise<void> | undefined;
  act(() => {
    returning = scene.result.current.putBack({ inside: true, fromInside });
  });
  expect(animations).toHaveLength(parts.length);
  for (const [index, part] of parts.entries()) {
    const animation = animations.find(({ element }) => element === part)!;
    expect(animation.options.duration).toBe(420);
    expect(animation.frames).toHaveLength(2);
    expect(animation.frames[0].transform).toBe(sampled[index]);
  }
  const stale = animations.map((animation) => animation.captureFinish());
  await act(async () => {
    scene.result.current.settle();
    await returning;
  });
  expect(animations.every(({ cancel }) => cancel.mock.calls.length === 1)).toBe(true);
  expect(scene.onSettled.mock.calls).toEqual([["collection"]]);
  await act(async () => stale.forEach((finish) => finish()));
  expect(scene.onSettled).toHaveBeenCalledTimes(1);
  expect(scene.body.style.transform).toBe("none");
});

describe("record motion interruption ownership", () => {
  const phases = [
    "extracting",
    "centering",
    "gathering",
    "approaching",
    "inserting",
    "recovery",
  ] as const;
  test.each(
    phases.flatMap((phase) =>
      (["controlled preference", "native preference", "viewport resize", "pagehide"] as const).map(
        (interruption) => ({ phase, interruption }),
      ),
    ),
  )(
    "$interruption settles $phase once and rejects captured obsolete completion",
    async ({ phase, interruption }) => {
      const scene = await interruptiblePhase(phase);
      const running = [...animations];
      const stale = running.map((animation) => animation.captureFinish());
      expect(running.length).toBeGreaterThan(0);
      await act(async () => {
        if (interruption === "controlled preference") scene.rerender({ reducedMotion: true });
        else if (interruption === "native preference") {
          scene.preference.matches = true;
          scene.preference.dispatchEvent(new Event("change"));
        } else
          window.dispatchEvent(
            new Event(interruption === "viewport resize" ? "resize" : "pagehide"),
          );
      });
      await scene.pending;
      const held = phase === "extracting" || phase === "centering";
      expect(scene.result.current.getPhase()).toBe(held ? "held" : "idle");
      expect(scene.onSettled.mock.calls).toEqual([[held ? "held" : "collection"]]);
      expect(running.every(({ cancel }) => cancel.mock.calls.length === 1)).toBe(true);
      if (!held) {
        expect(transformValues(scene.hinge.style.transform, "rotateY")).toEqual([0]);
        expect(scene.body.style.transform).toBe("none");
      }
      const endpoint = scene.travel.style.transform;
      await act(async () => stale.forEach((finish) => finish()));
      expect(scene.travel.style.transform).toBe(endpoint);
      expect(scene.onSettled).toHaveBeenCalledTimes(1);
      scene.unmount();
      expect(scene.travel.style.transform).toBe("none");
    },
  );
});
