import { useCallback, useState, type ComponentType, type ReactNode } from "react";
import { createEditionLoader, type EditionLoader } from "../browser/edition-loader";
import { createNavigation, type CalendarNavigation } from "../browser/navigation";
import type { GetProgressStorage } from "../browser/progress-store";
import { getArtworkUrl } from "../content/artwork";
import { deriveRecordDoor } from "../domain/calendar";
import { Calendar } from "../components/Calendar";
import type { DiscoveryViewProps } from "../components/DiscoveryView";
import { RecordScene, type RecordSceneProps } from "../components/RecordScene";
import { StatusMessage } from "../components/StatusMessage";
import { ScheduleMessage } from "../components/ScheduleMessage";
import { TouchAction } from "../components/TouchAction";
import { ReadableRecordPresentation, type PrepareRecordPresentation } from "./ReadableDiscovery";
import { useCalendarSession } from "./useCalendarSession";
import type { PresentationCandidate } from "./record-handling";

export interface CalendarAppProps {
  loader?: EditionLoader;
  now?: () => Date;
  navigation?: CalendarNavigation;
  prepareReveal?: () => Promise<void>;
  preparePresentation?: PrepareRecordPresentation;
  onOpened?: (editionId: string, date: string) => void;
  onUnwrapped?: (editionId: string, date: string) => void;
  getProgressStorage?: GetProgressStorage;
  Discovery?: ComponentType<DiscoveryViewProps>;
  renderPanel?: RecordSceneProps["renderPanel"];
  renderJacket?: RecordSceneProps["renderJacket"];
  reducedMotion?: boolean;
  artworkUrl?: (file: string) => string | undefined;
  onListen?: () => void;
}

const nowDefault = () => new Date();
const noMilestone = () => {
  // Controlled scene acknowledgements are committed exclusively by the session.
};

export function CalendarApp(props: CalendarAppProps) {
  const [defaults] = useState(() => ({
    loader: createEditionLoader(),
    navigation: createNavigation(),
  }));
  const navigation = props.navigation ?? defaults.navigation;
  const { prepareReveal } = props;
  const prepareLegacy = useCallback(
    (candidate: PresentationCandidate) => {
      if (candidate.operation === "open") return prepareReveal?.();
    },
    [prepareReveal],
  );
  const { view, session, schedule, year } = useCalendarSession({
    loader: props.loader ?? defaults.loader,
    navigation,
    now: props.now ?? nowDefault,
    onOpened: props.onOpened,
    onUnwrapped: props.onUnwrapped,
    getProgressStorage: props.getProgressStorage,
  });
  const record = session.record;
  const browsing =
    record?.handling.pose.kind === "collection" || record?.handling.pose.kind === "date-preview";
  const artworkUrl = props.artworkUrl ?? getArtworkUrl;
  const scheduleMessage =
    schedule && year ? <ScheduleMessage schedule={schedule} year={year} /> : null;
  const back = (
    <TouchAction
      label="Back to calendar"
      href="#calendar"
      variant="secondary"
      onClick={(event) => {
        event.preventDefault();
        session.putBack();
      }}
    />
  );
  const unavailable = (date?: string) => (
    <StatusMessage
      state="unavailable"
      message="This discovery isn't available right now."
      actions={
        <>
          {date ? (
            <TouchAction label="Try again" onClick={() => navigation.retryDay(date)} />
          ) : null}
          {back}
        </>
      }
    />
  );
  let content: ReactNode = null;
  if (view.kind === "loading") {
    content = <StatusMessage state="loading" message="Loading your calendar…" />;
  } else if (view.kind === "load-unavailable") {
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
  } else if (view.kind === "invalid") {
    content = unavailable();
  } else if (
    browsing &&
    (view.kind === "locked" || view.kind === "unavailable" || view.kind === "preview")
  ) {
    // The inspected holder owns date feedback and same-date retry, including cold routes.
    content = back;
  }
  const Discovery = props.Discovery;
  const sceneVisible =
    view.kind !== "loading" && view.kind !== "load-unavailable" && view.kind !== "invalid";
  return (
    <main className="calendar-page">
      <div className="calendar-surface">
        {content}
        {record ? (
          <div hidden={!sceneVisible}>
            <RecordScene
              edition={record.edition}
              today={record.today}
              progress={record.progress}
              controller={{ handling: record.handling, dispatch: session.dispatchRecord }}
              artworkUrl={artworkUrl}
              onMilestone={noMilestone}
              visible={sceneVisible}
              reducedMotion={props.reducedMotion}
              onListen={props.onListen}
              onRetry={() => {
                const date = session.record?.handling.pose.date;
                if (date) navigation.retryDay(date);
              }}
              renderJacket={props.renderJacket}
              renderPanel={
                props.renderPanel ??
                (Discovery
                  ? (panelProps) => (
                      <Discovery
                        date={panelProps.date}
                        discovery={panelProps.discovery}
                        panel={panelProps.panel}
                        activePanel={panelProps.activePanel}
                        back={null}
                        artworkUrl={artworkUrl}
                        onListen={props.onListen}
                      />
                    )
                  : undefined)
              }
              renderCollection={(collection) => (
                <Calendar
                  editionId={record.edition.id}
                  name={record.edition.name}
                  year={record.edition.year}
                  doors={[...record.edition.doors]
                    .sort((a, b) => a.date.localeCompare(b.date))
                    .map((entry) => deriveRecordDoor(entry, record.today, record.progress))}
                  navigation={navigation}
                  schedule={scheduleMessage}
                  collection={collection}
                  previewDate={
                    record.handling.pose.kind === "date-preview"
                      ? record.handling.pose.date
                      : undefined
                  }
                  onInspect={(date) => session.inspect(date)}
                  artworkUrl={artworkUrl}
                />
              )}
              renderPresentation={({ candidate, root, children, settleReading }) => (
                <ReadableRecordPresentation
                  candidate={candidate}
                  readableCandidate={view.kind === "readable" ? view.candidate : null}
                  root={root}
                  session={session}
                  preparePresentation={props.preparePresentation ?? prepareLegacy}
                  settleReading={settleReading}
                >
                  {children}
                </ReadableRecordPresentation>
              )}
            />
          </div>
        ) : null}
      </div>
    </main>
  );
}
