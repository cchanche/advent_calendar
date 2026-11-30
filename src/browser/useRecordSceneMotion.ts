import { useEffect, useLayoutEffect, useMemo, type RefObject } from "react";
import { recordFoldParts, recordFoldTracks, type RecordFoldPose } from "./record-fold";

export interface RecordSceneHolder {
  /** Stable slot identity; a replacement holder must still represent this identity. */
  id: string;
  anchor: HTMLElement;
  divider: HTMLElement;
  label?: HTMLElement;
  perspective?: HTMLElement;
}

export interface RecordSceneViewport {
  left: number;
  top: number;
  width: number;
  height: number;
  scale: number;
}

export interface RecordScenePose {
  bounds: DOMRectReadOnly;
  width: number;
  height: number;
  tilt: string;
  transformOrigin: string;
  perspective: string;
  perspectiveOrigin: string;
}

export interface SceneGeometry {
  sourceId: string;
  source: RecordScenePose | null;
  viewport: RecordSceneViewport;
  returnTarget: RecordScenePose | null;
}

export interface RecordSceneMotionOptions {
  /** Dedicated wrappers: travel owns translation/scale; tilt owns source orientation.
   * Hinge is separate from both, and remains the jacket renderer's fold surface.
   * These refs must remain mounted until collection settlement is reported. */
  travel: RefObject<HTMLElement | null>;
  tilt: RefObject<HTMLElement | null>;
  hinge: RefObject<HTMLElement | null>;
  /** Jacket root owns spread position; its inner body owns fold lean. */
  body?: RefObject<HTMLElement | null>;
  veil: RefObject<HTMLElement | null>;
  /** Optional viewport-sized clipping wrapper outside travel. Keep the next
   * divider in front of extraction/insertion without cloning the jacket. */
  clip?: RefObject<HTMLElement | null>;
  getHolder: (id: string) => RecordSceneHolder | null;
  getNextHolder?: (id: string) => RecordSceneHolder | null;
  /** Read/write the current document position even while the coordinator locks it.
   * Writes must be synchronous/instant, preserve neighboring slot layout, and must
   * not restore an old departure offset when the coordinator releases its lock. */
  collection: {
    getScrollTop: () => number;
    getMaxScrollTop: () => number;
    scrollTo: (top: number) => void;
  };
  reducedMotion?: boolean;
  topInset?: number;
  bottomInset?: number;
  /** Decorative ownership handoff only. Never acknowledge progress from this. */
  onSettled?: (destination: "held" | "collection") => void;
}

export type RecordSceneMotionPhase =
  | "idle"
  | "positioning-pickup"
  | "extracting"
  | "centering"
  | "held"
  | "gathering"
  | "positioning-return"
  | "approaching"
  | "inserting"
  | "recovery";

interface Path {
  holder: RecordSceneHolder;
  dividerBounds: DOMRectReadOnly;
  labelBounds: DOMRectReadOnly;
  pose: RecordScenePose;
  releaseDistance: number;
  target: number;
  fits: boolean;
}

function sameBounds(before: DOMRectReadOnly, after: DOMRectReadOnly) {
  return (
    Math.abs(before.left - after.left) <= 0.5 &&
    Math.abs(before.top - after.top) <= 0.5 &&
    Math.abs(before.width - after.width) <= 0.5 &&
    Math.abs(before.height - after.height) <= 0.5
  );
}

function sameEndpoint(before: Path, after: Path) {
  return (
    before.holder.anchor === after.holder.anchor &&
    before.holder.divider === after.holder.divider &&
    before.holder.label === after.holder.label &&
    before.holder.perspective === after.holder.perspective &&
    sameBounds(before.pose.bounds, after.pose.bounds) &&
    sameBounds(before.dividerBounds, after.dividerBounds) &&
    sameBounds(before.labelBounds, after.labelBounds) &&
    before.pose.width === after.pose.width &&
    before.pose.height === after.pose.height &&
    before.pose.tilt === after.pose.tilt &&
    before.pose.transformOrigin === after.pose.transformOrigin &&
    before.pose.perspective === after.pose.perspective &&
    before.pose.perspectiveOrigin === after.pose.perspectiveOrigin
  );
}

