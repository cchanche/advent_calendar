import type { ComponentPropsWithoutRef, ReactNode, Ref } from "react";
import type { InsidePanel } from "../app/record-handling";
import { dateLabel } from "../domain/calendar";
import type { MusicalDiscovery } from "../domain/edition";
import { listeningLinks } from "../domain/listening";
import { PlatformIcon } from "./PlatformIcon";

export type { InsidePanel } from "../app/record-handling";

export function selectionLabel(discovery: MusicalDiscovery): string {
  switch (discovery.type) {
    case "song":
      return "Song";
    case "album":
      return "Album";
    case "live-performance":
      return "Live performance";
    case "other":
      return discovery.typeLabel;
  }
}

export interface RecordInsidePanelProps extends Omit<
  ComponentPropsWithoutRef<"section">,
  "children"
> {
  date: string;
  discovery: MusicalDiscovery;
  panel: InsidePanel;
  activePanel?: InsidePanel;
  ref?: Ref<HTMLElement>;
}

/** Both panels are synchronous projections of one validated discovery snapshot. */
export function RecordInsidePanel({
  date,
  discovery,
  panel,
  activePanel = "left",
  className = "",
  ...section
}: RecordInsidePanelProps) {
  return (
    <section
      {...section}
      className={`record-inside__panel record-inside__scroll record-inside__panel--${panel} ${className}`.trim()}
      data-record-panel={panel}
      data-active={activePanel === panel}
      aria-label={`${panel === "left" ? "Left" : "Right"} inside`}
    >
      <div className="record-inside__content">
        <p className="record-inside__date" data-readable="date">
          {dateLabel(date)}
        </p>
        {panel === "left" ? (
          <>
            <h1 className="record-inside__title" data-readable="title">
              {discovery.title}
            </h1>
            <p className="record-inside__creator" data-readable="creator">
              {discovery.creator}
            </p>
            <p className="record-inside__type" data-readable="type">
              {selectionLabel(discovery)}
            </p>
          </>
        ) : (
          <>
            {discovery.trivia?.length ? (
              <section className="record-inside__section">
                <h2>Trivia</h2>
                {discovery.trivia.map((item, index) => (
                  <p data-readable="trivia" data-trivia-index={index} key={index}>
                    {item}
                  </p>
                ))}
              </section>
            ) : null}
            {discovery.note ? (
              <section className="record-inside__section">
                <h2>A note for you</h2>
                <p data-readable="note">{discovery.note}</p>
              </section>
            ) : null}
          </>
        )}
      </div>
    </section>
  );
}

export interface RecordInsideActionsProps {
  discovery: MusicalDiscovery;
  onListen?: ComponentPropsWithoutRef<"a">["onClick"];
}

/** Shared, unscaled actions belong outside the jacket's moving faces. */
export function RecordInsideActions({ discovery, onListen }: RecordInsideActionsProps) {
  return (
    <div className="record-inside__actions calendar-actions">
      {listeningLinks(discovery).map(({ platform, label, href }) => (
        <a
          key={platform}
          className="record-source"
          href={href}
          aria-label={label}
          title={label}
          data-readable="listen"
          data-platform={platform}
          onClick={onListen}
        >
          <PlatformIcon platform={platform} />
        </a>
      ))}
    </div>
  );
}

export interface RecordInsideSlots {
  left: ReactNode;
  right: ReactNode;
  actions: ReactNode;
}

export interface RecordInsideProps extends RecordInsideActionsProps {
  date: string;
  activePanel?: InsidePanel;
  /** Compose the prepared panels into jacket faces and keep actions outside. */
  children?: (slots: RecordInsideSlots) => ReactNode;
}

/** Selection changes presentation only; neither panel waits for a visit or load. */
export function RecordInside({
  date,
  discovery,
  activePanel = "left",
  onListen,
  children,
}: RecordInsideProps) {
  const slots: RecordInsideSlots = {
    left: (
      <RecordInsidePanel date={date} discovery={discovery} panel="left" activePanel={activePanel} />
    ),
    right: (
      <RecordInsidePanel
        date={date}
        discovery={discovery}
        panel="right"
        activePanel={activePanel}
      />
    ),
    actions: <RecordInsideActions discovery={discovery} onListen={onListen} />,
  };
  if (children) return children(slots);
  return (
    <div className="record-inside" data-panel={activePanel}>
      <div className="record-inside__panels">
        {slots.left}
        {slots.right}
      </div>
      {slots.actions}
    </div>
  );
}
