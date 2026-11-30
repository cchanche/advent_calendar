import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vite-plus/test";
import { RecordScene } from "../../src/components/RecordScene";
import { validateEdition } from "../../src/domain/edition";
import { createRecordOpeningFixture, createRecordProgress } from "../fixtures/record-opening";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

class SyntheticPointerEvent extends MouseEvent {
  readonly pointerId: number;
  readonly isPrimary: boolean;

  constructor(type: string, init: PointerEventInit = {}) {
    super(type, init);
    this.pointerId = init.pointerId ?? 1;
    this.isPrimary = init.isPrimary ?? true;
  }
}

test.each(["reading contact", "outside return"])(
  "%s interrupts one content-bearing jacket without an animation completion",
  async (interrupt) => {
    vi.useFakeTimers();
    vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    vi.spyOn(document, "hidden", "get").mockReturnValue(false);
    vi.stubGlobal("PointerEvent", SyntheticPointerEvent);
    const running: { element: Element; cancel: ReturnType<typeof vi.fn> }[] = [];
    const original = Object.getOwnPropertyDescriptor(Element.prototype, "animate");
    Object.defineProperty(Element.prototype, "animate", {
      configurable: true,
      value: function (this: Element) {
        const cancel = vi.fn();
        running.push({ element: this, cancel });
        return { cancel, onfinish: null, oncancel: null };
      },
    });
    try {
      const fixture = createRecordOpeningFixture();
      const result = validateEdition(fixture.edition);
      if (!result.ok) throw new Error("Invalid synthetic fixture");
      const onMilestone = vi.fn();
      render(
        <RecordScene
          edition={result.edition}
          today="2026-12-16"
          progress={createRecordProgress({ editionId: result.edition.id })}
          artworkUrl={() => undefined}
          onMilestone={onMilestone}
        />,
      );
      const slot = document.querySelector(
        `[data-record-slot="${fixture.dates.artworkAbsent}"] button`,
      );
      if (!slot) throw new Error("Missing fixture slot");
      await act(async () => fireEvent.click(slot));
      for (let command = 0; command < 2; command += 1) {
        const target = document.querySelector("[data-record-object]");
        if (!target) throw new Error("Missing object action");
        await act(async () => fireEvent.click(target));
      }
      // JSDOM has no painted transforms: this test covers construction and input
      // arbitration. Browser/readiness checks separately prove actual usable geometry.
      expect(document.querySelectorAll('[data-record-panel="left"]')).toHaveLength(1);
      expect(document.querySelectorAll('[data-record-panel="right"]')).toHaveLength(1);
      expect(document.querySelectorAll(".record-scene__held .record-jacket")).toHaveLength(1);
      expect(
        document.querySelector(".record-jacket__front-inner [data-readable=title]"),
      ).toBeTruthy();
      expect(
        document.querySelector('.record-jacket__back-inner [data-record-panel="right"]'),
      ).toBeTruthy();
      expect(document.querySelector(".record-jacket__reading-plane")).toBeNull();
      const fold = running.find(({ element }) =>
        element.matches(".record-scene__held .record-jacket__front-leaf"),
      );
      expect(fold).toBeDefined();
      expect(fold?.cancel).not.toHaveBeenCalled();
      const left = document.querySelector("[data-record-panel=left]")!;
      const right = document.querySelector("[data-record-panel=right]")!;
      if (interrupt === "reading contact") {
        const swipeLeft = () => {
          fireEvent.pointerDown(left, { clientX: 210, clientY: 220, pointerId: 1 });
          fireEvent.pointerUp(left, { clientX: 110, clientY: 220, pointerId: 1 });
        };
        // The first fresh contact settles the cue at left and is consumed.
        await act(async () => swipeLeft());
        expect(fold?.cancel).toHaveBeenCalled();
        expect(left.getAttribute("data-active")).toBe("true");
        // A subsequent fresh swipe carries the latest right intent.
        await act(async () => swipeLeft());
        expect(right.getAttribute("data-active")).toBe("true");
        expect(document.querySelector("[data-record-panel=left]")).toBe(left);
        expect(document.querySelector("[data-record-panel=right]")).toBe(right);
      }
      expect(screen.getByRole("link", { name: "Listen on YouTube" })).toBeTruthy();
      const milestonesBeforeReturn = onMilestone.mock.calls.length;
      const outsideContact = () => {
        const outside = screen.getByRole("button", { name: "Put back" });
        const contact = { clientX: 12, clientY: 80, pointerId: 2 };
        fireEvent.pointerDown(outside, contact);
        fireEvent.pointerUp(outside, contact);
        fireEvent.click(outside, { ...contact, detail: 1 });
      };
      await act(async () => outsideContact());
      expect(fold?.cancel).toHaveBeenCalled();
      expect(document.querySelector("[data-pose]")?.getAttribute("data-pose")).toBe("returning");
      expect(document.querySelectorAll(".record-scene__held .record-jacket")).toHaveLength(1);
      expect(document.querySelector(".record-jacket__front-inner [data-record-panel]")).toBe(left);
      expect(document.querySelector(".record-jacket__back-inner [data-record-panel]")).toBe(right);
      expect(onMilestone).toHaveBeenCalledTimes(milestonesBeforeReturn);
      // The unfinished decorative return preserves one actor; a fresh outside
      // intent settles it without requiring an animation callback or timer.
      await act(async () => outsideContact());
      expect(document.querySelector("[data-pose]")?.getAttribute("data-pose")).toBe("collection");
      expect(document.querySelector(".record-scene__held")).toBeNull();
      expect(onMilestone).toHaveBeenCalledTimes(milestonesBeforeReturn);
    } finally {
      if (original) Object.defineProperty(Element.prototype, "animate", original);
      else Reflect.deleteProperty(Element.prototype, "animate");
    }
  },
);
