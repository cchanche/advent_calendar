import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { CalendarApp } from "../../src/app/CalendarApp";
import { createEditionLoader } from "../../src/browser/edition-loader";
import { createNavigation } from "../../src/browser/navigation";
import { RecordCover } from "../../src/components/RecordCover";
import {
  createDeferred,
  createJsonResponse,
  createLocalClock,
  createStorageDouble,
} from "../fixtures/browser";
import { createEdition } from "../fixtures/editions";
import { createRecordWaapiDouble } from "../fixtures/record-opening-browser";

let motion: ReturnType<typeof createRecordWaapiDouble>;
let decode: ReturnType<typeof createDeferred<void>>;
let restoreAnimate: () => void;
let restoreDecode: () => void;

beforeEach(() => {
  window.history.replaceState(null, "", "/#calendar");
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  vi.spyOn(document, "hidden", "get").mockReturnValue(false);
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(
    () => new DOMRect(35, 170, 305, 305),
  );
  motion = createRecordWaapiDouble();
  decode = createDeferred<void>();
  const animate = Object.getOwnPropertyDescriptor(Element.prototype, "animate");
  const originalDecode = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "decode");
  Object.defineProperty(Element.prototype, "animate", {
    configurable: true,
    value: function (this: Element) {
      return motion.animate(this);
    },
  });
  Object.defineProperty(HTMLImageElement.prototype, "decode", {
    configurable: true,
    value: () => decode.promise,
  });
  restoreAnimate = () => {
    if (animate) Object.defineProperty(Element.prototype, "animate", animate);
    else Reflect.deleteProperty(Element.prototype, "animate");
  };
  restoreDecode = () => {
    if (originalDecode) Object.defineProperty(HTMLImageElement.prototype, "decode", originalDecode);
    else Reflect.deleteProperty(HTMLImageElement.prototype, "decode");
  };
});

