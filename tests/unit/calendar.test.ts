import { describe, expect, test } from "vite-plus/test";
import { deriveDoors, localDate } from "../../src/domain/calendar";
import { validateEdition } from "../../src/domain/edition";
import { createEdition } from "../fixtures/editions";

function edition(emptyDays: number[] = []) {
  const result = validateEdition(createEdition({ emptyDays }));
  if (!result.ok) throw new Error("Invalid synthetic edition");
  return result.edition;
}

describe("local dates and spoiler-free doors", () => {
  test("uses local components, including either side of UTC midnight", () => {
    for (const [utc, year, month, day] of [
      ["2026-11-30T23:30:00Z", 2026, 11, 1],
      ["2026-12-01T00:30:00Z", 2026, 10, 30],
    ] as const) {
      const instant = new Date(utc);
      // Explicit device-local components keep these offset examples host-zone independent.
      instant.getFullYear = () => year;
      instant.getMonth = () => month;
      instant.getDate = () => day;
      expect(localDate(instant)).toBe(month === 11 ? "2026-12-01" : "2026-11-30");
    }
    expect(localDate(new Date(2027, 0, 2))).toBe("2027-01-02");
  });

  test("sorts all 24 dates and distinguishes today from unlimited earlier releases", () => {
    const source = edition();
    const doors = deriveDoors(
      { ...source, doors: [...source.doors].reverse() },
      "2026-12-10",
      new Set(),
    );
    expect(doors.map((door) => door.date)).toEqual(source.doors.map((door) => door.date));
    expect(doors[0]).toMatchObject({ state: "available", availability: "catch-up" });
    expect(doors[9]).toMatchObject({ state: "available", availability: "today" });
    expect(doors[10].state).toBe("locked");
    expect(
      deriveDoors(source, "2027-01-01", new Set()).every((door) => door.state === "available"),
    ).toBe(true);
    const opened = new Set(["2026-12-08", "2026-12-03", "2026-12-01"]);
    expect(deriveDoors(source, "2026-12-10", opened)[6].state).toBe("available");
  });

  test("future populated and empty doors have identical safe presentations", () => {
    const populated = deriveDoors(edition(), "2026-11-30", new Set());
    const empty = deriveDoors(
      edition(Array.from({ length: 24 }, (_, i) => i + 1)),
      "2026-11-30",
      new Set(),
    );
    expect(populated).toEqual(empty);
    expect(JSON.stringify(populated)).not.toMatch(/Synthetic|example\.com|discovery|artwork|note/);
  });

  test.each([
    [false, false, false, "locked"],
    [false, false, true, "locked"],
    [false, true, false, "unavailable"],
    [false, true, true, "available"],
    [true, false, false, "opened-unavailable"],
    [true, false, true, "opened"],
    [true, true, false, "opened-unavailable"],
    [true, true, true, "opened"],
  ])("opened=%s released=%s populated=%s → %s", (opened, released, populated, expected) => {
    const doors = deriveDoors(
      edition(populated ? [] : [10]),
      released ? "2026-12-10" : "2026-11-30",
      new Set(opened ? ["2026-12-10"] : []),
    );
    expect(doors[9].state).toBe(expected);
  });
});
