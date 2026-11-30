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
