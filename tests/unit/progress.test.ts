import { describe, expect, test } from "vite-plus/test";
import { validateEdition } from "../../src/domain/edition";
import { mergeProgress, restoreProgress, serializeProgress } from "../../src/domain/progress";
import { createEdition } from "../fixtures/editions";

const result = validateEdition(createEdition({ emptyDays: [24] }));
if (!result.ok) throw new Error("Invalid synthetic edition");
const edition = result.edition;
const envelope = (openedDates: unknown = ["2026-12-07"]) => ({
  schemaVersion: 1,
  editionId: edition.id,
  openedDates,
});

describe("edition-scoped progress envelopes", () => {
  test("restores compatible envelopes and tolerates extra fields", () => {
    expect(restoreProgress(envelope(), edition)).toEqual(new Set(["2026-12-07"]));
    expect(restoreProgress({ ...envelope(), futureField: { ignored: true } }, edition)).toEqual(
      new Set(["2026-12-07"]),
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
    { ...envelope(), schemaVersion: 2 },
    { ...envelope(), schemaVersion: "1" },
    { editionId: edition.id, openedDates: ["2026-12-07"] },
    { ...envelope(), editionId: "another-edition" },
    { ...envelope(), editionId: null },
    { schemaVersion: 1, openedDates: ["2026-12-07"] },
    { schemaVersion: 1, editionId: edition.id },
    envelope(null),
    envelope("2026-12-07"),
    envelope({ date: "2026-12-07" }),
  ])("silently rejects malformed or incompatible envelope %#", (value) => {
    expect(restoreProgress(value, edition)).toEqual(new Set());
  });

  test("salvages each applicable date, including empty and future doors, without normalization", () => {
    expect(
      restoreProgress(
        envelope([
          "2026-12-24",
          "2026-12-07",
          "2026-12-07",
          null,
          7,
          {},
          ["2026-12-03"],
          "2026-12-25",
          "2027-12-07",
          "2026-12-7",
          " 2026-12-03 ",
        ]),
        edition,
      ),
    ).toEqual(new Set(["2026-12-24", "2026-12-07"]));
    expect(restoreProgress(envelope([]), edition)).toEqual(new Set());
  });

  test("unions valid memory and recovered dates without mutating either source", () => {
    const memory = new Set(["2026-12-10", "unknown"]);
    const recovered = new Set(["2026-12-03", "2026-12-10", "2026-12-24"]);
    expect(mergeProgress(edition, memory, recovered)).toEqual(
      new Set(["2026-12-10", "2026-12-03", "2026-12-24"]),
    );
    expect(memory).toEqual(new Set(["2026-12-10", "unknown"]));
    expect(recovered.size).toBe(3);
  });

  test("serializes only canonical identity and sorted unique known dates", () => {
    const serialized = serializeProgress(edition, [
      "2026-12-24",
      "2026-12-03",
      "2026-12-03",
      "bad",
    ]);
    expect(serialized).toBe(
      '{"schemaVersion":1,"editionId":"synthetic-music-2026","openedDates":["2026-12-03","2026-12-24"]}',
    );
    expect(serializeProgress(edition, ["2026-12-03", "2026-12-24"])).toBe(serialized);
    expect(restoreProgress(JSON.parse(serialized), edition)).toEqual(
      new Set(["2026-12-03", "2026-12-24"]),
    );
  });

  test("content edits, empty schedules and ignored expiry metadata cannot invalidate history", () => {
    const empty = {
      ...edition,
      name: "Changed synthetic name",
      doors: edition.doors.map((door) => ({ ...door, discovery: null })),
    };
    const value = { ...envelope(["2026-12-01", "2026-12-24"]), expiresAt: 0, build: "old" };
    expect(restoreProgress(value, empty)).toEqual(new Set(["2026-12-01", "2026-12-24"]));
    expect(restoreProgress(value, empty)).toEqual(restoreProgress(value, edition));
    expect(serializeProgress(empty, restoreProgress(value, empty))).toBe(
      serializeProgress(edition, restoreProgress(value, edition)),
    );
  });
});
