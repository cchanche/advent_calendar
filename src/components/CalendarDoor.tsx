import { dateLabel, doorLabel, type DoorPresentation } from "../domain/calendar";
import { RecordCover } from "./RecordCover";
import { TouchAction } from "./TouchAction";

export function CalendarDoor({
  door,
  selected,
  onSelect,
  onPickUp,
  onRetry,
  artworkUrl,
}: {
  door: DoorPresentation;
  selected: boolean;
  onSelect: (date: string) => void;
  onPickUp: (date: string) => void;
  onRetry: (date: string) => void;
  artworkUrl: (file: string) => string | undefined;
}) {
  const eligible = door.state === "available" || door.state === "opened";
  const unavailable = door.state === "unavailable" || door.state === "opened-unavailable";
  return (
    <li
      id={`door-${door.date}`}
      className={`calendar-door calendar-door--${door.state}${selected ? " calendar-door--selected" : ""}${door.availability === "today" ? " calendar-door--today" : ""}`}
    >
      <a
        href={`#day/${door.date}`}
        className="record-divider"
        aria-label={`${dateLabel(door.date)} · ${doorLabel(door)}`}
        aria-expanded={selected}
        onClick={(event) => {
          event.preventDefault();
          onSelect(door.date);
        }}
      >
        <span className="record-folder" />
        <span className="record-tab">
          {door.date.slice(8)} <span>DEC</span>
        </span>
        <span className="record-state">{doorLabel(door)}</span>
        <span className="record-sleeve">
          <RecordCover
            date={door.date}
            artwork={door.state === "opened" ? door.artwork : undefined}
            artworkUrl={artworkUrl}
          />
        </span>
      </a>
      {selected ? (
        <div className="record-inspection">
          {eligible ? (
            <TouchAction
              label={door.state === "opened" ? "Open record" : "Pick up record"}
              onClick={() => onPickUp(door.date)}
            />
          ) : (
            <>
              <p className="calendar-text" role="status">
                {door.state === "locked"
                  ? `Opens ${dateLabel(door.date)} at midnight.`
                  : "This discovery isn't available right now."}
              </p>
              {unavailable ? (
                <TouchAction
                  label="Try again"
                  variant="secondary"
                  onClick={() => onRetry(door.date)}
                />
              ) : null}
            </>
          )}
          <TouchAction label="Put back" variant="secondary" onClick={() => onSelect(door.date)} />
        </div>
      ) : null}
    </li>
  );
}
