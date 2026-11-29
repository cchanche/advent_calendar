import type { MouseEvent } from "react";
import { dateLabel, doorLabel, type RecordDoorPresentation } from "../domain/calendar";
import { RecordJacket } from "./RecordJacket";
import { TouchAction } from "./TouchAction";

export function CalendarDoor({
  editionId,
  door,
  selected,
  gap,
  onSelect,
  onPickUp,
  onRetry,
  artworkUrl,
}: {
  editionId: string;
  door: RecordDoorPresentation;
  selected: boolean;
  gap: boolean;
  onSelect: (date: string) => void;
  onPickUp: (date: string, event: MouseEvent<HTMLElement>) => void;
  onRetry: (date: string) => void;
  artworkUrl: (file: string) => string | undefined;
}) {
  const unavailable = door.state === "unavailable" || door.state === "opened-unavailable";
  return (
    <li
      id={`door-${door.date}`}
      className="record-scene__slot"
      data-record-slot={door.date}
      data-inspected={selected}
      data-gap={gap}
      data-available={door.capabilities.pickupAvailable}
      data-opened={door.opened}
      data-availability={door.state}
    >
      <div className="record-scene__divider" data-record-divider>
        <time dateTime={door.date} aria-label={dateLabel(door.date)}>
          {door.date.slice(8)}
          {door.opened ? (
            <span
              role="img"
              aria-label="Opened"
              title="Opened"
              style={{ marginInlineStart: 6, fontSize: 12, lineHeight: 1 }}
            >
              ✓
            </span>
          ) : null}
        </time>
      </div>
      <div className="record-scene__anchor" data-record-anchor>
        {!gap ? (
          <button
            type="button"
            className="record-scene__pickup"
            style={{ minWidth: 44, minHeight: 44 }}
            aria-label={`${door.capabilities.pickupAvailable ? "Pick up record" : doorLabel(door)} — ${dateLabel(door.date)}`}
            aria-disabled={!door.capabilities.pickupAvailable}
            onClick={(event) => {
              if (door.capabilities.pickupAvailable) onPickUp(door.date, event);
              else onSelect(door.date);
            }}
          >
            <RecordJacket
              editionId={editionId}
              date={door.date}
              wrapped={door.wrapping === "wrapped"}
              artwork={door.capabilities.coverAvailable ? door.artwork : undefined}
              artworkAuthorized={door.capabilities.coverAvailable}
              artworkUrl={artworkUrl}
            />
          </button>
        ) : null}
      </div>
      {selected && !door.capabilities.pickupAvailable ? (
        <>
          <p role="status">
            {door.state === "locked"
              ? `Opens ${dateLabel(door.date)} at midnight.`
              : "This discovery isn't available right now."}
          </p>
          {unavailable ? (
            <TouchAction label="Try again" variant="secondary" onClick={() => onRetry(door.date)} />
          ) : null}
        </>
      ) : null}
    </li>
  );
}
