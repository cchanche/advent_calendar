import { useLayoutEffect, useRef, type ReactNode } from "react";
import type { RecordDoorPresentation } from "../domain/calendar";
import type { CalendarNavigation } from "../browser/navigation";
import type { RecordSceneProps } from "./RecordScene";
import { CalendarDoor } from "./CalendarDoor";
import { CalendarModal } from "./CalendarModal";
import { TouchAction } from "./TouchAction";

type CollectionContext = Parameters<NonNullable<RecordSceneProps["renderCollection"]>>[0];

/** The persistent dated holders; RecordScene exclusively owns handling and page motion. */
export function Calendar({
  editionId,
  name,
  year,
  doors,
  navigation,
  schedule,
  collection,
  previewDate,
  onInspect,
  artworkUrl,
}: {
  editionId: string;
  name: string;
  year: number;
  doors: readonly RecordDoorPresentation[];
  navigation: CalendarNavigation;
  schedule: ReactNode;
  collection: CollectionContext;
  /** Cold/history date inspection only; never a pickup departure or return offset. */
  previewDate?: string;
  onInspect: (date: string) => void;
  artworkUrl: (file: string) => string | undefined;
}) {
  const { listRef, activeDate, inspectedDate, paused, helpOpen, setHelpOpen, pickUp } = collection;
  const locatedPreview = useRef<string | undefined>(undefined);
  useLayoutEffect(() => {
    if (!paused) navigation.restoreCalendar({ sceneOwnsPosition: true });
  }, [navigation, paused]);
  useLayoutEffect(() => {
    const identity = previewDate ? `${editionId}:${previewDate}` : undefined;
    if (!identity) {
      locatedPreview.current = undefined;
      return;
    }
    if (paused || locatedPreview.current === identity) return;
    const holder = [
      ...(listRef.current?.querySelectorAll<HTMLElement>("[data-record-slot]") ?? []),
    ].find((element) => element.dataset.recordSlot === previewDate);
    if (!holder) return;
    locatedPreview.current = identity;
    const bounds = holder.getBoundingClientRect();
    const viewport = window.visualViewport;
    const top = viewport?.offsetTop ?? 0;
    const bottom = top + (viewport?.height ?? window.innerHeight);
    // Include the protruding date tab. Locate current geometry, never a saved departure offset.
    if (bounds.top - 44 < top || bounds.bottom > bottom)
      holder.scrollIntoView({ block: "center", behavior: "instant" });
  }, [editionId, previewDate, paused, listRef]);
  return (
    <>
      <div className="record-collection" aria-hidden={paused ? true : undefined} inert={paused}>
        <header className="record-scene__header record-header">
          <div className="record-masthead">
            <p className="calendar-eyebrow">December / {year}</p>
            <TouchAction
              label="Help"
              variant="secondary"
              className="record-help"
              onClick={() => setHelpOpen(true)}
            />
          </div>
          <h1 className="calendar-title">{name}</h1>
          {schedule}
        </header>
        <ol className="record-scene__collection" ref={listRef} aria-label="December doors">
          {doors.map((door) => (
            <CalendarDoor
              key={`${editionId}:${door.date}`}
              editionId={editionId}
              door={door}
              selected={inspectedDate === door.date}
              gap={activeDate === door.date}
              onSelect={onInspect}
              onPickUp={pickUp}
              onRetry={(date) => navigation.retryDay(date)}
              artworkUrl={artworkUrl}
            />
          ))}
        </ol>
      </div>
      {helpOpen && !activeDate ? (
        <CalendarModal
          label="Inside the record box"
          onClose={() => setHelpOpen(false)}
          className="calendar-overlay--help"
          manageScroll={false}
        >
          <p className="calendar-eyebrow">A guide to your collection</p>
          <h2 className="calendar-title">Inside the box</h2>
          <p className="calendar-text">
            Scroll to browse the dated sleeves. Tap an available record to pick it up, then tap the
            gift to unwrap it. A separate tap opens the sleeve. Swipe between its inside panels, and
            tap outside the record to put it back.
          </p>
          <p className="calendar-text">
            Each December date opens at midnight. Open earlier released discoveries in any order,
            with no daily limit.
          </p>
          <p className="calendar-text">
            Supplied discoveries stay available for catch-up and revisiting after December 24.
          </p>
          <div className="calendar-actions">
            <TouchAction label="Back to the box" onClick={() => setHelpOpen(false)} />
          </div>
        </CalendarModal>
      ) : null}
    </>
  );
}
