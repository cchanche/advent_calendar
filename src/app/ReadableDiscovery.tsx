import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentType,
  type ReactNode,
  type RefObject,
} from "react";
import {
  DiscoveryView,
  selectionLabel,
  type DiscoveryViewProps,
} from "../components/DiscoveryView";
import { StatusMessage } from "../components/StatusMessage";
import { isVisible, subscribeVisibility } from "../browser/clock";
import type { CalendarSession, ReadableCandidate } from "./useCalendarSession";
import type { InsidePanel, PresentationCandidate, RecordPresentation } from "./record-handling";
import type { MusicalDiscovery } from "../domain/edition";
import { DiscoveryBoundary } from "./DiscoveryBoundary";

/** Inspect committed descendants; only the intentionally inactive panel root may conceal content. */
function exposed(element: HTMLElement, stop: HTMLElement, inactiveRoot = false): boolean {
  if (!element.isConnected) return false;
  for (let node: HTMLElement | null = element; node; node = node.parentElement) {
    const style = getComputedStyle(node);
    if (node.getAttribute("aria-busy") === "true") return false;
    if (!(inactiveRoot && node === stop)) {
      if (
        node.hidden ||
        node.inert ||
        node.getAttribute("aria-hidden") === "true" ||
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

/** Required text must retain a paintable plane, including nested authored text wrappers. */
function textPlaneUsable(element: HTMLElement, stop: HTMLElement, inactive: boolean): boolean {
  for (let node: HTMLElement | null = element; node; node = node.parentElement) {
    // Panel geometry has its own active/readability check; this verifies required
    // content within it without treating inactive-root concealment as child concealment.
    if (node === stop) return true;
    const style = getComputedStyle(node);
    // Individual CSS scale is separate from the transform matrix.
    if (style.scale && style.scale !== "none") {
      const scales = style.scale.split(/\s+/).map(Number.parseFloat);
      if (scales.some((scale) => Math.abs(scale) < 0.01)) return false;
    }
    if (style.transform && style.transform !== "none" && typeof DOMMatrix !== "undefined") {
      try {
        const matrix = new DOMMatrix(style.transform);
        // Projected area vanishes for collapsed or edge-on text. Position and
        // viewport intersection are deliberately irrelevant to below-fold text.
        if (Math.abs(matrix.m11 * matrix.m22 - matrix.m12 * matrix.m21) < 0.0001) return false;
      } catch {
        return false;
      }
    }
    if (style.backfaceVisibility === "hidden" && typeof DOMMatrix !== "undefined") {
      try {
        let matrix = new DOMMatrix();
        for (let ancestor: HTMLElement | null = node; ancestor; ancestor = ancestor.parentElement) {
          if (inactive && ancestor === stop) break;
          const transform = getComputedStyle(ancestor).transform;
          if (transform && transform !== "none") matrix = new DOMMatrix(transform).multiply(matrix);
          if (ancestor === stop) break;
        }
        if (matrix.m33 <= 0) return false;
      } catch {
        return false;
      }
    }
    if (node === stop) return true;
  }
  return false;
}

function descendantsExposed(element: HTMLElement, stop: HTMLElement, inactive = false): boolean {
  return (
    exposed(element, stop, inactive) &&
    textPlaneUsable(element, stop, inactive) &&
    [...element.querySelectorAll<HTMLElement>("*")].every(
      (child) => exposed(child, stop, inactive) && textPlaneUsable(child, stop, inactive),
    )
  );
}

function viewportUsable(element: HTMLElement): boolean {
  // DOM-only runners cannot establish painted readability; real layout is checked in browsers.
  if (document.documentElement.getBoundingClientRect().width === 0) return true;
  const bounds = element.getBoundingClientRect();
  const view = window.visualViewport;
  const left = view?.offsetLeft ?? 0;
  const top = view?.offsetTop ?? 0;
  return (
    bounds.width >= 44 &&
    bounds.height >= 44 &&
    Math.min(bounds.right, left + (view?.width ?? window.innerWidth)) -
      Math.max(bounds.left, left) >=
      44 &&
    Math.min(bounds.bottom, top + (view?.height ?? window.innerHeight)) -
      Math.max(bounds.top, top) >=
      44
  );
}

function fullSizePlane(face: HTMLElement, root: HTMLElement): boolean {
  if (typeof DOMMatrix === "undefined") return true;
  try {
    let matrix = new DOMMatrix();
    for (let node: HTMLElement | null = face; node; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (
        style.scale &&
        style.scale !== "none" &&
        style.scale.split(/\s+/).some((value) => Math.abs(Number.parseFloat(value) - 1) > 0.001)
      )
        return false;
      if (style.rotate && style.rotate !== "none" && style.rotate !== "0deg") return false;
      if (style.transform && style.transform !== "none")
        matrix = new DOMMatrix(style.transform).multiply(matrix);
      if (node === root) break;
    }
    // Compose first: the jacket's two opposing half-turns form one frontal plane.
    // This is the current flat jacket rig, not a general perspective projection.
    // Translation is harmless; scaling, mirroring, skew and an edge-on axis are not.
    return (
      Math.abs(matrix.m11 - 1) <= 0.001 &&
      Math.abs(matrix.m22 - 1) <= 0.001 &&
      [matrix.m12, matrix.m13, matrix.m21, matrix.m23].every(
        (value) => Math.abs(value ?? 0) <= 0.001,
      )
    );
  } catch {
    return false;
  }
}

export function panelReady(
  root: HTMLElement,
  panel: InsidePanel,
  discovery: MusicalDiscovery,
): boolean {
  const faces = root.querySelectorAll<HTMLElement>(`[data-record-panel="${panel}"]`);
  if (faces.length !== 1) return false;
  const face = faces[0];
  const inactive = face.dataset.active === "false";
  if (!inactive) {
    for (
      let surface: HTMLElement | null = face;
      surface && surface !== root;
      surface = surface.parentElement
    ) {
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
      if (node.textContent !== expected[index] || !descendantsExposed(node, face, inactive))
        return false;
    }
  }
  if (!inactive && !exposed(face, root)) return false;
  if (inactive && (!face.parentElement || !exposed(face.parentElement, root))) return false;
  // Whole-panel concealment is allowed; a permanently clipped reading scroller is not.
  // Concealed roots can report zero extent. In that case require scroll-capable
  // styling rather than treating unmeasurable content as a fully reachable fit.
  const panelStyle = getComputedStyle(face);
  const verticalScroll = ["auto", "scroll"].includes(panelStyle.overflowY);
  const concealedRoot =
    face.hidden || panelStyle.display === "none" || panelStyle.contentVisibility === "hidden";
  if (
    !verticalScroll &&
    (face.scrollHeight > face.clientHeight + 1 ||
      (inactive && concealedRoot && face.clientHeight === 0 && face.scrollHeight === 0))
  )
    return false;
  if (!inactive) {
    if (!viewportUsable(face) || !fullSizePlane(face, root)) return false;
    if (document.documentElement.getBoundingClientRect().width > 0) {
      const bounds = face.getBoundingClientRect();
      // Allow subpixel rounding, not the smaller moving spread or an enlarged plane.
      if (
        (face.offsetWidth && Math.abs(bounds.width - face.offsetWidth) > 1) ||
        (face.offsetHeight && Math.abs(bounds.height - face.offsetHeight) > 1)
      )
        return false;
      const viewport = window.visualViewport;
      const left = viewport?.offsetLeft ?? 0;
      const top = viewport?.offsetTop ?? 0;
      if (
        bounds.left < left - 1 ||
        bounds.top < top - 1 ||
        bounds.right > left + (viewport?.width ?? window.innerWidth) + 1 ||
        bounds.bottom > top + (viewport?.height ?? window.innerHeight) + 1
      )
        return false;
      for (let ancestor = face.parentElement; ancestor; ancestor = ancestor.parentElement) {
        const style = getComputedStyle(ancestor);
        const clip = ancestor.getBoundingClientRect();
        const clipLeft = clip.left + ancestor.clientLeft;
        const clipTop = clip.top + ancestor.clientTop;
        // A DOM-only runner has no layout metrics. Real layout uses the actual
        // scrollport, excluding borders and scrollbar gutters from the aperture.
        const clipRight = ancestor.offsetWidth ? clipLeft + ancestor.clientWidth : clip.right;
        const clipBottom = ancestor.offsetHeight ? clipTop + ancestor.clientHeight : clip.bottom;
        if (
          (["hidden", "clip", "auto", "scroll"].includes(style.overflowX) &&
            (bounds.left < clipLeft - 1 || bounds.right > clipRight + 1)) ||
          (["hidden", "clip", "auto", "scroll"].includes(style.overflowY) &&
            (bounds.top < clipTop - 1 || bounds.bottom > clipBottom + 1))
        )
          return false;
        if (ancestor === root) break;
      }
    }
  }
  return true;
}

export function usable(element: HTMLElement | null, root: HTMLElement): boolean {
  return !!(
    element &&
    exposed(element, root) &&
    element.getAttribute("aria-disabled") !== "true" &&
    !(element instanceof HTMLButtonElement && element.disabled) &&
    getComputedStyle(element).pointerEvents !== "none" &&
    viewportUsable(element)
  );
}

export type PrepareRecordPresentation = (
  candidate: PresentationCandidate,
  signal: AbortSignal,
) => void | Promise<void>;

export interface PresentationCheckProps {
  candidate: PresentationCandidate;
  root: RefObject<HTMLDivElement | null>;
  prepare?: PrepareRecordPresentation;
  settleReading: () => void;
  authorize: (candidate: PresentationCandidate) => boolean;
  onReady: (candidate: PresentationCandidate, presentation: RecordPresentation) => boolean | void;
  onFailure: (candidate: PresentationCandidate) => void;
}

/** Preparation never grants progress: inspect the current committed DOM after authorization. */
export function PresentationCheck({
  candidate,
  root,
  prepare,
  authorize,
  onReady,
  onFailure,
}: PresentationCheckProps) {
  useEffect(() => {
    const controller = new AbortController();
    let observer: MutationObserver | undefined;
    let resize: ResizeObserver | undefined;
    let prepared = false;
    let accepted = false;
    let frame: number | undefined;
    let samples = 0;
    const scene = root.current;
    const viewport = window.visualViewport;
    const watched = new Set<Animation>();
    const stopObserving = () => {
      observer?.disconnect();
      resize?.disconnect();
      if (frame !== undefined) cancelAnimationFrame(frame);
      frame = undefined;
      for (const animation of watched) {
        animation.removeEventListener("finish", observe);
        animation.removeEventListener("cancel", observe);
      }
      watched.clear();
      scene?.removeEventListener("animationstart", observe);
      scene?.removeEventListener("transitionrun", observe);
      scene?.removeEventListener("animationend", observe);
      scene?.removeEventListener("animationcancel", observe);
      scene?.removeEventListener("transitionend", observe);
      scene?.removeEventListener("transitioncancel", observe);
      document.removeEventListener("scroll", observe, true);
      window.removeEventListener("resize", observe);
      viewport?.removeEventListener("resize", observe);
      viewport?.removeEventListener("scroll", observe);
      document.removeEventListener("visibilitychange", hide);
    };
    const current = () =>
      !controller.signal.aborted && !accepted && !document.hidden && authorize(candidate);
    const inspect = () => {
      if (!prepared || !current()) return;
      const node = root.current?.querySelector<HTMLElement>(".record-scene__held");
      if (!node || node.dataset.returning === "true" || !exposed(node, document.documentElement))
        return;
      let presentation: RecordPresentation;
      if (candidate.operation === "open") {
        if (
          node.querySelector<HTMLElement>('[data-record-panel="left"]')?.dataset.active !== "true"
        )
          return;
        // The approved opening may briefly move the actual reading content. Only
        // fresh scene input settles that decoration; this probe observes its DOM.
        const rightComplete = panelReady(node, "right", candidate.discovery);
        const listen = node.querySelector<HTMLAnchorElement>('a[data-readable="listen"]');
        presentation = {
          kind: "inside",
          leftReadable: panelReady(node, "left", candidate.discovery),
          rightComplete,
          rightReachable: rightComplete && usable(node.querySelector("[data-record-swipe]"), node),
          listenUsable:
            usable(listen, node) &&
            !!listen &&
            descendantsExposed(listen, node) &&
            listen.getAttribute("href") === candidate.discovery.listeningUrl &&
            listen.textContent === "Listen",
          returnUsable: usable(node.querySelector("[data-record-return]"), node),
        };
      } else {
        const jacket = node.querySelector<HTMLElement>(
          '.record-jacket[data-wrapped="false"][data-open="false"]',
        );
        const cover = jacket?.querySelector<HTMLElement>(".record-cover");
        // Cover surfaces are deliberately aria-hidden; their reserved visible shape is required.
        let coverOrFallbackReady = !!cover && cover.isConnected && viewportUsable(cover);
        for (
          let surface = cover;
          surface && surface !== node;
          surface = surface.parentElement ?? undefined
        ) {
          const style = getComputedStyle(surface);
          if (
            surface.hidden ||
            style.display === "none" ||
            style.visibility === "hidden" ||
            style.visibility === "collapse" ||
            style.contentVisibility === "hidden" ||
            style.opacity === "0"
          )
            coverOrFallbackReady = false;
        }
        presentation = {
          kind: "closed",
          coverOrFallbackReady,
          openActionUsable: usable(node.querySelector("[data-record-object]"), node),
          returnUsable: usable(node.querySelector("[data-record-return]"), node),
        };
      }
      const complete =
        presentation.kind === "closed"
          ? presentation.coverOrFallbackReady &&
            presentation.openActionUsable &&
            presentation.returnUsable
          : presentation.leftReadable &&
            presentation.rightComplete &&
            presentation.rightReachable &&
            presentation.listenUsable &&
            presentation.returnUsable;
      if (complete && current() && onReady(candidate, presentation) !== false) {
        accepted = true;
        stopObserving();
      }
    };
    const moving = () => {
      let active = false;
      for (const animation of scene?.getAnimations?.({ subtree: true }) ?? []) {
        const end = animation.effect?.getComputedTiming().endTime;
        if (
          (animation.pending || animation.playState === "running") &&
          animation.playbackRate !== 0 &&
          typeof end === "number" &&
          Number.isFinite(end)
        ) {
          active = true;
          if (!watched.has(animation)) {
            watched.add(animation);
            animation.addEventListener("finish", observe);
            animation.addEventListener("cancel", observe);
          }
        }
      }
      return active;
    };
    const sample = () => {
      frame = undefined;
      if (!current()) {
        stopObserving();
        return;
      }
      inspect();
      // CSS/WAAPI transforms do not trigger ResizeObserver or DOM mutations.
      // Sample their actual geometry, with a hard work bound for stalled motion.
      // Neither exhausting this budget nor finishing an animation grants readiness.
      if (current() && moving() && ++samples < 240) frame = requestAnimationFrame(sample);
    };
    const observe = () => {
      if (!current()) {
        stopObserving();
        return;
      }
      samples = 0;
      inspect();
      if (current() && frame === undefined && moving()) frame = requestAnimationFrame(sample);
    };
    const fail = () => {
      if (current()) onFailure(candidate);
      controller.abort();
      stopObserving();
    };
    const start = () => {
      if (!current()) return;
      prepared = true;
      if (scene) {
        observer = new MutationObserver(observe);
        observer.observe(scene, {
          subtree: true,
          childList: true,
          attributes: true,
          characterData: true,
        });
        if (typeof ResizeObserver !== "undefined") {
          resize = new ResizeObserver(observe);
          resize.observe(scene);
        }
        scene.addEventListener("animationstart", observe);
        scene.addEventListener("transitionrun", observe);
        scene.addEventListener("animationend", observe);
        scene.addEventListener("animationcancel", observe);
        scene.addEventListener("transitionend", observe);
        scene.addEventListener("transitioncancel", observe);
      }
      document.addEventListener("scroll", observe, true);
      window.addEventListener("resize", observe);
      viewport?.addEventListener("resize", observe);
      viewport?.addEventListener("scroll", observe);
      observe();
    };
    const hide = () => {
      if (document.hidden) {
        controller.abort();
        stopObserving();
      }
    };
    document.addEventListener("visibilitychange", hide);
    try {
      if (current()) {
        const result = prepare?.(candidate, controller.signal);
        if (result) void Promise.resolve(result).then(start, fail);
        else start();
      }
    } catch {
      fail();
    }
    return () => {
      controller.abort();
      stopObserving();
    };
  }, [candidate, root, prepare, authorize, onReady, onFailure]);
  return null;
}

export interface RecordPresentationSession {
  authorize: (candidate: PresentationCandidate | ReadableCandidate) => boolean;
  acknowledge: (candidate: PresentationCandidate, presentation: RecordPresentation) => boolean;
  fail: (candidate: PresentationCandidate | ReadableCandidate) => void;
}

export interface ReadableRecordPresentationProps {
  candidate: PresentationCandidate | null;
  /** Fresh session-owned identity after O acknowledgement or restored opened navigation. */
  readableCandidate?: ReadableCandidate | null;
  root: RefObject<HTMLDivElement | null>;
  children: ReactNode;
  session: RecordPresentationSession;
  preparePresentation?: PrepareRecordPresentation;
  settleReading: () => void;
}

/** Both panels and their acknowledgement share one error boundary; outside return stays outside. */
export function ReadableRecordPresentation({
  candidate,
  readableCandidate,
  root,
  children,
  session,
  preparePresentation,
  settleReading,
}: ReadableRecordPresentationProps) {
  const identity = candidate ?? readableCandidate ?? null;
  return (
    <DiscoveryBoundary
      identity={identity}
      fallback={<p role="status">This record could not be presented.</p>}
      onFailure={() => {
        if (identity && !document.hidden && session.authorize(identity)) session.fail(identity);
      }}
    >
      {children}
      {candidate ? (
        <PresentationCheck
          candidate={candidate}
          root={root}
          prepare={preparePresentation}
          settleReading={settleReading}
          authorize={session.authorize}
          onReady={session.acknowledge}
          onFailure={session.fail}
        />
      ) : null}
    </DiscoveryBoundary>
  );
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
    [...root.querySelectorAll("[data-readable]")].every(
      (element) =>
        readableElement(element) && [...element.querySelectorAll("*")].every(readableElement),
    )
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
  const visible = useSyncExternalStore(subscribeVisibility, isVisible);
  const [committed, setCommitted] = useState(false);

  useLayoutEffect(() => {
    if (!visible || !isVisible() || !session.authorize(candidate)) return;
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
  }, [visible, session, candidate, props, committed]);

  // The narrow layout effect rejects ineligible candidates before paint. Hidden
  // candidates mount no selection DOM; artwork starts only after a successful commit.
  if (!visible && !committed)
    return (
      <StatusMessage state="loading" message="Your discovery is on its way…" actions={props.back} />
    );
  return (
    <div ref={root}>
      <Discovery {...props} artworkUrl={committed ? props.artworkUrl : () => undefined} />
    </div>
  );
}
