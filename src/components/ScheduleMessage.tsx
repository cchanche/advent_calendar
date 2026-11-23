import { dateLabel, type CalendarSchedule } from "../domain/calendar";

export function ScheduleMessage({ schedule, year }: { schedule: CalendarSchedule; year: number }) {
  const { phase, nextOpeningDate } = schedule;
  let message: string;
  if (nextOpeningDate) {
    const opening = phase === "not-started" ? "First" : "Next";
    message = `${opening} scheduled opening: ${dateLabel(nextOpeningDate)} at midnight.`;
  } else if (phase === "active") {
    message = `December 24, ${year} is the last scheduled opening. Catch up on earlier discoveries or revisit your opened doors.`;
  } else {
    message =
      "All scheduled opening dates have passed. Catch up on discoveries or revisit your opened doors.";
  }
  return (
    <section className="discovery-section" aria-label="Opening schedule">
      <p className="calendar-text">{message}</p>
      <p className="calendar-text">
        Open earlier released discoveries in any order, with no daily limit.
      </p>
      <p className="calendar-text">
        Supplied discoveries stay available for catch-up and revisiting after December 24.
      </p>
    </section>
  );
}
