import { useEffect, useRef, useState } from "react";
import type { MusicalDiscovery } from "../domain/edition";

export interface RecordCoverProps {
  date: string;
  /** Existing callers supply this field only after authorizing disclosure. */
  artwork?: MusicalDiscovery["artwork"];
  /** Explicit denial takes precedence over supplied artwork, before URL resolution. */
  artworkAuthorized?: boolean;
  artworkUrl: (file: string) => string | undefined;
  eagerArtwork?: boolean;
  onArtworkSettled?: () => void;
}

/** Content-independent fallback; permission is independent of image readiness. */
export function RecordCover({
  date,
  artwork,
  artworkAuthorized = true,
  artworkUrl,
  eagerArtwork = false,
  onArtworkSettled,
}: RecordCoverProps) {
  const cover = useRef<HTMLSpanElement>(null);
  const [nearby, setNearby] = useState(() => typeof IntersectionObserver === "undefined");
  const [loaded, setLoaded] = useState<string>();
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
  useEffect(() => {
    if (eagerArtwork || nearby || !imageUrl || !cover.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNearby(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    observer.observe(cover.current);
    return () => observer.disconnect();
  }, [eagerArtwork, nearby, imageUrl]);
  const day = Number(date.slice(8));
  const variant = Number.isFinite(day) ? (((day - 1) % 6) + 6) % 6 : 0;
  return (
    <span ref={cover} className={`record-cover record-cover--${variant}`} aria-hidden="true">
      <span className="record-cover__print" />
      <span className="record-cover__serial">DECEMBER / {date.slice(8)}</span>
      <span className="record-cover__number">{date.slice(8)}</span>
      <span className="record-cover__caption">A selection for you</span>
      {imageUrl && !imageFailed && permittedArtwork && loaded !== imageUrl ? (
        <span className="record-cover__loading">Loading artwork…</span>
      ) : null}
      {imageUrl && !imageFailed && permittedArtwork && (eagerArtwork || nearby) ? (
        <img
          key={imageUrl}
          className="record-cover__image"
          src={imageUrl}
          alt=""
          width={permittedArtwork.width}
          height={permittedArtwork.height}
          loading="eager"
          style={{ visibility: loaded === imageUrl ? "visible" : "hidden" }}
          onLoad={(event) => {
            const image = event.currentTarget;
            const ready = () => {
              setLoaded(imageUrl);
              onArtworkSettled?.();
            };
            if (typeof image.decode === "function") {
              void image.decode().then(ready, ready);
            } else ready();
          }}
          onError={() => {
            setFailure({ artwork: permittedArtwork, url: imageUrl });
            onArtworkSettled?.();
          }}
        />
      ) : null}
    </span>
  );
}
