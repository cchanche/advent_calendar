export type CalendarRoute =
  | { readonly kind: "calendar" }
  | { readonly kind: "day"; readonly date: string }
  | { readonly kind: "invalid" };

export function parseRoute(hash: string): CalendarRoute {
  if (hash === "" || hash === "#calendar") return { kind: "calendar" };
  const match = /^#day\/([1-9]\d{3}-12-(?:0[1-9]|1\d|2[0-5]))$/.exec(hash);
  return match ? { kind: "day", date: match[1] } : { kind: "invalid" };
}

export function createNavigation(options: { reload?: () => void } = {}) {
  const listeners = new Set<() => void>();
  const initial = parseRoute(window.location.hash);
  let sourceDate = initial.kind === "day" ? initial.date : undefined;
  let position: { y: number; width: number; height: number } | undefined;
  let lastHash = window.location.hash;

  function notify() {
    lastHash = window.location.hash;
    const route = parseRoute(lastHash);
    if (route.kind === "day") sourceDate = route.date;
    for (const listener of listeners) listener();
  }

  function onHistory() {
    // Browsers may emit both popstate and hashchange for one traversal.
    if (lastHash !== window.location.hash) notify();
  }

  return {
    getRoute: () => parseRoute(window.location.hash),
    subscribe(listener: () => void) {
      const previousRestoration = window.history.scrollRestoration;
      window.history.scrollRestoration = "manual";
      listeners.add(listener);
      window.addEventListener("hashchange", onHistory);
      window.addEventListener("popstate", onHistory);
      return () => {
        listeners.delete(listener);
        if (!listeners.size) {
          window.removeEventListener("hashchange", onHistory);
          window.removeEventListener("popstate", onHistory);
          window.history.scrollRestoration = previousRestoration;
        }
      };
    },
    toDay(this: void, date: string) {
      const route = parseRoute(window.location.hash);
      if (route.kind === "day" && route.date === date) return;
      if (route.kind === "calendar") {
        position = { y: window.scrollY, width: window.innerWidth, height: window.innerHeight };
      }
      window.history.pushState(null, "", `#day/${date}`);
      notify();
    },
    toCalendar() {
      if (parseRoute(window.location.hash).kind === "calendar") return;
      window.history.pushState(null, "", "#calendar");
      notify();
    },
    restoreCalendar({ sceneOwnsPosition = false }: { sceneOwnsPosition?: boolean } = {}) {
      // The scene's final holder position supersedes the pre-pickup offset and anchor.
      if (sceneOwnsPosition) return;
      const door = sourceDate ? document.getElementById(`door-${sourceDate}`) : null;
      const sameLayout =
        position && position.width === window.innerWidth && position.height === window.innerHeight;
      if (sameLayout && position) {
        window.scrollTo(0, position.y);
        const rect = door?.getBoundingClientRect();
        if (rect && rect.height > 0 && (rect.bottom <= 0 || rect.top >= window.innerHeight))
          door?.scrollIntoView({ block: "center" });
      } else if (door) {
        door.scrollIntoView({ block: "center" });
      } else {
        window.scrollTo(0, 0);
      }
    },
    retryDay(date: string) {
      window.history.replaceState(null, "", `#day/${date}`);
      (options.reload ?? (() => window.location.reload()))();
    },
  };
}

export type CalendarNavigation = ReturnType<typeof createNavigation>;
