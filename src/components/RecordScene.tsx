import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import {
  authorizeCandidate,
  createRecordHandling,
  reduceRecordHandling,
  type InsidePanel,
  type PresentationCandidate,
  type RecordHandlingEvent,
  type RecordMilestone,
  type RecordPresentation,
  type RecordSnapshot,
} from "../app/record-handling";
import { useRecordSceneMotion } from "../browser/useRecordSceneMotion";
import {
  dateLabel,
  deriveRecordDoor,
  deriveSchedule,
  doorLabel,
  type LocalDate,
} from "../domain/calendar";
import type { CalendarEdition, MusicalDiscovery } from "../domain/edition";
import { mergeProgress, type RecordProgress } from "../domain/progress";
import { selectionLabel } from "./DiscoveryView";
import {
  RecordInsideActions,
  RecordInsidePanel,
  type RecordInsidePanelProps,
} from "./RecordInside";
import { RecordJacket, type RecordJacketProps } from "./RecordJacket";

/** Controlled, synthetic composition seam. The application session owns storage and routing. */
export interface RecordSceneProps {
  edition: CalendarEdition;
  today: LocalDate;
  progress: RecordProgress;
  artworkUrl: (file: string) => string | undefined;
  onMilestone: (milestone: RecordMilestone) => void;
  visible?: boolean;
  reducedMotion?: boolean;
  renderPanel?: (props: RecordInsidePanelProps) => ReactNode;
  renderJacket?: (props: RecordJacketProps) => ReactNode;
  preparePresentation?: (
    candidate: PresentationCandidate,
    signal: AbortSignal,
  ) => void | Promise<void>;
  onRetry?: () => void;
}

const targetStyle: CSSProperties = { minWidth: 44, minHeight: 44 };

interface BoundaryProps {
  children: ReactNode;
  onFailure: () => void;
  revision: number;
}

class PresentationBoundary extends Component<BoundaryProps, { failed: boolean; revision: number }> {
  state = { failed: false, revision: this.props.revision };

  static getDerivedStateFromProps(props: BoundaryProps, state: { revision: number }) {
    return props.revision === state.revision ? null : { failed: false, revision: props.revision };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFailure();
  }

  render() {
    return this.state.failed ? (
      <p role="status">This record could not be presented.</p>
    ) : (
      this.props.children
    );
  }
}

function Panel({
  render,
  ...props
}: RecordInsidePanelProps & {
  render?: RecordSceneProps["renderPanel"];
}) {
  return render ? render(props) : <RecordInsidePanel {...props} />;
}

function Jacket({
  render,
  ...props
}: RecordJacketProps & {
  render?: RecordSceneProps["renderJacket"];
}) {
  return render ? render(props) : <RecordJacket {...props} />;
}

/** Inspect real committed descendants; an inactive panel may conceal only its whole root. */
function exposed(element: HTMLElement, stop: HTMLElement, inactiveRoot = false): boolean {
  if (!element.isConnected) return false;
  for (let node: HTMLElement | null = element; node; node = node.parentElement) {
    const style = getComputedStyle(node);
    if (!(inactiveRoot && node === stop)) {
      if (
        node.hidden ||
        node.getAttribute("aria-hidden") === "true" ||
        node.getAttribute("aria-busy") === "true" ||
        style.display === "none" ||
        style.visibility === "hidden" ||
        style.visibility === "collapse" ||
        style.opacity === "0" ||
        style.contentVisibility === "hidden" ||
        Number.parseFloat(style.fontSize) === 0
      )
        return false;
    }
    if (node === stop) return true;
  }
  return false;
}

