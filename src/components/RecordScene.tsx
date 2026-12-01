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
  type RecordHandling,
  type RecordMilestone,
  type RecordPresentation,
  type RecordSnapshot,
} from "../app/record-handling";
import { useRecordSceneMotion } from "../browser/useRecordSceneMotion";
import { subscribeBrowseInspection } from "../browser/page-motion";
import {
  recordFoldParts,
  recordFoldTracks,
  sampleRecordFold,
  type RecordFoldPose,
} from "../browser/record-fold";
import {
  dateLabel,
  deriveRecordDoor,
  deriveSchedule,
  doorLabel,
  type LocalDate,
} from "../domain/calendar";
import type { CalendarEdition, DailyEntry } from "../domain/edition";
import { mergeProgress, type RecordProgress } from "../domain/progress";
import { panelReady, PresentationCheck } from "../app/ReadableDiscovery";
import {
  RecordInsideActions,
  RecordInsidePanel,
  type RecordInsidePanelProps,
} from "./RecordInside";
import { RecordJacket, type RecordJacketProps } from "./RecordJacket";
import { TurntableBackground } from "./TurntableBackground";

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
  controller?: {
    handling: RecordHandling;
    dispatch: (event: RecordHandlingEvent) => RecordHandling;
  };
  renderCollection?: (context: {
    listRef: RefObject<HTMLOListElement | null>;
    activeDate: string | undefined;
    inspectedDate: string | undefined;
    paused: boolean;
    helpOpen: boolean;
    setHelpOpen: (open: boolean) => void;
    pickUp: (date: string, event: MouseEvent<HTMLElement>) => void;
  }) => ReactNode;
  renderPresentation?: (context: {
    candidate: PresentationCandidate | null;
    root: RefObject<HTMLDivElement | null>;
    children: ReactNode;
    settleReading: () => void;
  }) => ReactNode;
  onListen?: () => void;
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

function ScenePresentation({
  props,
  candidate,
  root,
  onFailure,
  settleReading,
  children,
}: {
  props: RecordSceneProps;
  candidate: PresentationCandidate | null;
  root: RefObject<HTMLDivElement | null>;
  onFailure: (candidate: PresentationCandidate) => void;
  settleReading: () => void;
  children: ReactNode;
}) {
  if (props.renderPresentation)
    return props.renderPresentation({ candidate, root, children, settleReading });
  if (props.controller) return children;
  return (
    <PresentationBoundary
      revision={candidate?.generation ?? 0}
      onFailure={() => {
        if (candidate) onFailure(candidate);
      }}
    >
      <Suspense fallback={null}>{children}</Suspense>
    </PresentationBoundary>
  );
}

