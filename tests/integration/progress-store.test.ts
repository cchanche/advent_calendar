import { expect, test, vi } from "vite-plus/test";
import { createProgressStore } from "../../src/browser/progress-store";
import { validateEdition } from "../../src/domain/edition";
import { createStorageDouble } from "../fixtures/browser";
import { createEdition } from "../fixtures/editions";

const result = validateEdition(createEdition({ emptyDays: [24] }));
if (!result.ok) throw new Error("Invalid synthetic edition");
const edition = result.edition;
const legacyKey = "music-advent:progress:v1:synthetic-music-2026";
const key = "music-advent:progress:v2:synthetic-music-2026";
const otherKey = "music-advent:progress:v2:another-edition";
const legacy = (openedDates: unknown[], editionId = edition.id) =>
  JSON.stringify({ schemaVersion: 1, editionId, openedDates });
const envelope = (unwrappedDates: unknown, openedDates: unknown, editionId = edition.id) =>
  JSON.stringify({ schemaVersion: 2, editionId, unwrappedDates, openedDates });

test("restores both edition keys without writing and keeps exposed progress references stable", () => {
  const old = legacy(["2026-12-24", "2026-12-03", 42, "unknown", "2026-12-03"]);
  const saved = envelope(["2026-12-10", " 2026-12-01", "2027-12-01"], ["2026-12-07"]);
  const browser = createStorageDouble({
    [legacyKey]: old,
    [key]: saved,
    [otherKey]: "untouched",
  });
  const store = createProgressStore(edition, () => browser.host.localStorage);
  const { progress, unwrapped, opened } = store;
  expect(store.restore()).toBeUndefined();
  expect(opened).toEqual(new Set(["2026-12-24", "2026-12-03", "2026-12-07"]));
  expect(unwrapped).toEqual(new Set(["2026-12-24", "2026-12-03", "2026-12-07", "2026-12-10"]));
  expect(browser.calls.reads).toEqual([key, legacyKey]);
  expect(browser.calls.writes).toEqual([]);
  expect(browser.storage.getItem(legacyKey)).toBe(old);
  expect(browser.storage.getItem(key)).toBe(saved);
  expect(browser.storage.getItem(otherKey)).toBe("untouched");
  expect(store.unwrap("2026-12-01")).toBe(true);
  expect(store.open("2026-12-01")).toBe(true);
  store.restore();
  expect(store.progress).toBe(progress);
  expect(store.unwrapped).toBe(unwrapped);
  expect(store.opened).toBe(opened);
  expect(progress.editionId).toBe(edition.id);
  expect(progress.unwrapped).toBe(unwrapped);
  expect(progress.opened).toBe(opened);
  expect(opened.has("2026-12-01")).toBe(true);
  expect(unwrapped.has("2026-12-01")).toBe(true);
});

test.each([null, "{broken", "null", "[]", envelope([], ["2026-12-03"], "another-edition")])(
  "missing or invalid storage starts fresh without a repair write (%#)",
  (value) => {
    const browser = createStorageDouble(value === null ? {} : { [key]: value });
    const store = createProgressStore(edition, () => browser.host.localStorage);
    store.restore();
    expect(store.unwrapped.size).toBe(0);
    expect(store.opened.size).toBe(0);
    expect(browser.calls.writes).toEqual([]);
  },
);