function panelReady(
  root: HTMLElement,
  panel: InsidePanel,
  discovery: MusicalDiscovery,
  contentOnly = false,
): boolean {
  const face = root.querySelector<HTMLElement>(`[data-record-panel="${panel}"]`);
  if (!face) return false;
  const inactive = face.dataset.active === "false";
  if (!inactive && !contentOnly) {
    // A box can occupy space while its painted face points away from the visitor.
    for (
      let surface: HTMLElement | null = face;
      surface && surface !== root;
      surface = surface.parentElement
    ) {
      if (surface.hasAttribute("data-folding")) return false;
      if (
        getComputedStyle(surface).backfaceVisibility !== "hidden" ||
        typeof DOMMatrix === "undefined"
      )
        continue;
      try {
        let matrix = new DOMMatrix();
        for (
          let ancestor: HTMLElement | null = surface;
          ancestor && ancestor !== root;
          ancestor = ancestor.parentElement
        ) {
          const transform = getComputedStyle(ancestor).transform;
          if (transform && transform !== "none") matrix = new DOMMatrix(transform).multiply(matrix);
        }
        if (matrix.m33 <= 0) return false;
      } catch {
        return false;
      }
    }
  }
  const fields: [string, readonly string[]][] =
    panel === "left"
      ? [
          ["title", [discovery.title]],
          ["creator", [discovery.creator]],
          ["type", [selectionLabel(discovery)]],
        ]
      : [
          ["trivia", discovery.trivia ?? []],
          ["note", discovery.note ? [discovery.note] : []],
        ];
  for (const [field, expected] of fields) {
    const nodes = [...face.querySelectorAll<HTMLElement>(`[data-readable="${field}"]`)];
    if (nodes.length !== expected.length) return false;
    for (const [index, node] of nodes.entries()) {
      if (node.textContent !== expected[index] || !exposed(node, face, inactive)) return false;
      if (
        [...node.querySelectorAll<HTMLElement>("*")].some(
          (child) => !exposed(child, face, inactive),
        )
      )
        return false;
    }
  }
  if (!inactive && !exposed(face, root)) return false;
  if (inactive) {
    // Inactive concealment belongs to the panel root, never a missing/hidden jacket face.
    const parent = face.parentElement;
    if (!parent || !exposed(parent, root)) return false;
  }
  // DOM-only runners have no layout. In a browser, zero-sized/clipped reading is not success.
  if (document.documentElement.getBoundingClientRect().width > 0 && !inactive && !contentOnly) {
    const bounds = face.getBoundingClientRect();
    if (bounds.width < 44 || bounds.height < 44) return false;
    const style = getComputedStyle(face);
    if (face.scrollHeight > face.clientHeight + 1 && !["auto", "scroll"].includes(style.overflowY))
      return false;
    if (face.offsetWidth && bounds.width < face.offsetWidth * 0.9) return false;
    // A committed scroller must expose a usable reading viewport, not just exist offscreen.
    const view = window.visualViewport;
    const left = view?.offsetLeft ?? 0;
    const top = view?.offsetTop ?? 0;
    if (
      Math.min(bounds.right, left + (view?.width ?? window.innerWidth)) -
        Math.max(bounds.left, left) <
        44 ||
      Math.min(bounds.bottom, top + (view?.height ?? window.innerHeight)) -
        Math.max(bounds.top, top) <
        44
    )
      return false;
  }
  return true;
}

function usable(element: HTMLElement | null, root: HTMLElement): boolean {
  if (!element || !exposed(element, root) || element.getAttribute("aria-disabled") === "true")
    return false;
  if (element instanceof HTMLButtonElement && element.disabled) return false;
  if (document.documentElement.getBoundingClientRect().width > 0) {
    const bounds = element.getBoundingClientRect();
    if (bounds.width < 44 || bounds.height < 44) return false;
    if (getComputedStyle(element).pointerEvents === "none") return false;
    const view = window.visualViewport;
    const left = view?.offsetLeft ?? 0;
    const top = view?.offsetTop ?? 0;
    if (
      Math.min(bounds.right, left + (view?.width ?? window.innerWidth)) -
        Math.max(bounds.left, left) <
        44 ||
      Math.min(bounds.bottom, top + (view?.height ?? window.innerHeight)) -
        Math.max(bounds.top, top) <
        44
    )
      return false;
  }
  return true;
}

