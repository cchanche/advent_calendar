import type { MusicalDiscovery } from "./edition";

export interface ListeningLink {
  readonly platform: "youtube" | "spotify";
  readonly label: string;
  readonly href: string;
}

/** Shared by rendering and opening-readiness checks; no service requests or redirects. */
export function listeningLinks(discovery: MusicalDiscovery): readonly ListeningLink[] {
  const links: ListeningLink[] = [];
  if (discovery.sources.youtube)
    links.push({
      platform: "youtube",
      label: "Listen on YouTube",
      href: discovery.sources.youtube,
    });
  if (discovery.sources.spotify)
    links.push({
      platform: "spotify",
      label: "Listen on Spotify",
      href: discovery.sources.spotify,
    });
  return links;
}