function viewport(): RecordSceneViewport {
  const view = window.visualViewport;
  return {
    left: view?.offsetLeft ?? 0,
    top: view?.offsetTop ?? 0,
    width: view?.width ?? window.innerWidth,
    height: view?.height ?? window.innerHeight,
    scale: view?.scale ?? 1,
  };
}

function measure(holder: RecordSceneHolder): RecordScenePose | null {
  const { anchor, divider } = holder;
  if (!anchor.isConnected || !divider.isConnected) return null;
  const bounds = anchor.getBoundingClientRect();
  if (bounds.width <= 0 || bounds.height <= 0 || !anchor.offsetWidth || !anchor.offsetHeight)
    return null;
  const style = getComputedStyle(anchor);
  const context = holder.perspective ?? anchor.parentElement;
  const perspective = context ? getComputedStyle(context) : style;
  try {
    const tilt = new DOMMatrix(style.transform === "none" ? undefined : style.transform);
    // Translation (including automatic lift) is already in the measured center.
    tilt.m41 = 0;
    tilt.m42 = 0;
    tilt.m43 = 0;
    const origin = style.transformOrigin.split(" ");
    const x = Number.parseFloat(origin[0] ?? "");
    const y = Number.parseFloat(origin[1] ?? "");
    return {
      bounds,
      width: anchor.offsetWidth,
      height: anchor.offsetHeight,
      tilt: tilt.toString(),
      transformOrigin:
        Number.isFinite(x) && Number.isFinite(y)
          ? `${(x / anchor.offsetWidth) * 100}% ${(y / anchor.offsetHeight) * 100}% ${origin[2] ?? "0px"}`
          : style.transformOrigin,
      perspective: perspective.perspective,
      perspectiveOrigin: perspective.perspectiveOrigin,
    };
  } catch {
    // Unsupported/unusable matrices are a recovery path, never a permission gate.
    return null;
  }
}

