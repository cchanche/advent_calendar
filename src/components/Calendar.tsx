import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { DoorPresentation } from "../domain/calendar";
import type { CalendarNavigation } from "../browser/navigation";
import { useRecordMotion } from "../browser/useRecordMotion";
import { CalendarDoor } from "./CalendarDoor";
import { CalendarModal } from "./CalendarModal";
import { TouchAction } from "./TouchAction";

export function Calendar({
  name,
  year,
  doors,
  navigation,
  schedule,
  active,
  onPickUp,
  onInspect,
  artworkUrl,
}: {
  name: string;
  year: number;
  doors: readonly DoorPresentation[];
  navigation: CalendarNavigation;
  schedule: ReactNode;
  active: boolean;
  onPickUp: (date: string) => void;
  onInspect: () => void;
  artworkUrl: (file: string) => string | undefined;
}) {
  const [selected, setSelected] = useState<string>();
  const [help, setHelp] = useState(false);
  const records = useRef<HTMLOListElement>(null);
  useRecordMotion(records, !active || help);
  useLayoutEffect(() => {
    if (active) navigation.restoreCalendar();
  }, [navigation, active]);
  return (
    <>
      <div className="record-collection" aria-hidden={!active || help ? true : undefined}>
        <header className="record-header">
          <div className="record-masthead">
            <p className="calendar-eyebrow">December / {year}</p>
            <TouchAction
              label="Help"
              variant="secondary"
              className="record-help"
              onClick={() => setHelp(true)}
            />
          </div>
          <h1 className="calendar-title">{name}</h1>
          {schedule}
        </header>
        <div className="record-crate">
          <ol className="calendar-grid" ref={records} aria-label="December doors">
            {doors.map((door) => (
              <CalendarDoor
                key={door.date}
                door={door}
                selected={selected === door.date}
                onSelect={(date) => {
                  onInspect();
                  setSelected((previous) => (previous === date ? undefined : date));
                }}
                onPickUp={onPickUp}
                onRetry={(date) => navigation.retryDay(date)}
                artworkUrl={artworkUrl}
              />
            ))}
          </ol>
          <div className="record-crate-front">
            <span>December / 24 selections</span>
          </div>
        </div>
      </div>
      {help && active ? (
        <CalendarModal
          label="Inside the record box"
          onClose={() => setHelp(false)}
          className="calendar-overlay--help"
        >
          <p className="calendar-eyebrow">A guide to your collection</p>
          <h2 className="calendar-title">Inside the box</h2>
          <p className="calendar-text">
            Tap a dated sleeve to take a closer look. Pick up an available record to open your
            discovery.
          </p>
          <p className="calendar-text">
            Each December date opens at midnight. Open earlier released discoveries in any order,
            with no daily limit.
          </p>
          <p className="calendar-text">
            Supplied discoveries stay available for catch-up and revisiting after December 24.
          </p>
          <div className="calendar-actions">
            <TouchAction label="Back to the box" onClick={() => setHelp(false)} />
          </div>
        </CalendarModal>
      ) : null}
    </>
  );
}
