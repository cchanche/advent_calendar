import { StrictMode } from "react";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import type { PresentationCandidate } from "../../src/app/record-handling";
import { RecordScene, type RecordSceneProps } from "../../src/components/RecordScene";
import { RecordJacket } from "../../src/components/RecordJacket";
import calendarStyles from "../../src/styles/calendar.css?raw";
import {
  RecordInside,
  RecordInsidePanel,
  type RecordInsidePanelProps,
} from "../../src/components/RecordInside";
import { validateEdition } from "../../src/domain/edition";
import { createRecordOpeningFixture, createRecordProgress } from "../fixtures/record-opening";
import {
  createRecordOpeningBrowser,
  createRecordAnimationDouble,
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
  const listen = screen.getByRole("link", { name: "Listen" });
  expect(listen.getAttribute("href")).toBe(entry.discovery.listeningUrl);
  expect(listen.getAttribute("target")).toBe("_blank");
  expect(right.querySelector("strong")).toBeNull();
});

test("§§4–6: usable fallback earns only U; complete unvisited right earns O and swipes without preparation", async () => {
  const scene = setup();
  await scene.pickup();
  await scene.unwrap();
  expect(milestones(scene.onMilestone)).toEqual(["unwrap"]);
  expect(document.querySelector(".record-scene__held .record-cover")).toBeTruthy();
  expect(document.querySelector(".record-scene__held img")).toBeNull();
  expect(screen.queryByRole("link", { name: "Listen" })).toBeNull();
  const opening = scene.open();
  expect(scene.onMilestone).toHaveBeenCalledOnce();
  await completeInside(opening);
  expect(milestones(scene.onMilestone)).toEqual(["unwrap", "open"]);
  expect(activePanel().dataset.recordPanel).toBe("left");
  expect(requiredElement('[data-record-panel="right"]').dataset.active).toBe("false");
  const preparations = scene.controller.requests.length;
  swipeLeft();
  expect(activePanel().dataset.recordPanel).toBe("right");
  expect(screen.getByRole("link", { name: "Listen" })).toBeTruthy();
  expect(scene.controller.requests).toHaveLength(preparations);
  expect(scene.onMilestone).toHaveBeenCalledTimes(2);
  await putBack();
  expect(screen.getByText("1 of 24 opened")).toBeTruthy();
});

test("§5: returning after complete presentation retains O without ever visiting right", async () => {
  const scene = setup();
  await scene.pickup();
  await scene.unwrap();
  await completeInside(scene.open());
  expect(activePanel().dataset.recordPanel).toBe("left");
  await putBack();
  expect(screen.getByText("1 of 24 opened")).toBeTruthy();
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
  expect(screen.getByText("0 of 24 opened")).toBeTruthy();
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
    expect(screen.getByText("0 of 24 opened")).toBeTruthy();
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
    expect(screen.getByRole("status").textContent).toMatch(/Preparing/);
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
    expect(screen.getByText("0 of 24 opened")).toBeTruthy();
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
    expect(screen.getByText(`${operation === "unwrap" ? 0 : 1} of 24 opened`)).toBeTruthy();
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
    expect(screen.getByRole("link", { name: "Listen" })).toBeTruthy();
  },
);

test("§§5, 7: unfinished WAAPI motion cannot delay usable cover, inside readiness or return", async () => {
  vi.useFakeTimers();
  // Use the actual jacket fold rules: a nonzero bounding box alone does not
  // establish readability when an inner face points away from the visitor.
  const stylesheet = document.createElement("style");
  stylesheet.textContent = calendarStyles;
  document.head.append(stylesheet);
  vi.stubGlobal(
    "DOMMatrix",
    class {
      m41 = 0;
      m42 = 0;
      m43 = 0;
      toString() {
        return "matrix(1, 0, 0, 1, 0, 0)";
      }
    },
  );
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(305);
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(305);
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(305);
  vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockImplementation(function (
    this: HTMLElement,
  ) {
    return this === document.documentElement ? 3000 : 305;
  });
  const motion = createRecordAnimationDouble<Element>();
  const original = Object.getOwnPropertyDescriptor(Element.prototype, "animate");
  Object.defineProperty(Element.prototype, "animate", {
    configurable: true,
    value: function (this: Element) {
      const animation = motion.animate(this);
      return {
        finished: animation.finished,
        cancel: () => animation.cancel(),
        onfinish: null,
        oncancel: null,
      };
    },
  });
  try {
    const scene = setup({ reducedMotion: false });
    await scene.pickup();
    expect(motion.animations.length).toBeGreaterThan(0);
    expect(scene.onMilestone).not.toHaveBeenCalled();
    await scene.unwrap();
    expect(milestones(scene.onMilestone)).toEqual(["unwrap"]);
    const jacket = requiredElement(".record-scene__held .record-jacket");
    await completeInside(scene.open());
    expect(requiredElement(".record-scene__held .record-jacket")).toBe(jacket);
    expect(milestones(scene.onMilestone)).toEqual(["unwrap", "open"]);
    const leaf = requiredElement(".record-scene__held .record-jacket__front-leaf");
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
    expect(screen.getByRole("link", { name: "Listen" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Put back" }));
    expect(requiredElement("[data-pose]").dataset.pose).toBe("returning");
    expect(requiredElement(".record-scene__held .record-jacket")).toBe(jacket);
    await putBack();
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
});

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
    expect(screen.getByText("0 of 24 opened")).toBeTruthy();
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
      <RecordInsidePanel {...props} hidden={props.panel !== props.activePanel} />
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
  expect(screen.getByRole("link", { name: "Listen" })).toBeTruthy();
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