test.each([
  { failedKey: key, failure: "read" },
  { failedKey: legacyKey, failure: "read" },
  { failedKey: key, failure: "parse" },
  { failedKey: legacyKey, failure: "parse" },
  { failedKey: key, failure: "version" },
  { failedKey: legacyKey, failure: "version" },
])("isolates $failure failure at $failedKey during restore and save", ({ failedKey, failure }) => {
  const browser = createStorageDouble({
    [key]: envelope(["2026-12-07"], ["2026-12-03"]),
    [legacyKey]: legacy(["2026-12-24"]),
  });
  if (failure === "parse") browser.storage.setItem(failedKey, "{broken");
  if (failure === "version")
    browser.storage.setItem(
      failedKey,
      failedKey === key ? legacy(["2026-12-10"]) : envelope([], ["2026-12-10"]),
    );
  browser.calls.writes.length = 0;
  const storage = {
    getItem(readKey: string) {
      if (readKey === failedKey && failure === "read")
        throw new Error("Synthetic one-key read failure");
      return browser.storage.getItem(readKey);
    },
    setItem(writeKey: string, value: string) {
      browser.storage.setItem(writeKey, value);
    },
  };
  const store = createProgressStore(edition, () => storage);
  store.restore();
  const opened = failedKey === key ? ["2026-12-24"] : ["2026-12-03"];
  const unwrapped = failedKey === key ? ["2026-12-24"] : ["2026-12-03", "2026-12-07"];
  expect(store.opened).toEqual(new Set(opened));
  expect(store.unwrapped).toEqual(new Set(unwrapped));
  expect(browser.calls.writes).toEqual([]);
  // A fresh visit committing without restore must also salvage the other key.
  const next = createProgressStore(edition, () => storage);
  expect(next.unwrap("2026-12-01")).toBe(true);
  expect(next.opened).toEqual(new Set(opened));
  expect(next.unwrapped).toEqual(new Set([...unwrapped, "2026-12-01"]));
  expect(browser.calls.writes).toEqual([
    { key, value: envelope([...unwrapped, "2026-12-01"].sort(), opened) },
  ]);
});

test.each([undefined, null, "2026-12-03", {}])(
  "salvages each v2 array when its sibling is missing or malformed (%#)",
  (invalid) => {
    for (const malformed of ["unwrapped", "opened"] as const) {
      const saved =
        malformed === "unwrapped"
          ? envelope(invalid, ["2026-12-24", "2026-12-24", null, "unknown"])
          : envelope(["2026-12-24", "2026-12-24", null, "unknown"], invalid);
      const browser = createStorageDouble({ [key]: saved });
      const store = createProgressStore(edition, () => browser.host.localStorage);
      store.restore();
      expect(store.unwrapped).toEqual(new Set(["2026-12-24"]));
      expect(store.opened).toEqual(new Set(malformed === "unwrapped" ? ["2026-12-24"] : []));
      expect(browser.calls.writes).toEqual([]);
      expect(browser.storage.getItem(key)).toBe(saved);
    }
  },
);

test.each([
  { operation: "restore", failedAccess: 1 },
  { operation: "restore", failedAccess: 2 },
  { operation: "unwrap", failedAccess: 1 },
  { operation: "unwrap", failedAccess: 2 },
  { operation: "open", failedAccess: 1 },
  { operation: "open", failedAccess: 2 },
] as const)(
  "$operation salvages the other version after transient getter failure at access $failedAccess",
  ({ operation, failedAccess }) => {
    const old = legacy(["2026-12-24"]);
    const browser = createStorageDouble({
      [key]: envelope(["2026-12-07"], ["2026-12-03"]),
      [legacyKey]: old,
    });
    let accesses = 0;
    const store = createProgressStore(
      edition,
      () => {
        accesses += 1;
        if (accesses === failedAccess) throw new Error("Synthetic transient getter failure");
        return browser.storage;
      },
      new Set(["2026-12-01"]),
    );
    const { unwrapped, opened } = store;
    if (operation === "restore") expect(store.restore()).toBeUndefined();
    else expect(store[operation]("2026-12-10")).toBe(true);
    const expectedOpened = ["2026-12-01", failedAccess === 1 ? "2026-12-24" : "2026-12-03"];
    const expectedUnwrapped = [...expectedOpened];
    if (failedAccess === 2) expectedUnwrapped.push("2026-12-07");
    if (operation !== "restore") expectedUnwrapped.push("2026-12-10");
    if (operation === "open") expectedOpened.push("2026-12-10");
    expectedOpened.sort();
    expectedUnwrapped.sort();
    expect(store.opened).toBe(opened);
    expect(store.unwrapped).toBe(unwrapped);
    expect(opened).toEqual(new Set(expectedOpened));
    expect(unwrapped).toEqual(new Set(expectedUnwrapped));
    expect(browser.calls.reads).toEqual([failedAccess === 1 ? legacyKey : key]);
    expect(browser.calls.writes).toEqual(
      operation === "restore" ? [] : [{ key, value: envelope(expectedUnwrapped, expectedOpened) }],
    );
    expect(browser.storage.getItem(legacyKey)).toBe(old);
    if (operation !== "restore") {
      const previousAccesses = accesses;
      expect(store[operation]("2026-12-10")).toBe(false);
      expect(accesses).toBe(previousAccesses);
      expect(browser.calls.writes).toHaveLength(1);
    }
  },
);

