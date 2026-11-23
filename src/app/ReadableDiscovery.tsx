import { useLayoutEffect, useRef, useState, useSyncExternalStore, type ComponentType } from "react";
import {
  DiscoveryView,
  selectionLabel,
  type DiscoveryViewProps,
} from "../components/DiscoveryView";
import { StatusMessage } from "../components/StatusMessage";
import type { CalendarSession, ReadableCandidate } from "./useCalendarSession";

function subscribeVisibility(listener: () => void) {
  document.addEventListener("visibilitychange", listener);
  return () => document.removeEventListener("visibilitychange", listener);
}

function visible() {
  return document.visibilityState !== "hidden";
}

function readableElement(element: Element): boolean {
  if (!element.isConnected || element.closest('[hidden], [aria-hidden="true"]')) return false;
  for (let current: Element | null = element; current; current = current.parentElement) {
    const style = window.getComputedStyle(current);
    if (
      style.display === "none" ||
      style.visibility === "hidden" ||
      style.visibility === "collapse" ||
      style.opacity === "0"
    )
      return false;
  }
  return true;
}

function complete(root: HTMLElement, props: DiscoveryViewProps): boolean {
  const { discovery } = props;
  const text = (field: string) => root.querySelector(`[data-readable="${field}"]`)?.textContent;
  const trivia = [...root.querySelectorAll('[data-readable="trivia"]')];
  const link = root.querySelector<HTMLAnchorElement>('a[data-readable="listen"]');
  return (
    text("title") === discovery.title &&
    text("creator") === discovery.creator &&
    text("type") === selectionLabel(discovery) &&
    (!discovery.note || text("note") === discovery.note) &&
    (!discovery.trivia ||
      (trivia.length === discovery.trivia.length &&
        discovery.trivia.every((item, index) => trivia[index].textContent === item))) &&
    link?.getAttribute("href") === discovery.listeningUrl &&
    link.textContent === "Listen" &&
    [...root.querySelectorAll("[data-readable]")].every(readableElement)
  );
}

export function ReadableDiscovery({
  candidate,
  session,
  Discovery = DiscoveryView,
  ...props
}: DiscoveryViewProps & {
  candidate: ReadableCandidate;
  session: CalendarSession;
  Discovery?: ComponentType<DiscoveryViewProps>;
}) {
  const root = useRef<HTMLDivElement>(null);
  const isVisible = useSyncExternalStore(subscribeVisibility, visible);
  const [committed, setCommitted] = useState(false);

  useLayoutEffect(() => {
    if (!isVisible || !session.authorize(candidate)) return;
    if (!root.current || root.current.closest('[hidden], [aria-hidden="true"]')) return;
    if (!complete(root.current, props)) {
      session.fail(candidate);
      return;
    }
    if (session.acknowledge(candidate) && !committed) {
      // This bounded pre-paint update deliberately gates optional image requests on
      // the actual committed DOM; render-time derivation cannot establish success.
      // eslint-disable-next-line react/set-state-in-effect -- Required successful-view commit boundary.
      setCommitted(true);
    }
  }, [isVisible, session, candidate, props, committed]);

  // The narrow layout effect rejects ineligible candidates before paint. Hidden
  // candidates mount no selection DOM; artwork starts only after a successful commit.
  if (!isVisible && !committed)
    return (
      <StatusMessage state="loading" message="Your discovery is on its way…" actions={props.back} />
    );
  return (
    <div ref={root}>
      <Discovery {...props} artworkUrl={committed ? props.artworkUrl : () => undefined} />
    </div>
  );
}
