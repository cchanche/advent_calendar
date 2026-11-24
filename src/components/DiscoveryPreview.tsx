import type { ReactNode } from "react";
import { dateLabel, doorLabel, type DoorPresentation } from "../domain/calendar";
import { TouchAction } from "./TouchAction";
import { RecordCover } from "./RecordCover";

export function DiscoveryPreview({
  door,
  pending,
  reveal,
  back,
  artworkUrl,
}: {
  door: DoorPresentation;
  pending: boolean;
  reveal: () => void;
  back: ReactNode;
  artworkUrl: (file: string) => string | undefined;
}) {
  return (
    <section className="record-preview">
      <RecordCover date={door.date} artworkUrl={artworkUrl} />
      <h1 className="calendar-title">{dateLabel(door.date)}</h1>
      <p className="calendar-text">{pending ? "Your discovery is on its way…" : doorLabel(door)}</p>
      <div className="calendar-actions">
        <TouchAction
          label="Reveal discovery"
          pending={pending}
          pendingLabel="Revealing discovery…"
          onClick={reveal}
        />
        {back}
      </div>
    </section>
  );
}
