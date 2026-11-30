import { describe, expect, test } from "vite-plus/test";
import {
  deriveDoors,
  deriveRecordCapabilities,
  deriveRecordDoor,
  deriveSchedule,
  localDate,
} from "../../src/domain/calendar";
import { type CalendarEdition, validateEdition } from "../../src/domain/edition";
import type { RecordProgress } from "../../src/domain/progress";
import { createEdition } from "../fixtures/editions";

function edition(emptyDays: number[] = [], artworkDays: number[] = []) {
  const result = validateEdition(createEdition({ emptyDays, artworkDays }));
  if (!result.ok) throw new Error("Invalid synthetic edition");
  return result.edition;
}

function recordProgress(
  source: CalendarEdition,
  unwrapped: readonly string[] = [],
  opened: readonly string[] = [],
): RecordProgress {
  return { editionId: source.id, unwrapped: new Set(unwrapped), opened: new Set(opened) };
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

  test("sorts all 25 dates and distinguishes today from unlimited earlier releases", () => {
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
      edition(Array.from({ length: 25 }, (_, i) => i + 1)),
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

describe("fixed-edition schedule and progress counts", () => {
  test.each([
    ["2026-11-30", "not-started", "2026-12-01"],
    ["2026-12-01", "active", "2026-12-02"],
    ["2026-12-10", "active", "2026-12-11"],
    ["2026-12-23", "active", "2026-12-24"],
    ["2026-12-24", "active", "2026-12-25"],
    ["2026-12-25", "active", undefined],
    ["2026-12-26", "ended", undefined],
    ["2027-01-01", "ended", undefined],
    ["2027-12-01", "ended", undefined],
    ["2028-12-24", "ended", undefined],
  ])("%s has phase %s and next opening %s", (today, phase, nextOpeningDate) => {
    const schedule = deriveSchedule(edition(), today, new Set());
    expect(schedule).toEqual({ phase, nextOpeningDate, openedCount: 0, allDoorsOpened: false });
  });

  test("the next scheduled date changes at local midnight, not after elapsed reveal hours", () => {
    const source = edition([11]);
    for (const [instant, next, state] of [
      [new Date(2026, 11, 10, 23, 59, 59), "2026-12-11", "locked"],
      [new Date(2026, 11, 11, 0, 0, 0), "2026-12-12", "unavailable"],
    ] as const) {
      const today = localDate(instant);
      expect(deriveSchedule(source, today, new Set(["2026-12-10"])).nextOpeningDate).toBe(next);
      expect(deriveDoors(source, today, new Set())[10].state).toBe(state);
    }
  });

  test("the final door unlocks on December 25 and remains available afterward", () => {
    const source = edition();
    expect(deriveDoors(source, "2026-12-24", new Set())[24].state).toBe("locked");
    expect(deriveDoors(source, "2026-12-25", new Set())[24]).toMatchObject({
      state: "available",
      availability: "today",
    });
    expect(deriveDoors(source, "2026-12-26", new Set())[24]).toMatchObject({
      state: "available",
      availability: "catch-up",
    });
  });

  test("empty content and array order never change scheduled openings", () => {
    const source = edition(Array.from({ length: 25 }, (_, index) => index + 1));
    expect(
      deriveSchedule({ ...source, doors: [...source.doors].reverse() }, "2026-12-10", new Set()),
    ).toEqual(deriveSchedule(edition(), "2026-12-10", new Set()));
  });

  test("counts only known opened dates, including empty and future doors after rollback", () => {
    const source = edition([24]);
    const opened = new Set(["2026-12-01", "2026-12-24", "2026-12-26", "2027-12-01"]);
    for (const today of ["2026-11-30", "2026-12-25", "2027-12-10"]) {
      expect(deriveSchedule(source, today, opened)).toMatchObject({
        openedCount: 2,
        allDoorsOpened: false,
      });
    }
    const all = new Set(source.doors.map((door) => door.date));
    expect(deriveSchedule(source, "2026-11-30", all)).toMatchObject({
      phase: "not-started",
      openedCount: 25,
      allDoorsOpened: true,
    });
    all.delete("2026-12-24");
    all.add("2026-12-26");
    expect(deriveSchedule(source, "2027-12-24", all)).toMatchObject({
      phase: "ended",
      openedCount: 24,
      allDoorsOpened: false,
    });
  });
});

describe("record capabilities and safe presentation", () => {
  // Expected permissions are cover, pickup, unwrap, open, and direct readable restore.
  // Opened-only input exercises opened-implies-unwrapped without mutating its source.
  test.each([
    [false, false, "neither", "locked", [false, false, false, false, false]],
    [false, false, "unwrapped", "unavailable", [false, false, false, false, false]],
    [false, false, "opened", "opened-unavailable", [false, false, false, false, false]],
    [false, false, "opened-only", "opened-unavailable", [false, false, false, false, false]],
    [false, true, "neither", "unavailable", [false, true, false, false, false]],
    [false, true, "unwrapped", "unavailable", [false, true, false, false, false]],
    [false, true, "opened", "opened-unavailable", [false, true, false, false, false]],
    [false, true, "opened-only", "opened-unavailable", [false, true, false, false, false]],
    [true, false, "neither", "locked", [false, false, false, false, false]],
    [true, false, "unwrapped", "locked", [true, true, false, false, false]],
    [true, false, "opened", "opened", [true, true, false, true, true]],
    [true, false, "opened-only", "opened", [true, true, false, true, true]],
    [true, true, "neither", "available", [false, true, true, false, false]],
    [true, true, "unwrapped", "available", [true, true, false, true, false]],
    [true, true, "opened", "opened", [true, true, false, true, true]],
    [true, true, "opened-only", "opened", [true, true, false, true, true]],
  ] as const)(
    "supplied=%s released=%s progress=%s → %s",
    (supplied, released, milestone, state, permissions) => {
      const source = edition(supplied ? [] : [10], [10]);
      const entry = source.doors[9];
      const progress = recordProgress(
        source,
        milestone === "unwrapped" || milestone === "opened" ? [entry.date] : [],
        milestone === "opened" || milestone === "opened-only" ? [entry.date] : [],
      );
      const before = { unwrapped: [...progress.unwrapped], opened: [...progress.opened] };
      const today = released ? entry.date : "2026-11-30";
      const [coverAvailable, pickupAvailable, unwrapAvailable, openAvailable, restoreReadable] =
        permissions;
      const capabilities = {
        coverAvailable,
        pickupAvailable,
        unwrapAvailable,
        openAvailable,
        restoreReadable,
      };

      expect(deriveRecordCapabilities(entry, today, progress)).toEqual(capabilities);
      expect(deriveRecordDoor(entry, today, progress)).toEqual({
        date: entry.date,
        state,
        ...(state === "available" ? { availability: "today" } : {}),
        ...(coverAvailable ? { artwork: entry.discovery?.artwork } : {}),
        wrapping: milestone === "neither" ? "wrapped" : "unwrapped",
        opened: milestone === "opened" || milestone === "opened-only",
        capabilities,
      });
      expect({ unwrapped: [...progress.unwrapped], opened: [...progress.opened] }).toEqual(before);
    },
  );

  test("future wrapped supplied and empty entries serialize identically, including capabilities", () => {
    const days = Array.from({ length: 25 }, (_, index) => index + 1);
    const supplied = edition([], days);
    const empty = edition(days);
    const progress = recordProgress(supplied);
    const suppliedDoors = supplied.doors.map((entry) =>
      deriveRecordDoor(entry, "2026-11-30", progress),
    );
    const emptyDoors = empty.doors.map((entry) => deriveRecordDoor(entry, "2026-11-30", progress));

    expect(suppliedDoors).toEqual(emptyDoors);
    expect(JSON.stringify(suppliedDoors)).toBe(JSON.stringify(emptyDoors));
    expect(JSON.stringify(suppliedDoors)).not.toMatch(
      /Synthetic|example\.(com|svg)|discovery|artwork|note/,
    );
  });

  test.each([false, true])(
    "retains unwrapping and opened=%s through rollback, deletion, edits and restoration",
    (opened) => {
      const source = edition([], [10]);
      const entry = source.doors[9];
      if (!entry.discovery) throw new Error("Missing synthetic discovery");
      const progress = recordProgress(source, [entry.date], opened ? [entry.date] : []);
      const revisedArtwork = { file: "replacement.svg", width: 400, height: 600 };
      const restored = {
        ...entry,
        discovery: { ...entry.discovery, artwork: revisedArtwork },
      };

      expect(deriveRecordDoor(entry, entry.date, progress).artwork).toEqual(
        entry.discovery.artwork,
      );
      for (const today of ["2026-11-30", entry.date, "2027-12-24"]) {
        expect(deriveRecordDoor({ ...entry, discovery: null }, today, progress)).toEqual({
          date: entry.date,
          state: opened ? "opened-unavailable" : "unavailable",
          wrapping: "unwrapped",
          opened,
          capabilities: {
            coverAvailable: false,
            pickupAvailable: today >= entry.date,
            unwrapAvailable: false,
            openAvailable: false,
            restoreReadable: false,
          },
        });
        expect(deriveRecordDoor(restored, today, progress)).toMatchObject({
          artwork: revisedArtwork,
          wrapping: "unwrapped",
          opened,
          capabilities: {
            coverAvailable: true,
            pickupAvailable: true,
            unwrapAvailable: false,
            openAvailable: opened || today >= entry.date,
            restoreReadable: opened,
          },
        });
        expect([...progress.unwrapped]).toEqual([entry.date]);
        expect([...progress.opened]).toEqual(opened ? [entry.date] : []);
      }
    },
  );

  test.each([false, true])(
    "supplied unwrapped fallback keeps capabilities with opened=%s",
    (opened) => {
      const source = edition();
      const entry = source.doors[9];
      const progress = recordProgress(source, [entry.date], opened ? [entry.date] : []);
      const door = deriveRecordDoor(entry, entry.date, progress);

      expect(door).not.toHaveProperty("artwork");
      expect(door).toMatchObject({
        wrapping: "unwrapped",
        opened,
        capabilities: {
          coverAvailable: true,
          pickupAvailable: true,
          unwrapAvailable: false,
          openAvailable: true,
          restoreReadable: opened,
        },
      });
    },
  );

  test("midnight enables first unwrap or first opening without discarding retained covers", () => {
    const source = edition([], [10]);
    const entry = source.doors[9];
    const wrapped = recordProgress(source);
    const unwrapped = recordProgress(source, [entry.date]);
    const beforeMidnight = localDate(new Date(2026, 11, 9, 23, 59, 59));
    const midnight = localDate(new Date(2026, 11, 10, 0, 0, 0));

    expect(deriveRecordCapabilities(entry, beforeMidnight, wrapped)).toMatchObject({
      pickupAvailable: false,
      unwrapAvailable: false,
      openAvailable: false,
    });
    expect(deriveRecordCapabilities(entry, beforeMidnight, unwrapped)).toMatchObject({
      coverAvailable: true,
      pickupAvailable: true,
      unwrapAvailable: false,
      openAvailable: false,
    });
    expect(deriveRecordCapabilities(entry, midnight, wrapped)).toMatchObject({
      pickupAvailable: true,
      unwrapAvailable: true,
      openAvailable: false,
    });
    expect(deriveRecordCapabilities(entry, midnight, unwrapped)).toMatchObject({
      coverAvailable: true,
      pickupAvailable: true,
      unwrapAvailable: false,
      openAvailable: true,
    });
    expect(deriveRecordDoor(entry, midnight, wrapped).availability).toBe("today");
    expect(deriveRecordDoor(entry, midnight, unwrapped).availability).toBe("today");
  });

  test.each(["2026-12-11", "2026-12-25", "2027-01-01", "2028-12-24"])(
    "first unwrap and first opening retain unrestricted catch-up on %s",
    (today) => {
      const source = edition();
      const entry = source.doors[9];
      for (const progress of [recordProgress(source), recordProgress(source, [entry.date])]) {
        const door = deriveRecordDoor(entry, today, progress);
        expect(door).toMatchObject({ state: "available", availability: "catch-up", opened: false });
        expect(door.capabilities).toMatchObject({
          pickupAvailable: true,
          restoreReadable: false,
        });
        expect(door.capabilities.unwrapAvailable).toBe(!progress.unwrapped.has(entry.date));
        expect(door.capabilities.openAvailable).toBe(progress.unwrapped.has(entry.date));
      }
    },
  );

  test("only opened progress changes counts and completion, independently of wrapping and content", () => {
    const source = edition([24]);
    const dates = source.doors.map((entry) => entry.date);
    for (const today of ["2026-11-30", "2026-12-10", "2027-12-24"]) {
      const unwrapped = recordProgress(source, dates);
      expect(deriveSchedule(source, today, unwrapped.opened)).toEqual(
        deriveSchedule(source, today, new Set()),
      );
      expect(deriveSchedule(source, today, unwrapped.opened)).toMatchObject({
        openedCount: 0,
        allDoorsOpened: false,
      });
      const partlyOpened = recordProgress(source, dates, ["2026-12-01", "2026-12-24"]);
      expect(deriveSchedule(source, today, partlyOpened.opened)).toMatchObject({
        openedCount: 2,
        allDoorsOpened: false,
      });
      const fullyOpened = recordProgress(source, dates, dates);
      expect(deriveSchedule(source, today, fullyOpened.opened)).toMatchObject({
        openedCount: 25,
        allDoorsOpened: true,
      });
      expect(deriveSchedule(source, today, fullyOpened.opened).nextOpeningDate).toBe(
        deriveSchedule(source, today, unwrapped.opened).nextOpeningDate,
      );
    }
  });
});