function createMotion(readOptions: () => RecordSceneMotionOptions) {
  let geometry: SceneGeometry | null = null;
  let phase: RecordSceneMotionPhase = "idle";
  let revision = 0;
  let returning = false;
  let captured = false;
  let frozenAnchor: HTMLElement | null = null;
  let layoutObserver: ResizeObserver | undefined;
  const pending = new Set<() => void>();
  const originals = new Map<HTMLElement, Map<string, string>>();

  function write(element: HTMLElement | null, property: string, value: string) {
    if (!element) return;
    let styles = originals.get(element);
    if (!styles) {
      styles = new Map();
      originals.set(element, styles);
    }
    if (!styles.has(property)) styles.set(property, element.style.getPropertyValue(property));
    element.style.setProperty(property, value);
  }

  function restoreElement(element: HTMLElement) {
    const styles = originals.get(element);
    if (!styles) return;
    for (const [property, value] of styles) {
      if (value) element.style.setProperty(property, value);
      else element.style.removeProperty(property);
    }
    originals.delete(element);
  }

  function restore() {
    for (const element of originals.keys()) restoreElement(element);
    frozenAnchor = null;
  }

  function invalidate() {
    revision += 1;
    for (const cancel of pending) cancel();
    pending.clear();
    return revision;
  }

  function reduced() {
    return (
      readOptions().reducedMotion === true ||
      document.hidden ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true
    );
  }

  /** Every animation has a deadline, cancellation resolver and one owned handle.
   * Underlying styles hold the endpoint; no persistent fill or finished rejection. */
  function animate(
    element: HTMLElement | null,
    property: "transform" | "opacity",
    to: string,
    duration: number,
    own: number,
    frames?: Keyframe[],
  ): Promise<boolean> {
    if (own !== revision) return Promise.resolve(false);
    if (!element) return Promise.resolve(true);
    const from = getComputedStyle(element).getPropertyValue(property);
    write(element, property, to);
    if (reduced() || typeof element.animate !== "function") return Promise.resolve(true);
    return new Promise((resolve) => {
      let animation: Animation | undefined;
      let timer: ReturnType<typeof setTimeout> | undefined;
      let complete = false;
      const finish = (cancelled: boolean) => {
        if (complete) return;
        complete = true;
        if (timer !== undefined) clearTimeout(timer);
        pending.delete(cancel);
        if (animation) {
          animation.onfinish = null;
          animation.oncancel = null;
          if (cancelled && own !== revision) {
            write(element, property, getComputedStyle(element).getPropertyValue(property));
          }
          animation.cancel();
        }
        resolve(!cancelled && own === revision);
      };
      const cancel = () => finish(true);
      pending.add(cancel);
      try {
        animation = element.animate(frames ?? [{ [property]: from }, { [property]: to }], {
          duration,
          easing: frames ? "linear" : "cubic-bezier(.22,.7,.2,1)",
          fill: "both",
        });
        // Cancellation may reject an adapter's eagerly exposed finished promise.
        // Events/deadline, not that promise, retain endpoint/revision ownership.
        void animation.finished?.catch(() => {});
        animation.onfinish = () => finish(false);
        // A browser-side cancellation settles the authorized decorative endpoint.
        animation.oncancel = () => finish(false);
        timer = setTimeout(() => finish(false), duration + 180);
      } catch {
        finish(false);
      }
    });
  }

  function holder() {
    if (!geometry) return null;
    const current = readOptions().getHolder(geometry.sourceId);
    return current?.id === geometry.sourceId ? current : null;
  }

  function path(): Path | null {
    const current = holder();
    if (!current || !geometry) return null;
    const pose = measure(current);
    if (!pose) return null;
    const view = viewport();
    geometry.viewport = view;
    const divider = current.divider.getBoundingClientRect();
    const label = (current.label ?? current.divider).getBoundingClientRect();
    const releaseDistance = Math.max(0, pose.bounds.bottom - divider.top + 8);
    const envelope = {
      top: Math.min(pose.bounds.top - releaseDistance - 4, label.top),
      bottom: Math.max(pose.bounds.bottom + 4, divider.bottom),
      left: Math.min(pose.bounds.left - 4, divider.left, label.left),
      right: Math.max(pose.bounds.right + 4, divider.right, label.right),
    };
    const options = readOptions();
    const scroll = options.collection.getScrollTop();
    const top = view.top + (options.topInset ?? 60);
    const bottom = view.top + view.height - (options.bottomInset ?? 60);
    const low = Math.max(0, scroll + envelope.bottom - bottom);
    const high = Math.min(options.collection.getMaxScrollTop(), scroll + envelope.top - top);
    return {
      holder: { ...current },
      dividerBounds: divider,
      labelBounds: label,
      pose,
      releaseDistance,
      target: Math.min(high, Math.max(low, scroll)),
      fits:
        Math.abs(view.scale - 1) < 0.01 &&
        Number.isFinite(low) &&
        Number.isFinite(high) &&
        low <= high &&
        envelope.left >= view.left &&
        envelope.right <= view.left + view.width,
    };
  }

  function position(own: number, correction = 0): Path | null | Promise<Path | null> {
    const measured = path();
    if (!measured?.fits) return null;
    const { collection, travel } = readOptions();
    const start = collection.getScrollTop();
    const target = measured.target;
    const alignSource = () => {
      if (returning) return true;
      const current = path();
      const source = current?.fits ? transform(current.pose) : null;
      if (!current || !source) return false;
      orient(current.pose);
      write(travel.current, "transform", source);
      occlude(true);
      return true;
    };
    const verify = (): Path | null | Promise<Path | null> => {
      const updated = path();
      if (!updated?.fits) return null;
      if (Math.abs(updated.target - collection.getScrollTop()) <= 1) return updated;
      // At most one corrective pass; always remeasure actual placement.
      return correction < 1 ? position(own, correction + 1) : null;
    };
    if (Math.abs(target - start) <= 1 || reduced()) {
      collection.scrollTo(target);
      return verify();
    }
    if (!alignSource()) return null;
    // Match record-pickup-study's cancellable 360ms cubic ease-out, rather
    // than jumping or delegating pacing/cancellation to native smooth scroll.
    return new Promise((resolve) => {
      let began: number | undefined;
      let frameId: number;
      let complete = false;
      const completePosition = (cancelled: boolean) => {
        if (complete) return;
        complete = true;
        cancelAnimationFrame(frameId);
        clearTimeout(timer);
        pending.delete(cancel);
        resolve(cancelled || own !== revision ? null : verify());
      };
      const cancel = () => completePosition(true);
      pending.add(cancel);
      const timer = setTimeout(() => {
        // A throttled frame loop must not leave handling waiting indefinitely.
        if (own === revision) finish(returning ? "collection" : "held");
      }, 900);
      const frame = (now: number) => {
        if (complete || own !== revision) return;
        began ??= now;
        const progress = Math.min(1, (now - began) / 360);
        collection.scrollTo(start + (target - start) * (1 - (1 - progress) ** 3));
        if (!alignSource()) return completePosition(true);
        if (progress < 1) frameId = requestAnimationFrame(frame);
        else completePosition(false);
      };
      frameId = requestAnimationFrame(frame);
    });
  }

  function locate() {
    const current = holder();
    if (!current?.divider.isConnected) return;
    const options = readOptions();
    const label = (current.label ?? current.divider).getBoundingClientRect();
    const view = viewport();
    const top = view.top + (options.topInset ?? 60);
    const bottom = view.top + view.height - (options.bottomInset ?? 60);
    const delta =
      label.top < top ? label.top - top : label.bottom > bottom ? label.bottom - bottom : 0;
    const maximum = Math.max(0, options.collection.getMaxScrollTop());
    options.collection.scrollTo(
      Math.max(0, Math.min(maximum, options.collection.getScrollTop() + delta)),
    );
  }

  function transform(pose: RecordScenePose, releaseDistance = 0) {
    const { travel: travelRef, tilt: tiltRef } = readOptions();
    const travel = travelRef.current;
    const tilt = tiltRef.current;
    if (!travel || !tilt || !travel.offsetWidth || !travel.offsetHeight) return null;
    // Travel's untransformed border box is the frontal held destination.
    const saved = {
      transform: travel.style.transform,
      perspective: travel.style.perspective,
      perspectiveOrigin: travel.style.perspectiveOrigin,
      tilt: tilt.style.transform,
      origin: tilt.style.transformOrigin,
    };
    travel.style.transform = "none";
    travel.style.perspective = pose.perspective;
    travel.style.perspectiveOrigin = pose.perspectiveOrigin;
    tilt.style.transform = pose.tilt;
    tilt.style.transformOrigin = pose.transformOrigin;
    const base = travel.getBoundingClientRect();
    const projected = tilt.getBoundingClientRect();
    travel.style.transform = saved.transform;
    travel.style.perspective = saved.perspective;
    travel.style.perspectiveOrigin = saved.perspectiveOrigin;
    tilt.style.transform = saved.tilt;
    tilt.style.transformOrigin = saved.origin;
    const scale = pose.width / travel.offsetWidth;
    const centerX = base.left + base.width / 2;
    const centerY = base.top + base.height / 2;
    // A noncentral transform origin shifts the projected bounds. Account for it
    // independently of travel rather than applying the in-slot lift twice.
    const x =
      pose.bounds.left +
      pose.bounds.width / 2 -
      centerX -
      (projected.left + projected.width / 2 - centerX) * scale;
    const y =
      pose.bounds.top +
      pose.bounds.height / 2 -
      centerY -
      releaseDistance -
      (projected.top + projected.height / 2 - centerY) * scale;
    return `translate(${x}px, ${y}px) scale(${scale})`;
  }

  function orient(pose: RecordScenePose) {
    const { travel, tilt } = readOptions();
    write(travel.current, "transform-origin", "50% 50%");
    write(travel.current, "perspective", pose.perspective);
    write(travel.current, "perspective-origin", pose.perspectiveOrigin);
    write(tilt.current, "transform-origin", pose.transformOrigin);
    write(tilt.current, "transform", pose.tilt);
  }

  function occlude(enabled: boolean) {
    const options = readOptions();
    const clip = options.clip?.current ?? null;
    if (!clip) return;
    const next = enabled && geometry ? options.getNextHolder?.(geometry.sourceId) : null;
    if (!next?.divider.isConnected) {
      write(clip, "clip-path", "none");
      return;
    }
    const base = clip.getBoundingClientRect();
    const divider = next.divider.getBoundingClientRect();
    const label = (next.label ?? next.divider).getBoundingClientRect();
    const bottom = divider.top - base.top;
    const tabTop = label.top - base.top;
    const left = label.left - base.left;
    const right = label.right - base.left;
    write(
      clip,
      "clip-path",
      `polygon(0 0, 100% 0, 100% ${bottom}px, ${right}px ${bottom}px, ${right}px ${tabTop}px, ${left}px ${tabTop}px, ${left}px ${bottom}px, 0 ${bottom}px)`,
    );
  }

  function finish(destination: "held" | "collection") {
    const notify = phase !== (destination === "held" ? "held" : "idle");
    invalidate();
    const options = readOptions();
    if (destination === "collection") locate();
    if (destination === "collection" && frozenAnchor) {
      // Browsing lift must resume even when pickup never reached held settlement.
      // Only foreground scene styles survive the asynchronous React handoff.
      restoreElement(frozenAnchor);
      frozenAnchor = null;
    }
    if (destination === "held") {
      restore();
      write(options.travel.current, "transform", "none");
      write(options.travel.current, "opacity", "1");
      write(options.tilt.current, "transform", "none");
    }
    // React may commit the ownership handoff after another browser frame. Keep
    // the inserted endpoint (or recovery fade) on the still-mounted scene until
    // disposal/next capture, so completion cannot flash the frontal held jacket.
    write(options.veil.current, "opacity", destination === "held" ? "1" : "0");
    if (returning) {
      const { tracks } = recordFoldTracks(
        recordFoldParts(options.body?.current ?? null, options.hinge.current),
        false,
      );
      for (const track of tracks) write(track.element, "transform", track.final);
    }
    phase = destination === "held" ? "held" : "idle";
    if (destination === "collection") {
      layoutObserver?.disconnect();
      layoutObserver = undefined;
    }
    returning = false;
    captured = false;
    if (notify) options.onSettled?.(destination);
    // The coordinator can synchronously restore controls/layout during handoff.
    if (destination === "collection") locate();
  }

  async function recover(own: number) {
    phase = "recovery";
    occlude(false);
    const destination = returning ? "collection" : "held";
    const { travel, veil } = readOptions();
    const completed = await Promise.all([
      animate(travel.current, "opacity", "0", 160, own),
      animate(veil.current, "opacity", destination === "held" ? "1" : "0", 160, own),
    ]);
    if (own === revision && completed.every(Boolean)) finish(destination);
  }

  async function pickUp() {
    if (!captured || !geometry) return;
    captured = false;
    returning = false;
    const own = invalidate();
    phase = "positioning-pickup";
    const options = readOptions();
    write(options.veil.current, "opacity", "0");
    const positioning = position(own);
    const measured = positioning instanceof Promise ? await positioning : positioning;
    if (own !== revision) return;
    if (!measured || !options.tilt.current) return recover(own);
    const source = transform(measured.pose);
    const release = transform(measured.pose, measured.releaseDistance);
    if (!source || !release) return recover(own);
    orient(measured.pose);
    write(options.travel.current, "transform", source);
    if (reduced()) return finish("held");
    phase = "extracting";
    occlude(true);
    if (!(await animate(options.travel.current, "transform", release, 520, own))) return;
    if (own !== revision) return;
    if (!holder()?.anchor.isConnected) return recover(own);
    phase = "centering";
    occlude(false);
    const completed = await Promise.all([
      animate(options.travel.current, "transform", "none", 440, own),
      animate(options.tilt.current, "transform", "none", 440, own),
      animate(options.veil.current, "opacity", "1", 440, own),
    ]);
    if (own === revision && completed.every(Boolean)) finish("held");
  }

  async function putBack({
    inside = false,
    fromInside,
  }: {
    inside?: boolean;
    /** Sampled before opening/travel decoration is cancelled; same two real leaves. */
    fromInside?: RecordFoldPose;
  } = {}) {
    if (!geometry || phase === "idle") return;
    if (returning) return finish("collection");
    returning = true;
    captured = false;
    const own = invalidate();
    const options = readOptions();
    if (inside) {
      phase = "gathering";
      occlude(false);
      // Same concurrent choreography as the approved study. Interrupted folds
      // reverse directly from all five transforms sampled before cancellation.
      const { tracks, duration } = recordFoldTracks(
        recordFoldParts(options.body?.current ?? null, options.hinge.current),
        false,
        fromInside,
      );
      const gathered = await Promise.all(
        tracks.map((track) =>
          animate(track.element, "transform", track.final, duration, own, track.frames),
        ),
      );
      if (own !== revision || !gathered.every(Boolean)) return;
    }
    phase = "positioning-return";
    const positioning = position(own);
    const measured = positioning instanceof Promise ? await positioning : positioning;
    if (own !== revision) return;
    if (!measured || !options.tilt.current) return recover(own);
    geometry.returnTarget = measured.pose;
    const release = transform(measured.pose, measured.releaseDistance);
    if (!release) return recover(own);
    if (reduced()) return finish("collection");
    phase = "approaching";
    occlude(false);
    write(options.tilt.current, "transform-origin", measured.pose.transformOrigin);
    write(options.travel.current, "perspective", measured.pose.perspective);
    write(options.travel.current, "perspective-origin", measured.pose.perspectiveOrigin);
    const approached = await Promise.all([
      animate(options.travel.current, "transform", release, 440, own),
      animate(options.tilt.current, "transform", measured.pose.tilt, 440, own),
      animate(options.veil.current, "opacity", "0", 440, own),
    ]);
    if (own !== revision || !approached.every(Boolean)) return;
    // Safari controls/layout may have changed during approach. Never use an old
    // return endpoint or quietly choose a different slot.
    const current = path();
    if (!current?.fits || Math.abs(current.target - options.collection.getScrollTop()) > 1)
      return recover(own);
    const source = transform(current.pose);
    if (!source) return recover(own);
    geometry.returnTarget = current.pose;
    phase = "inserting";
    occlude(true);
    if (await animate(options.travel.current, "transform", source, 520, own)) {
      if (own !== revision) return;
      // A position-only shift or same-ID DOM replacement does not necessarily
      // notify ResizeObserver. Reacquire the selected holder after insertion,
      // before ownership handoff, rather than trusting its departure endpoint.
      const arrived = path();
      geometry.returnTarget = arrived?.pose ?? null;
      if (
        !arrived?.fits ||
        Math.abs(arrived.target - readOptions().collection.getScrollTop()) > 1 ||
        !sameEndpoint(current, arrived) ||
        transform(arrived.pose) !== source
      ) {
        return recover(own);
      }
      finish("collection");
    }
  }

  return {
    /** Must run before scroll locking, hiding the anchor or moving the jacket.
     * Keep the source anchor/divider footprint measurable while its jacket is away. */
    captureSource(source: RecordSceneHolder): SceneGeometry {
      invalidate();
      layoutObserver?.disconnect();
      layoutObserver = undefined;
      restore();
      const pose = measure(source);
      geometry = { sourceId: source.id, source: pose, viewport: viewport(), returnTarget: null };
      // Preserve automatic lift's instantaneous pose while the source slot stays
      // measurable. Restored on settlement/disposal; siblings are never changed.
      if (pose) {
        frozenAnchor = source.anchor;
        write(source.anchor, "transform", getComputedStyle(source.anchor).transform);
      }
      captured = true;
      returning = false;
      phase = "idle";
      if (typeof ResizeObserver !== "undefined") {
        const dimensions = [source.anchor, source.divider].map((element) => ({
          element,
          width: element.offsetWidth,
          height: element.offsetHeight,
        }));
        layoutObserver = new ResizeObserver(() => {
          if (
            phase !== "idle" &&
            phase !== "held" &&
            dimensions.some(
              ({ element, width, height }) =>
                element.offsetWidth !== width || element.offsetHeight !== height,
            )
          ) {
            finish(returning ? "collection" : "held");
          }
        });
        dimensions.forEach(({ element }) => layoutObserver?.observe(element));
      }
      return geometry;
    },
    pickUp,
    putBack,
    /** Ordinary fresh intent may settle pickup. Return always wins. */
    settle() {
      if (phase !== "idle") finish(returning ? "collection" : "held");
    },
    /** Call after permission/date refresh; this does not perform that refresh. */
    rebase() {
      if (!geometry) return;
      geometry.viewport = viewport();
      if (phase !== "idle" && phase !== "held") finish(returning ? "collection" : "held");
    },
    getPhase: () => phase,
    getGeometry: () => geometry,
    dispose() {
      invalidate();
      layoutObserver?.disconnect();
      layoutObserver = undefined;
      restore();
      geometry = null;
      captured = false;
      returning = false;
      phase = "idle";
    },
  };
}

