import type { CalendarEdition, DailyEntry, MusicalDiscovery } from "./edition";

export type LocalDate = string;
export type DoorState = "locked" | "available" | "opened" | "unavailable" | "opened-unavailable";

/** This model is safe to pass to the calendar and unopened previews. */
export interface DoorPresentation {
  readonly date: LocalDate;
  readonly state: DoorState;
  readonly availability?: "today" | "catch-up";
  readonly artwork?: MusicalDiscovery["artwork"];
}

export interface CalendarSchedule {
  readonly phase: "not-started" | "active" | "ended";
  readonly nextOpeningDate?: LocalDate;
  readonly openedCount: number;
  readonly allDoorsOpened: boolean;
}

export function deriveSchedule(
  edition: CalendarEdition,
  today: LocalDate,
  opened: ReadonlySet<string>,
): CalendarSchedule {
  const dates = edition.doors.map((door) => door.date).sort();
  const openedCount = dates.filter((date) => opened.has(date)).length;
  return {
    phase: today < dates[0] ? "not-started" : today > dates[dates.length - 1] ? "ended" : "active",
    nextOpeningDate: dates.find((date) => date > today),
    openedCount,
    allDoorsOpened: openedCount === dates.length,
  };
}

export function localDate(value: Date): LocalDate {
  return `${String(value.getFullYear()).padStart(4, "0")}-${String(value.getMonth() + 1).padStart(2, "0")}-${String(value.getDate()).padStart(2, "0")}`;
}

export function deriveDoor(
  entry: DailyEntry,
  today: LocalDate,
  opened: ReadonlySet<string>,
): DoorPresentation {
  if (opened.has(entry.date))
    return {
      date: entry.date,
      state: entry.discovery ? "opened" : "opened-unavailable",
      ...(entry.discovery?.artwork ? { artwork: entry.discovery.artwork } : {}),
    };
  if (entry.date > today) return { date: entry.date, state: "locked" };
  if (!entry.discovery) return { date: entry.date, state: "unavailable" };
  return {
    date: entry.date,
    state: "available",
    availability: entry.date === today ? "today" : "catch-up",
  };
}

export function deriveDoors(
  edition: CalendarEdition,
  today: LocalDate,
  opened: ReadonlySet<string>,
): readonly DoorPresentation[] {
  return [...edition.doors]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((entry) => deriveDoor(entry, today, opened));
}

export function dateLabel(date: LocalDate): string {
  return `December ${Number(date.slice(8))}, ${date.slice(0, 4)}`;
}

export function doorLabel(door: DoorPresentation): string {
  switch (door.state) {
    case "locked":
      return "Locked";
    case "available":
      return door.availability === "today" ? "Available today" : "Available · catch up";
    case "opened":
      return "Opened";
    case "unavailable":
      return "Unavailable";
    case "opened-unavailable":
      return "Opened · unavailable";
  }
}
