import type { ComponentPropsWithoutRef, ReactNode, Ref } from "react";
import type { InsidePanel } from "../app/record-handling";
import { RecordCover, type RecordCoverProps } from "./RecordCover";

export type { InsidePanel } from "../app/record-handling";

export interface RecordJacketProps
  extends Omit<ComponentPropsWithoutRef<"div">, "children">, RecordCoverProps {
  editionId: string;
  wrapped: boolean;
  open?: boolean;
  activePanel?: InsidePanel;
  left?: ReactNode;
  right?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

/** Stable across mounts; no discovery text, selection type or service affects paper. */
export function recordPaperVariant(editionId: string, date: string): number {
  let hash = 2166136261;
  for (const character of `${editionId.length}:${editionId}:${date}`) {
    hash = Math.imul(hash ^ character.charCodeAt(0), 16777619);
  }
  return (hash >>> 0) % 6;
}

function PaperSegments({ depth = 1 }: { depth?: number }) {
  return (
    <div className={`record-jacket__paper-segment record-jacket__paper-segment--${depth}`}>
      {depth < 6 ? <PaperSegments depth={depth + 1} /> : null}
    </div>
  );
}

/** One connected construction. The coordinator owns permission, gestures and motion. */
export function RecordJacket({
  editionId,
  date,
  wrapped,
  open = false,
  activePanel = "left",
  artwork,
  artworkAuthorized = false,
  artworkUrl,
  eagerArtwork,
  onArtworkSettled,
  left,
  right,
  className = "",
  ...root
}: RecordJacketProps) {
  const showInside = open && !wrapped;
  const paperVariant = recordPaperVariant(editionId, date);
  return (
    <div
      {...root}
      className={`record-jacket ${className}`.trim()}
      data-wrapped={wrapped}
      data-open={showInside}
      data-panel={activePanel}
      data-paper-variant={paperVariant}
    >
      <div className="record-jacket__body">
        <div className="record-jacket__back-leaf">
          <div className="record-jacket__back-inner">{showInside ? right : null}</div>
          <div className="record-jacket__back-outer" aria-hidden="true" />
          <div className="record-jacket__edge record-jacket__edge--back" aria-hidden="true" />
          <div className="record-jacket__hinge-shadow" aria-hidden="true" />
        </div>
        <div className="record-jacket__spine" aria-hidden="true" />
        <div className="record-jacket__front-leaf">
          <div className="record-jacket__front-outer" aria-hidden="true">
            <RecordCover
              date={date}
              artwork={artwork}
              artworkAuthorized={!wrapped && artworkAuthorized}
              artworkUrl={artworkUrl}
              eagerArtwork={eagerArtwork}
              onArtworkSettled={onArtworkSettled}
            />
          </div>
          <div className="record-jacket__front-inner">{showInside ? left : null}</div>
          <div className="record-jacket__edge record-jacket__edge--front" aria-hidden="true" />
          <div className="record-jacket__edge record-jacket__edge--top" aria-hidden="true" />
        </div>
        <div className="record-jacket__wrapping" aria-hidden="true">
          <div className="record-jacket__paper-face" />
          <div className="record-jacket__paper-underlay" />
          {(["left", "right", "top", "bottom"] as const).map((side) => (
            <div
              className={`record-jacket__paper-wall record-jacket__paper-wall--${side}`}
              key={side}
            />
          ))}
          {(["left", "right"] as const).map((side) => (
            <div
              className={`record-jacket__paper-flap record-jacket__paper-flap--${side}`}
              key={side}
            >
              <PaperSegments />
            </div>
          ))}
          <div className="record-jacket__paper-fold record-jacket__paper-fold--top" />
          <div className="record-jacket__paper-fold record-jacket__paper-fold--bottom" />
          <div className="record-jacket__gift-band" />
          <div className="record-jacket__gift-tag">
            <div className="record-jacket__gift-tag-print">
              <span>{date.slice(8)}</span>
              <small>DECEMBER</small>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