/** Imperative adapter state is private to the controller, not render state. */
function createController() {
  let committed: RecordSceneMotionOptions | undefined;
  return {
    motion: createMotion(() => {
      if (!committed) throw new Error("Record scene motion requires committed options");
      return committed;
    }),
    update(next: RecordSceneMotionOptions) {
      committed = next;
    },
  };
}

/** Presentation-only staged pickup/return. The coordinator owns semantic state,
 * authorization, source/scene rendering ownership, scroll locking and readiness.
 * No animation event or timeout grants cover/inside access or records progress. */
export function useRecordSceneMotion(options: RecordSceneMotionOptions) {
  // Only committed options enter the controller. Constructing the stable
  // controller during render never reads an element ref or a latest-options ref.
  const controller = useMemo(() => createController(), []);
  useLayoutEffect(() => {
    controller.update(options);
  });
  const { motion } = controller;
  useEffect(() => {
    const view = window.visualViewport;
    const preference = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const rebase = () => motion.rebase();
    window.addEventListener("resize", rebase);
    window.addEventListener("pagehide", rebase);
    window.addEventListener("pageshow", rebase);
    document.addEventListener("visibilitychange", rebase);
    view?.addEventListener("resize", rebase);
    view?.addEventListener("scroll", rebase);
    preference?.addEventListener("change", rebase);
    return () => {
      window.removeEventListener("resize", rebase);
      window.removeEventListener("pagehide", rebase);
      window.removeEventListener("pageshow", rebase);
      document.removeEventListener("visibilitychange", rebase);
      view?.removeEventListener("resize", rebase);
      view?.removeEventListener("scroll", rebase);
      preference?.removeEventListener("change", rebase);
      motion.dispose();
    };
  }, [motion]);
  useEffect(() => {
    if (options.reducedMotion) motion.rebase();
  }, [motion, options.reducedMotion]);
  return motion;
}
