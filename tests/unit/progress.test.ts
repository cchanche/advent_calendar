import { describe, expect, test } from "vite-plus/test";
import { validateEdition } from "../../src/domain/edition";
import {
  mergeProgress,
  restoreProgress,
  serializeProgress,
  type RecordProgress,
} from "../../src/domain/progress";
import { createEdition } from "../fixtures/editions";

const result = validateEdition(createEdition({ emptyDays: [24] }));
if (!result.ok) throw new Error("Invalid synthetic edition");
const edition = result.edition;
const envelope = (
  schemaVersion: 1 | 2,
  unwrappedDates: unknown = ["2026-12-03"],
  openedDates: unknown = ["2026-12-07"],
) => ({
  schemaVersion,
  editionId: edition.id,
  unwrappedDates,
  openedDates,
});
const progress = (
  unwrapped: readonly string[] = [],
  opened: readonly string[] = [],
  editionId = edition.id,
): RecordProgress => ({ editionId, unwrapped: new Set(unwrapped), opened: new Set(opened) });

describe("edition-scoped progress envelopes", () => {
  test("restores legacy opened history into both milestones, ignoring unknown fields", () => {
    expect(restoreProgress(envelope(1), edition, 1)).toEqual(
      progress(["2026-12-07"], ["2026-12-07"]),
    );
    expect(restoreProgress({ ...envelope(1), futureField: { ignored: true } }, edition, 1)).toEqual(
      progress(["2026-12-07"], ["2026-12-07"]),
    );
  });

  test("restores separate v2 milestones and includes opened dates in unwrapped", () => {
    expect(restoreProgress(envelope(2), edition, 2)).toEqual(
      progress(["2026-12-03", "2026-12-07"], ["2026-12-07"]),
    );
    expect(restoreProgress(envelope(2, ["2026-12-03"], []), edition, 2)).toEqual(
      progress(["2026-12-03"]),
    );
  });

  test.each([
    undefined,
    null,
    false,
    1,
    "progress",
    [],
    {},
    { ...envelope(2), schemaVersion: 3 },
    { ...envelope(2), schemaVersion: "1" },
    { ...envelope(2), schemaVersion: "2" },
    { editionId: edition.id, openedDates: ["2026-12-07"] },
  ])("silently rejects malformed or incompatible envelope %#", (value) => {
    expect(restoreProgress(value, edition, 1)).toEqual(progress());
    expect(restoreProgress(value, edition, 2)).toEqual(progress());
  });

  test.each([1, 2] as const)("requires the exact edition and key version for v%i", (version) => {
    const value = envelope(version);
    for (const editionId of [undefined, null, "another-edition", ` ${edition.id} `]) {
      expect(restoreProgress({ ...value, editionId }, edition, version)).toEqual(progress());
    }
    expect(restoreProgress({ schemaVersion: version }, edition, version)).toEqual(progress());
    expect(restoreProgress(value, edition, version === 1 ? 2 : 1)).toEqual(progress());
  });

  test.each([undefined, null, false, 7, "2026-12-03", { date: "2026-12-03" }])(
    "salvages the valid v2 sibling when the other array is malformed %#",
    (malformed) => {
      expect(restoreProgress({ ...envelope(2), unwrappedDates: malformed }, edition, 2)).toEqual(
        progress(["2026-12-07"], ["2026-12-07"]),
      );
      expect(restoreProgress({ ...envelope(2), openedDates: malformed }, edition, 2)).toEqual(
        progress(["2026-12-03"]),
      );
      expect(
        restoreProgress(
          { ...envelope(2), unwrappedDates: malformed, openedDates: malformed },
          edition,
          2,
        ),
      ).toEqual(progress());
      expect(restoreProgress({ ...envelope(1), openedDates: malformed }, edition, 1)).toEqual(
        progress(),
      );
    },
  );

  test("missing arrays do not suppress independently recoverable history", () => {
    expect(
      restoreProgress(
        { schemaVersion: 2, editionId: edition.id, openedDates: ["2026-12-07"] },
        edition,
        2,
      ),
    ).toEqual(progress(["2026-12-07"], ["2026-12-07"]));
    expect(
      restoreProgress(
        { schemaVersion: 2, editionId: edition.id, unwrappedDates: ["2026-12-03"] },
        edition,
        2,
      ),
    ).toEqual(progress(["2026-12-03"]));
    for (const schemaVersion of [1, 2] as const) {
      expect(
        restoreProgress({ schemaVersion, editionId: edition.id }, edition, schemaVersion),
      ).toEqual(progress());
    }
  });

  test("retains only exact known dates in either milestone without coercion or repair", () => {
    const dates = [
      "2026-12-24",
      "2026-12-07",
      "2026-12-07",
      null,
      7,
      {},
      ["2026-12-03"],
      "2026-12-26",
      "2027-12-07",
      "2026-12-7",
      " 2026-12-03 ",
    ];
    expect(restoreProgress(envelope(2, dates, []), edition, 2)).toEqual(
      progress(["2026-12-24", "2026-12-07"]),
    );
    for (const version of [1, 2] as const) {
      expect(restoreProgress(envelope(version, [], dates), edition, version)).toEqual(
        progress(["2026-12-24", "2026-12-07"], ["2026-12-24", "2026-12-07"]),
      );
      expect(restoreProgress(envelope(version, [], []), edition, version)).toEqual(progress());
    }
  });

  test("retains December 25 progress", () => {
    expect(restoreProgress(envelope(2, [], ["2026-12-25"]), edition, 2)).toEqual(
      progress(["2026-12-25"], ["2026-12-25"]),
    );
  });

  test("unions both milestones, normalizes opened inclusion and leaves sources unchanged", () => {
    const memory = progress(["2026-12-10", "unknown"], ["2026-12-07", "bad"]);
    const recovered = progress(["2026-12-03", "2026-12-10"], ["2026-12-24"]);
    const merged = mergeProgress(edition, memory, recovered);
    expect(merged).toEqual(
      progress(
        ["2026-12-03", "2026-12-07", "2026-12-10", "2026-12-24"],
        ["2026-12-07", "2026-12-24"],
      ),
    );
    expect(memory).toEqual(progress(["2026-12-10", "unknown"], ["2026-12-07", "bad"]));
    expect(recovered).toEqual(progress(["2026-12-03", "2026-12-10"], ["2026-12-24"]));
    expect(merged.unwrapped).not.toBe(memory.unwrapped);
    expect(merged.opened).not.toBe(recovered.opened);
    expect(mergeProgress(edition, merged, memory, recovered)).toEqual(merged);
    expect(mergeProgress(edition, recovered, memory)).toEqual(merged);
    expect(mergeProgress(edition, merged, restoreProgress(null, edition, 2))).toEqual(merged);
  });

  test("unions independently restored legacy and v2 history without granting foreign access", () => {
    const legacy = restoreProgress(envelope(1, [], ["2026-12-07"]), edition, 1);
    const current = restoreProgress(envelope(2, ["2026-12-03"], []), edition, 2);
    const foreign = progress(["2026-12-01"], ["2026-12-02"], "another-edition");
    expect(mergeProgress(edition, current, legacy, foreign)).toEqual(
      progress(["2026-12-03", "2026-12-07"], ["2026-12-07"]),
    );
    expect(mergeProgress(edition, foreign)).toEqual(progress());
    expect(serializeProgress(edition, foreign)).toBe(serializeProgress(edition, progress()));
  });

  test("serializes only the canonical v2 identity and sorted unique normalized arrays", () => {
    const value = {
      ...progress(["2026-12-24", "2026-12-03", "2026-12-03", "bad"], ["2026-12-24", "2026-12-07"]),
      futureField: { ignored: true },
    };
    const serialized = serializeProgress(edition, value);
    expect(serialized).toBe(
      '{"schemaVersion":2,"editionId":"synthetic-music-2026","unwrappedDates":["2026-12-03","2026-12-07","2026-12-24"],"openedDates":["2026-12-07","2026-12-24"]}',
    );
    const normalized = progress(
      ["2026-12-03", "2026-12-07", "2026-12-24"],
      ["2026-12-07", "2026-12-24"],
    );
    expect(serializeProgress(edition, normalized)).toBe(serialized);
    expect(restoreProgress(JSON.parse(serialized), edition, 2)).toEqual(normalized);
    expect(value.unwrapped).toEqual(new Set(["2026-12-24", "2026-12-03", "bad"]));
    expect(serializeProgress(edition, progress())).toBe(
      '{"schemaVersion":2,"editionId":"synthetic-music-2026","unwrappedDates":[],"openedDates":[]}',
    );
  });

  test("content loss, rollback metadata and expiry cannot invalidate known schedule history", () => {
    const empty = {
      ...edition,
      name: "Changed synthetic name",
      doors: edition.doors.map((door) => ({ ...door, discovery: null })),
    };
    for (const version of [1, 2] as const) {
      const value = {
        ...envelope(version, ["2026-12-03"], ["2026-12-01", "2026-12-24"]),
        expiresAt: 0,
        today: "2026-11-01",
        build: "old",
      };
      const restored = restoreProgress(value, empty, version);
      expect(restored).toEqual(
        progress(
          version === 1 ? ["2026-12-01", "2026-12-24"] : ["2026-12-01", "2026-12-03", "2026-12-24"],
          ["2026-12-01", "2026-12-24"],
        ),
      );
      expect(restored).toEqual(restoreProgress(value, edition, version));
      expect(serializeProgress(empty, restored)).toBe(serializeProgress(edition, restored));
      expect(mergeProgress(empty, restored)).toEqual(restored);
      expect(restoreProgress(JSON.parse(serializeProgress(empty, restored)), edition, 2)).toEqual(
        restored,
      );
    }
  });
});
