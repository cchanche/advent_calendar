// Progressive enhancement: the browser samples native momentum scrolling rather
// than waiting for scroll events / the application's animation-frame callback.
type ScrollTimelineConstructor = new (options: { source: Element; axis: "y" }) => AnimationTimeline;

export function createScrollRotation(element: HTMLElement) {
  // ScrollTimeline is not yet declared by the project's DOM library.
  const Timeline = (window as Window & { ScrollTimeline?: ScrollTimelineConstructor })
    .ScrollTimeline;
  let animation: Animation | undefined;
  let start = 0;
  let end = 0;
  let failed = false;

  return {
    get active() {
      return animation !== undefined;
    },
    follow(angle: number, y: number, max: number) {
      if (!Timeline || failed || max <= 0 || !document.scrollingElement) return;
      start = angle - y * 0.18;
      end = start + max * 0.18;
      const frames = [{ transform: `rotate(${start}deg)` }, { transform: `rotate(${end}deg)` }];
      try {
        if (animation?.effect instanceof KeyframeEffect) animation.effect.setKeyframes(frames);
        else {
          animation = element.animate(frames, {
            timeline: new Timeline({ source: document.scrollingElement, axis: "y" }),
            duration: "auto",
            fill: "both",
            easing: "linear",
          });
          void animation.finished?.catch(() => {});
        }
      } catch {
        animation?.cancel();
        animation = undefined;
        failed = true;
      }
    },
    freeze(fallback: number) {
      const progress = animation?.effect?.getComputedTiming().progress;
      const angle =
        typeof progress === "number" ? (start + (end - start) * progress) % 360 : fallback;
      // Install the sampled pose before releasing the timeline's ownership.
      element.style.transform = `rotate(${angle}deg)`;
      animation?.cancel();
      animation = undefined;
      return angle;
    },
  };
}