test("a separate write getter failure retains the earned milestone and both recovered histories", () => {
  const saved = envelope(["2026-12-07"], ["2026-12-03"]);
  const old = legacy(["2026-12-24"]);
  const browser = createStorageDouble({ [key]: saved, [legacyKey]: old });
  let accesses = 0;
  const store = createProgressStore(edition, () => {
    accesses += 1;
    if (accesses === 3) throw new Error("Synthetic write getter failure");
    return browser.storage;
  });
  expect(store.open("2026-12-10")).toBe(true);
  expect(store.opened).toEqual(new Set(["2026-12-03", "2026-12-10", "2026-12-24"]));
  expect(store.unwrapped).toEqual(
    new Set(["2026-12-03", "2026-12-07", "2026-12-10", "2026-12-24"]),
  );
  expect(browser.calls.reads).toEqual([key, legacyKey]);
  expect(browser.calls.writes).toEqual([]);
  expect(browser.storage.getItem(key)).toBe(saved);
  expect(browser.storage.getItem(legacyKey)).toBe(old);
  expect(store.open("2026-12-10")).toBe(false);
  expect(accesses).toBe(3);
  expect(store.unwrap("2026-12-01")).toBe(true);
  expect(browser.calls.writes).toEqual([
    {
      key,
      value: envelope(
        ["2026-12-01", "2026-12-03", "2026-12-07", "2026-12-10", "2026-12-24"],
        ["2026-12-03", "2026-12-10", "2026-12-24"],
      ),
    },
  ]);
});

test.each(["getter", "read", "write"] as const)(
  "%s failure is silent, preserves both milestones, and permits a later canonical save",
  (failure) => {
    const warning = vi.spyOn(console, "warn").mockImplementation(() => {});
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const browser = createStorageDouble();
    browser.failures[failure] = true;
    const store = createProgressStore(edition, () => browser.host.localStorage);
    try {
      expect(() => store.restore()).not.toThrow();
      expect(store.unwrap("2026-12-10")).toBe(true);
      expect(store.open("2026-12-03")).toBe(true);
      store.restore();
      expect(store.unwrapped).toEqual(new Set(["2026-12-10", "2026-12-03"]));
      expect(store.opened).toEqual(new Set(["2026-12-03"]));
      browser.failures[failure] = false;
      expect(store.open("2026-12-01")).toBe(true);
      expect(browser.storage.getItem(key)).toBe(
        envelope(["2026-12-01", "2026-12-03", "2026-12-10"], ["2026-12-01", "2026-12-03"]),
      );
      expect(browser.storage.getItem(legacyKey)).toBeNull();
      expect(warning).not.toHaveBeenCalled();
      expect(error).not.toHaveBeenCalled();
    } finally {
      warning.mockRestore();
      error.mockRestore();
    }
  },
);

test("missing storage object remains a usable memory-only store", () => {
  const store = createProgressStore(edition, () => undefined);
  store.restore();
  expect(store.unwrap("2026-12-24")).toBe(true);
  expect(store.open("2026-12-07")).toBe(true);
  store.restore();
  expect(store.unwrapped).toEqual(new Set(["2026-12-24", "2026-12-07"]));
  expect(store.opened).toEqual(new Set(["2026-12-07"]));
});

