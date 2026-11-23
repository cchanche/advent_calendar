import { expect, test } from "vite-plus/test";
import { createProgressStore } from "../../src/browser/progress-store";
import { validateEdition } from "../../src/domain/edition";
import { createStorageDouble } from "../fixtures/browser";
import { createEdition } from "../fixtures/editions";

const result = validateEdition(createEdition({ emptyDays: [24] }));
if (!result.ok) throw new Error("Invalid synthetic edition");
const edition = result.edition;
const key = "music-advent:progress:v1:synthetic-music-2026";
const otherKey = "music-advent:progress:v1:another-edition";
const envelope = (openedDates: unknown[], editionId = edition.id) =>
  JSON.stringify({ schemaVersion: 1, editionId, openedDates });

test("reads exactly the edition key, salvages progress, and never eagerly rewrites", () => {
  const saved = envelope(["2026-12-24", "2026-12-03", 42, "unknown", "2026-12-03"]);
  const browser = createStorageDouble({ [key]: saved, [otherKey]: "untouched" });
  const store = createProgressStore(edition, () => browser.host.localStorage);
  store.restore();
  expect(store.opened).toEqual(new Set(["2026-12-24", "2026-12-03"]));
  expect(browser.calls.reads).toEqual([key]);
  expect(browser.calls.writes).toEqual([]);
  expect(browser.storage.getItem(key)).toBe(saved);
  expect(browser.storage.getItem(otherKey)).toBe("untouched");
});

test.each([null, "{broken", "null", "[]", envelope(["2026-12-03"], "another-edition")])(
  "missing or invalid storage starts fresh without a repair write (%#)",
  (value) => {
    const browser = createStorageDouble(value === null ? {} : { [key]: value });
    const store = createProgressStore(edition, () => browser.host.localStorage);
    store.restore();
    expect(store.opened.size).toBe(0);
    expect(browser.calls.writes).toEqual([]);
  },
);

test.each(["getter", "read", "write"] as const)(
  "%s failure preserves memory and permits further successful openings",
  (failure) => {
    const browser = createStorageDouble();
    browser.failures[failure] = true;
    const store = createProgressStore(edition, () => browser.host.localStorage);
    expect(() => store.restore()).not.toThrow();
    expect(() => store.open("2026-12-10")).not.toThrow();
    expect(() => store.open("2026-12-03")).not.toThrow();
    store.restore();
    expect(store.opened).toEqual(new Set(["2026-12-10", "2026-12-03"]));
    browser.failures[failure] = false;
    store.open("2026-12-01");
    expect(browser.storage.getItem(key)).toBe(envelope(["2026-12-01", "2026-12-03", "2026-12-10"]));
  },
);

test("missing storage object remains a usable memory-only store", () => {
  const store = createProgressStore(edition, () => undefined);
  store.restore();
  store.open("2026-12-07");
  store.restore();
  expect(store.opened).toEqual(new Set(["2026-12-07"]));
});

test("merges recoverable same-edition data immediately before writing and leaves other keys untouched", () => {
  const browser = createStorageDouble({ [key]: envelope(["2026-12-01"]), [otherKey]: "untouched" });
  const store = createProgressStore(edition, () => browser.host.localStorage);
  store.restore();
  // A separate writer changes storage after this visit's restore.
  browser.storage.setItem(key, envelope(["2026-12-24", "2026-12-03", null, "unknown"]));
  browser.calls.writes.length = 0;
  store.open("2026-12-10");
  expect(store.opened).toEqual(new Set(["2026-12-01", "2026-12-03", "2026-12-10", "2026-12-24"]));
  expect(browser.calls.writes).toEqual([
    { key, value: envelope(["2026-12-01", "2026-12-03", "2026-12-10", "2026-12-24"]) },
  ]);
  expect(browser.calls.reads.every((read) => read === key)).toBe(true);
  expect(browser.storage.getItem(otherKey)).toBe("untouched");
  store.open("2026-12-10");
  store.open("2026-12-25");
  expect(browser.calls.writes).toHaveLength(1);
});

test("memory is updated before storage access, including idempotent replay", () => {
  const observed: string[][] = [];
  const store = createProgressStore(edition, () => {
    observed.push([...store.opened]);
    throw new Error("Synthetic getter failure");
  });
  store.open("2026-12-07");
  store.open("2026-12-07");
  expect(observed).toEqual([["2026-12-07"]]);
});

test("later corrupt/missing records and thrown reads or writes never shrink observed progress", () => {
  const browser = createStorageDouble({ [key]: envelope(["2026-12-24"]) });
  const store = createProgressStore(
    edition,
    () => browser.host.localStorage,
    new Set(["2026-12-01"]),
  );
  store.restore();
  browser.storage.setItem(key, "broken");
  store.restore();
  browser.storage.clear();
  store.restore();
  browser.failures.read = true;
  store.restore();
  store.open("2026-12-07");
  expect(browser.calls.writes.at(-1)?.value).toBe(
    envelope(["2026-12-01", "2026-12-07", "2026-12-24"]),
  );
  browser.failures.read = false;
  browser.storage.setItem(key, envelope(["2026-12-03"]));
  browser.failures.write = true;
  store.open("2026-12-10");
  expect(store.opened).toEqual(
    new Set(["2026-12-01", "2026-12-03", "2026-12-07", "2026-12-10", "2026-12-24"]),
  );
});
