import { useState, type ReactNode } from "react";
import type { MusicalDiscovery } from "../domain/edition";
import { dateLabel } from "../domain/calendar";
import { TouchAction } from "./TouchAction";

export interface DiscoveryViewProps {
  date: string;
  discovery: MusicalDiscovery;
  back: ReactNode;
  artworkUrl: (file: string) => string | undefined;
  onListen?: () => void;
}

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

export function DiscoveryView({ date, discovery, back, artworkUrl, onListen }: DiscoveryViewProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const [listenFailed, setListenFailed] = useState(false);
  const image = discovery.artwork && !imageFailed ? artworkUrl(discovery.artwork.file) : undefined;
  return (
    <article className="discovery">
      <p className="calendar-eyebrow">{dateLabel(date)}</p>
      <h1 className="calendar-title" data-readable="title">
        {discovery.title}
      </h1>
      <p className="calendar-text" data-readable="creator">
        {discovery.creator}
      </p>
      <p className="calendar-text" data-readable="type">
        {selectionLabel(discovery)}
      </p>
      {image && discovery.artwork ? (
        <img
          className="discovery-artwork"
          src={image}
          alt=""
          width={discovery.artwork.width}
          height={discovery.artwork.height}
          loading="lazy"
          decoding="async"
          onError={() => setImageFailed(true)}
        />
      ) : null}
      {discovery.trivia ? (
        <section className="discovery-section">
          <h2>Trivia</h2>
          {discovery.trivia.map((item, index) => (
            <p className="calendar-text" data-readable="trivia" key={index}>
              {item}
            </p>
          ))}
        </section>
      ) : null}
      {discovery.note ? (
        <section className="discovery-section">
          <h2>A note for you</h2>
          <p className="calendar-text" data-readable="note">
            {discovery.note}
          </p>
        </section>
      ) : null}
      {listenFailed ? (
        <p className="calendar-text" role="status">
          Please try that again.
        </p>
      ) : null}
      <div className="calendar-actions">
        <TouchAction
          label="Listen"
          href={discovery.listeningUrl}
          target="_blank"
          data-readable="listen"
          onClick={(event) => {
            try {
              onListen?.();
              setListenFailed(false);
            } catch {
              event.preventDefault();
              setListenFailed(true);
            }
          }}
        />
        {back}
      </div>
    </article>
  );
}
