import { localDate } from "../domain/calendar";

export function isVisible(page: Document = document): boolean {
  return page.visibilityState !== "hidden";
}

export function subscribeVisibility(listener: () => void, page: Document = document) {
  page.addEventListener("visibilitychange", listener);
  return () => page.removeEventListener("visibilitychange", listener);
}

/** One visible poll; lifecycle events always reread the clock, never advance a cached date. */
export function createClock({
  now = () => new Date(),
  host = window,
  page = document,
}: { now?: () => Date; host?: Window; page?: Document } = {}) {
  return {
    today: () => localDate(now()),
    subscribe(listener: () => void) {
      let timer: number | undefined;
      function stopTimer() {
        if (timer !== undefined) host.clearInterval(timer);
        timer = undefined;
      }
      function refresh() {
        if (isVisible(page)) listener();
      }
      function resume() {
        if (!isVisible(page)) {
          stopTimer();
          return;
        }
        refresh();
        if (timer === undefined) timer = host.setInterval(refresh, 30_000);
      }
      const unsubscribeVisibility = subscribeVisibility(resume, page);
      host.addEventListener("focus", resume);
      host.addEventListener("pageshow", resume);
      resume();
      return () => {
        stopTimer();
        unsubscribeVisibility();
        host.removeEventListener("focus", resume);
        host.removeEventListener("pageshow", resume);
      };
    },
  };
}
