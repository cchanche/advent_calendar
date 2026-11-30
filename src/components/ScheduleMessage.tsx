import type { CalendarSchedule } from "../domain/calendar";

export function ScheduleMessage({ schedule, year }: { schedule: CalendarSchedule; year: number }) {
  const { phase, nextOpeningDate } = schedule;
  let message: string;
  if (nextOpeningDate) {
    const opening = phase === "not-started" ? "First" : "Next";
    message = `${opening} opening: ${Number(nextOpeningDate.slice(8))} Dec · midnight`;
  } else if (phase === "active") {
    message = `25 Dec ${year} · Last opening. Catch up or revisit.`;
  } else {
    message = "All opening dates have passed. Catch up or revisit.";
  }
  return (
    <section className="calendar-schedule" aria-label="Opening schedule">
      <p className="calendar-text">{message}</p>
    </section>
  );
}
