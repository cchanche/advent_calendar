import { useState } from "react";
import type { MusicalDiscovery } from "../domain/edition";

export interface RecordCoverProps {
  date: string;
  /** Existing callers supply this field only after authorizing disclosure. */
  artwork?: MusicalDiscovery["artwork"];
  /** Explicit denial takes precedence over supplied artwork, before URL resolution. */
  artworkAuthorized?: boolean;
  artworkUrl: (file: string) => string | undefined;
}

/** Content-independent fallback; permission is independent of image readiness. */
export function RecordCover({
  date,
  artwork,
  artworkAuthorized = true,
  artworkUrl,
}: RecordCoverProps) {
  const [failure, setFailure] = useState<{
    artwork: MusicalDiscovery["artwork"];
    url: string;
  }>();
  const permittedArtwork = artworkAuthorized ? artwork : undefined;
  let url: string | undefined;
  if (permittedArtwork) {
    try {
      url = artworkUrl(permittedArtwork.file);
    } catch {
      // A missing asset/resolver must never make the usable generic cover fail.
      url = undefined;
    }
  }
  const imageUrl = url;
  const imageFailed = failure?.artwork === permittedArtwork && failure?.url === imageUrl;
  const day = Number(date.slice(8));
  const variant = Number.isFinite(day) ? (((day - 1) % 6) + 6) % 6 : 0;
  return (
    <span className={`record-cover record-cover--${variant}`} aria-hidden="true">
      <span className="record-cover__print" />
      <span className="record-cover__serial">DECEMBER / {date.slice(8)}</span>
      <span className="record-cover__number">{date.slice(8)}</span>
      <span className="record-cover__caption">A selection for you</span>
      {imageUrl && !imageFailed && permittedArtwork ? (
        <img
          key={imageUrl}
          className="record-cover__image"
          src={imageUrl}
          alt=""
          width={permittedArtwork.width}
          height={permittedArtwork.height}
          loading="lazy"
          decoding="async"
          onError={() => setFailure({ artwork: permittedArtwork, url: imageUrl })}
        />
      ) : null}
    </span>
  );
}
