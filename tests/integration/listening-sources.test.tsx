import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vite-plus/test";
import { RecordInside } from "../../src/components/RecordInside";
import type { ListeningSources, MusicalDiscovery } from "../../src/domain/edition";

afterEach(cleanup);

const youtube = "https://www.youtube.com/watch?v=synthetic01";
const spotify = "https://open.spotify.com/album/synthetic01";

test.each<ListeningSources>([{ youtube }, { spotify }, { youtube, spotify }])(
  "offers exactly the supplied platforms from either inside panel (%j)",
  (sources) => {
    const discovery: MusicalDiscovery = {
      title: "Synthetic selection",
      creator: "Synthetic creator",
      type: "album",
      note: "Synthetic note",
      sources,
    };
    const onListen = vi.fn();
    const { rerender } = render(
      <RecordInside date="2026-12-01" discovery={discovery} onListen={onListen} />,
    );
    expect(onListen).not.toHaveBeenCalled();
    for (const panel of ["left", "right"] as const) {
      rerender(
        <RecordInside
          date="2026-12-01"
          discovery={discovery}
          activePanel={panel}
          onListen={onListen}
        />,
      );
      expect(screen.getAllByRole("link")).toHaveLength(Object.keys(sources).length);
      for (const [platform, url] of Object.entries(sources)) {
        const label = platform === "youtube" ? "YouTube" : "Spotify";
        const link = screen.getByRole("link", { name: `Listen on ${label}` });
        expect(link.getAttribute("href")).toBe(url);
        expect(link.getAttribute("target")).toBeNull();
        expect(link.textContent).toBe("");
        expect(link.querySelector("svg")?.getAttribute("data-platform-icon")).toBe(platform);
        let prevented = true;
        document.addEventListener(
          "click",
          (event) => {
            prevented = event.defaultPrevented;
            event.preventDefault(); // Keep navigation inside this synthetic test.
          },
          { once: true },
        );
        fireEvent.click(link);
        expect(prevented).toBe(false);
      }
    }
    expect(onListen).toHaveBeenCalledTimes(Object.keys(sources).length * 2);
  },
);