/** Preparation may fail or wait; only the subsequent committed DOM can establish readiness. */
function PresentationCheck({
  candidate,
  root,
  prepare,
  settleReading,
  onReady,
  onFailure,
}: {
  candidate: PresentationCandidate;
  root: RefObject<HTMLDivElement | null>;
  prepare?: RecordSceneProps["preparePresentation"];
  settleReading: () => void;
  onReady: (candidate: PresentationCandidate, presentation: RecordPresentation) => void;
  onFailure: (candidate: PresentationCandidate) => void;
}) {
  useEffect(() => {
    const controller = new AbortController();
    let observer: MutationObserver | undefined;
    let resize: ResizeObserver | undefined;
    let prepared = false;
    const inspect = () => {
      const node = root.current?.querySelector<HTMLElement>(".record-scene__held");
      if (controller.signal.aborted || !prepared || !node || document.hidden) return;
      if (candidate.operation === "open") {
        // Preparation and complete committed content come first. Decoration may
        // continue while either is pending, but can never delay a usable success.
        if (
          !panelReady(node, "left", candidate.discovery, true) ||
          !panelReady(node, "right", candidate.discovery, true)
        )
          return;
        settleReading();
      }
      const returnUsable = usable(node.querySelector<HTMLElement>("[data-record-return]"), node);
      if (candidate.operation === "unwrap") {
        const cover = node.querySelector<HTMLElement>(".record-cover");
        // Cover is intentionally decorative/aria-hidden, but must have a visible reserved surface.
        let coverOrFallbackReady = !!cover && cover.isConnected;
        for (let surface = cover; surface && surface !== node; surface = surface.parentElement) {
          const style = getComputedStyle(surface);
          if (
            surface.hidden ||
            style.display === "none" ||
            style.visibility === "hidden" ||
            style.opacity === "0"
          )
            coverOrFallbackReady = false;
        }
        if (cover && document.documentElement.getBoundingClientRect().width > 0) {
          const bounds = cover.getBoundingClientRect();
          if (bounds.width < 44 || bounds.height < 44) coverOrFallbackReady = false;
        }
        onReady(candidate, {
          kind: "closed",
          coverOrFallbackReady,
          openActionUsable: usable(node.querySelector<HTMLElement>("[data-record-object]"), node),
          returnUsable,
        });
      } else {
        onReady(candidate, {
          kind: "inside",
          leftReadable: panelReady(node, "left", candidate.discovery),
          rightComplete: panelReady(node, "right", candidate.discovery),
          rightReachable:
            usable(node.querySelector<HTMLElement>("[data-record-swipe]"), node) &&
            panelReady(node, "right", candidate.discovery),
          listenUsable: usable(node.querySelector<HTMLElement>("[data-readable=listen]"), node),
          returnUsable,
        });
      }
    };
    const start = () => {
      if (controller.signal.aborted) return;
      prepared = true;
      if (root.current) {
        observer = new MutationObserver(inspect);
        observer.observe(root.current, {
          subtree: true,
          childList: true,
          attributes: true,
          characterData: true,
        });
        if (typeof ResizeObserver !== "undefined") {
          resize = new ResizeObserver(inspect);
          resize.observe(root.current);
        }
      }
      inspect();
    };
    try {
      const result = prepare?.(candidate, controller.signal);
      if (result)
        void Promise.resolve(result).then(start, () => {
          if (!controller.signal.aborted) onFailure(candidate);
        });
      else start();
    } catch {
      onFailure(candidate);
    }
    return () => {
      controller.abort();
      observer?.disconnect();
      resize?.disconnect();
    };
  }, [candidate, root, prepare, settleReading, onReady, onFailure]);
  return null;
}

interface Contact {
  id: number;
  x: number;
  y: number;
  scroll: number;
  generation: number;
  target: EventTarget | null;
  invalid: boolean;
  ended: boolean;
  scrollPositions: Map<Element, number>;
}

