// Test-only boundaries: no application imports, real network, or wall-clock reads.
export interface LocalClockValue {
  year: number;
  month: number;
  day: number;
  hour?: number;
  minute?: number;
  second?: number;
}

function localInstant({ year, month, day, hour = 12, minute = 0, second = 0 }: LocalClockValue) {
  return new Date(year, month - 1, day, hour, minute, second).getTime();
}

export function createLocalClock(initial: LocalClockValue = { year: 2026, month: 12, day: 10 }) {
  let instant = localInstant(initial);
  return {
    now: () => new Date(instant),
    setLocal(value: LocalClockValue) {
      instant = localInstant(value);
    },
    setInstant(value: Date | number) {
      instant = typeof value === "number" ? value : value.getTime();
    },
    advance(milliseconds: number) {
      instant += milliseconds;
    },
  };
}

export function createDeferred<T>() {
  let resolve!: (value: T | PromiseLike<T>) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((accept, decline) => {
    resolve = accept;
    reject = decline;
  });
  return { promise, resolve, reject };
}

export function createDeferredFetch() {
  const requests: {
    input: RequestInfo | URL;
    init?: RequestInit;
    response: ReturnType<typeof createDeferred<Response>>;
  }[] = [];
  const fetch: typeof globalThis.fetch = (input, init) => {
    const response = createDeferred<Response>();
    requests.push({ input, init, response });
    // Intentionally permit late completion after abort to exercise stale-result guards.
    return response.promise;
  };
  return { fetch, requests };
}

export function createJsonResponse(value: unknown, status = 200): Response {
  return new Response(JSON.stringify(value), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export function installVisibility(target: Document, initial: DocumentVisibilityState = "visible") {
  let state = initial;
  const descriptors = {
    visibilityState: Object.getOwnPropertyDescriptor(target, "visibilityState"),
    hidden: Object.getOwnPropertyDescriptor(target, "hidden"),
  };
  Object.defineProperties(target, {
    visibilityState: { configurable: true, get: () => state },
    hidden: { configurable: true, get: () => state === "hidden" },
  });
  return {
    set(next: DocumentVisibilityState) {
      if (next === state) return;
      state = next;
      const event = target.createEvent("Event");
      event.initEvent("visibilitychange", false, false);
      target.dispatchEvent(event);
    },
    restore() {
      for (const property of ["visibilityState", "hidden"] as const) {
        const descriptor = descriptors[property];
        if (descriptor) Object.defineProperty(target, property, descriptor);
        else Reflect.deleteProperty(target, property);
      }
    },
  };
}

export function createStorageDouble(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial));
  const failures = { getter: false, read: false, write: false };
  const calls = {
    getter: 0,
    reads: [] as string[],
    writes: [] as { key: string; value: string }[],
  };
  const storage: Storage = {
    get length() {
      if (failures.read) throw new Error("Synthetic storage read failure");
      return values.size;
    },
    key(index) {
      if (failures.read) throw new Error("Synthetic storage read failure");
      return Array.from(values.keys())[index] ?? null;
    },
    getItem(key) {
      calls.reads.push(key);
      if (failures.read) throw new Error("Synthetic storage read failure");
      return values.get(key) ?? null;
    },
    setItem(key, value) {
      calls.writes.push({ key, value });
      if (failures.write) throw new Error("Synthetic storage write failure");
      values.set(key, value);
    },
    removeItem(key) {
      if (failures.write) throw new Error("Synthetic storage write failure");
      values.delete(key);
    },
    clear() {
      if (failures.write) throw new Error("Synthetic storage write failure");
      values.clear();
    },
  };
  const host = {
    get localStorage() {
      calls.getter += 1;
      if (failures.getter) throw new Error("Synthetic storage getter failure");
      return storage;
    },
  };
  return { host, storage, failures, calls };
}