test.each(["unwrap", "open"] as const)(
  "%s merges current v1/v2 history into memory before one canonical v2 write",
  (operation) => {
    const browser = createStorageDouble({ [key]: envelope(["2026-12-01"], []) });
    const observed: { unwrapped: string[]; opened: string[] }[] = [];
    const store = createProgressStore(edition, () => {
      const storage = browser.host.localStorage;
      return {
        getItem(readKey: string) {
          return storage.getItem(readKey);
        },
        setItem(writeKey: string, value: string) {
          observed.push({
            unwrapped: [...store.unwrapped].sort(),
            opened: [...store.opened].sort(),
          });
          storage.setItem(writeKey, value);
        },
      };
    });
    store.restore();
    // Independent old and new documents write after this visit's restore.
    const old = legacy(["2026-12-24", "2026-12-03", null, "unknown"]);
    browser.storage.setItem(legacyKey, old);
    browser.storage.setItem(
      key,
      JSON.stringify({
        schemaVersion: 2,
        editionId: edition.id,
        unwrappedDates: ["2026-12-07", "2026-12-07", "2026-12-1"],
        openedDates: ["2026-12-08", 42],
        note: "Synthetic metadata must not be copied",
      }),
    );
    browser.storage.setItem(otherKey, "untouched");
    browser.calls.writes.length = 0;
    browser.calls.reads.length = 0;
    expect(store[operation]("2026-12-10")).toBe(true);
    const unwrapped = [
      "2026-12-01",
      "2026-12-03",
      "2026-12-07",
      "2026-12-08",
      "2026-12-10",
      "2026-12-24",
    ];
    const opened = ["2026-12-03", "2026-12-08", "2026-12-24"];
    if (operation === "open") opened.push("2026-12-10");
    opened.sort();
    expect(store.unwrapped).toEqual(new Set(unwrapped));
    expect(store.opened).toEqual(new Set(opened));
    expect(observed).toEqual([{ unwrapped, opened }]);
    expect(browser.calls.reads).toEqual([key, legacyKey]);
    expect(browser.calls.writes).toEqual([{ key, value: envelope(unwrapped, opened) }]);
    expect(browser.storage.getItem(legacyKey)).toBe(old);
    expect(browser.storage.getItem(otherKey)).toBe("untouched");
    const accesses = browser.calls.getter;
    expect(store[operation]("2026-12-10")).toBe(false);
    expect(store.unwrap("2026-12-10")).toBe(false);
    for (const date of ["2026-12-25", "2027-12-01", " 2026-12-01", "unknown"]) {
      expect(store.unwrap(date)).toBe(false);
      expect(store.open(date)).toBe(false);
    }
    expect(browser.calls.getter).toBe(accesses);
    expect(browser.calls.writes).toHaveLength(1);
  },
);

test.each(["unwrap", "open"] as const)(
  "%s updates normalized memory before storage access, including idempotent replay",
  (operation) => {
    const observed: { unwrapped: string[]; opened: string[] }[] = [];
    const store = createProgressStore(edition, () => {
      observed.push({ unwrapped: [...store.unwrapped], opened: [...store.opened] });
      throw new Error("Synthetic getter failure");
    });
    expect(store[operation]("2026-12-07")).toBe(true);
    const accesses = observed.length;
    expect(accesses).toBeGreaterThan(0);
    expect(store[operation]("2026-12-07")).toBe(false);
    expect(observed).toHaveLength(accesses);
    for (const snapshot of observed)
      expect(snapshot).toEqual({
        unwrapped: ["2026-12-07"],
        opened: operation === "open" ? ["2026-12-07"] : [],
      });
  },
);

test("later corrupt/missing records and thrown reads or writes never shrink observed progress", () => {
  const browser = createStorageDouble({ [legacyKey]: legacy(["2026-12-24"]) });
  const initial = new Set(["2026-12-01", "unknown"]);
  const store = createProgressStore(edition, () => browser.host.localStorage, initial);
  store.restore();
  browser.storage.setItem(legacyKey, "broken");
  store.restore();
  browser.storage.clear();
  store.restore();
  browser.failures.read = true;
  store.restore();
  store.unwrap("2026-12-07");
  expect(browser.calls.writes.at(-1)?.value).toBe(
    envelope(["2026-12-01", "2026-12-07", "2026-12-24"], ["2026-12-01", "2026-12-24"]),
  );
  browser.failures.read = false;
  browser.storage.setItem(key, envelope(["2026-12-08"], []));
  browser.storage.setItem(legacyKey, legacy(["2026-12-03"]));
  browser.failures.write = true;
  store.open("2026-12-10");
  expect(store.unwrapped).toEqual(
    new Set(["2026-12-01", "2026-12-03", "2026-12-07", "2026-12-08", "2026-12-10", "2026-12-24"]),
  );
  expect(store.opened).toEqual(new Set(["2026-12-01", "2026-12-03", "2026-12-10", "2026-12-24"]));
  expect(initial).toEqual(new Set(["2026-12-01", "unknown"]));
});