function SceneCollection({
  render,
  ...context
}: Parameters<NonNullable<RecordSceneProps["renderCollection"]>>[0] & {
  render: NonNullable<RecordSceneProps["renderCollection"]>;
}) {
  return render(context);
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
  const [localHandling, setHandling] = useState(createRecordHandling);
  const handling = props.controller?.handling ?? localHandling;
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
    generation: number;
    fromInside?: RecordFoldPose;
  } | null>(null);
  const returningRef = useRef(returning);
  const [help, setHelp] = useState(false);
  const [listenFailureGeneration, setListenFailureGeneration] = useState<number | null>(null);
  const [loadingArtwork, setLoadingArtwork] = useState<{
    date: string;
    phase: "pickup" | "unwrap";
  } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const travel = useRef<HTMLDivElement>(null);
  const tilt = useRef<HTMLDivElement>(null);
  const hinge = useRef<HTMLElement | null>(null);
  const body = useRef<HTMLElement | null>(null);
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
  const decorationDeadlines = useRef(new Map<Animation, ReturnType<typeof setTimeout>>());
  const priorPose = useRef<string>("collection");
  const finishArtwork = useCallback((loading: typeof loadingArtwork) => {
    setLoadingArtwork((current) => (current === loading ? null : current));
  }, []);
  const onArtworkSettled = useCallback(
    () => finishArtwork(loadingArtwork),
    [finishArtwork, loadingArtwork],
  );
  const cancelDecoration = useCallback(() => {
    for (const animation of decoration.current) {
      animation.onfinish = null;
      animation.oncancel = null;
      clearTimeout(decorationDeadlines.current.get(animation));
      animation.cancel();
    }
    decoration.current = [];
    decorationDeadlines.current.clear();
    const jacket = tilt.current?.querySelector<HTMLElement>(".record-jacket");
    jacket?.removeAttribute("data-unwrapping");
    jacket?.removeAttribute("data-folding");
  }, []);
  const progress = props.controller
    ? props.progress
    : mergeProgress(props.edition, props.progress, earnedProgress);
  const snapshot: RecordSnapshot = {
    edition: props.edition,
    today: props.today,
    progress,
    visible: props.visible !== false && pageVisible,
  };
  // Permission changes suppress stale disclosure during render, before effects run.
  const current = reduceRecordHandling(handling, { type: "refresh" }, snapshot).state;
  const activeDate =
    returning?.date ??
    (current.pose.kind !== "collection" && current.pose.kind !== "date-preview"
      ? current.pose.date
      : undefined);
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
  const awaitingArtwork =
    !!loadingArtwork &&
    loadingArtwork.date === activeDate &&
    current.pose.kind === "held-closed" &&
    current.stage !== "failed" &&
    !returning &&
    pageVisible &&
    props.visible !== false;
  const awaitingPickup = awaitingArtwork && loadingArtwork?.phase === "pickup";

  useEffect(() => {
    // eslint-disable-next-line react/set-state-in-effect -- Discard artwork work invalidated by navigation or visibility changes.
    if (loadingArtwork && !awaitingArtwork) finishArtwork(loadingArtwork);
  }, [awaitingArtwork, finishArtwork, loadingArtwork]);

  useLayoutEffect(() => {
    latest.current = props;
    state.current = handling;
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
      progress: value.controller
        ? value.progress
        : mergeProgress(value.edition, value.progress, earned.current),
      visible: value.visible !== false && !document.hidden,
    };
  }, []);
  const dispatch = useCallback(
    (event: RecordHandlingEvent) => {
      if (!mounted.current) return;
      const value = latest.current;
      if (value.controller) {
        state.current = value.controller.dispatch(event);
        return;
      }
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
  const authorize = useCallback(
    (owner: PresentationCandidate) =>
      !returningRef.current && authorizeCandidate(state.current, owner, freshSnapshot()),
    [freshSnapshot],
  );
  useLayoutEffect(() => {
    // The controlled session alone owns clock/lifecycle permission refreshes.
    if (!props.controller) dispatch({ type: "refresh" });
  }, [
    dispatch,
    props.controller,
    props.edition,
    props.today,
    props.progress,
    props.visible,
    pageVisible,
  ]);
  useEffect(() => {
    const refresh = () => {
      setPageVisible(!document.hidden);
      contact.current = null;
      swipe.current = null;
      cancelDecoration();
      if (!latest.current.controller) dispatch({ type: "refresh" });
    };
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, [dispatch, cancelDecoration]);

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
    body,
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
    const jacket = tilt.current?.querySelector<HTMLElement>(".record-jacket");
    hinge.current = jacket?.querySelector<HTMLElement>(".record-jacket__front-leaf") ?? null;
    body.current = jacket ?? null;
  });
  const priorDate = useRef<string | undefined>(undefined);
  const priorHandling = useRef(handling);
  useLayoutEffect(() => {
    const semanticDate =
      current.pose.kind === "collection" || current.pose.kind === "date-preview"
        ? undefined
        : current.pose.date;
    const staleReturn =
      returningRef.current && returningRef.current.generation !== handling.generation;
    const restoredInside =
      current.pose.kind === "inside" &&
      !current.candidate &&
      handling.generation !== priorHandling.current.generation &&
      priorHandling.current.candidate?.operation !== "open";
    if (props.controller && handling.generation !== priorHandling.current.generation)
      setHelp(false);
    if (
      staleReturn ||
      restoredInside ||
      (priorDate.current !== semanticDate &&
        !returningRef.current &&
        motion.getGeometry()?.sourceId !== semanticDate)
    ) {
      cancelDecoration();
      contact.current = null;
      swipe.current = null;
      motion.dispose();
      returningRef.current = null;
      setReturning(null);
    }
    priorDate.current = semanticDate;
    priorHandling.current = handling;
  }, [current.pose, current.candidate, handling, props.controller, motion, cancelDecoration]);
  useLayoutEffect(() => {
    if (returning) {
      // A disposed controller (for example after a lifecycle/HMR cleanup) has
      // no asynchronous settlement left to hand this actor back. Never leave
      // the retained React return state waiting for an animation that cannot run.
      if (!motion.getGeometry() || motion.getPhase() === "idle") {
        const holder = getHolder(returning.date);
        const bounds = holder?.divider.getBoundingClientRect();
        if (bounds) {
          const delta =
            bounds.top < 44
              ? bounds.top - 44
              : Math.max(0, bounds.bottom - window.innerHeight + 44);
          if (Math.abs(delta) > 1)
            window.scrollTo({ top: Math.max(0, window.scrollY + delta), behavior: "instant" });
        }
        returningRef.current = null;
        // eslint-disable-next-line react/set-state-in-effect -- Synchronize the disposed external motion controller's ownership before paint; no settlement callback remains.
        setReturning(null);
        return;
      }
      if (returning.inside) {
        tilt.current
          ?.querySelector<HTMLElement>(".record-jacket")
          ?.setAttribute("data-folding", "");
      }
      void motion.putBack({ inside: returning.inside, fromInside: returning.fromInside });
    } else if (activeDate && !awaitingPickup) void motion.pickUp();
  }, [activeDate, returning, motion, getHolder, awaitingPickup]);
  useLayoutEffect(() => {
    if (!activeDate && !help) return;
    const html = document.documentElement;
    const previous = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      // Keep the current positioned holder; never restore the departure scroll offset.
      html.style.overflow = previous;
    };
  }, [activeDate, help]);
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
    if (awaitingArtwork) return;
    priorPose.current = pose;
    if (!pageVisible || props.visible === false) {
      cancelDecoration();
      return;
    }
    // A controlled preference change can keep the same semantic pose. It must
    // still release the fold/panel handles before the unchanged-pose shortcut.
    if (props.reducedMotion || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      cancelDecoration();
      return;
    }
    if (pose === previous) return;
    if (returning) return;
    const jacket = tilt.current?.querySelector<HTMLElement>(".record-jacket");
    const wasFolding = jacket?.hasAttribute("data-folding");
    const travellingFrom =
      jacket && decoration.current.length && !wasFolding
        ? getComputedStyle(jacket).transform
        : undefined;
    cancelDecoration();
    if (!jacket || typeof jacket.animate !== "function") return;
    const animate = (
      element: HTMLElement | null,
      frames: Keyframe[],
      duration: number,
      easing = "cubic-bezier(.22,.7,.2,1)",
      fill: FillMode = "none",
    ) => {
      if (!element) return;
      try {
        const animation = element.animate(frames, {
          duration,
          easing,
          fill,
        });
        decoration.current.push(animation);
        // Some adapters eagerly expose finished. Own only this decorative
        // rejection; events/deadlines still clean up and readiness observes DOM.
        void animation.finished?.catch(() => {});
        const finish = () => {
          animation.onfinish = null;
          animation.oncancel = null;
          clearTimeout(decorationDeadlines.current.get(animation));
          decorationDeadlines.current.delete(animation);
          animation.cancel();
          decoration.current = decoration.current.filter((item) => item !== animation);
          if (!decoration.current.length) {
            jacket.removeAttribute("data-unwrapping");
            jacket.removeAttribute("data-folding");
          }
        };
        animation.onfinish = finish;
        animation.oncancel = finish;
        decorationDeadlines.current.set(animation, setTimeout(finish, duration + 180));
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
    } else if (inside && (previous.startsWith("held-closed") || previous.startsWith("inside"))) {
      const body = jacket;
      const destination = panel === "left" ? "translateX(100%)" : "translateX(0%)";
      // Use the study's five concurrent tracks, inside the pickup orientation.
      // A fresh reading contact still restores the full-size endpoint immediately.
      if (!previous.startsWith("inside")) {
        const { tracks, duration } = recordFoldTracks(
          recordFoldParts(jacket),
          true,
          undefined,
          panel,
        );
        jacket.setAttribute("data-folding", "");
        for (const track of tracks)
          animate(track.element, track.frames, duration, "linear", "both");
      } else if (!wasFolding) {
        animate(
          body,
          [
            {
              transform:
                travellingFrom ?? (panel === "left" ? "translateX(0%)" : "translateX(100%)"),
            },
            { transform: destination },
          ],
          520,
          "cubic-bezier(.4, 0, .2, 1)",
          "both",
        );
      }
    }
  }, [
    current.pose.kind,
    panel,
    inside,
    returning,
    props.reducedMotion,
    cancelDecoration,
    awaitingArtwork,
    pageVisible,
    props.visible,
  ]);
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
    if (activeDate || help || props.visible === false || !list.current) return;
    return subscribeBrowseInspection(list.current, (date) => {
      if (state.current.pose.date !== date) dispatch({ type: "inspect", date });
    });
  }, [activeDate, help, dispatch, props.edition, props.visible]);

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
  function hasArtwork(entry: DailyEntry): boolean {
    if (!entry.discovery?.artwork) return false;
    try {
      return !!latest.current.artworkUrl(entry.discovery.artwork.file);
    } catch {
      return false;
    }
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
    if (
      deriveRecordDoor(entry, latest.current.today, freshSnapshot().progress).capabilities
        .coverAvailable &&
      hasArtwork(entry)
    )
      setLoadingArtwork({ date, phase: "pickup" });
    dispatch({ type: "pickup", date });
  }
  function activate(event: MouseEvent<HTMLElement>) {
    if (!allowClick(event) || returningRef.current) return;
    motion.settle();
    cancelDecoration();
    const pose = state.current.pose;
    if (pose.kind === "held-wrapped") {
      const entry = latest.current.edition.doors.find((item) => item.date === pose.date);
      if (
        entry &&
        deriveRecordDoor(entry, latest.current.today, freshSnapshot().progress).capabilities
          .unwrapAvailable &&
        hasArtwork(entry)
      ) {
        setLoadingArtwork({ date: pose.date, phase: "unwrap" });
      }
      dispatch({ type: "unwrap" });
    } else if (pose.kind === "held-closed") {
      if (loadingArtwork) {
        priorPose.current = "collection";
        if (loadingArtwork.phase === "pickup") motion.dispose();
      }
      setLoadingArtwork(null);
      dispatch({ type: "open" });
    }
  }
  function putBack(event: MouseEvent<HTMLElement>) {
    if (!allowClick(event)) return;
    setLoadingArtwork(null);
    if (returningRef.current) {
      motion.settle();
      return;
    }
    const date = state.current.pose.date;
    if (!date) return;
    const wasInside = state.current.pose.kind === "inside";
    const fromInside =
      wasInside && body.current && hinge.current
        ? sampleRecordFold(body.current, hinge.current)
        : undefined;
    contact.current = null;
    swipe.current = null;
    // Revoke the candidate synchronously before cancelling motion exposes a
    // settled frame. A readiness observer can never earn opening on the way out.
    dispatch({ type: "put-back" });
    cancelDecoration();
    if (motion.getGeometry() && motion.getPhase() !== "idle") {
      const departing = {
        date,
        inside: wasInside,
        panel,
        generation: state.current.generation,
        fromInside,
      };
      returningRef.current = departing;
      setReturning(departing);
    }
  }

  function swipeStart(event: PointerEvent<HTMLDivElement>) {
    if (!inside || returningRef.current || !(event.target instanceof HTMLElement)) return;
    const view = window.visualViewport;
    if (
      (motion.getPhase() !== "held" && motion.getPhase() !== "idle") ||
      decoration.current.length
    ) {
      motion.settle();
      cancelDecoration();
      swipe.current = null;
      return;
    }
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
        eagerArtwork: true,
        onArtworkSettled,
      }
    : null;

  return (
    <div
      className="record-scene"
      ref={root}
      data-pose={returning ? "returning" : current.pose.kind}
      data-stage={current.stage}
      data-awaiting-artwork={awaitingArtwork ? "" : undefined}
      data-awaiting-pickup={awaitingPickup ? "" : undefined}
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
      <TurntableBackground
        paused={!!activeDate || help || props.visible === false}
        reducedMotion={props.reducedMotion}
      />
      {props.renderCollection ? (
        <SceneCollection
          render={props.renderCollection}
          listRef={list}
          activeDate={activeDate}
          inspectedDate={!activeDate ? current.pose.date : undefined}
          paused={!!activeDate || help}
          helpOpen={help}
          setHelpOpen={setHelp}
          pickUp={pickup}
        />
      ) : (
        <>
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
                Each date opens at midnight. Browse by scrolling, then tap an available record to
                pick it up. Earlier discoveries remain available for catch-up.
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
                            wrapped={!door.capabilities.coverAvailable}
                            artwork={door.capabilities.coverAvailable ? door.artwork : undefined}
                            artworkAuthorized={door.capabilities.coverAvailable}
                            artworkUrl={props.artworkUrl}
                          />
                        </button>
                      ) : null}
                    </div>
                    {inspected && door.state === "locked" ? (
                      <p className="record-scene__availability">
                        {doorLabel(door)}
                        {door.wrapping === "unwrapped" && !door.opened ? " · Unwrapped" : ""}
                      </p>
                    ) : null}
                    {inspected && door.state === "locked" ? (
                      <p>Opens {dateLabel(entry.date)} at midnight.</p>
                    ) : null}
                  </li>
                );
              })}
          </ol>
        </>
      )}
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
            <div
              className="record-scene__travel"
              ref={travel}
              aria-hidden={awaitingPickup || undefined}
              inert={awaitingPickup}
            >
              <div className="record-scene__tilt" ref={tilt}>
                <ScenePresentation
                  key={activeDate}
                  props={props}
                  candidate={candidate}
                  root={root}
                  onFailure={onFailure}
                  settleReading={cancelDecoration}
                >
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
                </ScenePresentation>
              </div>
            </div>
          </div>
          <div className="record-scene__controls">
            {awaitingArtwork ? (
              <div className="record-scene__loading">
                <p role="status">Loading artwork…</p>
                {awaitingPickup ? (
                  <button
                    type="button"
                    aria-disabled={objectDisabled}
                    onClick={(event) => {
                      if (!objectDisabled) activate(event);
                    }}
                  >
                    Open sleeve
                  </button>
                ) : null}
              </div>
            ) : null}
            {inside && activeEntry?.discovery ? (
              <RecordInsideActions
                discovery={activeEntry.discovery}
                onListen={(event) => {
                  try {
                    props.onListen?.();
                    setListenFailureGeneration(null);
                  } catch {
                    event.preventDefault();
                    setListenFailureGeneration(handling.generation);
                  }
                }}
              />
            ) : null}
            {listenFailureGeneration === handling.generation ? (
              <p role="status">
                The listening link could not open. Please tap the source icon again.
              </p>
            ) : null}
            {current.feedback === "locked" ? (
              <p role="status">Opens {dateLabel(activeDate)} at midnight.</p>
            ) : null}
            {!returning && current.feedback === "unavailable" && !activeEntry?.discovery ? (
              <p className="record-scene__come-back" role="status">
                A little more time for this one. Come back later.
              </p>
            ) : null}
            {current.stage === "failed" ? (
              <div role="status">
                <p>This record is unavailable. Please try again.</p>
                <button
                  type="button"
                  style={targetStyle}
                  onClick={() => {
                    if (props.controller) {
                      props.onRetry?.();
                      return;
                    }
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
          {candidate && !props.controller ? (
            <PresentationCheck
              candidate={candidate}
              root={root}
              prepare={props.preparePresentation}
              settleReading={cancelDecoration}
              authorize={authorize}
              onReady={onReady}
              onFailure={onFailure}
            />
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
