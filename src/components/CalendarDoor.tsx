import { dateLabel, doorLabel, type DoorPresentation } from "../domain/calendar";
import { TouchAction } from "./TouchAction";

export function CalendarDoor({
  door,
  onSelect,
}: {
  door: DoorPresentation;
  onSelect: (date: string) => void;
}) {
  return (
    <li id={`door-${door.date}`} className={`calendar-door calendar-door--${door.state}`}>
      <TouchAction
        href={`#day/${door.date}`}
        variant="secondary"
        label={`${dateLabel(door.date)} · ${doorLabel(door)}`}
        onClick={(event) => {
          event.preventDefault();
          onSelect(door.date);
        }}
      />
    </li>
  );
}
