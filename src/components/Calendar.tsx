import { useLayoutEffect, type ReactNode } from "react";
import type { DoorPresentation } from "../domain/calendar";
import type { CalendarNavigation } from "../browser/navigation";
import { CalendarDoor } from "./CalendarDoor";

export function Calendar({
  name,
  year,
  doors,
  navigation,
  schedule,
}: {
  name: string;
  year: number;
  doors: readonly DoorPresentation[];
  navigation: CalendarNavigation;
  schedule: ReactNode;
}) {
  useLayoutEffect(() => navigation.restoreCalendar(), [navigation]);
  return (
    <>
      <p className="calendar-eyebrow">A little December ritual · {year}</p>
      <h1 className="calendar-title">{name}</h1>
      <p className="calendar-text">A musical discovery and a thought for each December door.</p>
      {schedule}
      <ol className="calendar-grid" aria-label="December doors">
        {doors.map((door) => (
          <CalendarDoor key={door.date} door={door} onSelect={navigation.toDay} />
        ))}
      </ol>
    </>
  );
}
