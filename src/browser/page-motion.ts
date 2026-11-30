/** One event-driven frame for page-linked decoration; native scrolling stays in charge. */
export interface PagePosition {
  y: number;
  max: number;
  height: number;
}

export function readPagePosition(): PagePosition {
  const height = window.innerHeight;
  const max = Math.max(0, document.documentElement.scrollHeight - height);
  return { y: Math.max(0, Math.min(max, window.scrollY)), max, height };
}

type Subscriber = (position: PagePosition, layoutChanged: boolean) => void;
const subscribers = new Map<Subscriber, readonly Element[]>();
let frame = 0;
let dirty = true;
let previous: PagePosition | undefined;
let observer: ResizeObserver | undefined;

function update() {
  frame = 0;
  const position = readPagePosition();
  const layoutChanged =
    dirty || previous?.max !== position.max || previous.height !== position.height;
  dirty = false;
  previous = position;
  for (const subscriber of subscribers.keys()) subscriber(position, layoutChanged);
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(update);
}

function invalidate() {
  dirty = true;
  schedule();
}

function observeLayout() {
  observer?.disconnect();
  observer?.observe(document.documentElement);
  observer?.observe(document.body);
  for (const elements of subscribers.values()) {
    for (const element of elements) observer?.observe(element);
  }
}

/** Geometry is refreshed on layout changes, rather than measured for every scroll event. */
export function subscribePageMotion(subscriber: Subscriber, elements: readonly Element[] = []) {
  subscribers.set(subscriber, elements);
  if (subscribers.size === 1) {
    previous = readPagePosition();
    dirty = false;
    observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(invalidate);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", invalidate);
    window.addEventListener("pageshow", invalidate);
    window.visualViewport?.addEventListener("resize", invalidate);
  }
  observeLayout();
  subscriber(readPagePosition(), true);
  return () => {
    subscribers.delete(subscriber);
    if (subscribers.size) {
      observeLayout();
      return;
    }
    cancelAnimationFrame(frame);
    frame = 0;
    observer?.disconnect();
    observer = undefined;
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", invalidate);
    window.removeEventListener("pageshow", invalidate);
    window.visualViewport?.removeEventListener("resize", invalidate);
  };
}

export function subscribeBrowseInspection(list: HTMLOListElement, inspect: (date: string) => void) {
  const slots = [...list.querySelectorAll<HTMLElement>("[data-record-slot]")];
  let geometry: { date: string; top: number; bottom: number; center: number }[] = [];
  return subscribePageMotion(
    ({ height }, layoutChanged) => {
      // Use the raw offset for geometry, including native elastic overscroll.
      const y = window.scrollY;
      if (layoutChanged) {
        geometry = slots.map((slot) => {
          const bounds = slot.getBoundingClientRect();
          return {
            date: slot.dataset.recordSlot!,
            top: bounds.top + y,
            bottom: bounds.bottom + y,
            center: bounds.top + y + bounds.height / 2,
          };
        });
      }
      let date: string | undefined;
      let distance = Infinity;
      for (const slot of geometry) {
        if (slot.bottom < y || slot.top > y + height) continue;
        const next = Math.abs(slot.center - y - height * 0.45);
        if (next < distance) {
          date = slot.date;
          distance = next;
        }
      }
      if (date) inspect(date);
    },
    [list, ...slots, ...(list.parentElement ? [...list.parentElement.children] : [])],
  );
}