test.each([edition.id, "another-edition"])(
  "normalizes RecordProgress initial memory scoped to %s without storage access",
  (editionId) => {
    const initial = {
      editionId,
      unwrapped: new Set(["2026-12-07", "unknown"]),
      opened: new Set(["2026-12-24", "2027-12-01"]),
    };
    const getStorage = vi.fn(() => undefined);
    const store = createProgressStore(edition, getStorage, initial);
    const matches = editionId === edition.id;
    expect(store.progress).toEqual({
      editionId: edition.id,
      unwrapped: new Set(matches ? ["2026-12-07", "2026-12-24"] : []),
      opened: new Set(matches ? ["2026-12-24"] : []),
    });
    expect(getStorage).not.toHaveBeenCalled();
    expect(initial.unwrapped).toEqual(new Set(["2026-12-07", "unknown"]));
    expect(initial.opened).toEqual(new Set(["2026-12-24", "2027-12-01"]));
  },
);

test("reload retains unwrap alone and legacy openings, then retains a later sleeve opening", () => {
  const old = legacy(["2026-12-24"]);
  const browser = createStorageDouble({ [legacyKey]: old });
  const visit = () => createProgressStore(edition, () => browser.host.localStorage);
  const first = visit();
  first.restore();
  expect(first.unwrap("2026-12-07")).toBe(true);
  const second = visit();
  second.restore();
  expect(second.unwrapped).toEqual(new Set(["2026-12-07", "2026-12-24"]));
  expect(second.opened).toEqual(new Set(["2026-12-24"]));
  expect(second.unwrap("2026-12-07")).toBe(false);
  expect(second.open("2026-12-24")).toBe(false);
  expect(browser.calls.writes).toHaveLength(1);
  expect(second.open("2026-12-07")).toBe(true);
  const third = visit();
  third.restore();
  expect(third.opened).toEqual(new Set(["2026-12-07", "2026-12-24"]));
  expect(third.unwrapped).toEqual(third.opened);
  expect(browser.calls.writes).toHaveLength(2);
  expect(browser.storage.getItem(legacyKey)).toBe(old);
});

test("a failed write keeps visit milestones but a reload restores only previously saved history", () => {
  const browser = createStorageDouble({ [key]: envelope(["2026-12-24"], []) });
  const first = createProgressStore(edition, () => browser.host.localStorage);
  browser.failures.write = true;
  expect(first.unwrap("2026-12-07")).toBe(true);
  expect(first.open("2026-12-03")).toBe(true);
  expect(first.opened).toEqual(new Set(["2026-12-03"]));
  expect(first.unwrapped).toEqual(new Set(["2026-12-24", "2026-12-07", "2026-12-03"]));
  browser.failures.write = false;
  const reloaded = createProgressStore(edition, () => browser.host.localStorage);
  reloaded.restore();
  expect(reloaded.unwrapped).toEqual(new Set(["2026-12-24"]));
  expect(reloaded.opened.size).toBe(0);
});

test("another edition cannot import either milestone or overwrite either original key", () => {
  const old = legacy(["2026-12-24"]);
  const saved = envelope(["2026-12-07"], ["2026-12-03"]);
  const browser = createStorageDouble({ [legacyKey]: old, [key]: saved });
  const other = validateEdition(createEdition({ id: "another-edition" }));
  if (!other.ok) throw new Error("Invalid synthetic edition");
  const store = createProgressStore(other.edition, () => browser.host.localStorage);
  store.restore();
  expect(store.unwrapped.size).toBe(0);
  expect(store.opened.size).toBe(0);
  expect(browser.calls.reads).toEqual([otherKey, "music-advent:progress:v1:another-edition"]);
  expect(store.open("2026-12-07")).toBe(true);
  expect(browser.calls.writes).toEqual([
    { key: otherKey, value: envelope(["2026-12-07"], ["2026-12-07"], other.edition.id) },
  ]);
  expect(browser.storage.getItem(legacyKey)).toBe(old);
  expect(browser.storage.getItem(key)).toBe(saved);
});
