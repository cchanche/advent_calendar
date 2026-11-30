import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vite-plus/test";
import { TurntableBackground } from "../../src/components/TurntableBackground";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function environment(decode = () => Promise.resolve()) {
  vi.stubGlobal(
    "Image",
    class {
      src = "";
      decode = decode;
    },
  );
  vi.spyOn(document, "hasFocus").mockReturnValue(true);
  vi.spyOn(document, "hidden", "get").mockReturnValue(false);
  vi.spyOn(document.documentElement, "scrollHeight", "get").mockReturnValue(5000);
  vi.stubGlobal("scrollY", 0);
  const viewport = Object.assign(new EventTarget(), { scale: 1 });
  vi.stubGlobal("visualViewport", viewport);
  const preference = Object.assign(new EventTarget(), { matches: false });
  vi.stubGlobal("matchMedia", () => preference);
  return { viewport, preference };
}

test("scroll turns the record and rim, while holding, zoom and reduced motion rebase without jumps", async () => {
  const { viewport, preference } = environment();
  const view = render(<TurntableBackground paused={false} />);
  await act(async () => {});
  const moving = view.container.querySelector<HTMLElement>(".turntable-background__moving")!;
  const assembly = view.container.querySelector<HTMLElement>(".turntable-background__assembly")!;
  expect(assembly.hidden).toBe(false);
  const scroll = async (top: number) => {
    vi.stubGlobal("scrollY", top);
    fireEvent.scroll(window);
    await act(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())));
  };
  await scroll(100);
  expect(moving.style.transform).toBe("rotate(18deg)");
  const fitted = assembly.style.transform;
  view.rerender(<TurntableBackground paused />);
  await scroll(600);
  expect(moving.style.transform).toBe("rotate(18deg)");
  view.rerender(<TurntableBackground paused={false} />);
  await scroll(700);
  expect(moving.style.transform).toBe("rotate(36deg)");
  preference.matches = true;
  preference.dispatchEvent(new Event("change"));
  await scroll(1000);
  expect(moving.style.transform).toBe("rotate(36deg)");
  preference.matches = false;
  preference.dispatchEvent(new Event("change"));
  viewport.scale = 2;
  await scroll(1300);
  expect(moving.style.transform).toBe("rotate(36deg)");
  viewport.scale = 1;
  viewport.dispatchEvent(new Event("resize"));
  await act(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())));
  await scroll(1200);
  expect(moving.style.transform).toBe("rotate(18deg)");
  expect(assembly.style.transform).toBe(fitted);
});

test("a missing photographic layer keeps the entire decoration hidden", async () => {
  environment(() => Promise.reject(new Error("Synthetic image failure")));
  const view = render(<TurntableBackground paused={false} />);
  await act(async () => {});
  expect(view.container.querySelector<HTMLElement>(".turntable-background__assembly")!.hidden).toBe(
    true,
  );
});

test("native momentum owns rotation between JS frames and freezes its sampled pose on pickup", async () => {
  environment();
  Object.defineProperty(document, "scrollingElement", {
    configurable: true,
    value: document.documentElement,
  });
  let progress = 0;
  const setKeyframes = vi.fn();
  class Effect {
    setKeyframes = setKeyframes;
    getComputedTiming() {
      return { progress };
    }
  }
  vi.stubGlobal("KeyframeEffect", Effect);
  vi.stubGlobal("ScrollTimeline", class {});
  const cancel = vi.fn();
  const animate = vi.fn(() => ({ effect: new Effect(), cancel }));
  const originalAnimate = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "animate");
  Object.defineProperty(HTMLElement.prototype, "animate", { configurable: true, value: animate });
  try {
    const view = render(<TurntableBackground paused={false} />);
    await act(async () => {});
    const moving = view.container.querySelector<HTMLElement>(".turntable-background__moving")!;
    expect(animate).toHaveBeenCalled();
    const frames = animate.mock.calls.length;
    setKeyframes.mockClear();
    const inline = moving.style.transform;
    // A native fling advances even before the next JS scroll callback.
    progress = 0.25;
    vi.stubGlobal("scrollY", (5000 - innerHeight) / 4);
    fireEvent.scroll(window);
    await act(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())));
    expect(animate).toHaveBeenCalledTimes(frames);
    expect(setKeyframes).not.toHaveBeenCalled();
    expect(moving.style.transform).toBe(inline);
    view.rerender(<TurntableBackground paused />);
    expect(moving.style.transform).toBe(`rotate(${(((5000 - innerHeight) / 4) * 0.18) % 360}deg)`);
    expect(cancel).toHaveBeenCalled();
    const held = moving.style.transform;
    vi.stubGlobal("scrollY", 2000);
    fireEvent.scroll(window);
    await act(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())));
    expect(moving.style.transform).toBe(held);
    view.rerender(<TurntableBackground paused={false} />);
    expect(animate).toHaveBeenCalledTimes(frames + 1);
    view.unmount();
  } finally {
    if (originalAnimate) Object.defineProperty(HTMLElement.prototype, "animate", originalAnimate);
    else Reflect.deleteProperty(HTMLElement.prototype, "animate");
    Reflect.deleteProperty(document, "scrollingElement");
  }
});

test("scroll keeps turning through Safari toolbar resizes but rebases on orientation changes", async () => {
  const { viewport } = environment();
  vi.stubGlobal("innerHeight", 600);
  const width = vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(375);
  const view = render(<TurntableBackground paused={false} />);
  await act(async () => {});
  const moving = view.container.querySelector<HTMLElement>(".turntable-background__moving")!;
  const assembly = view.container.querySelector<HTMLElement>(".turntable-background__assembly")!;
  const fitted = assembly.style.transform;
  const frame = () =>
    act(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())));

  for (let step = 1; step <= 4; step++) {
    vi.stubGlobal("scrollY", step * 100);
    vi.stubGlobal("innerHeight", 600 + step * 10);
    fireEvent.scroll(window);
    fireEvent.resize(window);
    viewport.dispatchEvent(new Event("resize"));
    await frame();
    expect(moving.style.transform).toBe(`rotate(${step * 18}deg)`);
    expect(assembly.style.transform).toBe(fitted);
  }

  width.mockReturnValue(667);
  vi.stubGlobal("scrollY", 600);
  fireEvent.resize(window);
  await frame();
  expect(moving.style.transform).toBe("rotate(72deg)");
  expect(assembly.style.transform).not.toBe(fitted);
  vi.stubGlobal("scrollY", 700);
  fireEvent.scroll(window);
  await frame();
  expect(moving.style.transform).toBe("rotate(90deg)");
});
