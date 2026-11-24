import { useState } from "react";
import type { MusicalDiscovery } from "../domain/edition";

/** Content-independent cover art; authored artwork is supplied only after a reveal. */
export function RecordCover({
  date,
  artwork,
  artworkUrl,
}: {
  date: string;
  artwork?: MusicalDiscovery["artwork"];
  artworkUrl: (file: string) => string | undefined;
}) {
  const [failedUrl, setFailedUrl] = useState<string>();
  const url = artwork ? artworkUrl(artwork.file) : undefined;
  const day = Number(date.slice(8));
  return (
    <span className={`record-cover record-cover--${(day - 1) % 6}`} aria-hidden="true">
      <span className="record-cover__print" />
      <span className="record-cover__serial">DECEMBER / {date.slice(8)}</span>
      <span className="record-cover__number">{date.slice(8)}</span>
      <span className="record-cover__caption">A selection for you</span>
      {url && url !== failedUrl && artwork ? (
        <img
          className="record-cover__image"
          src={url}
          alt=""
          width={artwork.width}
          height={artwork.height}
          loading="lazy"
          decoding="async"
          onError={() => setFailedUrl(url)}
        />
      ) : null}
    </span>
  );
}
