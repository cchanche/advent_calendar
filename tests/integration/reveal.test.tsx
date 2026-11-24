import { StrictMode } from "react";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { CalendarApp, type CalendarAppProps } from "../../src/app/CalendarApp";
import { createEditionLoader } from "../../src/browser/edition-loader";
import { createNavigation } from "../../src/browser/navigation";
import { DiscoveryView } from "../../src/components/DiscoveryView";
import {
  createDeferred,
  createDeferredFetch,
  createJsonResponse,
  createLocalClock,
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
    getProgressStorage: memoryOnly,
    ...overrides,
  };
  const rendered = render(
    <StrictMode>
      <CalendarApp {...props} />
    </StrictMode>,
  );
  return { ...rendered, props, clock, onOpened, navigation, reload };
}

test("first-load pending, duplicate suppression, nontechnical failure and asset retry", async () => {
  const network = createDeferredFetch();
  const loader = createEditionLoader({ fetch: network.fetch });
  setup({ loader });
  expect(screen.getByText("Loading your calendar…")).toBeTruthy();
  expect(network.requests).toHaveLength(1);
  await act(async () => {
    network.requests[0].response.reject(new Error("Synthetic failure"));
  });
  expect(screen.getByText("The calendar isn't available right now.")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(network.requests).toHaveLength(2);
  await act(async () => {
    network.requests[1].response.resolve(createJsonResponse(createEdition()));
  });
  expect(screen.getByRole("button", { name: "Reveal discovery" })).toBeTruthy();
  expect(screen.queryByRole("link", { name: "Listen" })).toBeNull();
});

test("pending reveal disables repeats and only the complete committed view acknowledges once in Strict Mode", async () => {
  const pending = createDeferred<void>();
  const prepareReveal = vi.fn(() => pending.promise);
  const { onOpened } = setup({ prepareReveal });
  const reveal = await screen.findByRole("button", { name: "Reveal discovery" });
  fireEvent.click(reveal);
  fireEvent.click(reveal);
  expect(
    screen.getByRole("button", { name: "Revealing discovery…" }).hasAttribute("disabled"),
  ).toBe(true);
  expect(prepareReveal).toHaveBeenCalledOnce();
  expect(onOpened).not.toHaveBeenCalled();
  await act(async () => {
    pending.resolve();
  });
  expect(screen.getByRole("link", { name: "Listen" })).toBeTruthy();
  expect(onOpened).toHaveBeenCalledExactlyOnceWith("synthetic-music-2026", "2026-12-10");
  fireEvent.click(screen.getByRole("link", { name: "Back to calendar" }));
  fireEvent.click(screen.getByRole("link", { name: "December 10, 2026 · Opened" }));
  fireEvent.click(screen.getByRole("button", { name: "Open record" }));
  expect(screen.getByRole("heading", { name: "Synthetic Selection 10" })).toBeTruthy();
  expect(onOpened).toHaveBeenCalledOnce();
});

test.each(["cancel", "other-date", "rollback", "failure"])(
  "%s during a pending reveal never records an opening",
  async (scenario) => {
    const pending = createDeferred<void>();
    const { onOpened, clock, navigation } = setup({ prepareReveal: () => pending.promise });
    fireEvent.click(await screen.findByRole("button", { name: "Reveal discovery" }));
    if (scenario === "cancel")
      fireEvent.click(screen.getByRole("link", { name: "Back to calendar" }));
    if (scenario === "other-date") act(() => navigation.toDay("2026-12-03"));
    if (scenario === "rollback") clock.setLocal({ year: 2026, month: 11, day: 30 });
    await act(async () => {
      if (scenario === "failure") pending.reject(new Error("Synthetic failure"));
      else pending.resolve();
    });
    expect(onOpened).not.toHaveBeenCalled();
    expect(screen.queryByRole("heading", { name: "Synthetic Selection 10" })).toBeNull();
    if (scenario === "failure") {
      expect(screen.getByText("This discovery isn't available right now.")).toBeTruthy();
      expect(screen.getByRole("button", { name: "Try again" })).toBeTruthy();
    }
  },
);

test("snapshot replacement cancels a pending reveal", async () => {
  const pending = createDeferred<void>();
  const { props, rerender, onOpened } = setup({ prepareReveal: () => pending.promise });
  fireEvent.click(await screen.findByRole("button", { name: "Reveal discovery" }));
  const loader = createEditionLoader({
    fetch: async () =>
      createJsonResponse(createEdition({ id: "replacement-edition", emptyDays: [10] })),
  });
  rerender(
    <StrictMode>
      <CalendarApp {...props} loader={loader} />
    </StrictMode>,
  );
  await screen.findByText("This discovery isn't available right now.");
  await act(async () => {
    pending.resolve();
  });
  expect(onOpened).not.toHaveBeenCalled();
  expect(screen.queryByRole("link", { name: "Listen" })).toBeNull();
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
  await screen.findByText("This discovery isn't available right now.");
  await act(async () => {
    network.requests[0].response.resolve(createJsonResponse(createEdition()));
  });
  expect(screen.queryByRole("button", { name: "Reveal discovery" })).toBeNull();
});

test("unmount cancels a pending reveal", async () => {
  const pending = createDeferred<void>();
  const { unmount, onOpened } = setup({ prepareReveal: () => pending.promise });
  fireEvent.click(await screen.findByRole("button", { name: "Reveal discovery" }));
  unmount();
  await act(async () => {
    pending.resolve();
  });
  expect(onOpened).not.toHaveBeenCalled();
});

test("retained visit openings stay marked unavailable after same-edition replacement", async () => {
  const { props, rerender, clock, onOpened } = setup();
  fireEvent.click(await screen.findByRole("button", { name: "Reveal discovery" }));
  await screen.findByRole("link", { name: "Listen" });
  clock.setLocal({ year: 2026, month: 11, day: 30 });
  const loader = createEditionLoader({
    fetch: async () => createJsonResponse(createEdition({ emptyDays: [10] })),
  });
  rerender(
    <StrictMode>
      <CalendarApp {...props} loader={loader} />
    </StrictMode>,
  );
  await within(await screen.findByRole("dialog")).findByText("Opened · unavailable");
  expect(screen.getByRole("button", { name: "Try again" })).toBeTruthy();
  fireEvent.click(screen.getByRole("link", { name: "Back to calendar" }));
  expect(
    screen.getByRole("link", { name: "December 10, 2026 · Opened · unavailable" }),
  ).toBeTruthy();
  expect(onOpened).toHaveBeenCalledOnce();
});

test.each(["activation", "rejected-result"])("rollback is guarded at %s", async (point) => {
  const pending = createDeferred<void>();
  const { clock, onOpened } = setup({ prepareReveal: () => pending.promise });
  const reveal = await screen.findByRole("button", { name: "Reveal discovery" });
  if (point === "rejected-result") fireEvent.click(reveal);
  clock.setLocal({ year: 2026, month: 11, day: 30 });
  if (point === "activation") fireEvent.click(reveal);
  else
    await act(async () => {
      pending.reject(new Error("Synthetic failure"));
    });
  expect(screen.getByText(/Locked · Opens/)).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
  expect(onOpened).not.toHaveBeenCalled();
});

test.each([false, true])(
  "hidden completion waits for visible fresh authorization (rollback=%s)",
  async (rollback) => {
    const visibility = installVisibility(document);
    try {
      const pending = createDeferred<void>();
      const { clock, onOpened } = setup({ prepareReveal: () => pending.promise });
      fireEvent.click(await screen.findByRole("button", { name: "Reveal discovery" }));
      act(() => visibility.set("hidden"));
      await act(async () => {
        pending.resolve();
      });
      expect(onOpened).not.toHaveBeenCalled();
      if (rollback) clock.setLocal({ year: 2026, month: 11, day: 30 });
      act(() => visibility.set("visible"));
      if (rollback) {
        expect(onOpened).not.toHaveBeenCalled();
        expect(screen.getByText(/Locked · Opens/)).toBeTruthy();
        expect(screen.queryByRole("link", { name: "Listen" })).toBeNull();
      } else {
        await screen.findByRole("link", { name: "Listen" });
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
    Discovery: () => {
      throw new Error("Synthetic render failure");
    },
  });
  fireEvent.click(await screen.findByRole("button", { name: "Reveal discovery" }));
  await screen.findByText("This discovery isn't available right now.");
  expect(onOpened).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(reload).toHaveBeenCalledOnce();
  cleanup();
  setup();
  await screen.findByRole("button", { name: "Reveal discovery" });
  expect(screen.queryByRole("link", { name: "Listen" })).toBeNull();
});

test("fresh pre-paint guard rejects rollback even after candidate rendering", async () => {
  const clock = createLocalClock();
  const { onOpened } = setup({
    now: clock.now,
    Discovery: (props) => {
      clock.setLocal({ year: 2026, month: 11, day: 30 });
      return <DiscoveryView {...props} />;
    },
  });
  fireEvent.click(await screen.findByRole("button", { name: "Reveal discovery" }));
  await screen.findByText(/Locked · Opens/);
  expect(onOpened).not.toHaveBeenCalled();
  expect(screen.queryByRole("link", { name: "Listen" })).toBeNull();
});

test("incomplete committed content cannot acknowledge", async () => {
  const { onOpened } = setup({ Discovery: () => <p>Incomplete synthetic view</p> });
  fireEvent.click(await screen.findByRole("button", { name: "Reveal discovery" }));
  await screen.findByText("This discovery isn't available right now.");
  expect(onOpened).not.toHaveBeenCalled();
});

test.each(["attribute", "style"])(
  "hidden required content (%s) cannot acknowledge",
  async (mode) => {
    const { onOpened } = setup({
      Discovery: (props) => (
        <div
          hidden={mode === "attribute"}
          style={mode === "style" ? { display: "none" } : undefined}
        >
          <DiscoveryView {...props} />
        </div>
      ),
    });
    fireEvent.click(await screen.findByRole("button", { name: "Reveal discovery" }));
    await screen.findByText("This discovery isn't available right now.");
    expect(onOpened).not.toHaveBeenCalled();
  },
);

test("returning to a cancelled date requires another intentional reveal", async () => {
  const pending = createDeferred<void>();
  const { onOpened } = setup({ prepareReveal: () => pending.promise });
  fireEvent.click(await screen.findByRole("button", { name: "Reveal discovery" }));
  fireEvent.click(screen.getByRole("link", { name: "Back to calendar" }));
  fireEvent.click(screen.getByRole("link", { name: "December 10, 2026 · Available today" }));
  await act(async () => {
    pending.resolve();
  });
  expect(screen.getByRole("button", { name: "Pick up record" })).toBeTruthy();
  expect(onOpened).not.toHaveBeenCalled();
  expect(screen.queryByRole("link", { name: "Listen" })).toBeNull();
});

test("artwork failure and observable listening failure preserve successful readable content", async () => {
  const { onOpened } = setup({
    artworkUrl: () => "/synthetic.svg",
    onListen: () => {
      throw new Error("Synthetic action failure");
    },
  });
  fireEvent.click(await screen.findByRole("button", { name: "Reveal discovery" }));
  await screen.findByRole("link", { name: "Listen" });
  const image = screen.getByRole("dialog").querySelector("img");
  expect(image?.getAttribute("alt")).toBe("");
  expect(image?.getAttribute("width")).toBe("600");
  expect(image?.getAttribute("height")).toBe("600");
  if (!image) throw new Error("Missing synthetic artwork");
  fireEvent.error(image);
  expect(screen.getByRole("dialog").querySelector("img")).toBeNull();
  fireEvent.click(screen.getByRole("link", { name: "Listen" }));
  expect(screen.getByText("Please try that again.")).toBeTruthy();
  expect(screen.getByRole("heading", { name: "Synthetic Selection 10" })).toBeTruthy();
  expect(onOpened).toHaveBeenCalledOnce();
});

test("successful readable content survives a later rollback", async () => {
  const visibility = installVisibility(document);
  try {
    const { clock, onOpened } = setup();
    fireEvent.click(await screen.findByRole("button", { name: "Reveal discovery" }));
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
