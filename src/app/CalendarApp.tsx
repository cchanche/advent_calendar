import { useState, type ComponentType, type ReactNode } from "react";
import { createEditionLoader, type EditionLoader } from "../browser/edition-loader";
import { createNavigation, type CalendarNavigation } from "../browser/navigation";
import type { GetProgressStorage } from "../browser/progress-store";
import { getArtworkUrl } from "../content/artwork";
import { dateLabel, doorLabel } from "../domain/calendar";
import { Calendar } from "../components/Calendar";
import { CalendarModal } from "../components/CalendarModal";
import { DiscoveryPreview } from "../components/DiscoveryPreview";
import { DiscoveryView, type DiscoveryViewProps } from "../components/DiscoveryView";
import { StatusMessage } from "../components/StatusMessage";
import { ScheduleMessage } from "../components/ScheduleMessage";
import { TouchAction } from "../components/TouchAction";
import { DiscoveryBoundary } from "./DiscoveryBoundary";
import { ReadableDiscovery } from "./ReadableDiscovery";
import { useCalendarSession } from "./useCalendarSession";

export interface CalendarAppProps {
  loader?: EditionLoader;
  now?: () => Date;
  navigation?: CalendarNavigation;
  prepareReveal?: () => Promise<void>;
  onOpened?: (editionId: string, date: string) => void;
  getProgressStorage?: GetProgressStorage;
  Discovery?: ComponentType<DiscoveryViewProps>;
  artworkUrl?: (file: string) => string | undefined;
  onListen?: () => void;
}

const nowDefault = () => new Date();
const prepareDefault = () => Promise.resolve();

export function CalendarApp(props: CalendarAppProps) {
  const [defaults] = useState(() => ({
    loader: createEditionLoader(),
    navigation: createNavigation(),
  }));
  const navigation = props.navigation ?? defaults.navigation;
  const { view, session, schedule, year, calendar } = useCalendarSession({
    loader: props.loader ?? defaults.loader,
    navigation,
    now: props.now ?? nowDefault,
    prepareReveal: props.prepareReveal ?? prepareDefault,
    onOpened: props.onOpened,
    getProgressStorage: props.getProgressStorage,
  });
  const scheduleMessage =
    schedule && year ? <ScheduleMessage schedule={schedule} year={year} /> : null;
  const back = (
    <TouchAction
      label="Back to calendar"
      href="#calendar"
      variant="secondary"
      onClick={(event) => {
        event.preventDefault();
        navigation.toCalendar();
      }}
    />
  );
  const retry = (date: string) => (
    <TouchAction label="Try again" onClick={() => navigation.retryDay(date)} />
  );
  const unavailable = (date?: string) => (
    <StatusMessage
      state="unavailable"
      message="This discovery isn't available right now."
      actions={
        <>
          {date ? retry(date) : null}
          {back}
        </>
      }
    />
  );
  let content: ReactNode;
  switch (view.kind) {
    case "loading":
      content = <StatusMessage state="loading" message="Loading your calendar…" />;
      break;
    case "load-unavailable":
      content = (
        <StatusMessage
          state="unavailable"
          message="The calendar isn't available right now."
          actions={
            <TouchAction
              label="Try again"
              onClick={() => {
                void session.load();
              }}
            />
          }
        />
      );
      break;
    case "calendar":
      content = null;
      break;
    case "invalid":
      content = unavailable();
      break;
    case "preview":
    case "revealing":
      content = (
        <DiscoveryPreview
          door={view.door}
          pending={view.kind === "revealing"}
          reveal={session.reveal}
          back={back}
          artworkUrl={props.artworkUrl ?? getArtworkUrl}
        />
      );
      break;
    case "locked":
      content = (
        <>
          <h1 className="calendar-title">{dateLabel(view.door.date)}</h1>
          <StatusMessage message={`Locked · Opens ${dateLabel(view.door.date)}.`} actions={back} />
        </>
      );
      break;
    case "unavailable":
      content = (
        <>
          <h1 className="calendar-title">{dateLabel(view.door.date)}</h1>
          <p className="calendar-text">{doorLabel(view.door)}</p>
          {unavailable(view.door.date)}
        </>
      );
      break;
    case "readable":
      content = (
        <DiscoveryBoundary
          key={view.candidate.generation}
          onFailure={() => session.fail(view.candidate)}
          fallback={unavailable(view.candidate.date)}
        >
          <ReadableDiscovery
            candidate={view.candidate}
            session={session}
            date={view.candidate.date}
            discovery={view.candidate.discovery}
            back={back}
            Discovery={props.Discovery ?? DiscoveryView}
            artworkUrl={props.artworkUrl ?? getArtworkUrl}
            onListen={props.onListen}
          />
        </DiscoveryBoundary>
      );
      break;
  }
  const inCollection = view.kind === "calendar";
  const overlay =
    calendar && !inCollection && view.kind !== "loading" && view.kind !== "load-unavailable";
  return (
    <main className="calendar-page">
      <div className="calendar-surface">
        {calendar ? (
          <Calendar
            name={calendar.name}
            year={calendar.year}
            doors={calendar.doors}
            navigation={navigation}
            schedule={scheduleMessage}
            active={inCollection}
            onInspect={() => session.refresh()}
            artworkUrl={props.artworkUrl ?? getArtworkUrl}
            onPickUp={(date) => {
              navigation.toDay(date);
              session.reveal();
            }}
          />
        ) : null}
        {overlay ? (
          <CalendarModal
            label="Record discovery"
            onClose={() => navigation.toCalendar()}
            className="calendar-overlay--record"
          >
            <div className="record-modal-top">
              <TouchAction
                label="Close record"
                variant="secondary"
                onClick={() => navigation.toCalendar()}
              />
            </div>
            {content}
          </CalendarModal>
        ) : (
          content
        )}
      </div>
    </main>
  );
}
