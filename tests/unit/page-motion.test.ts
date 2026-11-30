import { afterEach, expect, test, vi } from "vite-plus/test";
import { subscribeBrowseInspection, subscribePageMotion } from "../../src/browser/page-motion";

const cleanups: (() => void)[] = [];
afterEach(() => {
  cleanups.splice(0).forEach((cleanup) => cleanup());
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function environment() {
  let pending: FrameRequestCallback | undefined;
  let resize: (() => void) | undefined;
  vi.stubGlobal("innerHeight", 600);
  vi.stubGlobal("scrollY", 0);
  vi.spyOn(document.documentElement, "scrollHeight", "get").mockReturnValue(3000);
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    pending = callback;
    return 1;
  });
  vi.stubGlobal("cancelAnimationFrame", () => {
    pending = undefined;
  });
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: () => void) {
        resize = callback;
      }
      observe() {}
      disconnect() {}
    },
  );
  return {
    scroll(y: number) {
      vi.stubGlobal("scrollY", y);
      window.dispatchEvent(new Event("scroll"));
    },
    resize() {
      resize?.();
    },
    frame() {
      const callback = pending;
      pending = undefined;
      callback?.(0);
    },
  };
}

test("browsing shares a frame, reuses slot geometry, and refreshes after layout changes", () => {
  const browser = environment();
  const list = document.createElement("ol");
  document.body.append(list);
  let shift = 0;
  const measure = vi.fn((index: number) => {
    const top = 200 + index * 200 + shift - window.scrollY;
    return new DOMRect(0, top, 300, 140);
  });
  for (let index = 0; index < 3; index++) {
    const slot = document.createElement("li");
    slot.dataset.recordSlot = `synthetic-${index}`;
    slot.getBoundingClientRect = () => measure(index);
    list.append(slot);
  }
  const inspect = vi.fn();
  const decoration = vi.fn();
  cleanups.push(subscribeBrowseInspection(list, inspect), subscribePageMotion(decoration));
  expect(inspect).toHaveBeenLastCalledWith("synthetic-0");
  measure.mockClear();
  inspect.mockClear();
  decoration.mockClear();
  browser.scroll(100);
  browser.scroll(400);
  browser.frame();
  expect(inspect).toHaveBeenCalledExactlyOnceWith("synthetic-2");
  expect(decoration).toHaveBeenCalledTimes(1);
  expect(measure).not.toHaveBeenCalled();

  // A header/font/layout resize changes positions even when scrollHeight is unchanged.
  shift = 400;
  browser.resize();
  browser.frame();
  expect(inspect).toHaveBeenLastCalledWith("synthetic-0");
  expect(measure).toHaveBeenCalledTimes(3);
});

test("the last unsubscribe cancels pending decoration and a new visit starts at current geometry", () => {
  const browser = environment();
  const decoration = vi.fn();
  const unsubscribe = subscribePageMotion(decoration);
  decoration.mockClear();
  browser.scroll(100);
  unsubscribe();
  browser.frame();
  expect(decoration).not.toHaveBeenCalled();
  cleanups.push(subscribePageMotion(decoration));
  expect(decoration).toHaveBeenCalledExactlyOnceWith({ y: 100, max: 2400, height: 600 }, true);
});

test("toolbar height changes keep scrolling continuous; width, zoom and document changes rebase", () => {
  const browser = environment();
  const viewport = Object.assign(new EventTarget(), { scale: 1 });
  vi.stubGlobal("visualViewport", viewport);
  const width = vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(375);
  const decoration = vi.fn();
  cleanups.push(subscribePageMotion(decoration));
  decoration.mockClear();

  vi.stubGlobal("innerHeight", 650);
  browser.scroll(100);
  window.dispatchEvent(new Event("resize"));
  viewport.dispatchEvent(new Event("resize"));
  browser.frame();
  expect(decoration).toHaveBeenCalledExactlyOnceWith({ y: 100, max: 2350, height: 650 }, false);

  width.mockReturnValue(667);
  window.dispatchEvent(new Event("resize"));
  browser.frame();
  expect(decoration).toHaveBeenLastCalledWith({ y: 100, max: 2350, height: 650 }, true);

  viewport.scale = 2;
  viewport.dispatchEvent(new Event("resize"));
  browser.frame();
  expect(decoration).toHaveBeenLastCalledWith({ y: 100, max: 2350, height: 650 }, true);

  vi.spyOn(document.documentElement, "scrollHeight", "get").mockReturnValue(3200);
  browser.scroll(200);
  browser.frame();
  expect(decoration).toHaveBeenLastCalledWith({ y: 200, max: 2550, height: 650 }, true);
});
