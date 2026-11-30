import { StrictMode } from "react";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { CalendarApp, type CalendarAppProps } from "../../src/app/CalendarApp";
import { createEditionLoader } from "../../src/browser/edition-loader";
import { createNavigation } from "../../src/browser/navigation";
import { RecordInsidePanel } from "../../src/components/RecordInside";
import { RecordJacket } from "../../src/components/RecordJacket";
import {
  createDeferred,
  createDeferredFetch,
  createJsonResponse,
  createLocalClock,
  createStorageDouble,
  installVisibility,
} from "../fixtures/browser";
import { createEdition } from "../fixtures/editions";

const memoryOnly = () => undefined;

beforeEach(() => {
  window.history.replaceState(null, "", "/#day/2026-12-10");
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  Element.prototype.scrollIntoView = vi.fn();
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function setup(overrides: CalendarAppProps = {}) {
  const clock = createLocalClock();
  const onOpened = vi.fn();
  const onUnwrapped = vi.fn();
  const reload = vi.fn();
  const navigation = createNavigation({ reload });
  const loader = createEditionLoader({
    fetch: async () => createJsonResponse(createEdition({ artworkDays: [10] })),
  });
  const props = {
    loader,
    now: clock.now,
    navigation,
    onOpened,
    onUnwrapped,
    reducedMotion: true,
    getProgressStorage: memoryOnly,
    ...overrides,
  };
  const rendered = render(
    <StrictMode>
      <CalendarApp {...props} />
    </StrictMode>,
  );
  return { ...rendered, props, clock, onOpened, onUnwrapped, navigation, reload };
}

async function pickup(day = 10) {
  fireEvent.click(
    await screen.findByRole("button", {
      name: new RegExp(`Pick up record.*December ${day}, 2026`),
    }),
  );
}

async function open() {
  await pickup();
  fireEvent.click(screen.getByRole("button", { name: "Unwrap gift" }));
  await waitFor(() =>
    expect(document.querySelector(".record-scene")?.getAttribute("data-stage")).toBe("idle"),
  );
  expect(screen.queryByRole("link", { name: "Listen on YouTube" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Open sleeve" }));
}

function putBack() {
  fireEvent.click(screen.getByRole("button", { name: "Put back" }));
  if (document.querySelector('.record-scene[data-pose="returning"]')) {
    fireEvent.click(screen.getByRole("button", { name: "Put back" }));
  }
  expect(document.querySelector(".record-scene__held")).toBeNull();
}

function prepareOpen(pending: Promise<void>): NonNullable<CalendarAppProps["preparePresentation"]> {
  return (candidate) => (candidate.operation === "open" ? pending : undefined);
}

test("first-load pending, duplicate suppression, nontechnical failure and asset retry", async () => {
  const network = createDeferredFetch();
  const url = "/assets/synthetic-edition-build-a.json";
  const loader = createEditionLoader({ url, fetch: network.fetch });
  const { reload } = setup({ loader });
  expect(screen.getByText("Loading your calendar…")).toBeTruthy();
  expect(screen.queryByText("Preparing record…")).toBeNull();
  expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
  expect(network.requests).toHaveLength(1);
  await act(async () => {
    network.requests[0].response.reject(new Error("Synthetic failure"));
  });
  expect(screen.getByText("The calendar isn't available right now.")).toBeTruthy();
  expect(screen.queryByText("Loading your calendar…")).toBeNull();
  expect(screen.queryByText("This discovery isn't available right now.")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(screen.getByText("Loading your calendar…")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
  expect(network.requests).toHaveLength(2);
  expect(network.requests.map((request) => request.input)).toEqual([url, url]);
  expect(reload).not.toHaveBeenCalled();
  await act(async () => {
    network.requests[1].response.resolve(createJsonResponse(createEdition()));
  });
  expect(screen.getByRole("button", { name: /Pick up record.*December 10, 2026/ })).toBeTruthy();
  expect(screen.queryByRole("link", { name: "Listen on YouTube" })).toBeNull();
});

test.each(["focus", "document-retry"])(
  "failed preparation then rollback retains U without O through %s",
  async (recovery) => {
    const storage = createStorageDouble();
    const getProgressStorage = () => storage.storage;
    const pending = createDeferred<void>();
    const fetch = vi.fn(async () => createJsonResponse(createEdition()));
    const loader = createEditionLoader({ url: "/assets/synthetic-edition-build-a.json", fetch });
    const app = setup({
      loader,
      getProgressStorage,
      preparePresentation: prepareOpen(pending.promise),
    });
    await open();
    expect(screen.queryByText("Preparing record…")).toBeNull();
    expect(screen.getByRole("button", { name: "Put back" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
    await act(async () => pending.reject(new Error("Synthetic preparation failure")));
    expect(screen.getByText("This record is unavailable. Please try again.")).toBeTruthy();
    expect(screen.queryByText("Preparing record…")).toBeNull();
    expect(screen.getByRole("button", { name: "Put back" })).toBeTruthy();
    expect(document.querySelector("[data-record-panel], [data-readable]")).toBeNull();
    expect(screen.queryByRole("link", { name: "Listen on YouTube", hidden: true })).toBeNull();
    expect(app.onUnwrapped).toHaveBeenCalledOnce();
    expect(app.onOpened).not.toHaveBeenCalled();
    expect(storage.calls.writes).toHaveLength(1);
    expect(JSON.parse(storage.calls.writes[0].value)).toEqual({
      schemaVersion: 2,
      editionId: "synthetic-music-2026",
      unwrappedDates: ["2026-12-10"],
      openedDates: [],
    });

    app.clock.setLocal({ year: 2026, month: 11, day: 30 });
    if (recovery === "focus") {
      await act(async () => {
        window.dispatchEvent(new Event("focus"));
      });
      expect(screen.getByText(/Opens December 10, 2026 at midnight\./)).toBeTruthy();
      expect(document.querySelector(".record-scene")?.getAttribute("data-pose")).toBe(
        "held-closed",
      );
      expect(
        document.querySelector('.record-scene__held .record-jacket[data-wrapped="false"]'),
      ).toBeTruthy();
      const openSleeve = screen.getByRole("button", { name: "Open sleeve" });
      expect(openSleeve.getAttribute("aria-disabled")).toBe("true");
      fireEvent.click(openSleeve);
      expect(document.querySelector("[data-record-panel], [data-readable]")).toBeNull();
      expect(screen.queryByRole("link", { name: "Listen on YouTube", hidden: true })).toBeNull();
      expect(screen.getByText("This record is unavailable. Please try again.")).toBeTruthy();
      fireEvent.click(screen.getByRole("button", { name: "Try again" }));
      expect(app.reload).toHaveBeenCalledOnce();
      expect(window.location.hash).toBe("#day/2026-12-10");
      expect(fetch).toHaveBeenCalledOnce();
      expect(app.onUnwrapped).toHaveBeenCalledOnce();
      expect(app.onOpened).not.toHaveBeenCalled();
      expect(storage.calls.writes).toHaveLength(1);
      putBack();
      expect(window.location.hash).toBe("#calendar");
      return;
    }

    // Retry before a lifecycle refresh invokes the document boundary at the failed date.
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(app.reload).toHaveBeenCalledOnce();
    expect(window.location.hash).toBe("#day/2026-12-10");
    expect(fetch).toHaveBeenCalledOnce();
    app.unmount();

    // Simulate a new document with a different build-pinned loader; this is not a browser reload.
    const currentFetch = vi.fn(async () => createJsonResponse(createEdition()));
    const currentUrl = "/assets/synthetic-edition-build-b.json";
    const restored = setup({
      loader: createEditionLoader({ url: currentUrl, fetch: currentFetch }),
      now: app.clock.now,
      getProgressStorage,
    });
    await pickup();
    expect(currentFetch).toHaveBeenCalledExactlyOnceWith(currentUrl, expect.any(Object));
    expect(screen.queryByRole("button", { name: "Unwrap gift" })).toBeNull();
    expect(screen.getByText(/Opens December 10, 2026 at midnight\./)).toBeTruthy();
    const openSleeve = screen.getByRole("button", { name: "Open sleeve" });
    expect(openSleeve.getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(openSleeve);
    expect(screen.queryByRole("link", { name: "Listen on YouTube", hidden: true })).toBeNull();
    expect(document.querySelector("[data-record-panel], [data-readable]")).toBeNull();
    expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
    expect(restored.onUnwrapped).not.toHaveBeenCalled();
    expect(restored.onOpened).not.toHaveBeenCalled();
    expect(storage.calls.writes).toHaveLength(1);
    putBack();
    expect(window.location.hash).toBe("#calendar");
    const slot = document.querySelector('[data-record-slot="2026-12-10"]');
    expect(slot?.querySelector('.record-jacket[data-wrapped="false"]')).toBeTruthy();
    expect(slot?.getAttribute("data-opened")).toBe("false");
  },
);

test("pending reveal disables repeats and only the complete committed view acknowledges once in Strict Mode", async () => {
  const pending = createDeferred<void>();
  const preparePresentation = vi.fn(prepareOpen(pending.promise));
  const { onOpened, onUnwrapped } = setup({ preparePresentation });
  await open();
  const reading = document.querySelector(".record-scene__held [data-record-swipe]");
  if (!reading) throw new Error("Missing synthetic reading surface");
  const preparationCount = preparePresentation.mock.calls.length;
  fireEvent.click(reading);
  expect(screen.queryByText("Preparing record…")).toBeNull();
  expect(
    preparePresentation.mock.calls.filter(
      ([candidate, signal]) => candidate.operation === "open" && !signal.aborted,
    ),
  ).toHaveLength(1);
  expect(preparePresentation.mock.calls).toHaveLength(preparationCount);
  const openCandidates = preparePresentation.mock.calls
    .filter(([candidate]) => candidate.operation === "open")
    .map(([candidate]) => candidate);
  expect(new Set(openCandidates).size).toBe(1);
  expect(onUnwrapped).toHaveBeenCalledOnce();
  expect(onOpened).not.toHaveBeenCalled();
  await act(async () => {
    pending.resolve();
  });
  expect(screen.getByRole("link", { name: "Listen on YouTube" })).toBeTruthy();
  expect(onOpened).toHaveBeenCalledExactlyOnceWith("synthetic-music-2026", "2026-12-10");
  putBack();
  await pickup();
  fireEvent.click(screen.getByRole("button", { name: "Open sleeve" }));
  expect(screen.getByRole("heading", { name: "Synthetic Selection 10" })).toBeTruthy();
  expect(onOpened).toHaveBeenCalledOnce();
});

test.each(["cancel", "other-date", "rollback", "failure"])(
  "%s during a pending reveal never records an opening",
  async (scenario) => {
    const pending = createDeferred<void>();
    const { onOpened, clock, navigation, onUnwrapped } = setup({
      preparePresentation: prepareOpen(pending.promise),
    });
    await open();
    if (scenario === "cancel") putBack();
    if (scenario === "other-date") act(() => navigation.toDay("2026-12-03"));
    if (scenario === "rollback") clock.setLocal({ year: 2026, month: 11, day: 30 });
    await act(async () => {
      if (scenario === "failure") pending.reject(new Error("Synthetic failure"));
      else pending.resolve();
    });
    expect(onOpened).not.toHaveBeenCalled();
    expect(onUnwrapped).toHaveBeenCalledOnce();
    expect(screen.queryByRole("heading", { name: "Synthetic Selection 10" })).toBeNull();
    if (scenario === "failure") {
      expect(screen.getByText("This record is unavailable. Please try again.")).toBeTruthy();
      expect(screen.getByRole("button", { name: "Try again" })).toBeTruthy();
    }
  },
);

test("snapshot replacement cancels a pending reveal", async () => {
  const pending = createDeferred<void>();
  const { props, rerender, onOpened } = setup({
    preparePresentation: prepareOpen(pending.promise),
  });
  await open();
  const loader = createEditionLoader({
    fetch: async () =>
      createJsonResponse(createEdition({ id: "replacement-edition", emptyDays: [10] })),
  });
  rerender(
    <StrictMode>
      <CalendarApp {...props} loader={loader} />
    </StrictMode>,
  );
  await screen.findByRole("button", { name: "Pick up record — December 10, 2026" });
  await act(async () => {
    pending.resolve();
  });
  expect(onOpened).not.toHaveBeenCalled();
  expect(screen.queryByRole("link", { name: "Listen on YouTube" })).toBeNull();
});

test("obsolete initial load cannot replace the active edition", async () => {
  const network = createDeferredFetch();
  const { props, rerender } = setup({ loader: createEditionLoader({ fetch: network.fetch }) });
  const loader = createEditionLoader({
    fetch: async () => createJsonResponse(createEdition({ emptyDays: [10] })),
  });
  rerender(
    <StrictMode>
      <CalendarApp {...props} loader={loader} />
    </StrictMode>,
  );
  await screen.findByRole("button", { name: "Pick up record — December 10, 2026" });
  await act(async () => {
    network.requests[0].response.resolve(createJsonResponse(createEdition()));
  });
  expect(screen.queryByRole("button", { name: "Unwrap gift" })).toBeNull();
  expect(screen.queryByRole("link", { name: "Listen on YouTube" })).toBeNull();
});

test("unmount cancels a pending reveal", async () => {
  const pending = createDeferred<void>();
  const { unmount, onOpened } = setup({ preparePresentation: prepareOpen(pending.promise) });
  await open();
  unmount();
  await act(async () => {
    pending.resolve();
  });
  expect(onOpened).not.toHaveBeenCalled();
});

test("retained visit openings stay marked unavailable after same-edition replacement", async () => {
  const { props, rerender, clock, onOpened } = setup();
  await open();
  await screen.findByRole("link", { name: "Listen on YouTube" });
  clock.setLocal({ year: 2026, month: 11, day: 30 });
  const loader = createEditionLoader({
    fetch: async () => createJsonResponse(createEdition({ emptyDays: [10] })),
  });
  rerender(
    <StrictMode>
      <CalendarApp {...props} loader={loader} />
    </StrictMode>,
  );
  await screen.findByText("Opens December 10, 2026 at midnight.");
  const slot = document.querySelector('[data-record-slot="2026-12-10"]');
  expect(slot?.getAttribute("data-opened")).toBe("true");
  expect(slot?.getAttribute("data-availability")).toBe("opened-unavailable");
  expect(slot?.querySelector('[role="img"][aria-label="Opened"]')).not.toBeNull();
  expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
  fireEvent.click(screen.getByRole("link", { name: "Back to calendar" }));
  expect(
    screen.getByRole("button", { name: /Opened · unavailable.*December 10, 2026/ }),
  ).toBeTruthy();
  expect(onOpened).toHaveBeenCalledOnce();
});

test.each(["activation", "rejected-result"])("rollback is guarded at %s", async (point) => {
  const pending = createDeferred<void>();
  const { clock, onOpened } = setup({ preparePresentation: prepareOpen(pending.promise) });
  await pickup();
  fireEvent.click(screen.getByRole("button", { name: "Unwrap gift" }));
  await waitFor(() =>
    expect(document.querySelector(".record-scene")?.getAttribute("data-stage")).toBe("idle"),
  );
  const reveal = screen.getByRole("button", { name: "Open sleeve" });
  if (point === "rejected-result") fireEvent.click(reveal);
  clock.setLocal({ year: 2026, month: 11, day: 30 });
  if (point === "activation") fireEvent.click(reveal);
  else
    await act(async () => {
      pending.reject(new Error("Synthetic failure"));
    });
  expect(screen.getByText(/Opens December 10/)).toBeTruthy();
  expect(screen.getByRole("button", { name: "Open sleeve" }).getAttribute("aria-disabled")).toBe(
    "true",
  );
  expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
  expect(onOpened).not.toHaveBeenCalled();
});

test.each([false, true])(
  "hidden completion waits for visible fresh authorization (rollback=%s)",
  async (rollback) => {
    const visibility = installVisibility(document);
    try {
      const pending = createDeferred<void>();
      const { clock, onOpened } = setup({ preparePresentation: prepareOpen(pending.promise) });
      await open();
      act(() => visibility.set("hidden"));
      await act(async () => {
        pending.resolve();
      });
      expect(onOpened).not.toHaveBeenCalled();
      if (rollback) clock.setLocal({ year: 2026, month: 11, day: 30 });
      act(() => visibility.set("visible"));
      if (rollback) {
        expect(onOpened).not.toHaveBeenCalled();
        expect(screen.getByText(/Opens December 10/)).toBeTruthy();
        expect(screen.queryByRole("link", { name: "Listen on YouTube" })).toBeNull();
      } else {
        await screen.findByRole("link", { name: "Listen on YouTube" });
        expect(onOpened).toHaveBeenCalledOnce();
      }
    } finally {
      visibility.restore();
    }
  },
);

test("render failure cannot acknowledge and document retry still needs intention", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  const { onOpened, reload } = setup({
    renderPanel: () => {
      throw new Error("Synthetic render failure");
    },
  });
  await open();
  await screen.findByText("This record is unavailable. Please try again.");
  expect(onOpened).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(reload).toHaveBeenCalledOnce();
  cleanup();
  setup();
  await pickup();
  expect(screen.getByRole("button", { name: "Unwrap gift" })).toBeTruthy();
  expect(screen.queryByRole("link", { name: "Listen on YouTube" })).toBeNull();
});

test("fresh pre-paint guard rejects rollback even after candidate rendering", async () => {
  const clock = createLocalClock();
  const { onOpened } = setup({
    now: clock.now,
    renderPanel: (props) => {
      clock.setLocal({ year: 2026, month: 11, day: 30 });
      return <RecordInsidePanel {...props} />;
    },
  });
  await open();
  await screen.findByText(/Opens December 10/);
  expect(onOpened).not.toHaveBeenCalled();
  expect(screen.queryByRole("link", { name: "Listen on YouTube" })).toBeNull();
});

test("incomplete committed right panel cannot acknowledge even with complete left content", async () => {
  const { onOpened } = setup({
    renderPanel: (props) =>
      props.panel === "right" ? <p>Incomplete synthetic view</p> : <RecordInsidePanel {...props} />,
  });
  await open();
  expect(screen.getByRole("heading", { name: "Synthetic Selection 10" })).toBeTruthy();
  expect(screen.getByText("Incomplete synthetic view")).toBeTruthy();
  expect(document.querySelector(".record-scene")?.getAttribute("data-stage")).toBe(
    "preparing-open",
  );
  expect(onOpened).not.toHaveBeenCalled();
});

test.each(["attribute", "style"])(
  "hidden required content (%s) cannot acknowledge",
  async (mode) => {
    const { onOpened } = setup({
      renderPanel: (props) => (
        <div
          hidden={mode === "attribute"}
          style={mode === "style" ? { display: "none" } : undefined}
        >
          <RecordInsidePanel {...props} />
        </div>
      ),
    });
    await open();
    expect(document.querySelector(".record-scene")?.getAttribute("data-stage")).toBe(
      "preparing-open",
    );
    expect(onOpened).not.toHaveBeenCalled();
  },
);

test("returning to a cancelled date requires another intentional reveal", async () => {
  const pending = createDeferred<void>();
  const { onOpened } = setup({ preparePresentation: prepareOpen(pending.promise) });
  await open();
  putBack();
  await pickup();
  await act(async () => {
    pending.resolve();
  });
  expect(screen.getByRole("button", { name: "Open sleeve" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Unwrap gift" })).toBeNull();
  expect(onOpened).not.toHaveBeenCalled();
  expect(screen.queryByRole("link", { name: "Listen on YouTube" })).toBeNull();
});

test("artwork failure and observable listening failure preserve successful readable content", async () => {
  const { onOpened } = setup({
    artworkUrl: () => "/synthetic.svg",
    onListen: () => {
      throw new Error("Synthetic action failure");
    },
  });
  await open();
  await screen.findByRole("link", { name: "Listen on YouTube" });
  const image = document.querySelector(".record-scene__held img");
  expect(image?.getAttribute("alt")).toBe("");
  expect(image?.getAttribute("width")).toBe("600");
  expect(image?.getAttribute("height")).toBe("600");
  if (!image) throw new Error("Missing synthetic artwork");
  fireEvent.error(image);
  expect(document.querySelector(".record-scene__held img")).toBeNull();
  fireEvent.click(screen.getByRole("link", { name: "Listen on YouTube" }));
  expect(screen.getByRole("status").textContent).toBe(
    "The listening link could not open. Please tap the source icon again.",
  );
  expect(screen.getByRole("heading", { name: "Synthetic Selection 10" })).toBeTruthy();
  expect(onOpened).toHaveBeenCalledOnce();
});

test("successful readable content survives a later rollback", async () => {
  const visibility = installVisibility(document);
  try {
    const { clock, onOpened } = setup();
    await open();
    await waitFor(() => expect(onOpened).toHaveBeenCalledOnce());
    clock.setLocal({ year: 2026, month: 11, day: 30 });
    act(() => visibility.set("hidden"));
    act(() => visibility.set("visible"));
    expect(screen.getByRole("heading", { name: "Synthetic Selection 10" })).toBeTruthy();
    expect(onOpened).toHaveBeenCalledOnce();
  } finally {
    visibility.restore();
  }
});

test("a delayed complete right panel acknowledges O only after its committed content arrives", async () => {
  let rightReady = false;
  const renderPanel: NonNullable<CalendarAppProps["renderPanel"]> = (props) =>
    props.panel === "right" && !rightReady ? (
      <p>Preparing synthetic right panel</p>
    ) : (
      <RecordInsidePanel {...props} />
    );
  const mounted = setup({ renderPanel });
  await open();
  expect(mounted.onUnwrapped).toHaveBeenCalledOnce();
  expect(mounted.onOpened).not.toHaveBeenCalled();
  expect(screen.getByRole("heading", { name: "Synthetic Selection 10" })).toBeTruthy();
  rightReady = true;
  mounted.rerender(
    <StrictMode>
      <CalendarApp {...mounted.props} />
    </StrictMode>,
  );
  await waitFor(() =>
    expect(mounted.onOpened).toHaveBeenCalledExactlyOnceWith("synthetic-music-2026", "2026-12-10"),
  );
  expect(
    document.querySelector('[data-record-panel="right"] [data-readable="note"]')?.textContent,
  ).toBe(createEdition().doors[9].discovery?.note);
});

test.each(["missing", "hidden"])(
  "%s closed cover cannot acknowledge U or authorize O",
  async (failure) => {
    const mounted = setup({
      renderJacket: (props) =>
        failure === "missing" ? (
          <div />
        ) : (
          <div hidden>
            <RecordJacket {...props} />
          </div>
        ),
    });
    await pickup();
    fireEvent.click(screen.getByRole("button", { name: "Unwrap gift" }));
    expect(document.querySelector(".record-scene")?.getAttribute("data-stage")).toBe(
      "preparing-unwrap",
    );
    fireEvent.click(screen.getByRole("button", { name: "Open sleeve" }));
    expect(mounted.onUnwrapped).not.toHaveBeenCalled();
    expect(mounted.onOpened).not.toHaveBeenCalled();
    expect(screen.queryByRole("link", { name: "Listen on YouTube" })).toBeNull();
  },
);

test("hidden page input cannot pick up or unwrap a record", async () => {
  const visibility = installVisibility(document);
  try {
    const mounted = setup();
    const pickupButton = await screen.findByRole("button", {
      name: /Pick up record.*December 10, 2026/,
    });
    act(() => visibility.set("hidden"));
    fireEvent.click(pickupButton);
    expect(document.querySelector(".record-scene__held")).toBeNull();
    act(() => visibility.set("visible"));
    await pickup();
    const object = screen.getByRole("button", { name: "Unwrap gift" });
    act(() => visibility.set("hidden"));
    fireEvent.click(object);
    expect(mounted.onUnwrapped).not.toHaveBeenCalled();
    expect(mounted.onOpened).not.toHaveBeenCalled();
    expect(
      document.querySelector(".record-scene__held img, .record-scene__held [data-readable]"),
    ).toBeNull();
  } finally {
    visibility.restore();
  }
});

test.each(["other-date", "rollback", "hidden"])(
  "%s while unwrap prepares cannot turn a stale cover into U or O",
  async (scenario) => {
    const visibility = installVisibility(document);
    try {
      const pending = createDeferred<void>();
      const mounted = setup({ preparePresentation: () => pending.promise });
      await pickup();
      fireEvent.click(screen.getByRole("button", { name: "Unwrap gift" }));
      if (scenario === "other-date") act(() => mounted.navigation.toDay("2026-12-03"));
      if (scenario === "rollback") mounted.clock.setLocal({ year: 2026, month: 11, day: 30 });
      if (scenario === "hidden") act(() => visibility.set("hidden"));
      await act(async () => pending.resolve());
      expect(mounted.onUnwrapped).not.toHaveBeenCalled();
      expect(mounted.onOpened).not.toHaveBeenCalled();
      expect(screen.queryByRole("link", { name: "Listen on YouTube" })).toBeNull();
      if (scenario === "hidden") {
        mounted.clock.setLocal({ year: 2026, month: 11, day: 30 });
        act(() => visibility.set("visible"));
        expect(mounted.onUnwrapped).not.toHaveBeenCalled();
        expect(mounted.onOpened).not.toHaveBeenCalled();
      }
    } finally {
      visibility.restore();
    }
  },
);