afterEach(() => {
  cleanup();
  restoreAnimate();
  restoreDecode();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function start(artwork: boolean | "automatic" = true) {
  const edition = createEdition({ artworkDays: artwork === true ? [10] : [] });
  const storage = createStorageDouble();
  const artworkUrl = vi.fn(() => "/synthetic-cover.svg");
  const onUnwrapped = vi.fn();
  const onOpened = vi.fn();
  render(
    <CalendarApp
      loader={createEditionLoader({
        fetch: async () => createJsonResponse(edition),
        artworkForDate:
          artwork === "automatic"
            ? (date) => (date.endsWith("-10") ? { file: "10_cover.svg" } : undefined)
            : undefined,
      })}
      now={createLocalClock().now}
      navigation={createNavigation()}
      getProgressStorage={() => storage.storage}
      artworkUrl={artworkUrl}
      onUnwrapped={onUnwrapped}
      onOpened={onOpened}
      reducedMotion={false}
    />,
  );
  return { artworkUrl, onUnwrapped, onOpened, storage };
}

async function tap(name: string) {
  await act(async () => fireEvent.click(screen.getByRole("button", { name })));
}

async function pickup() {
  await screen.findByRole("button", { name: "Pick up record — December 10, 2026" });
  await tap("Pick up record — December 10, 2026");
}

function heldImage() {
  const image = document.querySelector<HTMLImageElement>(".record-scene__held img");
  if (!image) throw new Error("Missing synthetic held artwork");
  return image;
}

function wrappingAnimations() {
  return motion.animations.filter(({ element }) => element.matches(".record-jacket__wrapping"));
}

function pending() {
  expect(screen.getByRole("status").textContent).toContain("Loading artwork…");
  expect(screen.queryByRole("button", { name: "Continue without artwork" })).toBeNull();
  expect(screen.getByRole("button", { name: "Put back" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Open sleeve" })).toBeTruthy();
  expect(document.querySelector("[data-pose]")?.getAttribute("data-pose")).toBe("held-closed");
  expect(document.querySelector("[data-unwrapping]")).toBeNull();
  expect(wrappingAnimations()).toHaveLength(0);
}

test("unwrap earns progress immediately but waits for the held artwork to load and decode before animating", async () => {
  const app = start();
  await pickup();
  expect(app.artworkUrl).not.toHaveBeenCalled();
  expect(document.querySelector(".record-scene__held img")).toBeNull();
  await tap("Unwrap gift");
  const image = heldImage();
  expect(image.getAttribute("src")).toBe("/synthetic-cover.svg");
  pending();
  expect(app.onUnwrapped).toHaveBeenCalledOnce();
  expect(app.onOpened).not.toHaveBeenCalled();
  expect(app.storage.calls.writes).toHaveLength(1);
  expect(JSON.parse(app.storage.calls.writes[0].value)).toMatchObject({
    unwrappedDates: ["2026-12-10"],
    openedDates: [],
  });
  await act(async () => fireEvent.load(image));
  pending();
  await act(async () => decode.resolve());
  expect(document.querySelector("[data-awaiting-artwork]")).toBeNull();
  expect(document.querySelector(".record-scene__held [data-unwrapping]")).toBeTruthy();
  expect(wrappingAnimations()).toHaveLength(1);
  expect(app.onUnwrapped).toHaveBeenCalledOnce();
});

test("automatically selected artwork is hidden until unwrap and loads without authored dimensions", async () => {
  const app = start("automatic");
  await pickup();
  expect(app.artworkUrl).not.toHaveBeenCalled();
  await tap("Unwrap gift");
  const image = heldImage();
  expect(app.artworkUrl).toHaveBeenCalledWith("10_cover.svg");
  expect(image.getAttribute("width")).toBeNull();
  expect(image.getAttribute("height")).toBeNull();
  pending();
  await act(async () => fireEvent.load(image));
  await act(async () => decode.resolve());
  expect(image.style.visibility).toBe("visible");
});

test("an artwork error reveals the fallback and starts decoration without changing progress", async () => {
  const app = start();
  await pickup();
  await tap("Unwrap gift");
  const image = heldImage();
  pending();
  await act(async () => fireEvent.error(image));
  expect(document.querySelector("[data-awaiting-artwork]")).toBeNull();
  expect(document.querySelector(".record-scene__held img")).toBeNull();
  expect(document.querySelector(".record-scene__held [data-unwrapping]")).toBeTruthy();
  expect(wrappingAnimations()).toHaveLength(1);
  expect(app.onUnwrapped).toHaveBeenCalledOnce();
  expect(app.storage.calls.writes).toHaveLength(1);
});

test("a decode rejection after load still displays the loaded artwork", async () => {
  start();
  await pickup();
  await tap("Unwrap gift");
  const image = heldImage();
  await act(async () => fireEvent.load(image));
  await act(async () => decode.reject(new Error("Synthetic decode failure")));
  expect(image.style.visibility).toBe("visible");
  expect(document.querySelector("[data-awaiting-artwork]")).toBeNull();
  expect(wrappingAnimations()).toHaveLength(1);
});

test("backgrounding while artwork is loading cancels the delayed animation", async () => {
  start();
  await pickup();
  await tap("Unwrap gift");
  const image = heldImage();
  pending();
  vi.spyOn(document, "hidden", "get").mockReturnValue(true);
  await act(async () => fireEvent(document, new Event("visibilitychange")));
  expect(document.querySelector("[data-awaiting-artwork]")).toBeNull();
  await act(async () => {
    fireEvent.load(image);
    decode.resolve();
  });
  expect(wrappingAnimations()).toHaveLength(0);
});

test.each(["loaded", "failed", "cancelled", "opened"] as const)(
  "picking up an unwrapped record waits for artwork: %s",
  async (outcome) => {
    start();
    await pickup();
    await tap("Unwrap gift");
    await act(async () => fireEvent.load(heldImage()));
    await act(async () => decode.resolve());
    await tap("Put back");
    if (screen.queryByRole("button", { name: "Put back" })) await tap("Put back");

    decode = createDeferred<void>();
    const animations = motion.animations.length;
    await pickup();
    expect(document.querySelector("[data-awaiting-pickup]")).toBeTruthy();
    expect(screen.getByRole("status").textContent).toContain("Loading artwork…");
    expect(screen.getByRole("button", { name: "Open sleeve" })).toBeTruthy();
    expect(motion.animations).toHaveLength(animations);
    const image = heldImage();
    if (outcome === "cancelled" || outcome === "opened") {
      await tap(outcome === "cancelled" ? "Put back" : "Open sleeve");
      await act(async () => {
        fireEvent.load(image);
        decode.resolve();
      });
      if (outcome === "cancelled") {
        expect(document.querySelector(".record-scene__held")).toBeNull();
        expect(motion.animations).toHaveLength(animations);
      } else {
        expect(document.querySelector('[data-pose="inside"]')).toBeTruthy();
        expect(document.querySelector("[data-awaiting-pickup]")).toBeNull();
        expect(motion.animations).toHaveLength(animations);
      }
    } else if (outcome === "failed") {
      await act(async () => fireEvent.error(image));
      expect(document.querySelector("[data-awaiting-pickup]")).toBeNull();
      expect(document.querySelector(".record-scene__held img")).toBeNull();
    } else {
      await act(async () => fireEvent.load(image));
      expect(document.querySelector("[data-awaiting-pickup]")).toBeTruthy();
      await act(async () => decode.resolve());
      expect(document.querySelector("[data-awaiting-pickup]")).toBeNull();
      expect(image.style.visibility).toBe("visible");
    }
  },
);

test.each(
  (["Open sleeve", "Put back"] as const).flatMap((action) =>
    (["load", "decode"] as const).map((phase) => ({ action, phase })),
  ),
)(
  "$action remains usable while waiting for $phase and late artwork cannot start decoration",
  async ({ action, phase }) => {
    const app = start();
    await pickup();
    await tap("Unwrap gift");
    const image = heldImage();
    pending();
    if (phase === "decode") {
      await act(async () => fireEvent.load(image));
      pending();
    }
    await tap(action);
    if (action === "Open sleeve") {
      expect(document.querySelector("[data-pose]")?.getAttribute("data-pose")).toBe("inside");
      expect(screen.getByRole("heading", { name: "Synthetic Selection 10" })).toBeTruthy();
    } else {
      expect(document.querySelector("[data-pose]")?.getAttribute("data-pose")).not.toBe(
        "held-closed",
      );
    }
    expect(document.querySelector("[data-awaiting-artwork]")).toBeNull();
    await act(async () => {
      if (phase === "load") fireEvent.load(image);
      decode.resolve();
    });
    expect(document.querySelector("[data-unwrapping]")).toBeNull();
    expect(wrappingAnimations()).toHaveLength(0);
    expect(app.onUnwrapped).toHaveBeenCalledOnce();
  },
);

test("without artwork the unwrap decoration starts immediately", async () => {
  const app = start(false);
  await pickup();
  await tap("Unwrap gift");
  expect(app.artworkUrl).not.toHaveBeenCalled();
  expect(document.querySelector("[data-awaiting-artwork]")).toBeNull();
  expect(document.querySelector(".record-scene__held [data-unwrapping]")).toBeTruthy();
  expect(wrappingAnimations()).toHaveLength(1);
  expect(app.onUnwrapped).toHaveBeenCalledOnce();
});

test("collection artwork loads eagerly near the viewport and disconnects its observer", async () => {
  const observe = vi.fn();
  const disconnect = vi.fn();
  let intersect = () => {};
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe = observe;
      disconnect = disconnect;
      constructor(callback: IntersectionObserverCallback) {
        intersect = () =>
          callback(
            [{ isIntersecting: true } as IntersectionObserverEntry],
            this as unknown as IntersectionObserver,
          );
      }
    },
  );
  const cover = (
    <RecordCover
      date="2026-12-10"
      artwork={{ file: "synthetic.svg", width: 900, height: 900 }}
      artworkAuthorized
      artworkUrl={() => "/synthetic-cover.svg"}
    />
  );
  const first = render(cover);
  expect(observe).toHaveBeenCalledWith(first.container.querySelector(".record-cover"));
  expect(first.container.querySelector("img")).toBeNull();
  expect(first.container.querySelector(".record-cover__loading")).toBeTruthy();
  expect(disconnect).not.toHaveBeenCalled();
  first.unmount();
  expect(disconnect).toHaveBeenCalled();

  const second = render(cover);
  expect(second.container.querySelector("img")).toBeNull();
  await act(async () => intersect());
  const image = second.container.querySelector("img");
  if (!image) throw new Error("Missing synthetic collection artwork");
  expect(image.getAttribute("loading")).toBe("eager");
  expect(image.style.visibility).toBe("hidden");
  await act(async () => fireEvent.load(image));
  expect(image.style.visibility).toBe("hidden");
  await act(async () => decode.resolve());
  expect(image.style.visibility).toBe("visible");
  expect(second.container.querySelector(".record-cover__loading")).toBeNull();
});
