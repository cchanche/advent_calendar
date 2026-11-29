import {
  createDeferred,
  createLocalClock,
  createStorageDouble,
  type LocalClockValue,
} from "./browser";

/** Injectable local time and storage; no globals, wall-clock reads or persistence. */
export function createRecordOpeningBrowser({
  now = { year: 2026, month: 12, day: 16 },
  stored = {},
}: {
  now?: LocalClockValue;
  stored?: Record<string, string>;
} = {}) {
  const clock = createLocalClock(now);
  const storage = createStorageDouble(stored);
  const readFailures = new Set<string>();
  const getItem = storage.storage.getItem.bind(storage.storage);
  storage.storage.getItem = (key) => {
    // Selective failure permits independent v1/v2 recovery tests. The inherited
    // getter/read/write failure switches and access counters remain available.
    if (readFailures.has(key)) {
      storage.calls.reads.push(key);
      throw new Error("Synthetic selected-key read failure");
    }
    return getItem(key);
  };
  return { clock, storage, readFailures };
}

export type RecordPanelField = "title" | "creator" | "type" | "trivia" | "note";

/** Instructions for an injected renderer, not evidence of committed DOM readability. */
export type RecordPanelPresentation =
  | { state: "complete"; inactive?: boolean }
  | { state: "omitted" | "hidden"; field: RecordPanelField; index?: number };

export type RecordClosedPresentation =
  | { state: "usable"; cover: "artwork" | "fallback" }
  | { state: "unusable" };

/**
 * Each prepare retains the exact caller-owned candidate, even for same-date reentry.
 * Closed, left and right remain independently pending until explicitly resolved.
 * Resolve omitted/hidden instructions for incomplete descendants, or reject a panel
 * to simulate throwing preparation. Complete inactive right models prepared but
 * unvisited content. A future renderer must still commit and inspect actual content.
 */
export function createRecordReadinessDouble<Candidate>() {
  const requests: {
    candidate: Candidate;
    closed: ReturnType<typeof createDeferred<RecordClosedPresentation>>;
    left: ReturnType<typeof createDeferred<RecordPanelPresentation>>;
    right: ReturnType<typeof createDeferred<RecordPanelPresentation>>;
    readonly cancelled: boolean;
    cancel: () => void;
  }[] = [];

  function prepare(candidate: Candidate) {
    let cancelled = false;
    const request = {
      candidate,
      closed: createDeferred<RecordClosedPresentation>(),
      left: createDeferred<RecordPanelPresentation>(),
      right: createDeferred<RecordPanelPresentation>(),
      get cancelled() {
        return cancelled;
      },
      cancel() {
        cancelled = true;
      },
    };
    requests.push(request);
    // Cancellation deliberately leaves promises settleable: production guards,
    // rather than a cooperative fake, must reject late success/failure callbacks.
    return request;
  }

  return { prepare, requests };
}

/** Manual motion completion, independent of time, rendering and earned progress. */
export function createRecordAnimationDouble<Owner>() {
  const animations: {
    owner: Owner;
    finished: Promise<void>;
    readonly cancelled: boolean;
    finish: () => void;
    fail: () => void;
    cancel: () => void;
  }[] = [];

  function animate(owner: Owner) {
    const completion = createDeferred<void>();
    let cancelled = false;
    const animation = {
      owner,
      finished: completion.promise,
      get cancelled() {
        return cancelled;
      },
      finish() {
        completion.resolve(undefined);
      },
      fail() {
        completion.reject(new Error("Synthetic animation failure"));
      },
      cancel() {
        // Permit deliberate late finish/failure after cancellation, as with readiness.
        cancelled = true;
      },
    };
    animations.push(animation);
    return animation;
  }

  return { animate, animations };
}

/** Bounded event/finished seam, not a complete native WAAPI lifecycle model.
 * The default avoids manufacturing a rejected promise when finished was never
 * read. Eager mode models an adapter that already exposes a promise. Events are
 * synchronous; getter-after-cancel/replay lifecycle is intentionally not modeled. */
export function createRecordWaapiDouble({ eagerFinished = false } = {}) {
  const animations: {
    element: Element;
    animation: Animation;
    readonly cancelled: boolean;
    readonly finishedRead: boolean;
    finish: () => void;
    fail: () => void;
    rejectFinished: () => void;
  }[] = [];
  function animate(element: Element): Animation {
    let completion = eagerFinished ? createDeferred<Animation>() : undefined;
    let cancelled = false;
    let finishedRead = false;
    const events = new EventTarget();
    const animation = Object.assign(events, {
      onfinish: null as Animation["onfinish"],
      oncancel: null as Animation["oncancel"],
      cancel() {
        if (cancelled) return;
        cancelled = true;
        completion?.reject(new DOMException("Synthetic animation cancellation", "AbortError"));
        animation.oncancel?.call(animation, new Event("cancel") as AnimationPlaybackEvent);
        events.dispatchEvent(new Event("cancel"));
      },
    }) as unknown as Animation;
    Object.defineProperty(animation, "finished", {
      get() {
        finishedRead = true;
        completion ??= createDeferred<Animation>();
        return completion.promise;
      },
    });
    animations.push({
      element,
      animation,
      get cancelled() {
        return cancelled;
      },
      get finishedRead() {
        return finishedRead;
      },
      finish() {
        completion?.resolve(animation);
        animation.onfinish?.call(animation, new Event("finish") as AnimationPlaybackEvent);
        events.dispatchEvent(new Event("finish"));
      },
      fail() {
        animation.cancel();
      },
      rejectFinished() {
        if (!completion) throw new Error("Synthetic finished rejection requires eager mode");
        completion.reject(new Error("Synthetic finished failure without animation event"));
      },
    });
    return animation;
  }
  return { animate, animations };
}
