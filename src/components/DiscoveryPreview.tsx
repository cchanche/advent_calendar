import type { ReactNode } from "react";
import { dateLabel, doorLabel, type DoorPresentation } from "../domain/calendar";
import { TouchAction } from "./TouchAction";

export function DiscoveryPreview({
  door,
  pending,
  reveal,
  back,
}: {
  door: DoorPresentation;
  pending: boolean;
  reveal: () => void;
  back: ReactNode;
}) {
  return (
    <section>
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
