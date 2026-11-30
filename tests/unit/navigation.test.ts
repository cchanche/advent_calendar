import { afterEach, beforeEach, describe, expect, test, vi } from "vite-plus/test";
import { createNavigation, parseRoute } from "../../src/browser/navigation";

const date = "2026-12-10";
let unsubscribe: (() => void) | undefined;
let fixture: HTMLDivElement;

beforeEach(() => {
  window.history.replaceState(null, "", "/#calendar");
  vi.stubGlobal("innerWidth", 375);
  vi.stubGlobal("innerHeight", 667);
  vi.stubGlobal("scrollY", 240);
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  fixture = document.createElement("div");
  document.body.append(fixture);
});

afterEach(() => {
  unsubscribe?.();
  unsubscribe = undefined;
  fixture.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function selectedDoor(top = 100) {
  const door = document.createElement("div");
  door.id = `door-${date}`;
  const scrollIntoView = vi.fn();
  const getBoundingClientRect = vi.fn(() => new DOMRect(0, top, 100, 100));
  door.scrollIntoView = scrollIntoView;
  door.getBoundingClientRect = getBoundingClientRect;
  fixture.append(door);
  return { scrollIntoView, getBoundingClientRect };
}

function observeNavigation() {
  const navigation = createNavigation();
  const listener = vi.fn(() => navigation.getRoute());
  unsubscribe = navigation.subscribe(listener);
  const push = vi.spyOn(window.history, "pushState");
  return { navigation, listener, push };
}

describe("date-only navigation", () => {
  test.each(["", "#calendar"])("calendar alias %s is already the destination", (hash) => {
    window.history.replaceState(null, "", `/${hash}`);
    const { navigation, listener, push } = observeNavigation();

    navigation.toCalendar();
    navigation.toCalendar();

    expect(navigation.getRoute()).toEqual({ kind: "calendar" });
    expect(window.location.hash).toBe(hash);
    expect(push).not.toHaveBeenCalled();
    expect(listener).not.toHaveBeenCalled();
  });

  test.each(["/", "/calendar/"])(
    "pickup at %s notifies synchronously once per destination",
    (path) => {
      window.history.replaceState(null, "", `${path}#calendar`);
      const { navigation, listener, push } = observeNavigation();

      navigation.toDay(date);
      expect(listener).toHaveReturnedWith({ kind: "day", date });
      navigation.toDay(date);
      expect(push).toHaveBeenCalledTimes(1);
      expect(push).toHaveBeenLastCalledWith(null, "", `#day/${date}`);
      expect(listener).toHaveBeenCalledTimes(1);
      expect(window.history.state).toBeNull();
      expect(window.location.pathname).toBe(path);

      navigation.toCalendar();
      navigation.toCalendar();
      expect(push).toHaveBeenCalledTimes(2);
      expect(listener).toHaveBeenCalledTimes(2);

      navigation.toDay(date);
      expect(push).toHaveBeenCalledTimes(3);
      expect(listener).toHaveBeenCalledTimes(3);
    },
  );

  test("cold same-date pickup leaves route resolution to the session without notifying", () => {
    window.history.replaceState(null, "", `/#day/${date}`);
    const { navigation, listener, push } = observeNavigation();

    expect(navigation.getRoute()).toEqual({ kind: "day", date });
    navigation.toDay(date);

    expect(push).not.toHaveBeenCalled();
    expect(listener).not.toHaveBeenCalled();
    expect(window.history.state).toBeNull();
    expect(createNavigation().getRoute()).toEqual({ kind: "day", date });
  });

  test("a different date remains a distinct destination", () => {
    window.history.replaceState(null, "", `/#day/${date}`);
    const { navigation, listener, push } = observeNavigation();

    navigation.toDay("2026-12-11");
    navigation.toDay("2026-12-11");

    expect(push).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledTimes(1);
    expect(navigation.getRoute()).toEqual({ kind: "day", date: "2026-12-11" });
  });

  test("paired history events resolve each traversal once, including same-date reentry", () => {
    const { navigation, listener, push } = observeNavigation();
    navigation.toDay(date);
    listener.mockClear();
    push.mockClear();

    for (const hash of ["#calendar", `#day/${date}`, "#calendar", `#day/${date}`]) {
      // Supply a traversal destination without asynchronous jsdom history timing.
      window.history.replaceState(null, "", hash);
      window.dispatchEvent(new PopStateEvent("popstate"));
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    }

    expect(listener.mock.results.map((result) => result.value)).toEqual([
      { kind: "calendar" },
      { kind: "day", date },
      { kind: "calendar" },
      { kind: "day", date },
    ]);
    expect(push).not.toHaveBeenCalled();
  });

  test("retry replaces the date and reloads without carrying held intent or notifying", () => {
    window.history.replaceState(null, "", "/calendar/#calendar");
    const reload = vi.fn();
    const navigation = createNavigation({ reload });
    const listener = vi.fn();
    unsubscribe = navigation.subscribe(listener);
    const replace = vi.spyOn(window.history, "replaceState");
    const push = vi.spyOn(window.history, "pushState");

    navigation.retryDay(date);

    expect(replace).toHaveBeenCalledWith(null, "", `#day/${date}`);
    expect(window.location.pathname).toBe("/calendar/");
    expect(navigation.getRoute()).toEqual({ kind: "day", date });
    expect(window.history.state).toBeNull();
    expect(reload).toHaveBeenCalledTimes(1);
    expect(push).not.toHaveBeenCalled();
    expect(listener).not.toHaveBeenCalled();
  });

  test("accepts the final day", () => {
    expect(parseRoute("#day/2026-12-25")).toEqual({ kind: "day", date: "2026-12-25" });
  });

  test.each(["#day/2026-12-26", "#day/2026-11-10", `#day/${date}/open`, "#held"])(
    "rejects non-date route %s",
    (hash) => {
      expect(parseRoute(hash)).toEqual({ kind: "invalid" });
    },
  );
});

describe("calendar position ownership", () => {
  test("scene-owned return does not overwrite final positioning with old offsets or anchors", () => {
    const door = selectedDoor(800);
    const navigation = createNavigation();
    navigation.toDay(date);
    navigation.toCalendar();

    navigation.restoreCalendar({ sceneOwnsPosition: true });

    expect(window.scrollTo).not.toHaveBeenCalled();
    expect(door.scrollIntoView).not.toHaveBeenCalled();
    expect(door.getBoundingClientRect).not.toHaveBeenCalled();
  });

  test.each([undefined, { sceneOwnsPosition: false }])(
    "default return retains the saved browsing offset (%j)",
    (options) => {
      const door = selectedDoor();
      const navigation = createNavigation();
      navigation.toDay(date);
      vi.stubGlobal("scrollY", 500);
      navigation.toCalendar();

      navigation.restoreCalendar(options);

      expect(window.scrollTo).toHaveBeenCalledWith(0, 240);
      expect(door.scrollIntoView).not.toHaveBeenCalled();
    },
  );

  test("default return locates an offscreen source after restoring its saved offset", () => {
    const door = selectedDoor(800);
    const navigation = createNavigation();
    navigation.toDay(date);
    navigation.toCalendar();

    navigation.restoreCalendar();

    expect(window.scrollTo).toHaveBeenCalledWith(0, 240);
    expect(door.scrollIntoView).toHaveBeenCalledWith({ block: "center" });
  });

  test.each(["cold", "rotated"])(
    "default %s return uses the selected date's current anchor",
    (entry) => {
      const door = selectedDoor();
      if (entry === "cold") window.history.replaceState(null, "", `/#day/${date}`);
      const navigation = createNavigation();
      if (entry === "rotated") {
        navigation.toDay(date);
        vi.stubGlobal("innerWidth", 667);
        vi.stubGlobal("innerHeight", 375);
      }
      navigation.toCalendar();

      navigation.restoreCalendar();

      expect(window.scrollTo).not.toHaveBeenCalled();
      expect(door.scrollIntoView).toHaveBeenCalledWith({ block: "center" });
    },
  );

  test("missing anchor retains the default top fallback unless the scene owns position", () => {
    const navigation = createNavigation();

    navigation.restoreCalendar({ sceneOwnsPosition: true });
    expect(window.scrollTo).not.toHaveBeenCalled();
    navigation.restoreCalendar();
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });
});