export function RecordScene(props: RecordSceneProps) {
  const [handling, setHandling] = useState(createRecordHandling);
  const state = useRef(handling);
  const [earnedProgress, setEarnedProgress] = useState(() => mergeProgress(props.edition));
  const earned = useRef(earnedProgress);
  const latest = useRef(props);
  const mounted = useRef(true);
  const [pageVisible, setPageVisible] = useState(() => !document.hidden);
  const [returning, setReturning] = useState<{
    date: string;
    inside: boolean;
    panel: InsidePanel;
  } | null>(null);
  const returningRef = useRef(returning);
  const [help, setHelp] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const travel = useRef<HTMLDivElement>(null);
  const tilt = useRef<HTMLDivElement>(null);
  const hinge = useRef<HTMLElement | null>(null);
  const veil = useRef<HTMLDivElement>(null);
  const clip = useRef<HTMLDivElement>(null);
  const contact = useRef<Contact | null>(null);
  const swipe = useRef<{
    x: number;
    y: number;
    panel: InsidePanel;
    scroll: number;
    target: HTMLElement;
    invalid: boolean;
  } | null>(null);
  const rejectClick = useRef(false);
  const decoration = useRef<Animation[]>([]);
  const priorPose = useRef<string>("collection");
  const cancelDecoration = useCallback(() => {
    for (const animation of decoration.current) {
      animation.onfinish = null;
      animation.cancel();
    }
    decoration.current = [];
    const jacket = tilt.current?.querySelector<HTMLElement>(".record-jacket");
    jacket?.removeAttribute("data-unwrapping");
    jacket?.removeAttribute("data-folding");
  }, []);
  const progress = mergeProgress(props.edition, props.progress, earnedProgress);
  const snapshot: RecordSnapshot = {
    edition: props.edition,
    today: props.today,
    progress,
    visible: props.visible !== false && pageVisible,
  };
  // Permission changes suppress stale disclosure during render, before effects run.
  const current = reduceRecordHandling(handling, { type: "refresh" }, snapshot).state;
  const activeDate =
    returning?.date ?? (current.pose.kind !== "collection" ? current.pose.date : undefined);
  const activeEntry = props.edition.doors.find((entry) => entry.date === activeDate);
  const activeDoor = activeEntry ? deriveRecordDoor(activeEntry, props.today, progress) : undefined;
  const candidate =
    current.candidate && authorizeCandidate(current, current.candidate, snapshot)
      ? current.candidate
      : null;
  const inside =
    !returning &&
    current.pose.kind === "inside" &&
    !!activeEntry?.discovery &&
    !!activeDoor?.capabilities.openAvailable &&
    (!current.candidate || candidate?.operation === "open");
  const showInside = inside || (!!returning?.inside && !!activeDoor?.capabilities.openAvailable);
  const panel = returning?.panel ?? (current.pose.kind === "inside" ? current.pose.panel : "left");
  const coverAllowed =
    !!activeDoor?.capabilities.coverAvailable || candidate?.operation === "unwrap";

  useLayoutEffect(() => {
    latest.current = props;
  });
  useLayoutEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const freshSnapshot = useCallback((): RecordSnapshot => {
    const value = latest.current;
    return {
      edition: value.edition,
      today: value.today,
      progress: mergeProgress(value.edition, value.progress, earned.current),
      visible: value.visible !== false && !document.hidden,
    };
  }, []);
  const dispatch = useCallback(
    (event: RecordHandlingEvent) => {
      if (!mounted.current) return;
      const value = latest.current;
      const result = reduceRecordHandling(state.current, event, freshSnapshot());
      state.current = result.state;
      if (result.milestone) {
        const milestone = result.milestone;
        earned.current = mergeProgress(value.edition, earned.current, value.progress, {
          editionId: milestone.editionId,
          unwrapped: new Set([milestone.date]),
          opened: new Set(milestone.operation === "open" ? [milestone.date] : []),
        });
        setEarnedProgress(earned.current);
        setHandling(result.state);
        value.onMilestone(milestone);
      } else setHandling(result.state);
    },
    [freshSnapshot],
  );
  const onReady = useCallback(
    (owner: PresentationCandidate, presentation: RecordPresentation) => {
      if (returningRef.current) return;
      if (
        presentation.kind === "closed"
          ? !presentation.coverOrFallbackReady ||
            !presentation.openActionUsable ||
            !presentation.returnUsable
          : !presentation.leftReadable ||
            !presentation.rightComplete ||
            !presentation.rightReachable ||
            !presentation.listenUsable ||
            !presentation.returnUsable
      )
        return;
      dispatch({ type: "acknowledge", candidate: owner, presentation });
    },
    [dispatch],
  );
  const onFailure = useCallback(
    (owner: PresentationCandidate) => {
      dispatch({ type: "presentation-failed", candidate: owner });
    },
    [dispatch],
  );
  useLayoutEffect(() => {
    dispatch({ type: "refresh" });
  }, [dispatch, props.edition, props.today, props.progress, props.visible, pageVisible]);
  useEffect(() => {
    const refresh = () => {
      setPageVisible(!document.hidden);
      contact.current = null;
      dispatch({ type: "refresh" });
    };
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, [dispatch]);

  const getHolder = useCallback((date: string) => {
    const slot = [
      ...(list.current?.querySelectorAll<HTMLElement>("[data-record-slot]") ?? []),
    ].find((element) => element.dataset.recordSlot === date);
    const anchor = slot?.querySelector<HTMLElement>("[data-record-anchor]");
    const divider = slot?.querySelector<HTMLElement>("[data-record-divider]");
    return slot && anchor && divider ? { id: date, anchor, divider, perspective: slot } : null;
  }, []);
  const motion = useRecordSceneMotion({
    travel,
    tilt,
    hinge,
    veil,
    clip,
    getHolder,
    getNextHolder: (date) => {
      const dates = props.edition.doors.map((entry) => entry.date).sort();
      const next = dates[dates.indexOf(date) + 1];
      return next ? getHolder(next) : null;
    },
    reducedMotion: props.reducedMotion,
    collection: {
      getScrollTop: () => window.scrollY,
      getMaxScrollTop: () =>
        Math.max(0, document.documentElement.scrollHeight - window.innerHeight),
      scrollTo: (top) => {
        if (Math.abs(window.scrollY - top) > 1) window.scrollTo({ top, behavior: "instant" });
      },
    },
    onSettled: (destination) => {
      if (destination === "collection") {
        returningRef.current = null;
        setReturning(null);
      }
    },
  });
  useLayoutEffect(() => {
    hinge.current = tilt.current?.querySelector<HTMLElement>(".record-jacket__front-leaf") ?? null;
  });
  useLayoutEffect(() => {
    if (returning) {
      if (returning.inside) {
        tilt.current
          ?.querySelector<HTMLElement>(".record-jacket")
          ?.setAttribute("data-folding", "");
        if (hinge.current) hinge.current.style.transform = "rotateY(-180deg)";
      }
      void motion.putBack({ inside: returning.inside });
    } else if (activeDate) void motion.pickUp();
  }, [activeDate, returning, motion]);
  useLayoutEffect(() => {
    if (!activeDate) return;
    const html = document.documentElement;
    const previous = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      // Keep the current positioned holder; never restore the departure scroll offset.
      html.style.overflow = previous;
    };
  }, [activeDate]);
  useLayoutEffect(() => {
    contact.current = null;
    swipe.current = null;
    cancelDecoration();
    motion.rebase();
    if (
      returningRef.current &&
      !props.edition.doors.some((entry) => entry.date === returningRef.current?.date)
    ) {
      motion.dispose();
      returningRef.current = null;
      setReturning(null);
    }
  }, [props.edition, props.today, props.visible, pageVisible, motion, cancelDecoration]);

  // Decoration is disposable and never participates in progress acknowledgement.
  useLayoutEffect(() => {
    const pose = returning ? "returning" : `${current.pose.kind}:${panel}`;
    const previous = priorPose.current;
    priorPose.current = pose;
    if (pose === previous) return;
    if (returning) return;
    cancelDecoration();
    if (props.reducedMotion || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
      return;
    const jacket = tilt.current?.querySelector<HTMLElement>(".record-jacket");
    if (!jacket || typeof jacket.animate !== "function") return;
    const animate = (element: HTMLElement | null, frames: Keyframe[], duration: number) => {
      if (!element) return;
      try {
        const animation = element.animate(frames, {
          duration,
          easing: "cubic-bezier(.22,.7,.2,1)",
        });
        decoration.current.push(animation);
        animation.onfinish = () => {
          animation.cancel();
          decoration.current = decoration.current.filter((item) => item !== animation);
          if (!decoration.current.length) {
            jacket.removeAttribute("data-unwrapping");
            jacket.removeAttribute("data-folding");
          }
        };
      } catch {
        cancelDecoration();
      }
    };
    if (previous.startsWith("held-wrapped") && current.pose.kind === "held-closed") {
      jacket.setAttribute("data-unwrapping", "");
      animate(
        jacket.querySelector(".record-jacket__wrapping"),
        [
          { transform: "translateY(0) rotate(0deg)", opacity: 1 },
          { transform: "translateY(120%) rotate(8deg)", opacity: 0 },
        ],
        1600,
      );
    } else if (inside) {
      const body = jacket.querySelector<HTMLElement>(".record-jacket__body");
      const destination = panel === "left" ? "translateX(100%)" : "translateX(0%)";
      // Fold the actual front leaf before the connected spread cue. It is always interruptible.
      if (!previous.startsWith("inside")) {
        jacket.setAttribute("data-folding", "");
        animate(
          jacket.querySelector(".record-jacket__front-leaf"),
          [
            { transform: "rotateY(0deg)" },
            { transform: "rotateY(-180deg)", offset: 0.7 },
            { transform: "rotateY(-180deg)" },
          ],
          900,
        );
      }
      // A brief connected spread cue is presentation only; ordinary reading contact settles it.
      animate(
        body,
        previous.startsWith("inside")
          ? [
              { transform: panel === "left" ? "translateX(0%)" : "translateX(100%)" },
              { transform: destination },
            ]
          : [
              { transform: "translateX(50%)" },
              { transform: "translateX(50%)", offset: 0.22 },
              { transform: destination },
            ],
        previous.startsWith("inside") ? 520 : 900,
      );
    }
  }, [current.pose.kind, panel, inside, returning, props.reducedMotion, cancelDecoration]);
  useEffect(() => {
    const preference = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const view = window.visualViewport;
    const scene = root.current;
    let browseWidth: number | undefined;
    let browseHeight: number | undefined;
    const measureBrowse = () => {
      // Match the accepted compact study: toolbar retraction must not enlarge
      // slots; a width/orientation change starts a fresh minimum. Pinch is not layout.
      if (Math.abs((view?.scale ?? 1) - 1) > 0.01) return;
      const width = view?.width ?? window.innerWidth;
      const height = view?.height ?? window.innerHeight;
      if (width <= 0 || height <= 0) return;
      browseHeight = browseWidth === width ? Math.min(browseHeight ?? height, height) : height;
      browseWidth = width;
      scene?.style.setProperty("--record-browse-height", `${browseHeight}px`);
    };
    const settle = () => {
      measureBrowse();
      contact.current = null;
      swipe.current = null;
      cancelDecoration();
    };
    measureBrowse();
    window.addEventListener("resize", settle);
    view?.addEventListener("resize", settle);
    document.addEventListener("visibilitychange", settle);
    preference?.addEventListener("change", settle);
    return () => {
      cancelDecoration();
      window.removeEventListener("resize", settle);
      view?.removeEventListener("resize", settle);
      scene?.style.removeProperty("--record-browse-height");
      document.removeEventListener("visibilitychange", settle);
      preference?.removeEventListener("change", settle);
    };
  }, [cancelDecoration]);

  // Native page browsing owns inspection. No nested collection scroller and no pickup side effect.
  useEffect(() => {
    if (activeDate || help) return;
    const inspect = () => {
      const slots = [...(list.current?.querySelectorAll<HTMLElement>("[data-record-slot]") ?? [])];
      let nearest: HTMLElement | undefined;
      let distance = Infinity;
      for (const slot of slots) {
        const bounds = slot.getBoundingClientRect();
        if (bounds.bottom < 0 || bounds.top > window.innerHeight) continue;
        const next = Math.abs(bounds.top + bounds.height / 2 - window.innerHeight * 0.45);
        if (next < distance) {
          nearest = slot;
          distance = next;
        }
      }
      const date = nearest?.dataset.recordSlot;
      if (date && state.current.pose.date !== date) dispatch({ type: "inspect", date });
    };
    inspect();
    window.addEventListener("scroll", inspect, { passive: true });
    window.addEventListener("resize", inspect);
    return () => {
      window.removeEventListener("scroll", inspect);
      window.removeEventListener("resize", inspect);
    };
  }, [activeDate, help, dispatch, props.edition]);

  function beginContact(event: PointerEvent<HTMLDivElement>) {
    if (contact.current && !contact.current.ended && contact.current.id !== event.pointerId) {
      contact.current.invalid = true;
      rejectClick.current = true;
      return;
    }
    rejectClick.current = false;
    const scrollPositions = new Map<Element, number>();
    for (
      let element = event.target instanceof Element ? event.target : null;
      element;
      element = element.parentElement
    ) {
      scrollPositions.set(element, element.scrollTop);
    }
    contact.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      scroll: window.scrollY,
      generation: state.current.generation,
      target: event.target,
      invalid: event.isPrimary === false || event.button > 0,
      ended: false,
      scrollPositions,
    };
  }
  function moveContact(event: PointerEvent<HTMLDivElement>) {
    const value = contact.current;
    if (value && (Math.abs(event.clientX - value.x) > 10 || Math.abs(event.clientY - value.y) > 10))
      value.invalid = true;
  }
  function allowClick(event: MouseEvent<HTMLElement>): boolean {
    event.stopPropagation();
    const value = contact.current;
    contact.current = null;
    const selected = window.getSelection()?.toString();
    const allowed =
      !rejectClick.current &&
      !selected &&
      (!value ||
        (!value.invalid &&
          value.generation === state.current.generation &&
          value.scroll === window.scrollY &&
          (window.visualViewport?.scale ?? 1) === 1 &&
          (value.target === event.target ||
            (event.currentTarget.contains(value.target instanceof Node ? value.target : null) &&
              event.currentTarget.contains(event.target instanceof Node ? event.target : null)))));
    rejectClick.current = true;
    // Keyboard/programmatic click has no pointer contact; each is a separate intent.
    if (!value && event.detail === 0 && !selected) {
      rejectClick.current = false;
      return true;
    }
    return !!allowed;
  }
  function pickup(date: string, event: MouseEvent<HTMLElement>) {
    if (!allowClick(event) || returningRef.current) return;
    const entry = latest.current.edition.doors.find((item) => item.date === date);
    if (
      !entry ||
      !deriveRecordDoor(entry, latest.current.today, freshSnapshot().progress).capabilities
        .pickupAvailable
    ) {
      dispatch({ type: "inspect", date });
      return;
    }
    const holder = getHolder(date);
    if (holder) motion.captureSource(holder);
    dispatch({ type: "pickup", date });
  }
  function activate(event: MouseEvent<HTMLElement>) {
    if (!allowClick(event) || returningRef.current) return;
    motion.settle();
    cancelDecoration();
    const pose = state.current.pose;
    if (pose.kind === "held-wrapped") dispatch({ type: "unwrap" });
    else if (pose.kind === "held-closed") dispatch({ type: "open" });
  }
  function putBack(event: MouseEvent<HTMLElement>) {
    if (!allowClick(event)) return;
    if (returningRef.current) {
      motion.settle();
      return;
    }
    const date = state.current.pose.date;
    if (!date) return;
    const wasInside = state.current.pose.kind === "inside";
    contact.current = null;
    cancelDecoration();
    dispatch({ type: "put-back" });
    if (motion.getGeometry() && motion.getPhase() !== "idle") {
      const departing = { date, inside: wasInside, panel };
      returningRef.current = departing;
      setReturning(departing);
    }
  }

  function swipeStart(event: PointerEvent<HTMLDivElement>) {
    if (!inside || returningRef.current || !(event.target instanceof HTMLElement)) return;
    const view = window.visualViewport;
    const target = event.target.closest<HTMLElement>("[data-record-panel]");
    if (
      !target ||
      event.target.closest("a,button,input,textarea,select") ||
      event.clientX < 28 ||
      event.clientX > (view?.width ?? window.innerWidth) - 28 ||
      (view?.scale ?? 1) !== 1 ||
      event.isPrimary === false
    ) {
      swipe.current = null;
      return;
    }
    if (
      (motion.getPhase() !== "held" && motion.getPhase() !== "idle") ||
      decoration.current.length
    ) {
      motion.settle();
      cancelDecoration();
      swipe.current = null;
      return;
    }
    swipe.current = {
      x: event.clientX,
      y: event.clientY,
      panel,
      scroll: target.scrollTop,
      target,
      invalid: false,
    };
  }
  function swipeEnd(event: PointerEvent<HTMLDivElement>) {
    const value = swipe.current;
    swipe.current = null;
    if (
      !value ||
      value.invalid ||
      value.scroll !== value.target.scrollTop ||
      window.getSelection()?.toString() ||
      returningRef.current
    )
      return;
    const dx = event.clientX - value.x;
    const dy = event.clientY - value.y;
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 2) return;
    const destination = dx < 0 ? "right" : "left";
    if (destination === value.panel || !root.current || !activeEntry?.discovery) return;
    dispatch({
      type: "view-panel",
      panel: destination,
      destinationReady: panelReady(root.current, destination, activeEntry.discovery),
    });
  }

  const schedule = deriveSchedule(props.edition, props.today, progress.opened);
  const objectAction = current.pose.kind === "held-wrapped" ? "Unwrap gift" : "Open sleeve";
  const objectDisabled =
    !!returning ||
    !!candidate ||
    (objectAction === "Open sleeve" && !activeDoor?.capabilities.openAvailable);
  const jacketProps: RecordJacketProps | null = activeEntry
    ? {
        editionId: props.edition.id,
        date: activeEntry.date,
        wrapped: !coverAllowed,
        open: showInside,
        activePanel: panel,
        artwork: coverAllowed ? activeEntry.discovery?.artwork : undefined,
        artworkAuthorized: coverAllowed,
        artworkUrl: props.artworkUrl,
      }
    : null;

  return (
    <div
      className="record-scene"
      ref={root}
      data-pose={returning ? "returning" : current.pose.kind}
      data-stage={current.stage}
      onPointerDownCapture={beginContact}
      onPointerMoveCapture={moveContact}
      onPointerUpCapture={(event) => {
        if (contact.current?.id === event.pointerId) contact.current.ended = true;
      }}
      onScrollCapture={(event) => {
        const value = contact.current;
        if (
          value &&
          event.target instanceof Element &&
          value.scrollPositions.has(event.target) &&
          value.scrollPositions.get(event.target) !== event.target.scrollTop
        )
          value.invalid = true;
      }}
      onDragStartCapture={() => {
        if (contact.current) contact.current.invalid = true;
        swipe.current = null;
      }}
      onPointerCancelCapture={() => {
        if (contact.current) {
          contact.current.invalid = true;
          contact.current.ended = true;
        }
        swipe.current = null;
        rejectClick.current = true;
      }}
    >
      <header className="record-scene__header">
        <p>December / {props.edition.year}</p>
        <h1>{props.edition.name}</h1>
        <p>
          {schedule.openedCount} of {props.edition.doors.length} opened
        </p>
        <button type="button" style={targetStyle} onClick={() => setHelp(!help)}>
          Help
        </button>
        {help ? (
          <p>
            Each date opens at midnight. Browse by scrolling, then tap an available record to pick
            it up. Earlier discoveries remain available for catch-up.
          </p>
        ) : null}
      </header>
      <ol className="record-scene__collection" ref={list} aria-label="December records">
        {[...props.edition.doors]
          .sort((a, b) => a.date.localeCompare(b.date))
          .map((entry) => {
            const door = deriveRecordDoor(entry, props.today, progress);
            const gap = activeDate === entry.date;
            const inspected = !activeDate && current.pose.date === entry.date;
            return (
              <li
                className="record-scene__slot"
                data-record-slot={entry.date}
                data-inspected={inspected}
                data-gap={gap}
                data-available={door.capabilities.pickupAvailable}
                key={entry.date}
              >
                <div className="record-scene__divider" data-record-divider>
                  <time dateTime={entry.date} aria-label={dateLabel(entry.date)}>
                    {entry.date.slice(8)}
                  </time>
                </div>
                <div className="record-scene__anchor" data-record-anchor>
                  {!gap ? (
                    <button
                      type="button"
                      className="record-scene__pickup"
                      style={targetStyle}
                      aria-label={`Pick up record — ${dateLabel(entry.date)}`}
                      aria-disabled={!door.capabilities.pickupAvailable}
                      onClick={(event) => pickup(entry.date, event)}
                    >
                      <RecordJacket
                        editionId={props.edition.id}
                        date={entry.date}
                        wrapped={door.wrapping === "wrapped"}
                        artwork={door.capabilities.coverAvailable ? door.artwork : undefined}
                        artworkAuthorized={door.capabilities.coverAvailable}
                        artworkUrl={props.artworkUrl}
                      />
                    </button>
                  ) : null}
                </div>
                <p className="record-scene__availability">
                  {doorLabel(door)}
                  {door.wrapping === "unwrapped" && !door.opened ? " · Unwrapped" : ""}
                </p>
                {inspected && door.state === "locked" ? (
                  <p>Opens {dateLabel(entry.date)} at midnight.</p>
                ) : null}
                {inspected &&
                (door.state === "unavailable" || door.state === "opened-unavailable") ? (
                  <button type="button" style={targetStyle} onClick={props.onRetry}>
                    Try again
                  </button>
                ) : null}
              </li>
            );
          })}
      </ol>
      {activeDate && jacketProps ? (
        <div className="record-scene__held" data-returning={!!returning}>
          <div className="record-scene__veil" ref={veil} aria-hidden="true" />
          <button
            type="button"
            className="record-scene__outside"
            data-record-return
            aria-label="Put back"
            style={targetStyle}
            onClick={putBack}
          />
          <div
            className="record-scene__clip"
            ref={clip}
            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          >
            <div className="record-scene__travel" ref={travel}>
              <div className="record-scene__tilt" ref={tilt}>
                <PresentationBoundary
                  key={activeDate}
                  revision={candidate?.generation ?? 0}
                  onFailure={() => {
                    if (candidate) onFailure(candidate);
                  }}
                >
                  <Suspense fallback={<p role="status">Preparing record…</p>}>
                    <div
                      className={showInside ? "record-scene__reading" : "record-scene__surface"}
                      style={{ pointerEvents: "auto" }}
                      data-record-swipe={inside ? "" : undefined}
                      onPointerDown={swipeStart}
                      onPointerUp={swipeEnd}
                      onPointerMove={(event) => {
                        const value = swipe.current;
                        if (
                          value &&
                          Math.abs(event.clientY - value.y) > 12 &&
                          Math.abs(event.clientY - value.y) >= Math.abs(event.clientX - value.x)
                        )
                          value.invalid = true;
                      }}
                      onWheel={() => {
                        motion.settle();
                        cancelDecoration();
                      }}
                    >
                      <Jacket
                        {...jacketProps}
                        render={props.renderJacket}
                        left={
                          showInside && activeEntry?.discovery ? (
                            <Panel
                              date={activeDate}
                              discovery={activeEntry.discovery}
                              panel="left"
                              activePanel={panel}
                              render={props.renderPanel}
                            />
                          ) : null
                        }
                        right={
                          showInside && activeEntry?.discovery ? (
                            <Panel
                              date={activeDate}
                              discovery={activeEntry.discovery}
                              panel="right"
                              activePanel={panel}
                              render={props.renderPanel}
                            />
                          ) : null
                        }
                      />
                      {!showInside ? (
                        <button
                          type="button"
                          className="record-scene__object"
                          data-record-object
                          style={{ ...targetStyle, position: "absolute", inset: 0 }}
                          aria-label={objectAction}
                          aria-disabled={objectDisabled && candidate?.operation !== "unwrap"}
                          onClick={activate}
                        />
                      ) : null}
                    </div>
                  </Suspense>
                </PresentationBoundary>
              </div>
            </div>
          </div>
          <div className="record-scene__controls">
            {inside && activeEntry?.discovery ? (
              <RecordInsideActions discovery={activeEntry.discovery} />
            ) : null}
            {candidate ? <p role="status">Preparing record…</p> : null}
            {current.feedback === "locked" ? (
              <p role="status">Opens {dateLabel(activeDate)} at midnight.</p>
            ) : null}
            {current.feedback === "failed" || current.feedback === "unavailable" ? (
              <div role="status">
                <p>This record is unavailable. Please try again.</p>
                <button
                  type="button"
                  style={targetStyle}
                  onClick={() => {
                    props.onRetry?.();
                    dispatch({ type: "refresh" });
                    dispatch({
                      type: state.current.pose.kind === "held-wrapped" ? "unwrap" : "open",
                    });
                  }}
                >
                  Try again
                </button>
              </div>
            ) : null}
          </div>
          {candidate ? (
            <PresentationCheck
              candidate={candidate}
              root={root}
              prepare={props.preparePresentation}
              settleReading={cancelDecoration}
              onReady={onReady}
              onFailure={onFailure}
            />
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
